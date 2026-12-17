import {
    BadRequestException,
    Injectable,
    InternalServerErrorException,
    Logger,
    NotFoundException,
    StreamableFile,
    UnsupportedMediaTypeException,
} from "@nestjs/common";

import {
    FILES_PER_PAGE,
    MAX_FILE_SIZE,
    MAX_VIDEO_SIZE,
} from "./files.constants.js";

import { UpdateFileDto } from "./dto/update-file.dto.js"
import { PrismaService } from "../prisma/prisma.service.js";
import { Actions, Prisma } from "../generated/prisma/client.js";
import { fileTypeFromFile } from 'file-type';
import { extname } from "node:path";
import { unlink } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { UploadFileDto } from "./dto/upload-file.dto.js";
import { join } from "node:path";
import { stat } from "node:fs/promises";
import { create } from 'content-disposition';
import { ActivityLogsService } from "../activityLogs/activityLogs.service.js";
import { SearchFileDto } from "./dto/search-file.dto.js";

const allowedMimeTypes: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
}

const allowedTextExtensions = new Set([
    '.txt', '.md',
    '.cpp', '.hpp',
    '.ts', '.js', '.py'
])

@Injectable()

export class FilesService {

    private readonly logger = new Logger(FilesService.name)
    constructor(
        private readonly prisma: PrismaService,
        private readonly activity: ActivityLogsService
    ) {
    }

    async getRoomFileStorageKeys(roomId: string) {
        const roomStorageFiles = await this.prisma.roomFile.findMany({
            where: {
                roomId
            },
            select: {
                storageKey: true
            }
        })
        const storageFiles = roomStorageFiles.map(file => file.storageKey)
        return storageFiles;
    }

    async getUserFileStorageKeys(userId: string) {
        const userStorageFiles = await this.prisma.file.findMany({
            where: {
                uploaderId: userId,
            },
            select: {
                storageKey: true
            }
        })
        const storageFiles = userStorageFiles.map(file => file.storageKey)
        return storageFiles;
    }

    async removePhysicalFiles(storageKeys: string[]) {
        for (const storageKey of storageKeys) {
            const filePath = join(process.cwd(), 'upload', storageKey)
            try {
                await unlink(filePath)
            } catch (error) {
                const fileSystemError = error as NodeJS.ErrnoException
                if (fileSystemError.code !== 'ENOENT') {
                    this.logger.error(
                        `Failed to delete uploaded file: ${storageKey}`,
                        error
                    );
                }
            }
        }
    }

    private async isValidTextFile(path: string) {
        const stream = createReadStream(path);
        const textDecoder = new TextDecoder('utf-8', { fatal: true });

        try {
            for await (const chunk of stream) {
                textDecoder.decode(chunk, { stream: true });
            }
            textDecoder.decode();
            return true;
        } catch (error) {
            return false
        }
    }

    async getUserStorage(userId: string) {
        const personal = await this.prisma.file.aggregate({
            where: { uploaderId: userId },
            _sum: { size: true }
        });

        const rooms = await this.prisma.roomFile.aggregate({
            where: { uploaderId: userId },
            _sum: { size: true }
        });

        return (personal._sum.size ?? 0) + (rooms._sum.size ?? 0);
    }


    async searchFiles(dto: SearchFileDto, uploaderId: string) {
        const trimmedQuery = dto.q?.trim();
        const where: Prisma.FileWhereInput = {
            uploaderId,
        }
        if (trimmedQuery) {
            const escapedQuery = trimmedQuery
                .replaceAll("\\", "\\\\")
                .replaceAll("%", "\\%")
                .replaceAll("_", "\\_");
            where.name = {
                contains: escapedQuery,
                mode: 'insensitive'
            }
        }

        if (dto.extension)
            where.extension = dto.extension;
        if (dto.categoryId)
            where.categoryId = dto.categoryId

        const total = await this.prisma.file.count({ where })
        const files = await this.prisma.file.findMany({
            where: where,
            omit: { storageKey: true },
            orderBy: dto.sortBy === 'size'
                ? { size: dto.order }
                : { uploadedAt: dto.order },
            skip: (dto.page - 1) * FILES_PER_PAGE,
            take: FILES_PER_PAGE,

        })
        return {
            files,
            totalPages: Math.ceil(total / FILES_PER_PAGE)
        };
    }


    async getFiles(uploaderId: string) {
        const files = await this.prisma.file.findMany({
            where: { uploaderId },
            orderBy: {
                uploadedAt: 'desc'
            },
            omit: { storageKey: true },
        })
        return files;
    }

    async getFilesStats(uploaderId: string) {
        const fileCount = await this.prisma.file.count({
            where: { uploaderId },
        });

        return {
            fileCount,
            totalSize: await this.getUserStorage(uploaderId),
        };
    }

    async validateUploadedFile(file: Express.Multer.File) {
        const ext = extname(file.originalname).toLowerCase();
        const expectedMime = allowedMimeTypes[ext];
        const isTxt = allowedTextExtensions.has(ext);
        const validName = /^[^<>:"/\\|?*\x00-\x1F\x7F]+$/;

        if (!validName.test(file.originalname))
            throw new BadRequestException('Filename contains invalid characters');
        if (expectedMime === undefined && !isTxt) {
            throw new UnsupportedMediaTypeException('Unsupported file type');
        }

        const fileData = await fileTypeFromFile(file.path)
        if (
            (expectedMime !== undefined && expectedMime !== fileData?.mime) ||
            (isTxt && fileData !== undefined)
        ) {
            throw new UnsupportedMediaTypeException('Unsupported file type');
        }
        if (isTxt && !await this.isValidTextFile(file.path)) {
            throw new UnsupportedMediaTypeException('Unsupported file type');
        }

        let isVideo = false;
        if (ext === '.mp4' || ext === '.webm')
            isVideo = true
        const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_FILE_SIZE

        if (file.size > maxSize)
            throw new BadRequestException(
                isVideo
                    ? "Videos must not exceed 100 MiB."
                    : "Non-video files must not exceed 25 MiB.");
        return {
            extension: ext,
            mimeType: expectedMime ?? 'text/plain'
        };

    }

    async uploadFile(file: Express.Multer.File, uploaderId: string, body: UploadFileDto) {
        try {

            const { extension, mimeType } = await this.validateUploadedFile(file);

            if (body.categoryId !== undefined) {
                const category = await this.prisma.category.findUnique({
                    where: {
                        id: body.categoryId,
                        userId: uploaderId
                    },
                });
                if (!category)
                    throw new BadRequestException("Invalid category");
            }
            const createdFile = await this.prisma.file.create({
                data: {
                    name: file.originalname,
                    extension,
                    mimeType,
                    size: file.size,
                    uploaderId: uploaderId,
                    storageKey: file.filename,
                    categoryId: body.categoryId,
                    description: body.description
                },
                omit: { storageKey: true },
            })
            try {
                await this.activity.createActivityLog(Actions.UPLOAD_FILE, `Uploaded ${file.originalname}`, uploaderId)
            } catch (error) {
                this.logger.error("Failed to create upload activity log", error);
            }
            return createdFile;

        } catch (error) {
            await this.removePhysicalFiles([file.filename]);
            throw error
        }
    }

    async streamStoredFile(
        file: { storageKey: string; name: string; mimeType: string; },
        disposition: 'inline' | 'attachment') {
        const filePath = join(process.cwd(), 'upload', file.storageKey)
        let info;
        try {
            info = await stat(filePath);

        } catch (error) {
            throw new InternalServerErrorException("Unable to access stored file");
        }
        if (!info.isFile())
            throw new InternalServerErrorException("Invalid stored file");

        const fileStream = createReadStream(filePath)
        return new StreamableFile(fileStream, {
            disposition: create(file.name, { type: disposition }),
            type: file.mimeType
        });
    }

    private async findFile(id: string, uploaderId: string) {
        const file = await this.prisma.file.findUnique({
            where: { id, uploaderId },
        })
        if (!file)
            throw new NotFoundException("File not found")
        return file;
    }

    private async streamFileBy(id: string, uploaderId: string, disposition: 'inline' | 'attachment') {
        const file = await this.findFile(id, uploaderId);
        return this.streamStoredFile(file, disposition)
    }

    downloadFileBy(id: string, uploaderId: string) {
        return this.streamFileBy(id, uploaderId, 'attachment')
    }

    previewFileBy(id: string, uploaderId: string) {
        return this.streamFileBy(id, uploaderId, 'inline')
    }

    async deleteFileBy(id: string, uploaderId: string) {
        try {
            const file = await this.prisma.file.delete({
                where: { id, uploaderId },
            });

            await this.removePhysicalFiles([file.storageKey]);

            return { message: "File deleted successfully" };
        } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === "P2025"
            ) {
                throw new NotFoundException("File not found");
            }
            throw error;
        }
    }

    async getFileBy(id: string, uploaderId: string) {
        const file = await this.prisma.file.findUnique({
            where: { id, uploaderId },
            omit: { storageKey: true },
        });

        if (!file)
            throw new NotFoundException("File not found");
        return file;
    }

    async updateFileBy(id: string, uploaderId: string, dto: UpdateFileDto) {
        if (!dto || Object.values(dto).every(v => v === undefined))
            throw new BadRequestException("Update body cannot be empty")
        const file = await this.findFile(id, uploaderId);
        if (dto.categoryId !== undefined && dto.categoryId !== null) {
            const category = await this.prisma.category.findUnique({
                where: {
                    id: dto.categoryId,
                    userId: uploaderId
                },
            });
            if (!category)
                throw new BadRequestException("Invalid category");
        }
        try {
            const updatedFile = await this.prisma.file.update({
                where: { id, uploaderId },
                data: {
                    name: dto.name === undefined
                        ? undefined
                        : `${dto.name}${file.extension}`,
                    description: dto.description,
                    categoryId: dto.categoryId,
                },
                omit: { storageKey: true },
            })
            return updatedFile;
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                if (error.code === "P2025")
                    throw new NotFoundException("File not found");
                if (error.code === "P2003")
                    throw new BadRequestException("Invalid category ID")
            }
            throw error;
        }
    }
}

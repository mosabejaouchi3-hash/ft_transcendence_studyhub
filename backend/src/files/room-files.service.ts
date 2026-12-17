
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { FilesService } from "./files.service.js";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";


@Injectable()
export class RoomFilesService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly filesService: FilesService,
    ) {
    }

    private async checkRoomMembership(roomId: string, userId: string) {
        const member = await this.prisma.members.findFirst({
            where: {
                roomId,
                userId,
                isJoined: true,
            },
            select: {
                id: true
            }
        });
        if (!member)
            throw new ForbiddenException("You are not a member of this room")
    }

    async getRoomFiles(roomId: string, userId: string) {
        await this.checkRoomMembership(roomId, userId);
        const roomFiles = await this.prisma.roomFile.findMany({
            where: {
                roomId,
            },
            select: {
                id: true,
                name: true,
                extension: true,
                size: true,
                uploadedAt: true,
                uploaderId: true,
                uploader: {
                    select: { fullname: true }
                },
                room:{
                    select: {
                        ownerId: true,
                    }
                }
            },
            orderBy:{
                uploadedAt: 'desc',
            }
        })
        return roomFiles.map(file => ({
            ...file,
            uploaderName: file.uploader?.fullname ?? "Deleted user",
            canDelete: file.room.ownerId === userId || file.uploaderId === userId
        }));
    }

    async uploadRoomFile(file: Express.Multer.File, roomId: string, userId: string) {
        try {
            await this.checkRoomMembership(roomId, userId);


            const { extension, mimeType } = await this.filesService.validateUploadedFile(file);

            const createdFile = await this.prisma.roomFile.create({
                data: {
                    name: file.originalname,
                    extension,
                    mimeType,
                    size: file.size,
                    uploaderId: userId,
                    storageKey: file.filename,
                    roomId
                },
                omit: { storageKey: true },
            })
            return createdFile;
        } catch (error) {
            await this.filesService.removePhysicalFiles([file.filename]);
            throw error
        }
    }

    private async findRoomFile(id : string, roomId: string){
        const file = await this.prisma.roomFile.findUnique({
            where: { id, roomId },
        })
        if (!file)
            throw new NotFoundException("File not found")
        return file;
    }

    private async streamRoomFile(id : string, roomId: string, userId: string, disposition: 'inline' | 'attachment')
    {
        await this.checkRoomMembership(roomId, userId);
        const file = await this.findRoomFile(id, roomId);
        return this.filesService.streamStoredFile(file, disposition)
    }

    async previewRoomFile(id: string, roomId: string, userId: string) {
        return this.streamRoomFile(id, roomId, userId, 'inline')
    }

    async downloadRoomFile(id: string, roomId: string, userId: string) {
        return this.streamRoomFile(id, roomId, userId, 'attachment')
    }

    async deleteRoomFile(id: string, roomId: string, userId: string) {
        await this.checkRoomMembership(roomId, userId);
        try {

            const deletedFile = await this.prisma.roomFile.delete({
                where: {
                    id, roomId,
                    OR: [
                        { uploaderId: userId },
                        { room: { ownerId: userId } }
                    ]
                }
            })
            await this.filesService.removePhysicalFiles([deletedFile.storageKey])
            return { message: "File deleted successfully" };
        } catch (error) {
            if (
                error instanceof PrismaClientKnownRequestError &&
                error.code === "P2025"
            ) {
                throw new NotFoundException("File not found or you are not allowed to delete it")
            }
            throw error
        }
    }
}

import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    ParseUUIDPipe,
    Patch,
    UploadedFile,
    Query,
    UseInterceptors,
    ParseFilePipe,
} from "@nestjs/common";

import { diskStorage } from 'multer';
import { UpdateFileDto } from "./dto/update-file.dto.js";
import { FilesService } from "./files.service.js";
import { User } from "../auth/decorator/user.decorator.js";
import { FileInterceptor } from "@nestjs/platform-express";
import { randomUUID } from "node:crypto";
import { UploadFileDto } from "./dto/upload-file.dto.js";
import { SearchFileDto } from "./dto/search-file.dto.js";
import { MAX_VIDEO_SIZE } from "./files.constants.js";

@Controller('files')
export class FilesController {

    constructor(
        private readonly filesService: FilesService,
    ){
    }

    @Get()
    getFiles(
        @User('id') uploaderId: string
    ){
        return this.filesService.getFiles(uploaderId);
    }

    @Get('stats')
    getFilesStats(
        @User('id') uploaderId: string
    ){
        return this.filesService.getFilesStats(uploaderId)
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './upload',
            filename: (_req, _file, callBackFun) => {
                callBackFun(null, randomUUID())
            }
        }),
        limits: {
            fileSize: MAX_VIDEO_SIZE,
        },
    }))
    uploadFile(
        @UploadedFile(ParseFilePipe) file: Express.Multer.File,
        @Body() dto: UploadFileDto,
        @User('id') uploaderId: string,

    ){
        return this.filesService.uploadFile(file, uploaderId, dto);
    }

    @Get(':id/download')
    downloadFile(
        @Param('id', ParseUUIDPipe) id: string,
        @User('id') uploaderId: string,
    ){
        return this.filesService.downloadFileBy(id, uploaderId)
    }

    @Get(':id/preview')
    previewFile(
        @Param('id', ParseUUIDPipe) id: string,
        @User('id') uploaderId: string
    ){
        return this.filesService.previewFileBy(id, uploaderId)
    }

    @Get('search')
    searchFiles(
        @Query() dto: SearchFileDto,
        @User('id') UploaderId: string
    ){
        return this.filesService.searchFiles(dto, UploaderId);
    }

    @Get(':id')
    getFile(
        @Param('id', ParseUUIDPipe) id : string,
        @User('id') uploaderId: string
    ){
        return this.filesService.getFileBy(id, uploaderId);
    }

    @Patch(':id')
    updateFile(
        @Param('id', ParseUUIDPipe) id : string,
        @Body() dto: UpdateFileDto,
        @User('id') uploaderId: string,
    ){
        return this.filesService.updateFileBy(id, uploaderId, dto);
    }

    @Delete(':id')
    deleteFile(
        @Param('id', ParseUUIDPipe) id : string,
        @User('id') uploaderId: string,
    ){
        return this.filesService.deleteFileBy(id, uploaderId);
    }
}

import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    ParseUUIDPipe,
    UseInterceptors,
    ParseFilePipe,
    UploadedFile,
} from "@nestjs/common";

import { User } from "../auth/decorator/user.decorator.js";
import { RoomFilesService } from "./room-files.service.js";
import { diskStorage } from "multer";
import { randomUUID } from "crypto";
import { FileInterceptor } from "@nestjs/platform-express";
import { MAX_VIDEO_SIZE } from "./files.constants.js";


@Controller("rooms/:roomId/files")
export class RoomFilesController {
    constructor(
        private readonly roomFilesService: RoomFilesService,
    ) {

    }

    @Get()
    getRoomFiles(
        @Param('roomId', ParseUUIDPipe) roomId: string,
        @User('id') userId: string,
    ) {
        return this.roomFilesService.getRoomFiles(roomId, userId);
    }

    @Get(':id/preview')
    previewRoomFile(
        @Param('roomId', ParseUUIDPipe) roomId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @User('id') userId: string
    ){
        return this.roomFilesService.previewRoomFile(id, roomId, userId)
    }

    @Get(':id/download')
    downloadFile(
        @Param('roomId', ParseUUIDPipe) roomId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @User('id') userId: string,
    ){
        return this.roomFilesService.downloadRoomFile(id, roomId, userId)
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
            fileSize: MAX_VIDEO_SIZE
        },
    }))
    uploadFile(
        @Param('roomId', ParseUUIDPipe) roomId: string,
        @UploadedFile(ParseFilePipe) file: Express.Multer.File,
        @User('id') userId: string,

    ){
        return this.roomFilesService.uploadRoomFile(file, roomId, userId);
    }

    @Delete(':id')
    deleteFile(
        @Param('roomId', ParseUUIDPipe) roomId: string,
        @Param('id', ParseUUIDPipe) id : string,
        @User('id') userId: string,
    ){
        return this.roomFilesService.deleteRoomFile(id, roomId, userId);
    }
}
import { Module } from "@nestjs/common";
import { FilesController } from "./files.controller.js";
import { FilesService } from "./files.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { ActivityLogsModule } from "../activityLogs/activityLogs.module.js";
import { RoomFilesController } from "./room-files.controller.js";
import { RoomFilesService } from "./room-files.service.js";

@Module({
    imports: [PrismaModule, ActivityLogsModule],
    controllers : [FilesController, RoomFilesController],
    providers: [FilesService, RoomFilesService],
    exports: [FilesService],
})

export class FilesModule {}

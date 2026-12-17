import { Module } from "@nestjs/common";
import { RoomsController } from "./../rooms/rooms.controller.js"
import {CreatRoomService} from "./../rooms/rooms.service.js"
import { PrismaModule } from "../prisma/prisma.module.js";
import { FilesModule } from "../files/files.module.js";
import { ActivityLogsModule } from "../activityLogs/activityLogs.module.js";

@Module({
    imports: [PrismaModule, FilesModule, ActivityLogsModule],
    controllers: [RoomsController],
    providers:[CreatRoomService],
    exports: [CreatRoomService],
})
export class RoomsModule {}
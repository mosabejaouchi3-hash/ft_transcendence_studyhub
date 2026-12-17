import { Module } from "@nestjs/common";
import { FriendReqController } from "./friendReq.controller.js";
import { FriendReqService } from "./friendReq.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { ActivityLogsModule } from "../activityLogs/activityLogs.module.js";

@Module({
	controllers: [FriendReqController],
	providers: [FriendReqService],
	imports: [PrismaModule, ActivityLogsModule],
	exports: [FriendReqService]
})
export class FriendReqtModule {

}
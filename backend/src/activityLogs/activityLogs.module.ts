import { Module } from "@nestjs/common";
import { ActivityLogsService } from "./activityLogs.service.js";
import { PrismaModule } from "../prisma/prisma.module.js";
import { ActivityLogsController } from "./activityLogs.controller.js";

@Module({
	providers: [ActivityLogsService],
	imports: [PrismaModule],
	controllers: [ActivityLogsController],
	exports: [ActivityLogsService]
})
export class ActivityLogsModule {

}
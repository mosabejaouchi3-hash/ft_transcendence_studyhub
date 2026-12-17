import { Controller, Get, Param } from "@nestjs/common";
import { ActivityLogsService } from "./activityLogs.service.js";
import { User } from "../auth/decorator/user.decorator.js";
import { ActivityLogsDto } from "./dtos/activity-logs.dto.js";
import { ApiResponse } from "@nestjs/swagger";
import { Admin } from "../auth/decorator/admin.decorator.js";

@Controller('activity-logs')
export class ActivityLogsController {
	constructor(private activityLogs: ActivityLogsService) {}

	@Get()
	@ApiResponse({ type: ActivityLogsDto })
	getActivityLogs(@User("id") id: string) {
		return this.activityLogs.getActivityLogs(id)
	}
	
	@Admin()
	@Get(':username')
	@ApiResponse({ type: ActivityLogsDto })
	getActivityByUsername(@Param('username') username: string) {
		return this.activityLogs.getActivityByUsername(username);
	}
}
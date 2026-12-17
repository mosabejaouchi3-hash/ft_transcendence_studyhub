import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { Actions } from "../generated/prisma/enums.js";
import { ErrorCode } from "../common/types.js";

@Injectable()
export class ActivityLogsService {
	constructor(private prisma: PrismaService) { }

	async getActivityLogs(userID: string) {
		const data = await this.prisma.activityLogs.findMany({ where: { userID }, orderBy: { createdAt: "desc" }, take: 10 });
		return { data };
	}


	async getActivityByUsername(username: string) {
		let user = await this.prisma.user.findUnique({ where: { username }, select: { id: true } });
		if (!user) throw new NotFoundException({ code: ErrorCode.NOT_FOUND, message: "User not found" });

		return await this.getActivityLogs(user.id);
	}

	async createActivityLog(action: Actions, message: string, userID: string) {
		await this.prisma.activityLogs.create({ data: { action, message, userID, } });
	}
}
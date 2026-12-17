import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class DashboardService {
	constructor(private prisma: PrismaService) { }

	private getStartOfWeek() {
		const date = new Date();

		const day = date.getUTCDay();
		const start = date.getUTCDate() - day + (day === 0 ? -6 : 1);
		return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), start));
	}

	async calculeHours(joinedAt: Date, leftedAt: Date, userID: string) {
		
		const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
		const days = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 }
		let totalSeconds = 0;
		const weekStart = this.getStartOfWeek();
		const weekEnd = new Date(weekStart);
		weekEnd.setUTCDate(weekStart.getUTCDate() + 7);

		const current = new Date(joinedAt);
		const endTime = new Date(leftedAt);

		while (current < endTime) {
			const midNight = new Date(current);
			midNight.setUTCHours(24, 0, 0, 0);
			const segmentEnd = endTime < midNight ? endTime : midNight;
			const sec = Math.max(0, Math.floor((segmentEnd.getTime() - current.getTime()) / 1000));
			totalSeconds += sec;
			if (current >= weekStart && current < weekEnd)
				days[week[current.getUTCDay()]] += sec;
			current.setTime(segmentEnd.getTime());
		}
		const res = await this.prisma.dashboard.findUnique({ where: { userID } });
		const newWeek = !res || res.weekStart < weekStart;

		if (newWeek) {
			await this.prisma.dashboard.upsert({
				where: { userID },
				create: { userID, weekStart, ...days, totalSeconds },
				update: { weekStart, ...days, totalSeconds: { increment: totalSeconds } },
			})
		}
		else {
			await this.prisma.dashboard.update({
				where: { userID },
				data: {
					Sun: { increment: days.Sun },
					Mon: { increment: days.Mon },
					Tue: { increment: days.Tue },
					Wed: { increment: days.Wed },
					Thu: { increment: days.Thu },
					Fri: { increment: days.Fri },
					Sat: { increment: days.Sat },
					totalSeconds: { increment: totalSeconds }
				},
			})
		}
	}

	async getDashboard(userID: string) {
		const dashboard = await this.prisma.dashboard.findUnique({
			where: { userID },
			omit: { userID: true, id: true },
		})
		const files = await this.prisma.file.count({
			where: { uploaderId: userID }
		});
		const friends = await this.prisma.friends.count({
			where: {
				OR: [
					{ user1Id: userID },
					{ user2Id: userID }
				],
			},
		})
		const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
		const displayOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
		const weekStart = this.getStartOfWeek();
		const isCurrent = dashboard && dashboard.weekStart >= weekStart;
		const data = isCurrent ? dashboard : { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 };
		const today = dayNames[new Date().getUTCDay()];
		const week = displayOrder.map(day => ({ day, hours: data[day] }));
		const rooms = await this.prisma.room.count({where:{ownerId: userID}})

		return {
			week,
			studying: data[today],
			totalHours: !dashboard ? 0 : dashboard.totalSeconds,
			files,
			friends,
			rooms,
		}
	}
}

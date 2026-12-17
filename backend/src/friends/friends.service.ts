import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { ErrorCode } from "../common/types.js";
import { StatusService } from "../statusUser/status.service.js";

@Injectable()
export class FriendsService {
	constructor(private prisma: PrismaService, private statusService: StatusService) { }

	async getAllMyFriends(currentId: string) {
		const where = {
			OR: [
				{ user1Id: currentId },
				{ user2Id: currentId }
			]
		};
		const data = await this.prisma.friends.findMany({
			where,
			select: {
				id: true,
				user1: { select: { id: true, username: true, fullname: true, avatar: true } },
				user2: { select: { id: true, username: true, fullname: true, avatar: true } },
			},
		});
		const friend = data.map(item => (currentId === item.user1.id ? item.user2 : item.user1))
		return { data: friend };
	}

	async getMyFriends(currentId: string, page: number) {
		if (page <= 0) throw new BadRequestException({ code: "invalid_queries", message: "Validation failed (must be greater than 0)" });
		const n = 12;
		const where = {
			OR: [
				{ user1Id: currentId },
				{ user2Id: currentId }
			]
		};
		const rows = await this.prisma.friends.findMany({
			where,
			select: {
				id: true,
				user1: { select: { id: true, username: true, fullname: true, avatar: true } },
				user2: { select: { id: true, username: true, fullname: true, avatar: true } },
			},
			skip: n * (page - 1),
			take: n,
		});
		const data = rows.map(row => ({
			id: row.id,
			user1: { ...row.user1, status: this.statusService.getStatus(row.user1.id) },
			user2: { ...row.user2, status: this.statusService.getStatus(row.user2.id) },
		}))

		return { data };
	}

	async numberOfFriends(currentId: string) {
		const total = await this.prisma.friends.count({
			where: {
				OR: [
					{ user1Id: currentId },
					{ user2Id: currentId }
				],
			},
		});
		return { total }
	}

	async deleteFriend(id: string, currentId: string) {
		const r = await this.prisma.friends.findUnique({ where: { id } });

		if (!r) throw new NotFoundException({ code: ErrorCode.NOT_FOUND, message: "Friend not found" });
		if (r.user1Id !== currentId && r.user2Id !== currentId) throw new ForbiddenException("You can't delete friend");

		await this.prisma.friends.delete({ where: { id } });

		return { message: "friend deleted" }
	}

	
}
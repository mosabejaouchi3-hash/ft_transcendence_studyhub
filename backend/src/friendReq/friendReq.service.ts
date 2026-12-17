import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { Actions } from "../generated/prisma/enums.js";
import { ActivityLogsService } from "../activityLogs/activityLogs.service.js";
import { ErrorCode } from "../common/types.js";
import { Prisma } from "../generated/prisma/client.js";

@Injectable()
export class FriendReqService {
	constructor(private prisma: PrismaService, private activity: ActivityLogsService) { }

	async countFriends(receiverId: string, senderId: string) {
		return await this.prisma.friends.count({
			where: {
				OR: [
					{ user1Id: receiverId, user2Id: senderId },
					{ user2Id: receiverId, user1Id: senderId },
				],
			}
		})
	}

	async countFriendRequest(receiverId: string, senderId: string) {
		return await this.prisma.friendRequest.count({
			where: {
				OR: [
					{ senderId, receiverId },
					{ senderId: receiverId, receiverId: senderId },
				],
			},
		});
	}

	async sendRequest(receiverId: string, senderId: string) {
		if (receiverId === senderId)
			throw new BadRequestException("You can't add yourself");
		let receiver = await this.prisma.user.findUnique({ where: { id: receiverId }, select: { role: true } });
		if (!receiver) throw new NotFoundException({ code: ErrorCode.NOT_FOUND, message: "User not found" });
		let sender = await this.prisma.user.findUnique({ where: { id: senderId }, select: { role: true } });

		const allowRole = sender?.role === "USER" ? "USER" : ["USER", "ADMIN"];
		if (!allowRole.includes(receiver.role)) throw new ForbiddenException({ code: ErrorCode.FORBIDDEN, message: "You cannot send a friend request to this user" });

		const isFriend = await this.countFriends(receiverId, senderId);
		if (isFriend) throw new BadRequestException({ code: "request_exist", message: "You are already friends" });

		const pairKey = [senderId, receiverId].sort().join(":");
		try {
			await this.prisma.$transaction([
				this.prisma.friendRequest.create({
					data: { senderId, receiverId, pairKey }
				}),

				this.prisma.user.update({
					where: { id: receiverId },
					data: { hasNotification: true }
				})
			]);
		} catch (error) {
			if (
				error instanceof Prisma.PrismaClientKnownRequestError &&
				error.code === "P2002"
			)
				throw new ConflictException({
					code: "request_exist",
					message: "A friend request already exists"
				});
			throw error;
		}
		return { message: "send request succesfully" };
	}

	async getFriendRequest(id: string, page: number) {
		if (page <= 0) throw new BadRequestException({ code: "invalid_queries", message: "Validation failed (must be greater than 0)" });
		const n = 12;
		await this.prisma.user.update({ where: { id }, data: { hasNotification: false } });
		const where = {
			OR: [
				{ senderId: id },
				{ receiverId: id }
			]
		};
		const data = await this.prisma.friendRequest.findMany({
			where,
			select: {
				id: true,
				sender: { select: { id: true, username: true, fullname: true, avatar: true } },
				receiver: { select: { id: true, username: true, fullname: true, avatar: true } }
			},
			skip: n * (page - 1),
			take: n,
		});
		data.sort((a, b) => {
			return Number(b.receiver.id === id) - Number(a.receiver.id === id);
		});

		return { data };
	}

	async numberfriendReqs(id: string) {
		const total = await this.prisma.friendRequest.count({
			where: {
				OR: [
					{ senderId: id },
					{ receiverId: id }
				]
			}
		});
		return { total };
	}

	async acceptFriend(id: string, currentID: string) {
		const r = await this.prisma.friendRequest.findUnique({ where: { id } });

		if (!r) throw new NotFoundException({ code: ErrorCode.NOT_FOUND, message: "Friend request not found" });
		if (r.receiverId !== currentID) throw new ForbiddenException("You can't accept this request")

		const pairKey = [r.senderId, currentID].sort().join(":");

		try {
			await this.prisma.$transaction([
				this.prisma.friendRequest.delete({ where: { id } }),
				this.prisma.friends.create({ data: { user1Id: r.senderId, user2Id: currentID, pairKey } }),
			]);
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") throw new ConflictException({ code: "request_exist", message: "You are already friends" });
				if (error.code === "P2025") throw new NotFoundException({ code: ErrorCode.NOT_FOUND, message: "Friend request no longer exists" });
			}

			throw error;
		}
		const senderName = (await this.prisma.user.findUnique({ where: { id: r.senderId } }))?.username;
		const receiverName = (await this.prisma.user.findUnique({ where: { id: currentID } }))?.username;

		await this.activity.createActivityLog(Actions.ACCEPT_FRIEND, `You are now friends with @${senderName}`, currentID)
		await this.activity.createActivityLog(Actions.ACCEPT_FRIEND, `You are now friends with @${receiverName}`, r.senderId)

		return { message: "friend request accepted" };
	}

	async rejectFriend(id: string, currentID: string) {
		const r = await this.prisma.friendRequest.findMany({ where: { id } });

		if (!r.length) throw new NotFoundException({ code: ErrorCode.NOT_FOUND, message: "Friend request not found" });
		if (r[0].receiverId !== currentID) throw new ForbiddenException("You can't reject this request")

		await this.prisma.friendRequest.delete({ where: { id } });

		return { message: "friend request rejected" };
	}
}
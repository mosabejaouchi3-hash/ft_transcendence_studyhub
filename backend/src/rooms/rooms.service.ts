import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreatRoomDto } from "./dto/rooms.dto.js";
import { Actions, ChatType } from "../generated/prisma/enums.js";
import { FilesService } from "../files/files.service.js";
import { UpdateRoomDto } from "./dto/rooms.dto.js";
import { EditsPaginationDto } from "../notes/dtos/notes.dto.js";
import { ActivityLogsService } from "../activityLogs/activityLogs.service.js";
import { Prisma } from "../generated/prisma/client.js";


@Injectable()
export class CreatRoomService {
	constructor(
		private prisma: PrismaService,
		private readonly filesService: FilesService,
		private readonly activity: ActivityLogsService,
	) { }

	async creatroom(userId: string, dto: CreatRoomDto) {
		const room = await this.prisma.room.create({
			data: {
				name: dto.name,
				description: dto.description,
				category: dto.category,
				owner: { connect: { id: userId } },
				note: {
					create: {
						content: [
							{
								type: "paragraph",
								content:
									"No notes added yet, try click on edit notes to add some",
							},
							{ type: "paragraph", content: [] },
						],
					},
				},
				chat: {
					create: {
						type: ChatType.ROOM,
					},
				},
				members: {
					create: {
						userId: userId,
						isJoined: true,
					},
				},
			},
			include: {
				chat: true,
				note: true,
				members: true,
			},
		});
		this.activity.createActivityLog(
			Actions.CREATE_ROOM,
			`You created this room: ${dto.name}`,
			userId,
		);
		await this.prisma.chatParticipant.create({
			data: {
				chatId: room.chatId,
				userId: userId,
			},
		});

		return room;
	}

	async joinRoom(roomId: string, userId: string, retry: number = 3) {
		while (true) {
			try {
				return await this.prisma.$transaction(async tx => {
					const memberSelect =
					{
						userId: true,
						isJoined: true,
						room: { select: { chatId: true } },
					};
					const max = await tx.room.findUnique({
						where: { id: roomId },
						select: {
							name: true,
							maxMembers: true,
							_count: {
								select: { members: { where: { isJoined: true } } },
							},
						},
					});
					if (!max) throw new NotFoundException("Room not found");
					if (max._count.members >= max.maxMembers)
						throw new ForbiddenException({
							message: "Room Is Full",
							code: "ROOM_IS_FULL",
						});

					const data = await tx.members.create({
						data: {
							roomId,
							userId,
							isJoined: true,
						},
						select: memberSelect,
					});
					await tx.chatParticipant.create({
						data: {
							chatId: data.room.chatId,
							userId: userId,
						},
					});
					await tx.activityLogs.create({
						data: {
							action: Actions.JOIN_ROOM,
							message: `You joined this room: ${max.name}`,
							userID: userId,
						},
					});
					return data;
				}, { isolationLevel: "Serializable" })

			}
			catch (error) {
				if (
					error instanceof Prisma.PrismaClientKnownRequestError &&
					error.code === "P2034" &&
					retry > 0
				) {
					retry--;

					await new Promise(resolve => setTimeout(resolve, 25));

					continue;
				}

				throw error;
			}
		}
	}

	async getAllRoomsByQuery(
		userId: string,
		q: string | undefined,
		page: number,
	) {
		if (!q) return [];
		if (page <= 0)
			throw new BadRequestException({
				code: "invalid_queries",
				message: "Validation failed (must be greater than 0)",
			});
		if (typeof q !== "string")
			throw new BadRequestException({
				code: "invalid_queries",
				message: "Search query must be a string",
			});
		const n = 6;
		q = q
			.replaceAll("\\", "\\\\")
			.replaceAll("%", "\\%")
			.replaceAll("_", "\\_");

		const match = { contains: q, mode: "insensitive" as const };
		const skip = (page - 1) * n;
		const joined = {
			name: match,
			members: { some: { userId, isJoined: true } },
		};
		const notJoined = {
			name: match,
			members: { none: { userId, isJoined: true } },
		};
		const count = await this.prisma.room.count({ where: joined });
		const first = await this.prisma.room.findMany({
			where: joined,
			include: {
				members: {
					where: {
						isJoined: true,
						userId: userId,
					},
					select: {
						isJoined: true,
						userId: true,
					},
				},
				_count: {
					select: {
						members: {
							where: {
								isJoined: true,
							},
						},
					},
				},
			},
			orderBy: { id: "asc" },
			skip,
			take: n,
		});
		const rest = await this.prisma.room.findMany({
			where: notJoined,
			include: {
				members: {
					where: {
						isJoined: true,
						userId: userId,
					},
					select: {
						isJoined: true,
						userId: true,
					},
				},
				_count: {
					select: {
						members: {
							where: {
								isJoined: true,
							},
						},
					},
				},
			},
			orderBy: { id: "asc" },
			skip: Math.max(0, skip - count),
			take: n - first.length,
		});

		const data = [
			...first.map((room) => ({ ...room, isOwner: room.ownerId === userId })),
			...rest.map((room) => ({ ...room, isOwner: room.ownerId === userId })),
		];
		const total = await this.prisma.room.count({ where: { name: match } });

		return { data, total };
	}

	async getJoinedRooms(userId: string, page: number) {
		if (page <= 0)
			throw new BadRequestException({
				code: "invalid_queries",
				message: "Validation failed (must be greater than 0)",
			});
		const n = 6;
		const skip = (page - 1) * n;
		const joined = {
			members: { some: { userId, isJoined: true } },
		};
		const res = await this.prisma.room.findMany({
			where: joined,
			include: {
				members: {
					where: {
						isJoined: true,
						userId: userId,
					},
					select: {
						isJoined: true,
						userId: true,
					},
				},
				_count: {
					select: {
						members: {
							where: {
								isJoined: true,
							},
						},
					},
				},
			},
			orderBy: { createdAt: "desc" },
			skip,
			take: n,
		});
		const total = await this.prisma.room.count({ where: joined });
		const data = [
			...res.map((room) => ({ ...room, isOwner: room.ownerId === userId })),
		];
		return { data, total };
	}

	async getMyRooms(userId: string, page: number) {
		if (page <= 0)
			throw new BadRequestException({
				code: "invalid_queries",
				message: "Validation failed (must be greater than 0)",
			});
		const n = 6;
		const skip = (page - 1) * n;
		const res = await this.prisma.room.findMany({
			where: { ownerId: userId },
			include: {
				members: {
					where: {
						isJoined: true,
						userId: userId,
					},
					select: {
						isJoined: true,
						userId: true,
					},
				},
				_count: {
					select: {
						members: {
							where: {
								isJoined: true,
							},
						},
					},
				},
			},
			orderBy: { createdAt: "desc" },
			skip,
			take: n,
		});
		const total = await this.prisma.room.count({ where: { ownerId: userId } });
		const data = [
			...res.map((room) => ({ ...room, isOwner: room.ownerId === userId })),
		];
		return { data, total };
	}

	async suggestions(userId: string) {
		const notJoined = { members: { none: { userId } } };
		const count = await this.prisma.room.count({ where: notJoined });
		const skip = Math.floor(Math.random() * Math.max(1, count - 6 + 1));
		const data = await this.prisma.room.findMany({
			where: notJoined,
			include: {
				members: {
					where: {
						isJoined: true,
						userId: userId,
					},
					select: {
						isJoined: true,
						userId: true,
					},
				},
				_count: {
					select: {
						members: {
							where: {
								isJoined: true,
							},
						},
					},
				},
			},
			orderBy: { id: "asc" },
			take: 6,
			skip
		})
		return { data };
	}

	async getRoomInfo(roomId: string, userId: string) {
		if (!roomId) return Error;
		const data = await this.prisma.room.findUnique({
			where: {
				id: roomId,
				members: {
					some: { userId },
				},
			},
			select: {
				id: true,
				name: true,
				description: true,
				category: true,
				chatId: true,
				ownerId: true,
			},
		});

		if (!data) throw new ForbiddenException("you are not member in this room");

		return data;
	}

	async deleteroom(id: string, userId: string) {
		const room = await this.prisma.room.findUnique({ where: { id } });
		if (!room) throw new NotFoundException("Room not found");
		if (room.ownerId != userId)
			throw new ForbiddenException({
				message: "Only the room owner can delete this room",
				code: "NOT_ROOM_OWNER",
			});

		const storageKeys = await this.filesService.getRoomFileStorageKeys(id);
		const deletedRoom = await this.prisma.room.delete({ where: { id }, select: { chatId: true } });

		await this.prisma.chat.delete({
			where: {
				id: room.chatId,
			},
		});

		await this.filesService.removePhysicalFiles(storageKeys);
		return deletedRoom;
	}

	async leaveRoom(roomId: string, userId: string, retry: number = 3) {
		while (true) {
			try {
				return await this.prisma.$transaction(async tx => {
					const existing = await tx.members.findFirst({
						where: { roomId, userId, isJoined: true },
						include: {
							room: {
								select: {
									ownerId: true,
									chatId: true
								}
							}
						}
					});

					if (!existing)
						throw new BadRequestException("User is not a member of this room");

					if (existing.room.ownerId == userId) {
						const nextOwner = await tx.members.findFirst({
							where: { roomId, isJoined: true, userId: { not: userId } },
							orderBy: { joinedAt: "asc" },
							select: { userId: true }
						});

						if (!nextOwner) throw new ForbiddenException({ code: "CANT_LEAVE" });

						await tx.room.update({
							where: { id: roomId },
							data: { ownerId: nextOwner.userId },
						});
					}

					const dataDelete = await tx.members.delete({
						where: { id: existing.id },
						select: {
							room: {
								select: {
									chatId: true,
								},
							},
							userId: true,
						},
					});

					await tx.chatParticipant.deleteMany({
						where: {
							userId: userId,
							chatId: dataDelete.room.chatId,
						},
					});

					return { ...dataDelete, isJoined: false };

				}, { isolationLevel: "Serializable" })
			} catch (error) {
				if (
					error instanceof Prisma.PrismaClientKnownRequestError &&
					error.code === "P2034" &&
					retry > 0
				) {
					retry--;

					await new Promise(resolve => setTimeout(resolve, 25));

					continue;
				}

				throw error;
			}
		}
	}

	async getUserJoinedChatIds(userId: string) {
		const data = await this.prisma.room.findMany({
			where: {
				members: {
					some: {
						userId: userId,
						isJoined: true,
					},
				},
			},
			select: {
				chatId: true,
			},
		});
		return data.map((data) => data.chatId);
	}

	async updateRoomData(roomId: string, userId: string, dto: UpdateRoomDto) {
		const room = await this.prisma.room.findUnique({ where: { id: roomId } });
		if (!room) throw new BadRequestException("Room not found");
		if (room.ownerId != userId)
			throw new ForbiddenException({
				message: "Only the room owner can update this room",
				code: "OWNER_CAN_UPDTAE",
			});
		return this.prisma.room.update({
			where: { id: room.id },
			data: dto,
		});
	}

	async getRoomMembers(
		query: EditsPaginationDto,
		roomId: string,
		userId: string,
	) {
		const { cursor, limit } = query;

		const room = await this.prisma.room.findUnique({
			where: {
				id: roomId,
				members: {
					some: { userId },
				},
			},
			select: {
				ownerId: true,
				members: {
					take: limit + 1,
					...(cursor && { cursor: { id: cursor }, skip: 1 }),
					select: {
						id: true,
						user: {
							select: {
								id: true,
								fullname: true,
								username: true,
								email: true,
								avatar: true,
							},
						},
					},
				},
			},
		});

		if (!room)
			throw new ForbiddenException("Room not found or you are not a member");

		const hasMore = room.members.length > limit;
		if (hasMore) room.members.pop();

		return {
			ownerId: room.ownerId,
			data: room.members.map((m) => m.user),
			nextCursor: hasMore ? room.members[room.members.length - 1].id : null,
			hasMore,
		};
	}
}

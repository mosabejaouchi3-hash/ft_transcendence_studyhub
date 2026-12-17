import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	Logger,
	NotFoundException,
	UnauthorizedException,
	UnsupportedMediaTypeException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { Role } from "../generated/prisma/enums.js";
import * as argon2 from "argon2";
import { ErrorCode } from "../common/types.js";
import { CreateUserDto, PaginationDto, StrictPasswordDto, UpdatePasswordDto, UpdateUserDto } from "./dtos/user.dto.js";
import { UserProfileResDto, UserResDto, UsersListResDto } from "./dtos/response.dto.js";
import { MessageResDto } from "../common/response.dto.js";
import { fileTypeFromBuffer } from "file-type";
import { join, basename } from "node:path";
import { randomUUID } from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import { Prisma } from "../generated/prisma/client.js";
import { FriendReqService } from "../friendReq/friendReq.service.js";
import { FilesService } from "../files/files.service.js";

@Injectable()
export class UsersService {
	private readonly logger = new Logger(UsersService.name);
	constructor(
		private readonly prisma: PrismaService,
		private readonly Friend: FriendReqService,
		private readonly filesService: FilesService,
	) { }

	async create(data: CreateUserDto) {
		try {
			return await this.prisma.user.create({ data });
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")
				throw new ConflictException("Username or Email already exists");

			throw error;
		}
	}

	async findAll(query: PaginationDto, role: Role = Role.USER): Promise<UsersListResDto> {
		const { cursor, limit, username } = query

		let searchParam = "";
		if (username)
			searchParam = username.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");

		const users = await this.prisma.user.findMany({
			where: { role, ...(searchParam && { username: { contains: searchParam, mode: 'insensitive' } }) },
			take: limit + 1,
			...(cursor && { cursor: { id: cursor }, skip: 1 })
		})

		const hasMore = users.length > limit;
		if (hasMore) users.pop();

		return {
			data: users,
			nextCursor: hasMore ? users[users.length - 1].id : null,
			hasMore,
		};
	}

	async findById(id: string): Promise<UserResDto> {
		const user = await this.prisma.user.findUnique({
			where: { id },
			select: {
				id: true,
				fullname: true,
				username: true,
				email: true,
				password: true,
				bio: true,
				avatar: true,
				role: true,
				isBlocked: true,
				createdAt: true,
				hasNotification: true
			},
		});

		if (!user) throw new NotFoundException("User not found");

		const { password, ...userData } = user;

		return { ...userData, hasPassword: !!password };
	}

	async findProfileByUsername(id: string, username: string): Promise<UserProfileResDto> {
		const user = await this.prisma.user.findUnique({
			where: { username },
			select: {
				id: true,
				fullname: true,
				username: true,
				email: true,
				bio: true,
				avatar: true,
				createdAt: true,
			},
		});

		if (!user) throw new NotFoundException("User not found");

		const isfriend = await this.Friend.countFriends(user.id, id);
		const state = await this.Friend.countFriendRequest(user.id, id);

		let friendState;
		if (isfriend)
			friendState = 'FRIEND';
		else if (state)
			friendState = 'PANDING';
		else
			friendState = 'SEND';

		return { ...user, friendState };
	}

	async findByGoogleId(googleId: string) {
		return this.prisma.user.findUnique({
			where: { googleId },
			omit: { password: true },
		});
	}

	async findByIdToAuth(id: string) {
		return this.prisma.user.findUnique({
			where: { id },
			select: { role: true, isBlocked: true },
		});
	}

	async findByUsernameOrEmail(username?: string, email?: string) {
		const OR = [...(username ? [{ username }] : []), ...(email ? [{ email }] : [])];

		if (OR.length === 0) return null;

		return this.prisma.user.findFirst({
			where: { OR },
			omit: { password: true },
		});
	}

	async findByEmail(email: string) {
		return this.prisma.user.findUnique({
			where: { email },
			omit: { password: true },
		});
	}

	async findByEmailWithPassword(email: string) {
		return this.prisma.user.findUnique({
			where: { email },
			omit: { password: false },
		});
	}

	async updateGoogleId(id: string, googleId: string) {
		try {
			return await this.prisma.user.update({
				where: { id },
				data: { googleId },
				omit: { password: true },
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") throw new ConflictException("Google account is already linked");
				if (error.code === "P2025") throw new NotFoundException("User not found");
			}

			throw error;
		}
	}

	async updateData(id: string, updateUserDto: UpdateUserDto): Promise<MessageResDto> {
		if (Object.keys(updateUserDto).length === 0) return { message: "No changes provided" };

		try {
			const OR = [
				...(updateUserDto.username ? [{ username: updateUserDto.username }] : []),
				...(updateUserDto.email ? [{ email: updateUserDto.email }] : []),
			];

			const user = OR.length
				? await this.prisma.user.findFirst({
					where: {
						OR: [
							...(updateUserDto.username ? [{ username: updateUserDto.username }] : []),
							...(updateUserDto.email ? [{ email: updateUserDto.email }] : []),
						],
						id: { not: id },
					},
					omit: { password: true },
				})
				: null;

			if (user) {
				if (updateUserDto.username === user.username)
					throw new ConflictException({ code: ErrorCode.USERNAME_EXISTS, message: "Username already exists" });

				throw new ConflictException({ code: ErrorCode.EMAIL_EXISTS, message: "Email already exists" });
			}

			await this.prisma.user.update({ data: updateUserDto, where: { id } });
			return { message: "Profile updated successfully" };
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") throw new ConflictException("Username or Email already exists");
				if (error.code === "P2025") throw new NotFoundException("User not found");
			}

			throw error;
		}
	}

	async updatePassword(id: string, updatePasswordDto: UpdatePasswordDto): Promise<MessageResDto> {
		if (updatePasswordDto.password === updatePasswordDto.newPassword)
			throw new BadRequestException("New password must be different from the current password");

		const user = await this.prisma.user.findUnique({
			where: { id },
			omit: { password: false },
		});

		if (!user) throw new NotFoundException("User not found");

		if (!user.password) throw new BadRequestException("Please set password first");

		const valid = await argon2.verify(user.password, updatePasswordDto.password);
		if (!valid) throw new UnauthorizedException("Wrong current password");

		const hashedPassword = await argon2.hash(updatePasswordDto.newPassword, { type: argon2.argon2id });

		try {
			await this.prisma.user.update({
				where: { id, password: user.password },
				data: { password: hashedPassword },
			});
			return { message: "Password Updated" };
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")
				throw new NotFoundException("User not found");

			throw error;
		}
	}

	async setPassword(id: string, strictPasswordDto: StrictPasswordDto): Promise<MessageResDto> {
		const user = await this.prisma.user.findUnique({
			where: { id },
			omit: { password: false },
		});

		if (!user) throw new NotFoundException("User not found");

		if (user.password) throw new BadRequestException("you can't set existing password");

		const hashedPassword = await argon2.hash(strictPasswordDto.password, { type: argon2.argon2id });

		try {
			await this.prisma.user.update({
				where: { id, password: null },
				data: { password: hashedPassword },
			});
			return { message: "Password setted" };
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")
				throw new NotFoundException("User not found");

			throw error;
		}
	}

	async updateRole(id: string, role: Role): Promise<MessageResDto> {
		try {
			await this.prisma.user.update({
				where: { id, role: { not: "OWNER" } },
				data: { role },
			});

			return { message: "Role Updated" };
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")
				throw new NotFoundException("User not found");

			throw error;
		}
	}

	async updateState(currentRole: Role, id: string, isBlocked: boolean): Promise<MessageResDto> {
		const user = await this.findById(id);

		if (user.isBlocked === isBlocked)
			throw new ConflictException(isBlocked ? "User already blocked" : "User already not blocked");

		if (user.role === Role.OWNER || (currentRole !== Role.OWNER && user.role === Role.ADMIN))
			throw new ForbiddenException("You don't have permission to block this user");

		try {
			await this.prisma.user.update({
				data: { isBlocked },
				where: { id },
			});

			return {
				message: isBlocked ? "User blocked" : "User unblocked",
			};
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025")
				throw new NotFoundException("User not found");

			throw error;
		}
	}

	async remove(id: string): Promise<MessageResDto> {
		let avatar;
		let roomKeys;

		const storageKeys = await this.filesService.getUserFileStorageKeys(id);

		try {
			const result = await this.prisma.$transaction(async tx => {
				const currentRooms = await tx.room.findMany({
					where: { ownerId: id },
					select: { id: true, chatId: true }
				})


				const roomIds = currentRooms.map((room) => room.id);
				const chatIds = currentRooms.map((room) => room.chatId);

				const roomFiles = roomIds.length
					? await tx.roomFile.findMany({
						where: { roomId: { in: roomIds } },
						select: { storageKey: true },
					})
					:
					[];

				const keys = roomFiles.map((file) => file.storageKey);

				const user = await tx.user.delete({
					where: { id, role: { not: "OWNER" } },
					select: { avatar: true }
				})

				if (chatIds.length > 0)
					await tx.chat.deleteMany({ where: { id: { in: chatIds } } });

				return {
					avatar: user.avatar,
					roomKeys: keys,
				};
			},
				{ isolationLevel: "Serializable" }
			)

			avatar = result.avatar;
			roomKeys = result.roomKeys;
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
				throw new NotFoundException("User not found");
			}
			throw error;
		}

		await this.filesService.removePhysicalFiles([...new Set([...roomKeys, ...storageKeys])]);

		if (avatar !== "/avatars/default-avatar.png") {
			const avatarPath = join(process.cwd(), "uploads", "avatars", basename(avatar));
			try {
				await unlink(avatarPath);
			} catch (error) {
				this.logger.error(`Failed to delete avatar: ${basename(avatar)}`, error);
			}
		}



		return { message: "User deleted" };
	}

	async getUsersByQuery(q: string | undefined, page: number, id: string) {
		if (!q) return [];
		if (page <= 0) throw new BadRequestException({ code: "invalid_queries", message: "Validation failed (must be greater than 0)" })
		if (typeof q !== 'string') throw new BadRequestException({ code: "invalid_queries", message: "Search query must be a string" })

		const me = await this.prisma.user.findUnique({ where: { id }, select: { role: true } });
		const n = 12;
		q = q.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
		const data = await this.prisma.user.findMany({
			where: {
				id: { not: id },
				role: me?.role === "USER" ? "USER" : { in: ["USER", "ADMIN"] },
				username: { contains: q, mode: "insensitive" }
			},
			select: {
				id: true,
				username: true,
				fullname: true,
				avatar: true,
				sentRequests: { where: { receiverId: id }, select: { id: true } },
				receivedRequests: { where: { senderId: id }, select: { id: true } },
				user1: { where: { user2Id: id }, select: { id: true } },
				user2: { where: { user1Id: id }, select: { id: true } }
			},
			skip: n * (page - 1),
			take: n,
		});
		return { data };
	}

	async numberOfUsersByQuery(q: string | undefined, id: string) {
		if (!q) return 0;
		if (typeof q !== 'string') throw new BadRequestException({ code: "invalid_queries", message: "Search query must be a string" })

		q = q.replaceAll("\\", "\\\\").replaceAll("%", "\\%").replaceAll("_", "\\_");
		const me = await this.prisma.user.findUnique({ where: { id }, select: { role: true } });
		const total = await this.prisma.user.count({
			where: {
				id: { not: id },
				role: me?.role === "USER" ? "USER" : { in: ["USER", "ADMIN"] },
				username: { contains: q, mode: "insensitive" }
			},
		});
		return { total };
	}

	private async replaceAvatar(userId: string, previousAvatar: string, newAvatarUrl: string) {
		try {
			await this.prisma.user.update({
				where: {
					id: userId,
					avatar: previousAvatar,
				},
				data: { avatar: newAvatarUrl },
			});
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
				const user = await this.prisma.user.findUnique({
					where: { id: userId },
					select: { id: true },
				});
				if (!user) throw new NotFoundException("User not found");
				throw new ConflictException("Avatar update conflict");
			}
			throw error;
		}
		if (previousAvatar !== "/avatars/default-avatar.png") {
			const avatarPath = join(process.cwd(), "uploads", "avatars", basename(previousAvatar));
			try {
				await unlink(avatarPath);
			} catch (cleanupError) {
				this.logger.error(`Failed to delete previous avatar: ${basename(previousAvatar)}`, cleanupError);
			}
		}
	}

	async uploadAvatarBy(avatar: Express.Multer.File, userId: string) {
		const avatarData = await fileTypeFromBuffer(avatar.buffer);
		if (avatarData === undefined)
			throw new UnsupportedMediaTypeException("Unable to identify the uploaded file format");
		if (avatarData.mime != "image/png" && avatarData.mime != "image/jpeg" && avatarData.mime != "image/webp")
			throw new UnsupportedMediaTypeException("Unsupported image format");
		const avatarName = `${randomUUID()}.${avatarData.ext}`;
		const avatarPath = join(process.cwd(), "uploads", "avatars", avatarName);
		const user = await this.findById(userId);

		const previousAvatar = user.avatar;
		await writeFile(avatarPath, avatar.buffer, { flag: "wx" });

		const avatarUrl = `/avatars/${avatarName}`;
		try {
			await this.replaceAvatar(userId, previousAvatar, avatarUrl);
		} catch (error) {
			try {
				await unlink(avatarPath);
			} catch (cleanupError) {
				this.logger.error(`Failed to delete uploaded avatar: ${avatarName}`, cleanupError);
			}
			throw error;
		}
		return { avatarUrl };
	}

	async resetAvatarBy(userId: string) {
		const defaultAvatarUrl = `/avatars/default-avatar.png`;
		const user = await this.findById(userId);
		const avatar = user.avatar;
		await this.replaceAvatar(userId, avatar, defaultAvatarUrl);
		return { defaultAvatarUrl };
	}

	async suggestions(userId: string) {
		const me = await this.prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
		const count = await this.prisma.user.count({
			where: {
				id: { not: userId },
				role: me?.role === "USER" ? "USER" : { in: ["USER", "ADMIN"] },
				user1: { none: { user2Id: userId } },
				user2: { none: { user1Id: userId } },
				sentRequests: { none: { receiverId: userId } },
				receivedRequests: { none: { senderId: userId } },
			}
		});
		const skip = Math.floor(Math.random() * Math.max(1, count - 10 + 1));
		const data = await this.prisma.user.findMany({
			where: {
				id: { not: userId },
				role: me?.role === "USER" ? "USER" : { in: ["USER", "ADMIN"] },
				user1: { none: { user2Id: userId } },
				user2: { none: { user1Id: userId } },
				sentRequests: { none: { receiverId: userId } },
				receivedRequests: { none: { senderId: userId } },
			},
			take: 10,
			skip,
			orderBy: {
				id: 'asc',
			},
			select: {
				id: true,
				username: true,
				fullname: true,
				avatar: true,
				sentRequests: { where: { receiverId: userId }, select: { id: true } },
				receivedRequests: { where: { senderId: userId }, select: { id: true } },
				user1: { where: { user2Id: userId }, select: { id: true } },
				user2: { where: { user1Id: userId }, select: { id: true } }
			},
		})
		return { data };
	}
}

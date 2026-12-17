import { ConnectedSocket,
	MessageBody,
	SubscribeMessage,
	WebSocketGateway,
	WebSocketServer,
	OnGatewayInit,
	OnGatewayConnection,
	OnGatewayDisconnect,
	} from '@nestjs/websockets';
import { Socket, Server } from 'socket.io';
import { MessagesService } from './chat.service.js'
import { CHAT_EVENTS, SocketErrorCode, UnreadUpdatePayload } from './types.js';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt'
import { UsersService } from '../users/users.service.js'
import { ForbiddenException, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtPayload } from '../common/types.js';
import { parseCookie } from 'cookie'
import { CreateChat } from './chat.dto.js';
import { Role } from '../generated/prisma/enums.js'
import { FriendReqService } from '../friendReq/friendReq.service.js'
import { StatusService } from '../statusUser/status.service.js';
import { CreatRoomService } from '../rooms/rooms.service.js';
import { DashboardService } from '../dashboard/dashboard.service.js';

interface ISocket extends Socket {
	data: {
		userId: string;
		userName?: string;
		connectedAt: Date;
		currentChatId?: string;
		role: Role;
	};
}


@WebSocketGateway({
	cors: {
		origin: true,
		credentials: true,
	},
	transports: ['polling', 'websocket'],
})
export class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{

	constructor(
		private readonly messagesService: MessagesService,
		private readonly jwtService: JwtService,
		private readonly usersService: UsersService,
		private readonly configService: ConfigService,
		private readonly friendReqService: FriendReqService,
		private readonly statusService: StatusService,
		private readonly creatRoomService: CreatRoomService,
		private readonly logtime: DashboardService,
	) { }

	@WebSocketServer()
	server: Server;

	private readonly logger = new Logger(ChatGateway.name);

	private async authenticateSocket(
		client: ISocket
	): Promise<void> {

		const cookieString =
			client.handshake.headers.cookie ?? "";

		const cookies = parseCookie(cookieString);
		const token = cookies['token'];

		if (!token) {
			throw new UnauthorizedException(
				"Missing token"
			);
		}

		const secret =
			this.configService.getOrThrow<string>(
				"JWT_SECRET"
			);

		let payload: JwtPayload;

		try {
			payload = await this.jwtService
				.verifyAsync<JwtPayload>(
					token,
					{ secret }
				);
		} catch (error) {

			if (
				error instanceof Error &&
				[
					"TokenExpiredError",
					"JsonWebTokenError",
					"NotBeforeError"
				].includes(error.name)
			) {
				throw new UnauthorizedException(
					"Invalid token"
				);
			}

			throw error;
		}

		const user =
			await this.usersService.findByIdToAuth(
				payload.id
			);

		if (!user) {
			throw new UnauthorizedException(
				"Account no longer exists"
			);
		}

		if (user.isBlocked) {
			throw new ForbiddenException(
				"Account blocked"
			);
		}

		client.data.userId = payload.id;
		client.data.role = user.role;
	}


	afterInit(server: Server) {

		server.use(async (client, next) => {

			try {
				await this.authenticateSocket(
					client as ISocket
				);

				next();

			} catch (error) {

				let code: SocketErrorCode =
					"SERVER_ERROR";

				if (
					error instanceof UnauthorizedException
				) {
					code = "UNAUTHORIZED";

				} else if (
					error instanceof ForbiddenException
				) {
					code = "USER_BLOCKED";
				}

				this.logger.warn(
					`Socket ${client.id}: ${code}`
				);

				const socketError = Object.assign(
					new Error("Connection rejected"),
					{
						data: { code }
					}
				);

				next(socketError);
			}
		});
	}

	async handleDisconnect(client: ISocket) {

			if (this.statusService.activeUsers.get(client.data.userId)?.has(client.id))
			{
				const userId = client.data.userId;
				const connectedAt = client.data.connectedAt;

				if (this.statusService.activeUsers.get(userId)?.size === 1)
				{
					const leftedAt = new Date();

					this.statusService.activeUsers.delete(userId);
					this.server.emit(CHAT_EVENTS.PRESENCE_UPDATE, {
						userId: userId,
						status: false,
					});

					try {
						await this.logtime.calculeHours(connectedAt, leftedAt, userId);
					}
					catch (error)
					{
						this.logger.error(
							`Logtime not saved for user ${userId}`,
							error
						);
					}
				}
				else
				{
					this.statusService.activeUsers.get(userId)?.delete(client.id);
					if (connectedAt !== undefined)
					{
						const socketId = this.statusService.activeUsers.get(userId)?.values().next().value;
						if (socketId)
						{
							this.updateConnectAt(connectedAt, this.server.sockets.sockets.get(socketId));
						}
					}
				}
			}
	}

	updateConnectAt(connectedAt: Date, client?: ISocket) {
		if (client)
			client.data.connectedAt = connectedAt;
	}

	handleStatusUsers(client: ISocket)
	{

		if (this.statusService.activeUsers.has(client.data.userId))
		{
			this.statusService.activeUsers.get(client.data.userId)?.add(client.id);
		}
		else
		{
			this.statusService.activeUsers.set(client.data.userId, new Set([client.id]));
			this.server.emit(CHAT_EVENTS.PRESENCE_UPDATE, {
					userId: client.data.userId,
					status: true,
				});
			client.data.connectedAt = new Date();
		}

	}

	async handleConnection(client: ISocket): Promise<void> {

		try {

			const chatIds = await this.creatRoomService.getUserJoinedChatIds(client.data.userId);

			if (!client.connected)
				return ;

			chatIds.forEach((chatId) => {
				client.join(chatId);
			});

			if (!client.connected)
				return ;

			this.handleStatusUsers(client);
		}
		catch {
			this.logger.warn(`Socket ${client.id}: Authentication faild`);
			client.disconnect(true);
		}
	}

	@SubscribeMessage(CHAT_EVENTS.ROOM_JOIN)
	async joinRoom(
		@ConnectedSocket() client: ISocket,
		@MessageBody() chatId: string
	) {
		try {
			const access = await this.messagesService.validateParticipant(
				client.data.userId,
				chatId
			);

			if (!access) {
				return {
					status: 'error',
					message: 'Not have access to this room'
				};
			}
			if (!client.rooms.has(chatId)) {
				this.statusService.activeUsers.get(client.data.userId)?.forEach((id) => {
					this.server.to(id).socketsJoin(chatId);
				}); 
			}

			return { status: 'ok' };

		} catch (error) {
			this.logger.error('Failed to join room', error);

			return {
				status: 'error',
				message: 'Failed to join room'
			};
		}
	}


	@SubscribeMessage(CHAT_EVENTS.ROOM_LEAVE)
	async leaveRoom(
		@ConnectedSocket() client: ISocket,
		@MessageBody() chatId: string,
	) {
		try {

				this.statusService.activeUsers.get(client.data.userId)?.forEach(async (clientId) => {
				this.server.in(clientId).socketsLeave(chatId);
			});

			return { status: 'ok' };

		} catch (error) {
			this.logger.error('Failed to leave room', error);

			return {
				status: 'error',
				message: 'Failed to leave room'
			};
		}
	}

	async saveMessage(client: ISocket, createChat :CreateChat)
	{

		try {

			const access = await this.messagesService.validateParticipant(client.data.userId, createChat.chatId);

			if (!access)
			{
				return {status: 'error', message: 'Not Have a Access to This Chat'};
			}

			const userId = client.data.userId;


			if (!userId)
			{
				return {
					status: 'error',
					message: 'Unauthorized',
				};
			}

			const savedMessage = await this.messagesService.saveMessage(
				createChat.chatId,
				userId,
				createChat.text
			);

			return { status: 'sent', savedMessage };
		} catch {
			return {status: 'error', message: 'Failed to save message'};
		}
	}

	async handleSendMessageToFriend(
		client: ISocket,
		createChat: CreateChat
	) {
		try {
			if (!createChat.friendId) {
				return {
					status: 'error',
					message: 'Invalid friend id'
				};
			}

			const isFriend = await this.friendReqService.countFriends(
				client.data.userId,
				createChat.friendId
			);

			if (!isFriend) {
				return {
					status: 'error',
					message: "Not a friend, can't chat with you"
				};
			}

			const participants =
				await this.messagesService.getOtherParticipants(
					createChat.chatId,
					client.data.userId
				);

			if (
				participants.length !== 1 ||
				participants[0].userId !== createChat.friendId
			) {
				return {
					status: 'error',
					message: 'Invalid chat recipient'
				};
			}

			const message = await this.saveMessage(client, createChat);

			if (message.status !== 'sent')
				return message;

			try {
				const socketIds = this.statusService.activeUsers.get(
					createChat.friendId
				);

				socketIds?.forEach(socketId => {
					this.server.to(socketId).emit(
						CHAT_EVENTS.CHAT_MESSAGE,
						message
					);
				});

				const sockets = this.statusService.activeUsers.get(client.data.userId);

				for (const socketId of sockets ?? []) {
					if (socketId !== client.id) {
						this.server.to(socketId).emit(
							CHAT_EVENTS.CHAT_MESSAGE,
							message
						);
					}
				}


				await this.notifyUnreadUpdate(
					createChat.friendId,
					createChat.chatId,
					'DIRECT'
				);

			} catch (error) {
				this.logger.error(
					'Failed to deliver direct message or notification',
					error
				);
			}

			return message;

		} catch (error) {
			this.logger.error(
				'Failed to send direct message',
				error
			);

			return {
				status: 'error',
				message: 'Failed to send message'
			};
		}
	}

	async handleSendMessageToRoom(
	client: ISocket,
	createChat: CreateChat
	) {
		try {
			if (!createChat.chatId) {
				return {
					status: 'error',
					message: 'Invalid chat id'
				};
			}

			if (!client.rooms.has(createChat.chatId)) {
				return {
					status: 'error',
					message: 'Unauthorized: client is not in room'
				};
			}

			const message = await this.saveMessage(client, createChat);

			if (message.status !== 'sent')
				return message;

			try {

				client.to(createChat.chatId).emit(
					CHAT_EVENTS.CHAT_MESSAGE,
					message
				);

				const participants =
					await this.messagesService.getOtherParticipants(
						createChat.chatId,
						client.data.userId
					);

				await Promise.all(
					participants.map(participant =>
						this.notifyUnreadUpdate(
							participant.userId,
							createChat.chatId,
							'ROOM'
						)
					)
				);

			} catch (error) {
				this.logger.error(
					'Failed to deliver room message or notifications',
					error
				);
			}

			return message;

		} catch (error) {
			this.logger.error(
				'Failed to send room message',
				error
			);

			return {
				status: 'error',
				message: 'Failed to send room message'
			};
		}
	}

	@SubscribeMessage(CHAT_EVENTS.CHAT_SEND)
	async sendMessage(
		@ConnectedSocket() client: ISocket,
		@MessageBody() data: {
			msg: string;
			chatId: string;
			friendId?: string;
		}
	) {
		try {
			if (
				!data ||
				typeof data.msg !== 'string' ||
				typeof data.chatId !== 'string' ||
				!data.chatId ||
				!data.msg.trim()
			) {
				return {
					status: 'error',
					message: 'Invalid message data'
				};
			}

			if (data.msg.length > 2000)
			{
				return {status: 'error', message: 'message to long'};
			}

			const messageData: CreateChat = {
				friendId: data.friendId,
				text: data.msg.trim(),
				roomId: '',
				chatId: data.chatId,
			};

			const type = await this.messagesService.typeOfChat(
				data.chatId
			);

			if (!type) {
				return {
					status: 'error',
					message: 'Chat not found'
				};
			}

			if (type.type === 'DIRECT') {
				return await this.handleSendMessageToFriend(
					client,
					messageData
				);
			}

			if (type.type === 'ROOM') {
				return await this.handleSendMessageToRoom(
					client,
					messageData
				);
			}

			return {
				status: 'error',
				message: 'Invalid chat type'
			};

		} catch (error) {
			this.logger.error(
				'Failed to handle CHAT_SEND event',
				error
			);

			return {
				status: 'error',
				message: 'Failed to send message'
			};
		}
	}

	async notifyUnreadUpdate(
		userId: string,
		chatId: string,
		chatType: 'DIRECT' | 'ROOM'
	): Promise<void> {

		const socketIds =
			this.statusService.activeUsers.get(userId);

		if (!socketIds?.size)
			return;

		const unreadCount =
			await this.messagesService.getUnreadCount(
				userId,
				chatId
			);


		const payload: UnreadUpdatePayload = {
			chatId,
			chatType,
			unreadCount,
		};

		for (const socketId of socketIds) {
			this.server.to(socketId).emit(
				CHAT_EVENTS.UNREAD_UPDATE,
				payload
			);
		}
	}

}

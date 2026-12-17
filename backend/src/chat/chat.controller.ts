import { Controller, Get, Post, Param, Query, BadRequestException, UnauthorizedException, ForbiddenException, Patch, Body } from "@nestjs/common";
import { MessagesService } from "./chat.service.js";
import { User } from "../auth/decorator/user.decorator.js";
import { FriendReqService } from '../friendReq/friendReq.service.js'

@Controller('/chats')
export class ChatController {

	constructor(readonly messagesService: MessagesService,
				readonly friendReqService: FriendReqService
	) { }

	@Get(':chatId/messages')
	async getChatHistory(
		@Param('chatId') chatId: string,
		@User('id') userId: string,
		@Query('limit') limit?: string,
		@Query('cursor') cursor?: string,
	) {
		if (
			limit !== undefined &&
			(
				typeof limit !== 'string' ||
				!/^[0-9]+$/.test(limit)
			)
		) {
			throw new BadRequestException(
				"Limit must be an integer"
			);
		}

		const take = limit === undefined ? 50 : Number(limit);

		if (
			!Number.isInteger(take) ||
			take < 1 ||
			take > 100
		) {
			throw new BadRequestException(
				"Limit must be between 1 and 100"
			);
		}

		const access =
			await this.messagesService.validateParticipant(
				userId,
				chatId
			);

		if (!access) {
			throw new ForbiddenException(
				'You do not have access to this chat'
			);
		}

		return await this.messagesService.getChatHistory(
			chatId,
			take,
			cursor
		);
	}
	
	@Post('direct/:targetUserId')
	async startDirectChat(
		@User('id') userId: string,
		@Param('targetUserId') targetUserId: string,
	) {
		if (!userId) {
			throw new UnauthorizedException();
		}

		if (userId === targetUserId) {
			throw new BadRequestException(
				"You can't have a conversation with yourself"
			);
		}

		const isFriend =
			await this.friendReqService.countFriends(
				userId,
				targetUserId
			);

		if (!isFriend) {
			throw new ForbiddenException(
				"You can only chat with friends"
			);
		}

		return this.messagesService.getOrCreateDirectChat(
			userId,
			targetUserId
		);
	}

	@Get('unread')
	async unreadMessages(@User('id') userId: string) {

		return this.messagesService.getAllUnreadCounts(userId);
	}

	@Patch('/:chatId/read')
	async markReadMessage(
		@User('id') userId: string,
		@Param('chatId') chatId: string,
		@Body('messageId') messageId: string
	) {

		const data = await this.messagesService.markAsRead(
			userId,
			chatId,
			messageId
		);

		const unreadCount =
			await this.messagesService.getUnreadCount(
				userId,
				chatId
			);

		return {
			status: 'ok',
			chatType: data.type,
			unreadCount: unreadCount
		};
	}

}
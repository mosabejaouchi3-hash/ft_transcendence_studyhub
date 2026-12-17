import { PrismaService } from '../prisma/prisma.service.js';
import { ChatType, Message } from '../generated/prisma/client.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ForbiddenException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';


@Injectable()
export class MessagesService
{
	constructor (private readonly prisma: PrismaService) { }

	
	async getOrCreateDirectChat(
		userOneId: string,
		userTwoId: string
	) {
			const pairKey = [userOneId, userTwoId]
				.sort()
				.join(':');

			const directChat = await this.prisma.chat.findUnique({
				where: { pairKey },
				select: { id: true }
			});

			if (directChat)
				return directChat;

			try {
				return await this.prisma.chat.create({
					data: {
						type: 'DIRECT',
						pairKey,
						participants: {
							create: [
								{ userId: userOneId },
								{ userId: userTwoId }
							]
						}
					},
					select: {
						id: true
					}
				});
			} catch (error) {

			if (
				error instanceof Prisma.PrismaClientKnownRequestError &&
				error.code === 'P2002'
			) {
				const existingChat =
					await this.prisma.chat.findUnique({
						where: { pairKey },
						select: { id: true }
					});

				if (existingChat)
					return existingChat;
			}

			throw error;
		}
	}	

	async getLastMessagesUsers(
		currentUserId: string,
		friendsIds: string[]
	) {
		const chats = await this.prisma.chat.findMany({
			where: {
				type: 'DIRECT',
				AND: [
					{
						participants: {
							some: {
								userId: currentUserId
							}
						}
					},
					{
						participants: {
							some: {
								userId: {
									in: friendsIds
								}
							}
						}
					}
				]
			},
			select: {
				id: true,
				lastMessage: true,
				participants: {
					select: {
						userId: true,
						lastReadAt: true,
						joinedAt: true,
					}
				}
			}
		});

		const conversations = [];

		for (const chat of chats) {
			const currentParticipant = chat.participants.find(
				participant => participant.userId === currentUserId
			);

			const friendParticipant = chat.participants.find(
				participant =>
					participant.userId !== currentUserId &&
					friendsIds.includes(participant.userId)
			);

			if (!currentParticipant || !friendParticipant)
				continue;

			const readFrom =
				currentParticipant.lastReadAt ??
				currentParticipant.joinedAt;

			const unreadCount = await this.prisma.message.count({
				where: {
					chatId: chat.id,
					senderId: { not: currentUserId },
					createdAt: { gt: readFrom },
				}
			});

			conversations.push({
				chatId: chat.id,
				friendId: friendParticipant.userId,
				lastMessage: chat.lastMessage,
				unreadCount,
			});
		}

		return conversations;
	}

	async validateParticipant(userId: string, chatId: string): Promise<boolean>
	{
		const participant =  await this.prisma.chatParticipant.findUnique({
			where: { userId_chatId: {
				chatId: chatId,
				userId: userId,
			} },
		});
		return (participant !== null);
	}

	async saveMessage(
	chatId: string,
	senderId: string,
	text: string
) {
	const MAX_RETRIES = 5;

	for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
		try {
			return await this.prisma.$transaction(
				async (transaction) => {

					// Lock the chat before inserting the message
					const chat = await transaction.$queryRaw<
						{ id: string }[]
					>`
						SELECT id
						FROM "Chat"
						WHERE id = ${chatId}
						FOR UPDATE
					`;

					if (!chat.length)
						throw new NotFoundException(
							"Chat not found"
					);

					const message =
						await transaction.message.create({
							data: {
								text,
								chatId,
								senderId,
							},
							select: {
								chat: {
									select: {
										id: true,
										type: true,
									}
								},
								sender: {
									select: {
										id: true,
										fullname: true,
										username: true,
										avatar: true,
									}
								},
								id: true,
								text: true,
								createdAt: true,
							}
						});

					await transaction.chat.update({
						where: { id: chatId },
						data: {
							lastMessageId: message.id
						}
					});

					return message;
				},
				{
					isolationLevel:
						Prisma.TransactionIsolationLevel.ReadCommitted
				}
			);

		} catch (error) {

			if (
				error instanceof
					Prisma.PrismaClientKnownRequestError &&
				error.code === "P2034" &&
				attempt < MAX_RETRIES
			) {

				await new Promise(resolve =>
					setTimeout(
						resolve,
						50 * attempt + Math.random() * 50
					)
				);

				continue;
			}

			throw error;
		}
	}

	throw new Error("Failed to save message after retries");
}

	async getLastMessage(chatId: string): Promise<Message | null> {
		const lastMessage = await this.prisma.chat.findUnique({
			where: { id: chatId },
			include : { lastMessage: true },
		});

		return lastMessage?.lastMessage || null;
	}

	async getChatHistory(chatId: string, limit: number, cursor?: string) {

		const chatHistory = await this.prisma.message.findMany({
			where: { chatId },
			orderBy: { createdAt: 'desc' },
			take: limit,
			...(cursor ? {
				cursor: { id: cursor },
				skip: 1,
			} : {}),
			select: {
				sender: {
					select: {
						id: true,
						fullname: true,
						username: true,
						avatar: true,
					}
				},
				id: true,
				text: true,
				createdAt: true,
				chatId: true,
			},
		});

		return chatHistory.reverse();
	}

	async typeOfChat(chatId: string)
	{
		const chat = await this.prisma.chat.findUnique({
				where: { id: chatId,},
				select: {
					type: true,
				}
		});
		return chat;
	}

	private async countUnreadMessages(
		userId: string,
		chatId: string,
		readFrom: Date
	): Promise<number>
	{
		return this.prisma.message.count({
			where: {
				chatId,
				senderId: {
					not: userId,
				},
				createdAt: {
					gt: readFrom,
				},
			},
		});
	}

	async getUnreadCount(userId: string, chatId: string): Promise<number>
	{
		const dataMessages = await this.prisma.chatParticipant.findUnique({
			where: { userId_chatId: {
				chatId: chatId,
				userId: userId,
			} },
			select: {
				lastReadAt: true,
				joinedAt: true,
				chat: {
					select: {
						type: true,
					}
				}
			},
		});

		if (!dataMessages)
			throw new ForbiddenException("Not a chat participant");

		const readFrom = dataMessages.lastReadAt ?? dataMessages.joinedAt;

		return this.countUnreadMessages(userId, chatId, readFrom);

	}

	async getAllUnreadCounts(userId: string)
	{
		const participants =
		await this.prisma.chatParticipant.findMany({
			where: {
				userId,
				chat: {
					OR: [
						{
							type: 'DIRECT',
							participants: {
								some: {
									userId: { not: userId },
									user: {
										OR: [
											{
												user1: {
													some: {
														user2Id: userId
													}
												}
											},
											{
												user2: {
													some: {
														user1Id: userId
													}
												}
											}
										]
									}
								}
							}
						},
						{
							type: 'ROOM'
						}
					]
				}
			},
			select: {
				chatId: true,
				lastReadAt: true,
				joinedAt: true,
				chat: {
					select: {
						type: true,
					}
				}
			}
		});

		return Promise.all(
			participants.map(async participant => {
				const readFrom =
					participant.lastReadAt ?? participant.joinedAt;

				return {
					chatId: participant.chatId,
					chatType: participant.chat.type,
					unreadCount: await this.countUnreadMessages(
						userId,
						participant.chatId,
						readFrom
					)
				};
			})
		);
	}

	async markAsRead(
		userId: string,
		chatId: string,
		messageId: string
	): Promise<{type: ChatType}> {
		const participant = await this.prisma.chatParticipant.findUnique({
			where: {
				userId_chatId: {
					userId,
					chatId,
				},
			},
			select: {
				chat: {
					select: {
						type: true,
					},
				},
			},
		});

		if (!participant)
			throw new ForbiddenException("Not a chat participant");

		const message = await this.prisma.message.findUnique({
			where: {
				id: messageId,
				chatId,
			},
			select: {
				createdAt: true,
			},
		});

		if (!message)
			throw new NotFoundException("Message not found");

		await this.prisma.chatParticipant.updateMany({
			where: {
				userId,
				chatId,
				OR: [
					{ lastReadAt: null },
					{
						lastReadAt: {
							lt: message.createdAt,
						},
					},
				],
			},
			data: {
				lastReadAt: message.createdAt,
			},
		});
		return participant.chat;
	}

	async getOtherParticipants(
		chatId: string,
		senderId: string
	) {
		return this.prisma.chatParticipant.findMany({
			where: {
				chatId,
				userId: {
					not: senderId,
				},
			},
			select: {
				userId: true,
			},
		});
	}

}

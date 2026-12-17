'use client'

import { useEffect, useRef, useState } from "react";
import { CHAT_EVENTS, MessageDto, SendMessagePayload, MessageResponse, SimpleMessageDto } from "./types.chat";
import { HeaderChatWindow } from "./chat-header";
import { ChatWindow } from "./chat-window";
import { InputChat } from "./chat-input";
import { API } from "@/lib/getAPI";
import { toast } from "sonner";
import { ErrorToaster } from "../Toasts";
import { useSocket } from "@/hooks/use-socket";
import { useFriends } from "@/hooks/use-friends";
import { UserInfoSearch } from "@/lib/types";
import { ChatEmptyState } from "./chat-empty";
import { LoaderCircle, MessageCirclePlus, MessagesSquare } from "lucide-react";
import { useNotifications } from "@/hooks/use-notifications";
import { UnreadUpdatePayload } from "@/app/(main)/chat/contexts/NotificationContext";


const LIMIT_MESSAGE = 50;


function mergeMessages(
	current: MessageDto[],
	incoming: MessageDto[]
): MessageDto[] {

	const merged = new Map<string, MessageDto>();

	for (const message of current) {
		merged.set(message.id, message);
	}

	for (const message of incoming) {
		merged.set(message.id, message);
	}

	return Array.from(merged.values()).sort(
		(a, b) => {
			const difference =
				new Date(a.createdAt).getTime() -
				new Date(b.createdAt).getTime();

			return difference ||
				a.id.localeCompare(b.id);
		}
	);
}


export function Chat({ chatId, friend, handleBack }: { chatId: (string | null), friend?: UserInfoSearch, handleBack?: () => void }) {
	const [messages, setMessages] = useState<MessageDto[]>([]);
	const messagesRef = useRef<MessageDto[]>([]);


	const hasMore = useRef(true);
	const isLoadingRef = useRef(false);
	const socket = useSocket();
	const [getData, setGetData] = useState(true);
	const { setFriends } = useFriends();
	const {handleUpdateNotification} = useNotifications();

	const lastReadMessageRef = useRef<string | null>(null);

	const pendingReadRef = useRef<Set<string>>(new Set());



	useEffect(() => {
		messagesRef.current = messages;
	}, [messages]);

	
	useEffect(() => {

		if (!chatId)
			return;

		let cancelled = false;
		let recovering = false;

		const handleReconnect = async () => {

			if (recovering)
				return;

			recovering = true;

			try {

				const knownIds = new Set(
					messagesRef.current.map(
						message => message.id
					)
				);

				const recovered: MessageDto[] = [];

				let cursor: string | undefined;

				while (!cancelled) {

					const response = await API<MessageDto[]>(
						`chats/${chatId}/messages?limit=${LIMIT_MESSAGE}` +
						(cursor
							? `&cursor=${encodeURIComponent(cursor)}`
							: "")
					);

					if (cancelled)
						return;

					if (!response.ok) {
						ErrorToaster(response.error.message);
						return;
					}

					const batch = response.data;

					if (batch.length === 0)
						break;

					recovered.push(...batch);

					const reachedKnownMessage =
						batch.some(message =>
							knownIds.has(message.id)
						);

					if (
						reachedKnownMessage ||
						batch.length < LIMIT_MESSAGE
					) {
						break;
					}

					const nextCursor = batch[0].id;

					if (nextCursor === cursor) {
						throw new Error(
							"Recovery pagination did not advance"
						);
					}

					cursor = nextCursor;
				}

				if (!cancelled) {
					setMessages(prev =>
						mergeMessages(prev, recovered)
					);
				}

			} catch {


			} finally {
				recovering = false;
			}
		};

		socket.socket.io.on(
			"reconnect",
			handleReconnect
		);

		return () => {
			cancelled = true;

			socket.socket.io.off(
				"reconnect",
				handleReconnect
			);
		};

	}, [socket.socket, chatId]);



	function updateLastMessage(message: MessageDto) {
		if (!friend)
			return;
		if (friend.id !== undefined) {
			setFriends(prev => {
				const update = new Map(prev);
				const friendData = update.get(friend.id);

				const massege: SimpleMessageDto = {
					id: message.id,
					text: message.text,
					chatId: message.chat.id,
					createdAt: message.createdAt,
					senderId: message.sender.id,
				};

				if (!friendData)
					return prev;
				update.set(friendData.id, {
					...friendData,
					lastMessage: massege,
				});

				return update;
			});
		}
	}

	useEffect(() => {

		const GetMessages = async () => {

			if (
				!chatId ||
				!getData ||
				!hasMore.current ||
				isLoadingRef.current
			)
				return;


			isLoadingRef.current = true;

			try {
				const cursor = messages[0]?.id;

				const older = await API<MessageDto[]>(
					`chats/${chatId}/messages?limit=${LIMIT_MESSAGE}${cursor ? `&cursor=${cursor}` : ""}`
				);

				if (!older.ok) {
					toast.error(older.error.message, {
						toasterId: "chatError"
					});
					return;
				}

				setMessages(prev =>
					mergeMessages(prev, older.data)
				);

				if (older.data.length < LIMIT_MESSAGE) {
					hasMore.current = false;
				}

			} catch {
			} finally {
				isLoadingRef.current = false;
				setGetData(false);
			}
		};

		GetMessages();

	}, [chatId, getData]);

	function handleSend(content: string) {
		if (!chatId) return;

		if (socket.status !== 'connected') {
			ErrorToaster("Socket is disconnected");
			return;
		}

		const data: SendMessagePayload = {
			msg: content,
			chatId: chatId,
			friendId: friend?.id,
		};

		if (!socket.socket.connected) {
				ErrorToaster("Connection lost. Please try again.");
				return;
		}

		socket.socket.emit(
			CHAT_EVENTS.CHAT_SEND,
			data,
			(ack: MessageResponse) => {

				if (ack.status === "sent") {
					setMessages(prev =>
						mergeMessages(prev, [ack.savedMessage])
					);

					updateLastMessage(ack.savedMessage);

				} else {
					ErrorToaster(
						ack.message ?? "Failed to send message"
					);
				}


			}
		);
	}

	useEffect(() => {

		const handleReceiveMessage = (res: MessageResponse) => {

			if (res.status !== 'sent')
				return;

			if (res.savedMessage.chat.id !== chatId)
				return;

			setMessages(prev =>
				mergeMessages(prev, [res.savedMessage])
			);

			updateLastMessage(res.savedMessage);

		};

		socket.socket.on(CHAT_EVENTS.CHAT_MESSAGE, handleReceiveMessage);


		return () => {
			socket.socket.off(CHAT_EVENTS.CHAT_MESSAGE, handleReceiveMessage);
		}


	}, [socket.socket, chatId]);

	const handleMarkAsRead = async (messageId: string) => {

		if (!chatId || !messageId)
			return;

		if (lastReadMessageRef.current === messageId)
			return;

		if (pendingReadRef.current.has(messageId))
			return;

		pendingReadRef.current.add(messageId);

		try {


			const response = await API<{
				status: string;
				chatType: 'DIRECT' | 'ROOM';
				unreadCount: number,
			}>(
				`chats/${chatId}/read`,
				"PATCH",
				{ messageId }
			);

			if (!response.ok) {


				ErrorToaster(response.error.message);
				return;
			}

			lastReadMessageRef.current = messageId;


			const payload: UnreadUpdatePayload = {
				chatId: chatId,
				chatType: response.data.chatType,
				unreadCount: response.data.unreadCount,
			};

			handleUpdateNotification(payload);

		} catch {
		} finally {
			pendingReadRef.current.delete(messageId);
		}
	};

	if (chatId) {
		return (
			<>

				<div className="flex flex-col min-h-0 h-full ">
					<HeaderChatWindow friend={friend} handleBack={handleBack} />
					{getData && messages.length === 0 ? (

						<div className="flex flex-1 items-center justify-center">
							<LoaderCircle
								size={28}
								className="animate-spin text-indigo-500"
							/>
						</div>

					) : messages.length === 0 ? (

						<ChatEmptyState
							icon={MessageCirclePlus}
							title="Start a conversation"
							description={
								friend
									? `Say hello to ${friend.username}!`
									: "Be the first to send a message in this room."
							}
						/>

					) : (

						<ChatWindow
							chatMessage={messages}
							getData={getData}
							setGetData={setGetData}
							onRead={handleMarkAsRead}
						/>

					)}
					<InputChat onSend={handleSend} />
				</div>
			</>
		);
	}
	else {
		return (
			<ChatEmptyState
				icon={MessagesSquare}
				title="Select a conversation"
				description="Choose a friend from the sidebar to start chatting."
			/>
		);
	}
}

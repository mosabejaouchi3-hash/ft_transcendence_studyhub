'use client';

import { useEffect, useState } from "react";
import { NotificationContext, UnreadUpdatePayload } from "../contexts/NotificationContext";
import { API } from "@/lib/getAPI";
import { useSocket } from "@/hooks/use-socket";
import { CHAT_EVENTS } from "@/components/chat/types.chat";


export function NotificationProvider({children}: {children: React.ReactNode})
{

	const [notifications, setNotifications] = useState<Map<string, UnreadUpdatePayload>>(new Map());
	const socket = useSocket();


	const handleUpdateNotification = (payload: UnreadUpdatePayload) => {

		setNotifications(prev => {

			const updated = new Map(prev);

			updated.set(payload.chatId, payload);

			return updated;
		});

	}


	useEffect(() => {

		async function fetchNotifications() {
			try {
				const unreadMessages =
					await API<UnreadUpdatePayload[]>('chats/unread');				

				if (!unreadMessages.ok) {

					return;
				}


				setNotifications(
					new Map(
						unreadMessages.data.map(item => [
							item.chatId,
							item
						])
					)
				);

			} catch {
			}
		}

		const handleConnect = () => {
			if (socket.socket.connected) {
				fetchNotifications();
			}
		};

		socket.socket.on('connect', handleConnect);
		socket.socket.on(CHAT_EVENTS.UNREAD_UPDATE, handleUpdateNotification);

		return () => {
			socket.socket.off(
				CHAT_EVENTS.UNREAD_UPDATE,
				handleUpdateNotification
			);

			socket.socket.off('connect', handleConnect);
		};

	}, [socket.socket])

	let totalDirectUnread = 0;

	for (const notification of notifications.values())
	{
		if (notification.chatType === 'DIRECT')
		{
			if (notification.unreadCount)
			totalDirectUnread += notification.unreadCount;
		}
	}

	return (
	  <NotificationContext.Provider
		value={{ notifications, totalDirectUnread, handleUpdateNotification }} >
			{children}
		</NotificationContext.Provider>  
	);
}
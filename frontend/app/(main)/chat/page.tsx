"use client";


import { useEffect, useState } from "react";
import { UserInfoSearch } from "@/lib/types";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "@/components/error-page";
import { useFriends } from "@/hooks/use-friends";
import { FriendsList } from "@/components/chat/friends-list";
import { Chat } from "@/components/chat/chat";
import { ErrorToaster } from "@/components/Toasts";
import {
    useRouter,
    usePathname,
    useSearchParams
} from "next/navigation";

type Id = {
	id: string,
};


export default function ChatPage() {

	const router = useRouter();
	const pathname = usePathname();

	const searchParam = useSearchParams();
	const ID = searchParam.get("friendId");

	const [selectedFriend, setSelectedFriend] = useState<UserInfoSearch | null>(null);
	const [chatId, setChatId] = useState<string | null>(null);
	const {setFriends} = useFriends();

	useEffect( () => {
		const SetDataFriends = async () => {

			try {
				const res = await API<{data: UserInfoSearch[]}>('all-friends');

				if (res.ok)
				{
					const friendsMap = new Map(
						res.data.data.map(friend => [friend.id, friend])
					);

					setFriends(friendsMap);

					if (!ID)
					return;

					const friend = friendsMap.get(ID);

					if (!friend)
						return;


					const openChat = async () => {
						try {
							const res = await API<Id>(
								`chats/direct/${ID}`,
								"POST"
							);

							if (!res.ok) {
								ErrorToaster(res.error.message);
								return;
							}

							setSelectedFriend(friend);
							setChatId(res.data.id);
							router.replace(pathname, { scroll: false });

						} catch {
						}
					};

					openChat();
				}
				else
				{
					if (isRedirectError(res.error)) throw res.error;
					return <ErrorPage />
				}

				
			}
			catch (error) {
					if (isRedirectError(error)) throw error;
					return <ErrorPage />
			}
		}

		SetDataFriends();

	}, [setFriends]);


	const handleSelectFriend = async (friend: UserInfoSearch) => {
	
		try {
				const res = await API<Id>(
					`chats/direct/${friend.id}`,
					"POST"
				);

				if (res.ok)
				{
					setSelectedFriend(friend);
					setChatId(res.data.id);
				}
				else
				{
					if (isRedirectError(res.error)) throw res.error;
					return <ErrorPage />
				}
		}
		catch (error) {
				if (isRedirectError(error)) throw error;
				return <ErrorPage />
		}

	}

	const handleBack = () => {
		setSelectedFriend(null);
		setChatId(null);
	}

	return (
		<div className="flex w-full h-full min-h-0 gap-4">
			<div className={`w-full overflow-y-auto md:block md:w-[300px] rounded-3xl bg-white ${chatId ? "hidden" : "block"}`}>
				<FriendsList onSelect={handleSelectFriend} />
			</div>
			<div className={`flex-1 min-w-0 min-h-0 md:block ${chatId ? "block" : "hidden"}`}>
				<Chat
					key={chatId ?? "empty"}
					chatId={chatId}
					friend={selectedFriend ?? undefined}
					handleBack={handleBack}
				/>
			</div>
		</div>
	);
}

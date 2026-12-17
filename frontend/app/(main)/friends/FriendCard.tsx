'use client'

import { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmToaster, ErrorToaster } from "@/components/Toasts";
import { ErrorCode, FriendsDto, Message } from "@/lib/types";
import { CurrentUserContext } from "@/lib/auth-provider";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { API } from "@/lib/getAPI";
import { UserInfo } from "./UserInfo";
import { HiDotsHorizontal } from "react-icons/hi";
import { ChatButton } from "@/components/ChatButton";

async function deleteFriend(path: string, method: string, { refresh }: { refresh: () => void }) {
	let CTRL = true;
	let res;
	try {
		res = await API<Message>(path, method);
	} catch (error) {
		if (isRedirectError(error)) throw error;
		ErrorToaster("Oops! Something went wrong");
		return false;
	}

	if (!res.ok) {
		if (res.error.code === ErrorCode.NOT_FOUND) ErrorToaster(res.error.message)
		else ErrorToaster("Oops! Something went wrong");
		CTRL = false;
	}
	refresh();
	return CTRL;
}

export function FriendCard({ item }: { item: FriendsDto }) {
	const user = useContext(CurrentUserContext);

	if (!user) throw new Error("Oops! Something went wrong")

	const router = useRouter();
	const friend = item.user1.id === user.id ? item.user2 : item.user1
	const [open, setOpen] = useState(false);

	return (
		<li
			className="bg-white relative max-md:flex-col max-md:gap-5 max-md:w-9/10 w-full border-2 border-solid border-[#C1D1FA] rounded-[10px] duration-200 hover:shadow-[6px_6px_6px_#afbcdb] shadow-[6px_6px_3px_#afbcdb] flex justify-between items-center p-3 max-md:px-4"
		>
			<HiDotsHorizontal
				className="absolute text-gray-400 top-2 right-3 cursor-pointer hover:text-black duration-300"
				onClick={() => setOpen((prev) => !prev)}
			/>
			{open && (
				<div
					className="fixed inset-0 z-10"
					onClick={() => setOpen(false)}
				/>
			)}
			{open && (
				<div className="absolute right-4 top-6 z-20 w-44 rounded-md border border-gray-300 bg-white p-1.5">
					<button
						onClick={() => router.push(`/profile/${friend.username}`)}
						className="w-full rounded-md px-3 py-2.5 text-left text-sm hover:bg-gray-200"
					>
						view profile
					</button>

					<button
						onClick={() => {
							ConfirmToaster(
								"Are you sure you want to delete your friend?",
								() => deleteFriend(`delete-friend/${item.id}`, "DELETE", router),
								"Friend Deleted"
							);
							setOpen(false);
						}}
						className="w-full rounded-md px-3 py-2.5 text-left text-sm text-red-600 hover:bg-gray-200"
					>
						delete friend
					</button>
				</div>
			)}
			<UserInfo user={friend} showStatus={true} />
			<ChatButton full={true} friendId={friend.id}/>
		</li>
	);
}
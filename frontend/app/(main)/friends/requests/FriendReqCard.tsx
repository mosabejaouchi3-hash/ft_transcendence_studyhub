'use client'

import { FriendReqDto } from "@/lib/types";
import { useContext } from "react";
import { CurrentUserContext } from "@/lib/auth-provider";
import { UserInfo } from "../UserInfo";
import { useEffect } from "react";
import { useFriendReq } from "@/hooks/use-friendReq";
import { AcceptRejectButton } from "@/components/AcceptRejectButton";

export default function ClearFriendReqNotification() {
	const { setHasNotification } = useFriendReq();

	useEffect(() => {
		setHasNotification(false);
	}, [setHasNotification]);

	return null;
}

function Receiver({ item }: { item: FriendReqDto }) {
	return (
		<li className="bg-white max-md:flex-col max-md:gap-5 w-full max-md:w-9/10 border-2 border-solid border-[#C1D1FA] rounded-[10px] duration-200 hover:shadow-[6px_6px_6px_#afbcdb] shadow-[6px_6px_3px_#afbcdb] flex justify-between items-center p-3 max-md:px-4">
			<UserInfo user={item.sender} showStatus={false} />
			<AcceptRejectButton id={item.id} />
		</li>
	);
}

function Sender({ item }: { item: FriendReqDto }) {
	return (
		<li className="bg-white max-md:flex-col max-md:gap-5 w-full max-md:w-9/10 border-2 border-solid border-[#C1D1FA] rounded-[10px] duration-200 hover:shadow-[6px_6px_6px_#afbcdb] shadow-[6px_6px_3px_#afbcdb] flex justify-between items-center p-3 max-md:px-4">
			<UserInfo user={item.receiver} showStatus={false} />
			<div className="max-md:w-full w-33 rounded-md py-2 px-5 cursor-wait flex justify-center items-center gap-x-1.25 bg-[#F6F8FE] border-2 border-solid border-[#afbcdb] text-[#687690]">Pending...</div>
		</li>
	);
}

export function FriendReqCard({ item }: { item: FriendReqDto }) {
	const user = useContext(CurrentUserContext);
	if (!user) throw new Error("Oops! Something went wrong")

	return user.id === item.receiver.id ? <Receiver item={item} /> : <Sender item={item} />;
}
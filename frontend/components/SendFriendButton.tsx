"use client";

import { AiOutlineUserAdd } from "react-icons/ai";
import { ErrorCode, Message } from "@/lib/types";
import { ErrorToaster, InfoToaster, SuccessToaster, WarningToaster } from "@/components/Toasts";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";;
import { useState } from "react";
import { Loading } from "@/components/loading";
import { useRouter } from "next/navigation";

async function send(id: string, method: string, { refresh }: { refresh: () => void }) {
	let res;
	try {
		res = await API<Message>(`send-req/${id}`, method);
	} catch (error) {
		if (isRedirectError(error)) throw error;
		ErrorToaster("Oops! Something went wrong");
		return false;
	}
	if (!res.ok) {
		if (res.error.code === ErrorCode.REQUEST_EXIST) InfoToaster(res.error.message)
		else if (res.error.code === ErrorCode.NOT_FOUND) ErrorToaster(res.error.message)
		else if (res.error.code === ErrorCode.FORBIDDEN) WarningToaster(res.error.message)
		else ErrorToaster("Oops! Something went wrong");
		return false;
	}
	SuccessToaster(res.data.message);
	refresh();
	return true;
}

export function SendFriendButton({ id, full }: { id: string, full: boolean }) {
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();

	const handleSendFriend = async () => {
		setIsLoading(true);
		try {
			await send(id, "POST", router);
		} finally {
			setIsLoading(false);
		}
	}
	return (
		<button
			disabled={isLoading}
			onClick={handleSendFriend}
			className={`${full ? 'max-md:w-full': ''} bg-(--specific-color) py-3 w-25 rounded-md text-white cursor-pointer duration-200 hover:scale-95 hover:bg-(--hover-color) flex justify-center items-center gap-x-1.25`}
		>
			{isLoading ? (
				<Loading justIcon={false} />
			) : (
				<>
					<AiOutlineUserAdd fontSize={20} />
					add
				</>
			)}
		</button>
	);
}
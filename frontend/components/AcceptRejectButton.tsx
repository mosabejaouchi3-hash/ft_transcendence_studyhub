'use client'

import { LuUserRoundCheck, LuUserRoundX } from "react-icons/lu";
import { useRouter } from "next/navigation";
import { ErrorCode, Message } from "@/lib/types";
import { useState } from "react";
import { ErrorToaster, InfoToaster, SuccessToaster } from "@/components/Toasts";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { API } from "@/lib/getAPI";
import { Loading } from "@/components/loading";

async function handleFriendRequest(path: string, method: string) {
	let res;
	try {
		res = await API<Message>(path, method);
	} catch (error) {
		if (isRedirectError(error)) throw error;
		ErrorToaster("Oops! Something went wrong");
		return false;
	}
	if (!res.ok) {

		if (res.error.code === ErrorCode.REQUEST_EXIST) InfoToaster(res.error.message)
		else if (res.error.code === ErrorCode.NOT_FOUND) ErrorToaster(res.error.message)
		else ErrorToaster("Oops! Something went wrong");
		return false;
	}
	SuccessToaster(res.data.message);
	return true;
}

export function AcceptRejectButton({ id }: { id: string }) {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(0);

	const handleAccept = async () => {
		setIsLoading(1);
		try {
			await handleFriendRequest(`accept/${id}`, "POST");
			router.refresh();
		} finally {
			setIsLoading(0);
		}
	}

	const handleReject = async () => {
		setIsLoading(2);
		try {
			await handleFriendRequest(`reject/${id}`, "DELETE");
			router.refresh();
		} finally {
			setIsLoading(0);
		}
	}
	return (
		<div className="flex justify-center items-center gap-x-2 max-md:w-full">
			<button
				disabled={isLoading !== 0}
				title="Accept Friend"
				onClick={handleAccept}
				className="max-md:px-6 rounded-md max-md:flex-1 w-15 h-12 cursor-pointer duration-200 flex justify-center items-center hover:scale-95 hover:bg-(--hover-color) bg-(--specific-color) text-[#fdfdfd]">
				{isLoading === 1 ? (
					<Loading justIcon={true} />
				) : (
					<LuUserRoundCheck fontSize={20} />
				)}
			</button>
			<button
				disabled={isLoading !== 0}
				title="Reject Friend"
				onClick={handleReject}
				className="max-md:px-6 rounded-md max-md:flex-1 w-15 h-12 cursor-pointer duration-200 flex justify-center items-center hover:scale-95 bg-[#F6F8FE] border-2 border-solid border-[#afbcdb] text-[#687690]">
				{isLoading === 2 ? (
					<Loading justIcon={true} />
				) : (
					<LuUserRoundX fontSize={20} />
				)}
			</button>
		</div>
	);
}
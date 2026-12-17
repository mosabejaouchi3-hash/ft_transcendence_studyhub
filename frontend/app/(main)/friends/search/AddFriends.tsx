"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { IoSearch } from "react-icons/io5";
import { UserInfoSearch } from "@/lib/types";
import { UserInfo } from "../UserInfo";
import { PendingButton } from "@/components/PendingButton";
import { AcceptRejectButton } from "@/components/AcceptRejectButton";
import { ChatButton } from "@/components/ChatButton";
import { SendFriendButton } from "@/components/SendFriendButton";

export function AddFriendCard({ item }: { item: UserInfoSearch }) {
	return (
		<li className={`bg-white max-md:flex-col max-md:gap-5 max-md:w-9/10 w-full border-2 border-solid border-[#C1D1FA] rounded-[10px] duration-200 hover:shadow-[6px_6px_6px_#afbcdb] shadow-[6px_6px_3px_#afbcdb] flex justify-between items-center p-3 max-md:px-4`}>
			<UserInfo user={item} showStatus={false}/>
			{
				item.sentRequests.length ? <AcceptRejectButton id={item.sentRequests[0].id} /> :
				item.receivedRequests.length ? <PendingButton /> :
				item.user1.length ? <ChatButton full={true} friendId={item.id} /> :
				item.user2.length ? <ChatButton full={true} friendId={item.id} /> :
				<SendFriendButton id={item.id} full={true} />
			}
		</li>
	);
}

export function SearchUser({ byWhat }: { byWhat: string }) {
	const searchParams = useSearchParams();
	const pathname = usePathname();
	const { replace } = useRouter();

	const handleSearch = useDebouncedCallback((value) => {
		const params = new URLSearchParams(searchParams);
		params.delete("page");
		if (value) {
			params.set("q", value);
			params.set("page", "1");
		} else params.delete("q");

		replace(`${pathname}?${params.toString()}`);
	}, 300);

	return (
		<div className="relative w-full">
			<IoSearch
				className="absolute left-2.5 top-5/10 translate-y-[-50%] "
				fontSize={25}
				color="#afbcdb"
			/>
			<input
				className="w-full max-md:text-[12px] text-[16px] py-2.5 px-10 rounded-md border-solid border border-[#afbcdb] outline-none bg-white placeholder:text-[#8d9ab3]"
				maxLength={50}
				placeholder={`Search by ${byWhat}`}
				onChange={(e) => {
					handleSearch(e.target.value);
				}}
				defaultValue={searchParams.get("q")?.toString()}
			/>
		</div>
	);
}

import ClearFriendReqNotification, { FriendReqCard } from "./FriendReqCard";
import { redirect } from "next/navigation";
import { Pagination } from "@/components/Pagination";
import { ErrorCode, FriendReqDto, TotalDto } from "@/lib/types";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "@/components/error-page";
import { API } from "@/lib/getAPI";
import { NoResult } from "../../../../components/NoResult";
import { LuUsersRound } from "react-icons/lu";
import Link from "next/link";
import { IoSearch } from "react-icons/io5";

export default async function Requests({ searchParams }: { searchParams: Promise<{ page?: string }> }) {

	const { page } = await searchParams;
	const pageNum = Math.max(1, Number(page) || 1);
	let res1, res2;
	try {
		res1 = await API<{ data: FriendReqDto[] }>(`friend-req?page=${pageNum}`, "GET");
		res2 = await API<TotalDto>("number-friend-req", "GET");
	} catch (error) {
		if (isRedirectError(error)) throw error;
		return <ErrorPage />;
	}

	if (!res1.ok && res1.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
	if (!res2.ok && res2.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
	if (!res1.ok || !res2.ok) return <ErrorPage />;

	const { data } = res1.data;
	const { total } = res2.data;

	if (total && total > (pageNum - 1) * 12 === false) (redirect(`/friends/requests`));

	if (!data.length) {
		return (
			<div className="flex flex-col justify-center items-center">
				<ClearFriendReqNotification />
				<NoResult
					Icon={LuUsersRound}
					title="No pending requests"
					desc="You don't have any friend requests at the moment"
				/>
				<Link
					href={"/friends/search"}
					className="bg-(--specific-color) hover:bg-(--hover-color) p-3 rounded-md text-white cursor-pointer duration-200 hover:scale-95 flex justify-center items-center gap-x-1.5"
				>
					<IoSearch size={20} />
					Find peoples
				</Link>
			</div>
		)
	}

	return (
		<div className="h-full w-full flex flex-col justify-between items-center">
			<ClearFriendReqNotification />
			<ul className="py-3 w-full grid justify-items-center grid-cols-2 max-lg:grid-cols-1 gap-x-3 gap-y-5">
				{data.map((item) => (
					<FriendReqCard item={item} key={item.id} />
				))}
			</ul>
			<Pagination page={pageNum} total={total} items={12} />
		</div>
	);
}

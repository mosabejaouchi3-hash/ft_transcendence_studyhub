import { API } from "@/lib/getAPI";
import { AddFriendCard, SearchUser } from "./AddFriends";
import { Pagination } from "@/components/Pagination";
import { redirect } from "next/navigation";
import { ErrorCode, SearchDto, TotalDto } from "@/lib/types";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "@/components/error-page";
import { LuUsersRound } from "react-icons/lu";
import { NoResult } from "../../../../components/NoResult";

async function Users({ query, page, total }: { query?: string; page: number, total: number }) {
	let res;
	try {
		res = await API<SearchDto>(`users?q=${encodeURIComponent(query??"")}&page=${page}`, "GET");
	}
	catch (error) {
		if (isRedirectError(error)) throw error;
		return <ErrorPage />
	}

	if (!res.ok) {
		if (res.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
		else return <ErrorPage />
	}

	const { data } = res.data;

	if (total && total > (page - 1) * 12 === false) (redirect(`/friends/search?q=${query}&page=1`));

	if (!data.length)
		return (
			<div className="w-150 max-md:w-70 h-50 flex justify-center items-center">
				<p className="w-full max-md:text-[16px] text-[#8d9ab3] text-2xl text-center text-wrap truncate">
					There are no users whose names contain <span title={query}>'{query}'</span>
				</p>
			</div>
		);

	return (
		<ul className="w-full grid justify-items-center grid-cols-2 max-lg:grid-cols-1 gap-x-3 gap-y-5">
			{data.map((item) => (
				<AddFriendCard item={item} key={item.id} />
			))}
		</ul>
	);
}

async function Suggestions() {
	let res;
	try {
		res = await API<SearchDto>("users/suggestions", "GET");
	}
	catch (error) {
		if (isRedirectError(error)) throw error;
		return <ErrorPage />
	}

	if (!res.ok) {
		if (res.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
		else return <ErrorPage />
	}

	const { data } = res.data;
	if (!data.length) {
		return (
			<NoResult
				Icon={LuUsersRound}
				title="No suggestions available"
				desc="We couldn't find people to suggest right now. Try searching for users instead"
			/>
		)
	}
	return (
		<ul className="w-full pb-10 grid justify-items-center grid-cols-2 max-lg:grid-cols-1 gap-x-3 gap-y-5">
			{data.map((item) => (
				<AddFriendCard item={item} key={item.id} />
			))}
		</ul>
	);
}

export default async function Search({ searchParams, }: { searchParams: Promise<{ q?: string; page?: string }>; }) {
	let { q, page } = await searchParams;
	let pageNum = Math.max(1, Number(page) || 1);
	let res;
	try {
		res = await API<TotalDto>(`users/number-users?q=${q}`, "GET");
	}
	catch (error) {
		if (isRedirectError(error)) throw error;
		return <ErrorPage />
	}

	if (!res.ok) {
		if (res.error.code === ErrorCode.NOT_FOUND) redirect("/logout")
		else return <ErrorPage />
	}

	const { total } = res.data;
	return (
		<>
			<SearchUser byWhat="username"/>
			<div className="h-full w-full flex flex-col justify-between items-center">
				{q ? <Users query={q} page={pageNum} total={total} /> : <Suggestions />}
				{q && total ? <Pagination page={pageNum} total={total} items={12} /> : null}
			</div>
		</>
	);
}

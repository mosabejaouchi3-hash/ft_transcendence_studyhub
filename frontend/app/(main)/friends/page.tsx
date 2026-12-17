import { FriendCard } from "./FriendCard";
import { redirect } from "next/navigation";
import { Pagination } from "@/components/Pagination";
import { ErrorCode, FriendsDto, TotalDto } from "@/lib/types";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "@/components/error-page";
import { API } from "@/lib/getAPI";
import { NoResult } from "../../../components/NoResult";
import { LuUsersRound } from "react-icons/lu";
import Link from "next/link";
import { IoSearch } from "react-icons/io5";

export default async function FriendsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page } = await searchParams;
  const pageNum = Math.max(1, Number(page) || 1);
  let res1, res2;
  try {
    res1 = await API<{ data: FriendsDto[] }>(`friends?page=${pageNum}`, "GET");
    res2 = await API<TotalDto>("number-friends", "GET");
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />;
  }

  if (!res1.ok && res1.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
  if (!res2.ok && res2.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
  if (!res1.ok || !res2.ok) return <ErrorPage />;

  const { data } = res1.data;
  const { total } = res2.data;

  if (total && total > (pageNum - 1) * 12 === false) redirect(`/friends`);

  if (!data.length) {
    return (
      <div className="flex flex-col justify-center items-center">
        <NoResult
          Icon={LuUsersRound}
          title="No friends yet"
          desc="Find other students and study together"
        />
        <Link
          href={"/friends/search"}
          className="bg-(--specific-color) p-3 rounded-md text-white cursor-pointer duration-200 hover:scale-95 hover:bg-(--hover-color) flex justify-center items-center gap-x-1.5"
        >
          <IoSearch size={20} />
          Find peoples
        </Link>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full flex flex-col justify-between items-center">
      <span className="absolute left-2.5 max-md:text-[14px] text-[#687690]">You have {total} friend{total > 1 && 's'}</span>
      <ul className="mt-10 py-3 w-full grid justify-items-center grid-cols-2 max-lg:grid-cols-1 gap-x-3 gap-y-5">
        {data.map((item) => (
          <FriendCard item={item} key={item.id} />
        ))}
      </ul>
      <Pagination page={pageNum} total={total} items={12} />
    </div>
  );
}

import CreatRoom from "@/components/creatRoom";
import ErrorPage from "@/components/error-page";
import { NoResult } from "@/components/NoResult";
import { Pagination } from "@/components/Pagination";
import RoomCard from "@/components/roomsCard";
import { API } from "@/lib/getAPI";
import { ErrorCode, SearchRoomDto } from "@/lib/types";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";
import { LuDoorOpen } from "react-icons/lu";
import { SearchUser } from "../friends/search/AddFriends";
import { RoomTabs } from "@/components/RoomTabs";

const items = 6;

async function Suggestions() {
  let response;

  try {
    response = await API<SearchRoomDto>(`rooms/suggestions`, "GET");
  }
  catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />
  }

  if (!response.ok) {
    if (response.error.code === ErrorCode.NOT_FOUND) redirect("/logout")

    return <ErrorPage />
  }


  const { data } = response.data;
  if (!data.length) {
    return (
      <div className="rounded-3xl border border-zinc-300 bg-white text-center w-full">
        <NoResult
          Icon={LuDoorOpen}
          title="No suggestions available"
          desc="Try searching for rooms or creating a new one"
        />
      </div>
    )
  }
  return (
    <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 lg:gap-6">
      {data.map((room: any) => (
        <RoomCard key={room.id} room={room} />
      ))}
    </section>
  );
}

async function MyRooms({ pageNum }: { pageNum: number }) {
  let response;

  try {
    response = await API<SearchRoomDto>(`rooms/my?page=${pageNum}`, "GET");
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />;
  }

  if (!response.ok) {
    if (response.error.code === ErrorCode.NOT_FOUND)
      redirect("/logout");
    return <ErrorPage />;
  }

  const { data, total } = response.data;

  if (total && total > (pageNum - 1) * items === false) {
    redirect("/rooms?tab=my&page=1");
  }
  if (!data.length) {
    return (
      <div className="rounded-3xl border border-zinc-300 bg-white text-center w-full">
        <NoResult
          Icon={LuDoorOpen}
          title="No rooms created yet"
          desc="Create your first study room"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-5">
      <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 lg:gap-6">
        {data.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </section>

      {total && (
        <div className="mt-auto flex w-full justify-center">
          <Pagination
            page={pageNum}
            total={total}
            items={items}
          />
        </div>
      )}
    </div>
  );
}

async function JoinedRooms({ pageNum }: { pageNum: number }) {
  let response;

  try {
    response = await API<SearchRoomDto>(
      `rooms/joined?page=${pageNum}`,
      "GET"
    );
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />;
  }

  if (!response.ok) {
    if (response.error.code === ErrorCode.NOT_FOUND)
      redirect("/logout");

    return <ErrorPage />;
  }

  const { data, total } = response.data;

  if (total && total > (pageNum - 1) * items === false) {
    redirect("/rooms?tab=joined&page=1");
  }

  if (!data.length) {
    return (
      <div className="rounded-3xl border border-zinc-300 bg-white text-center w-full">
        <NoResult
          Icon={LuDoorOpen}
          title="No joined rooms yet"
          desc="Discover rooms and join one"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-5">
      <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 lg:gap-6">
        {data.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </section>

      {total && (
        <div className="mt-auto flex w-full justify-center">
          <Pagination
            page={pageNum}
            total={total}
            items={items}
          />
        </div>
      )}
    </div>
  );
}


export default async function Rooms({ searchParams, }: { searchParams: Promise<{ q?: string; page?: string, tab?: string }> }) {
  let { q, page, tab = "suggestions" } = await searchParams;
  let pageNum = Math.max(1, Number(page) || 1)
  let response;

  try {
    response = await API<SearchRoomDto>(`rooms/search?q=${encodeURIComponent(q ?? "")}&page=${pageNum}`, "GET");
  }
  catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />
  }

  if (!response.ok) {
    if (response.error.code === ErrorCode.NOT_FOUND) redirect("/logout")

    return <ErrorPage />
  }
  const { data, total } = response.data;

  if (total && total > (pageNum - 1) * items === false) (redirect(`/rooms?q=${q}&page=1`));

  return (
    <main className="mx-auto flex h-full w-full max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Rooms</h1>
        </div>
        <CreatRoom />
      </div>
      <hr className="border-gray-200" />
      <div className=" w-full h-full flex flex-col justify-between items-center gap-5">
        <div className="w-full flex flex-1 flex-col items-center gap-5">
          <SearchUser byWhat="name" />
          {!q && <RoomTabs tab={tab} />}
          {q ? (
            data.length > 0 ? (
              <section className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 lg:gap-6">
                {data.map((room: any) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </section>
            ) : (
              <div className="rounded-3xl border border-zinc-300 bg-white px-3 text-center w-full">
                <NoResult
                  Icon={LuDoorOpen}
                  title="No rooms found"
                  desc="Try a different search"
                />
              </div>
            )
          ) : tab === "my" ? (
            <MyRooms pageNum={pageNum} />
          ) : tab === "joined" ? (
            <JoinedRooms pageNum={pageNum} />
          ) : (
            <Suggestions />
          )}
        </div>
        {q && total ? <Pagination page={pageNum} total={total} items={items} /> : null}
      </div>
    </main>
  );
}

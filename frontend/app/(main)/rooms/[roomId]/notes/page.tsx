import ErrorPage from "@/components/error-page";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import NotesTabs from "./NotesTabs";
import { Note, CommunityNotesResponse } from "@/lib/types";
import Link from "next/link";

export default async function RoomNote({params, searchParams}: PageProps<'/rooms/[roomId]/notes'>) {

  const { roomId } = await params;
  const query = await searchParams;

  const isCommunity = query.tab === "community";

  const backParams = new URLSearchParams();

  if (typeof query.q === "string")
    backParams.set("q", query.q);
  
  if (typeof query.page === "string")
    backParams.set("page", query.page);
  
  if (typeof query.isMine === "string")
    backParams.set("isMine", query.isMine);

  if (isCommunity) {
    let res;
    try {
       res = await API<CommunityNotesResponse>(
        `notes/${roomId}/community?${backParams.toString()}`, "GET");
    } catch (error) {
      if (isRedirectError(error)) throw error;
        return <ErrorPage />
    }
    if (!res.ok){
      if (res.status === 400){
        return (
          <div className="text-center py-10">
            <p className="text-[#71717a]">Invalid search parameters.</p>
            <Link href="?tab=community" className="text-indigo-600 hover:underline">
                Reset filters
            </Link>
          </div>
        );
      }
      return <ErrorPage />
    }
    return <NotesTabs community={res.data} />;
  }

  let res;
  try {
    res = await API<Note>(`notes/${roomId}`, "GET");
  }
  catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />
  }

  if (!res.ok) {
    return <ErrorPage />
  }
  return (
    <NotesTabs note={res.data} />
  )
}
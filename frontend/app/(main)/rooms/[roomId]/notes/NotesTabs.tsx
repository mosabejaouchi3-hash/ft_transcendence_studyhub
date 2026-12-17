"use client"

import NoteEditor from "@/components/note-editor";
import { CommunityNotesResponse, Note } from "@/lib/types";
import CommunityNotes from "./CommunityNotes";
import { CreatNote } from "./noteop";
import { useParams, useRouter, useSearchParams } from "next/navigation";


export default function NotesTabs(
  { note, community }: { note?: Note; community?: CommunityNotesResponse }
) {

  const params = useParams();
  const roomId = (params.id || params.roomId) as string;
  const router = useRouter();

  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const active = tab === "community" ? "community" : "room"
  return (
    <div className="flex flex-col gap-4 h-full min-h-0">
      <div className="flex flex-row items-center justify-between gap-2 sm:gap-4">

        <div className="flex h-10 sm:h-11 w-fit items-center gap-1 bg-gray-200 p-1 rounded-lg">

          <button
            className={`h-full px-2.5 sm:px-4 text-xs sm:text-sm font-medium rounded-md cursor-pointer whitespace-nowrap
              ${active === "room"
                ? "bg-indigo-500 text-white"
                : "text-gray-600 hover:bg-gray-300"}
            `}
            onClick={() => router.push("?tab=room")}>
            Room Note
          </button>

          <button
            className={`h-full px-2.5 sm:px-4 text-xs sm:text-sm font-medium rounded-md cursor-pointer whitespace-nowrap
              ${active === "community"
                ? "bg-indigo-500 text-white"
                : "text-gray-600 hover:bg-gray-300"}
            `}
            onClick={() => router.push("?tab=community")}>
            Community Notes
          </button>
        </div>
        {active === "community" && <CreatNote roomId={roomId} />}
      </div>

      {active === "room" && note && (

        <NoteEditor
          noteId={note.id}
          initialContent={note.content}
          state="static"
          fill
        />
      )}

      {active === "community" && community && (

        <CommunityNotes
          notes={community.communityNote}
          total={community.total}
          roomId={roomId}
        />
      )}

    </div>
  );
}

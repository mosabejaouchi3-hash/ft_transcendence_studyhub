"use client"

import { useState, useRef, useEffect } from "react";
import { FiFileText, FiSearch, FiX, FiMoreVertical } from "react-icons/fi";
import { Editor } from "@/components/dynamic-editor";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { CommunityNote } from "@/lib/types";
import { formatUploadDate } from "@/app/(main)/files/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DeleteNote, UpdateNote } from "./noteop";
import Button from "@/components/button";

export default function CommunityNotes({ notes, total, roomId }: { notes: CommunityNote[]; total: number; roomId: string }) {


  const totalPages = Math.ceil(total / 5);
  const searchParams = useSearchParams();
  const router = useRouter();

  const isMine = searchParams.get("isMine") === "true"
  const query = searchParams.get("q") ?? "";
  const currentPage = Number(searchParams.get("page") ?? "1")



  function changeScope(mine: boolean) {
    const params = new URLSearchParams(searchParams.toString());

    if (mine)
      params.set("isMine", "true");
    else
      params.delete("isMine");

    params.delete("page");

    router.push(`?${params.toString()}`);

  }

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedNote = notes.find(note => note.id === selectedId);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState(query);

  function changePage(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`?${params.toString()}`)
  }


  function changeSearch(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    value = value.trim()
    params.delete("page")

    if (value === "")
      params.delete("q")
    else
      params.set("q", value);
    router.push(`?${params.toString()}`);
  }

  function handleSearch(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    changeSearch(search);
  }


  useEffect(() => {
    if (currentPage > (totalPages || 1))
      changePage(totalPages || 1);
  }, [currentPage, totalPages, changePage])

  useEffect(() => {
    setSearch(query)
  }, [query])

  return (
    <div className="flex flex-col gap-4">

      <form
        onSubmit={handleSearch}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="Search notes ..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          maxLength={50}
          aria-label="search notes"
          className="bg-white border border-gray-300 rounded-md px-3 py-2 w-full max-w-100"
        />
        <button
          type="submit"
          aria-label="search notes"
          className="bg-white border border-gray-300 rounded-md
                   	p-2.5 text-indigo-500 cursor-pointer hover:bg-indigo-50"
        >
          <FiSearch size={20} />
        </button>
      </form>

      <div className="flex gap-6 border-b border-gray-200">
        <button
          type="button"
          onClick={() => changeScope(false)}
          className={`pb-2 text-sm font-medium cursor-pointer border-b-2 ${!isMine
            ? "border-indigo-500 text-indigo-500"
            : "border-transparent text-gray-500 hover:text-indigo-500"
            }`}
        >
          All Notes
        </button>

        <button
          type="button"
          onClick={() => changeScope(true)}
          className={`pb-2 text-sm font-medium cursor-pointer border-b-2 ${isMine
            ? "border-indigo-500 text-indigo-500"
            : "border-transparent text-gray-500 hover:text-indigo-500"
            }`}
        >
          My Notes
        </button>
      </div>
      <dialog
        onClose={() => setSelectedId(null)}
        ref={dialogRef}
        className="m-auto w-[95%] max-w-3xl p-4 max-h-[90%] bg-white rounded-lg backdrop:bg-black/50"
      >
        <div className="flex items-start justify-between gap-3 border-b border-gray-200 pb-3">

          <div className="min-w-0">
            <h2 className=" text-lg font-semibold text-gray-900 truncate">
              {selectedNote?.title}
            </h2>
            <p className="text-xs text-gray-500 mt-1 break-all">
              {selectedNote?.owner?.fullname ?? "Deleted user"} · {selectedNote && formatUploadDate(selectedNote.createdAt)}
            </p>
          </div>
          <button
            type="button"
            aria-label="close note"
            className="p-2 rounded-md text-gray-500 hover:bg-gray-100 cursor-pointer"
            onClick={() => dialogRef.current?.close()}
          >
            <FiX size={20} />
          </button>
        </div>
        {selectedNote && (

          <div className="overflow-y-scroll max-h-150">
            <Editor
              key={selectedNote.id}
              initialContent={selectedNote.content}
              editable={false}
            />
          </div>
        )}

        <button
          className="flex justify-end px-4 py-2 border border-gray-300 rounded-md
                   text-sm text-gray-600 cursor-pointer hover:bg-gray-100"
          onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </dialog>
      {notes.length === 0 && (
        <div className="text-center text-sm text-gray-500 py-8">
          {query
            ? "No matching notes found."
            : isMine
              ? "You haven't created any notes yet."
              : "No community notes yet."}
        </div>
      )}

      {notes.map((note) => (
        <div
          key={note.id}
          className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">

            <div className="flex items-center gap-2 min-w-0">
              <FiFileText className="text-indigo-500" size={20} />
              <button
                type="button"
                className="text-lg font-semibold text-gray-900 cursor-pointer text-left truncate"
                onClick={() => {
                  setSelectedId(note.id)
                  dialogRef.current?.showModal()
                }}
              >
                {note.title}
              </button>
            </div>
            <div >
              {note.canDelete && <>
              <Popover >
                <PopoverTrigger render={<Button className="border-white! text-gray-900! bg-white! cursor-pointer"><FiMoreVertical size={17}/></Button>} />
                  <PopoverContent align="end" alignOffset={5} className="w-35 ring-0! border border-gray-300! bg-white">
                    <DeleteNote roomId={roomId} noteId={note.id} />
                    {note.canEdit && <UpdateNote roomId={roomId} note={note} />}
                  </PopoverContent>
              </Popover>
            </>}
            </div>
          </div>

          <p className="text-sm text-gray-500 truncate">
            {note.description}
          </p>

          <div className="flex items-center justify-between border-t border-gray-200 pt-3">
            <span className="text-sm text-gray-500">
              {note.owner?.fullname ?? "Deleted user"}
            </span>

            <span className="text-sm text-gray-500">
              {formatUploadDate(note.createdAt)}
            </span>
          </div>
        </div>
      ))}
      {totalPages > 1 &&
        <div
          className="flex justify-center items-center gap-4 p-4 border-t border-gray-200"
        >
          <button
            className="border border-[#d1d5dc] bg-white text-indigo-700
                      hover:bg-indigo-50 rounded-md px-3 py-2 text-sm cursor-pointer
                      disabled:bg-[#f3f4f6] disabled:text-[#99a1af] disabled:cursor-not-allowed"
            disabled={currentPage === 1}
            onClick={() => changePage(currentPage - 1)}
          >
            Previous
          </button>
          <p className="text-sm text-gray-500">Page {currentPage} of {totalPages}</p>
          <button
            className="border border-[#d1d5dc] bg-white text-indigo-700
                      hover:bg-indigo-50 rounded-md px-3 py-2 text-sm cursor-pointer
                      disabled:bg-[#f3f4f6] disabled:text-[#99a1af] disabled:cursor-not-allowed"
            disabled={currentPage === totalPages}
            onClick={() => changePage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      }
    </div>
  )
}

"use client"

import { UploadFile } from "@/app/(main)/files/UploadFile"
import type { RoomFile } from "./page"

import { getFileAppearance } from "@/app/(main)/files/fileAppearance"
import { formatUploadDate, formatFileSize } from "@/app/(main)/files/utils"
import { useRef, useState } from "react"
import RoomFileOptions from "./RoomFileOptions"

export default function FileList({ files, roomId }: { files: RoomFile[], roomId: string }) {

  const [search, setSearch] = useState("");

  const [selectedFile, setSelectedFile] = useState<RoomFile | null>(null)
  const fileOptionRef = useRef<HTMLDialogElement>(null);


  const normalizedSearch = search.trim().toLowerCase()
  const visibleFiles = files.filter(
    (file) => file.name.toLowerCase().includes(normalizedSearch)
  )

  let message = null;

  if (files.length === 0)
    message = "No files in this room, Upload one!";
  else if (visibleFiles.length === 0)
    message = "No matching files found";
  return (
    <>
      <div className="flex flex-col justify-between sm:flex-row items-center mb-3 mt-3 gap-3">
        <input
          onChange={(event) => setSearch(event.target.value)}
          type="search"
          placeholder="Search files..."
          className="w-full max-w-100 bg-white outline-none border border-[#d4d4d8] py-2.5 px-3 rounded-md"
        />
        <UploadFile roomId={roomId} />
      </div>
      <div className="flex flex-col gap-2">
        {message ? (
          <p className="mt-8 py-8 text-center text-sm text-[#71717a]">{message}</p>
        ) : visibleFiles.map((file) => {
          const appearance = getFileAppearance(file.extension);
          return (
            <div
              key={file.id}
            >
              <button
                className="
                  cursor-pointer flex items-center gap-3 border text-left w-full
                  border-gray-200 hover:bg-[#f4f4f5] rounded-lg p-3 bg-white
                "
                onClick={() => {
                  setSelectedFile(file)
                  fileOptionRef.current?.showModal()
                }}
              >
                <span className={`${appearance.background} p-2 rounded-md`}>{appearance.icon}</span>
                <div className="flex flex-col gap-1 min-w-0">
                  <span title={file.name} className="truncate">{file.name}</span>
                  <p className="text-xs text-[#71717a] wrap-anywhere">
                    {formatFileSize(file.size)} · {file.uploaderName} · {formatUploadDate(file.uploadedAt)}
                  </p>
                </div>
              </button>
              <RoomFileOptions selectedFile={selectedFile} fileOptionRef={fileOptionRef} roomId={roomId} />
            </div>
          )
        })}
      </div>
    </>
  )
}

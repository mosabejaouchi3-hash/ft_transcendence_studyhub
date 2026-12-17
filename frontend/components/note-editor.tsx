'use client'

import { Editor } from "@/components/dynamic-editor";
import { API } from "@/lib/getAPI";
import { Message } from "@/lib/types";
import { PartialBlock } from "@blocknote/core";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { useRef, useState } from "react";
import { ErrorToaster, SuccessToaster } from "./Toasts";
import { useRouter } from "next/navigation";

export default function NoteEditor({
  noteId,
  initialContent,
  editable = false,
  state = "save",
  fill = false,
  head,
  onChange
}: {
  noteId: string,
  initialContent: PartialBlock[],
  editable?: boolean,
  state?: string,
  head?: string,
  fill?: boolean;
  onChange?: (id: string) => void;
}) {
  const latestContent = useRef<PartialBlock[]>(initialContent);
  const [resetKey, setResetKey] = useState(0);
  const router = useRouter();

  const actions = {
    solve: { label: "Solve", onClick: handleDelete },
    save: { label: "Save", onClick: handleSave },
    edit: { label: "Send", onClick: handleEdit },
  } as const;

  const action = state in actions ? actions[state as keyof typeof actions] : null;

  async function handleSave() {
    let res;

    try {
      res = await API<Message>(`notes/${noteId}`, "PATCH", { content: latestContent.current });
    }
    catch (error) {
      if (isRedirectError(error)) throw error;
      ErrorToaster("Oops! Something went wrong");
      return;
    }

    if (!res.ok) {
      ErrorToaster(res.error.message);
      return;
    }

    SuccessToaster(res.data.message)
    router.refresh();
  }

  async function handleEdit() {
    let res;

    try {
      res = await API<Message>(`notes/send-edits/${noteId}`, "POST", { content: latestContent.current });
    }
    catch (error) {
      if (isRedirectError(error)) throw error;
      ErrorToaster("Oops! Something went wrong");
      return;
    }

    if (!res.ok) {
      ErrorToaster(res.error.message);
      return;
    }

    SuccessToaster(res.data.message)
    latestContent.current = [
      {
        type: "paragraph",
        content: "Add your edit here the room owner will review it, if it accepted it will show in the notes page soon (don't forget o remove this line)"
      },
    ]
    setResetKey((k) => k + 1);
  }

  async function handleDelete() {
    let res;

    try {
      res = await API<Message>(`notes/delete-edits/${noteId}`, "DELETE");
    }
    catch (error) {
      if (isRedirectError(error)) throw error;
      ErrorToaster("Oops! Something went wrong");
      return;
    }

    if (!res.ok) {
      ErrorToaster(res.error.message);
      return;
    }

    SuccessToaster("edit solved")
    onChange?.(noteId)
  }

  return (
    <>
      <div className={`${fill ? "flex-1 min-h-0" : "shrink-0"} flex flex-col gap-2 rounded-lg border border-gray-300 p-2`}>
        {head && <span className="text-sm text-gray-500">{head}</span>}
        {action &&
          <button
            className="w-20 px-4 py-2 bg-indigo-500 rounded-md cursor-pointer text-gray-100 hover:bg-indigo-600"
            onClick={action.onClick}>
            {action.label}
          </button>
        }
        <div className={`${fill ? "flex-1 min-h-0" : ""} bg-white border border-gray-200 rounded-md min-h-0`}>
          <Editor
            key={resetKey}
            initialContent={latestContent.current}
            editable={editable}
            onChange={(blocks) => {
              latestContent.current = blocks;
            }}
          />
        </div>
      </div>
    </>
  )
}
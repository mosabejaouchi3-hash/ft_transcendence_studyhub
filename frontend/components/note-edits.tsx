'use client';

import { ErrorToaster } from "@/components/Toasts";
import { API } from "@/lib/getAPI";
import { ErrorCode } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { PartialBlock } from "@blocknote/core";
import NoteEditor from "./note-editor";

export type editItem = {
  id: string;
  content: PartialBlock[];
  roomId: string;
  userId: string;
}

export type edits = {
  data: editItem[],
  nextCursor: string | null,
  hasMore: boolean
}

export default function EditsList({ roomId }: { roomId: string }) {

  const router = useRouter()

  const [edits, setEdits] = useState<editItem[]>([])

  const [hasMore, setHasMore] = useState(true);
  const [pagesLoaded, setPagesLoaded] = useState(0);

  const cursorRef = useRef<string | null>(null);
  const loadingRef = useRef(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const handleChange = useCallback((id: string) => {
    setEdits((prev) => prev.filter((u) => (u.id !== id)));
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    loadingRef.current = true;

    let res;
    const params = new URLSearchParams({ limit: String(10) });
    if (cursorRef.current) params.set('cursor', String(cursorRef.current));

    try {
      res = await API<edits>(`notes/get-edits/${roomId}?${params}`, "GET")
    } catch (error) {
      ErrorToaster("Oops! Something went wrong")
      loadingRef.current = false;
      return;
    }

    if (!res.ok) {
      loadingRef.current = false;
      if (res.error.code === ErrorCode.FORBIDDEN)
        router.refresh()

      ErrorToaster(res.error.message)
      return;
    }

    setEdits((prev) => [...prev, ...res.data.data]);
    cursorRef.current = res.data.nextCursor;
    setHasMore(res.data.hasMore);
    setPagesLoaded((n) => n + 1)

    loadingRef.current = false;

  }, [hasMore])

  useEffect(() => {
    const loader = loaderRef.current;
    if (!loader) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadMore();
    }, { rootMargin: "200px" })

    observer.observe(loader);
    return () => observer.disconnect();
  }, [loadMore, hasMore, pagesLoaded])

  return (
    <div className="flex-1 min-h-0 lg:h-full flex flex-col gap-4 overflow-y-auto">
      {edits.map((edit) => (
        <NoteEditor
          key={edit.id}
          noteId={edit.id}
          head="Edit Requests"
          state="solve"
          initialContent={edit.content}
          onChange={handleChange}
        />
      ))}
      {hasMore ? (
        <div ref={loaderRef} className="py-10 text-center text-sm text-gray-500">Loading...</div>
      ) : (
        <div className="py-10 text-center text-sm text-gray-500">No More Edit Requests</div>
      )}
    </div>
  )
}
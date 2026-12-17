'use client'

import { Picture } from "@/components/Picture";
import { ErrorToaster } from "@/components/Toasts";
import { API } from "@/lib/getAPI";
import Link from "next/link";
import { use, useCallback, useEffect, useRef, useState } from "react";

type Member = {
  id: string;
  fullname: string;
  username: string;
  email: string;
  avatar: string;
};

export type Members = {
  ownerId: string,
  data: Member[],
  nextCursor: string | null;
  hasMore: boolean;
}

export default function Members({ params }: { params: Promise<{ roomId: string }> }) {

  const [members, setMembers] = useState<Member[]>([])
  const [ownerId, setOwnerId] = useState<string>()
  const [hasMore, setHasMore] = useState(true);
  const [pagesLoaded, setPagesLoaded] = useState(0);

  const cursorRef = useRef<string | null>(null);
  const loadingRef = useRef(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const { roomId } = use(params) ;

  const loadMore = useCallback (async () => {
    if (loadingRef.current || !hasMore) return;

    loadingRef.current = true;

    let res;
    const params = new URLSearchParams({ limit: String(2) });
    if (cursorRef.current) params.set('cursor', String(cursorRef.current));

    try {
      res = await API<Members>(`rooms/${roomId}/members?${params}`, "GET");
    } catch (error) {
      ErrorToaster("Oops! Something went wrong")
      loadingRef.current = false;
      return;
    }

    if (!res.ok) {
      loadingRef.current = false;

      ErrorToaster(res.error.message)
      return;
    }

    setOwnerId(res.data.ownerId);
    setMembers((prev) => [...prev, ...res.data.data]);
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
    <>
  <div className="w-full min-w-0 max-w-5xl mx-auto flex flex-col gap-4">
    <h2 className="text-sm font-semibold text-gray-900">
      Members
    </h2>
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
      {members.map((user) => {
        const isOwner = user.id === ownerId;
        return (
          <Link href={`/profile/${user.username}`}
            key={user.id}
            className={`
              flex items-center gap-3 bg-white min-w-0
              border rounded-xl p-4
              ${isOwner ? "border-indigo-300" : "border-gray-200 hover:border-indigo-200"}
              `}
          >
            <div className="shrink-0">
              <Picture path={user.avatar} shadow={false} size="size-10" />
            </div>
            <div className="flex-1 min-w-0 flex flex-col">
              <h1 className="text-base font-semibold text-gray-900 truncate" title={user.fullname}>{user.fullname}</h1>
              <span className="text-xs text-gray-500 truncate" title={user.email}>{user.email}</span>
            </div>
            {isOwner && <span className="shrink-0 bg-red-100 rounded-md px-1.5 py-1 text-xs font-semibold text-red-500 border border-red-200">owner</span>}
          </Link>
        );
      })}
    </div>
    <div ref={loaderRef} className="text-center p-4 text-gray-400">
      {!hasMore ? 'No more Members' : "Loading ..."}
    </div>
  </div>
</>
  )
}

'use client';

import { ErrorToaster } from "@/components/Toasts";
import UserCard from "@/components/user-card";
import { CurrentUserContext } from "@/lib/auth-provider";
import { API } from "@/lib/getAPI";
import { ErrorCode, UserItem, UsersList } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";

export default function Users() {

  const viwer = useContext(CurrentUserContext)
  const router = useRouter()

  const [users, setUsers] = useState<UserItem[]>([])
  const [hasMore, setHasMore] = useState(true);
  const [pagesLoaded, setPagesLoaded] = useState(0);
  const [searchParam, setSearchParam] = useState<string>("");

  const cursorRef = useRef<string | null>(null);
  const loadingRef = useRef(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const handleStateChange = useCallback((id: string, isBlocked: boolean) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, isBlocked } : u)));
  }, []);

  const handleChange = useCallback((id: string) => {
    setUsers((prev) => prev.filter((u) => (u.id !== id)));
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;

    loadingRef.current = true;

    let res;
    const params = new URLSearchParams({ limit: String(10) });
    if (cursorRef.current) params.set('cursor', String(cursorRef.current));
    if (searchParam) params.set('username', searchParam);

    try {
      res = await API<UsersList>(`users/all/users?${params}`);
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

    setUsers((prev) => [...prev, ...res.data.data]);
    cursorRef.current = res.data.nextCursor;
    setHasMore(res.data.hasMore);
    setPagesLoaded((n) => n + 1)

    loadingRef.current = false;

  }, [hasMore, searchParam])

  const handleSearch = useDebouncedCallback((username: string) => {
    setSearchParam(username)
  }, 300)

  useEffect(() => {
    cursorRef.current = null;
    loadingRef.current = false;
    setUsers([]);
    setHasMore(true);
  }, [searchParam]);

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
    <div>
      <input
        className="bg-white mb-2 outline-none w-full border border-gray-200 py-2.5 px-3 rounded-md"
        type="search"
        placeholder="Search By username"
        onChange={(e) => handleSearch(e.target.value)}
      />
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
        {users.map((user) => (
          <UserCard key={user.id} user={user} view={viwer?.role === "OWNER" ? "OWNER" : "ADMIN"} onStateChange={handleStateChange} onChange={handleChange} />
        ))}
      </div>
      <div ref={loaderRef} className="text-center p-4 text-gray-400">
        {!hasMore ? 'No more Users' : "Loading ..."}</div>
    </div>
  )
}
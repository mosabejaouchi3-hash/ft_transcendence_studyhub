'use client'

import { CiCalendar } from "react-icons/ci";
import { HiDotsHorizontal } from "react-icons/hi";
import { Picture } from "./Picture";
import { GetAvatarPath } from "@/lib/getAvatarPath";
import { ErrorCode, Message, UserItem } from "@/lib/types";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/lib/getAPI";
import { ErrorToaster, SuccessToaster } from "./Toasts";
import { confirmToast } from "./confirm-toster";

export default function UserCard({ user, onStateChange, onChange, view = "ADMIN" }: {
  user: UserItem;
  view: string;
  onStateChange: (id: string, isBlocked: boolean) => void;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [lock, setLock] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter()

  async function toggleState() {
    if (lock) return;

    setLock(true);
    setOpen(false);

    let res;

    try {
      res = await API<Message>(`users/${user.id}/state`, "PATCH", { isBlocked: !user.isBlocked });
    } catch {
      ErrorToaster("Oops! Something went wrong")
      setLock(false);
      return;
    }

    if (!res.ok) {
      if (res.error.code === ErrorCode.FORBIDDEN)
        router.refresh()

      ErrorToaster(res.error.message)
      setLock(false); 
      return;
    }

    SuccessToaster(res.data.message);
    onStateChange(user.id, !user.isBlocked);
    setLock(false);
  }

  async function toggleRole() {
    if (lock) return;

    setLock(true);
    setOpen(false);

    let res;
    const newRole = user.role === "USER" ? "ADMIN" : "USER";

    try {
      res = await API<Message>(`users/${user.id}/role`, "PATCH", { role: newRole });
    } catch {
      ErrorToaster("Oops! Something went wrong")
      setLock(false);
      return;
    }

    if (!res.ok) {
      if (res.error.code === ErrorCode.FORBIDDEN)
        router.refresh()

      ErrorToaster(res.error.message)
      setLock(false); 
      return;
    }

    SuccessToaster(res.data.message);
    onChange(user.id);
    setLock(false);
  }

  async function RemoveUser() {
    if (lock) return;

    setLock(true);
    setOpen(false);

    let res;

    try {
      res = await API<Message>(`users/${user.id}`, "DELETE");
    } catch {
      ErrorToaster("Oops! Something went wrong")
      setLock(false);
      return;
    }

    if (!res.ok) {
      if (res.error.code === ErrorCode.FORBIDDEN)
        router.refresh()

      ErrorToaster(res.error.message)
      setLock(false); 
      return;
    }

    SuccessToaster(res.data.message);
    onChange(user.id);
    setLock(false);
  }

  useEffect(() => {
    if (!open) return;

    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    }

    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open])

  return (
    <div key={user.id} className="flex flex-col gap-4 p-4 bg-white border border-gray-200 rounded-xl min-w-0">
      <div className="flex justify-between gap-2 min-w-0">
        <div className="flex-1 min-w-0 flex gap-3 items-center">
          <div className="shrink-0">
            <Picture size="size-12" path={GetAvatarPath(user.avatar)} shadow={false} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-gray-900 truncate" title={user.fullname}>{user.fullname}</h1>
            <p className="text-xs text-gray-500 truncate" title={user.username}>@{user.username}</p>
            <p className="text-xs text-gray-500 truncate" title={user.email}>{user.email}</p>
          </div>
        </div>
        <div ref={menuRef} className="relative shrink-0">
          <HiDotsHorizontal className="size-4 mt-2 mr-1 rounded-md text-gray-500 hover:text-gray-900 cursor-pointer" onClick={() => setOpen((prev) => !prev)} />
          {open &&
            <div className="absolute right-0 top-8 z-20 w-44 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
              <button
                className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-100 cursor-pointer"
                onClick={() => router.push(`/profile/${user.username}`)}
              >
                view profile
              </button>
              <button
                className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-red-600 hover:bg-gray-100 cursor-pointer"
                onClick={() => confirmToast({
                  title: user.isBlocked ? "Unblock this User" : "Block this User",
                  description: "This will change this user state.",
                  actionLabel: user.isBlocked ? "Unblock" : "Block",
                  danger: true,
                  onConfirm: toggleState,
                })}
              >
                {user.isBlocked ? "Unblock" : "Block"}
              </button>
              {view === "OWNER" && <>
                <button
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-red-600 hover:bg-gray-100 cursor-pointer"
                  onClick={() => confirmToast({
                    title: user.role === "USER" ? "Change To Admin User" : "Change To Normal User",
                    description: "This will change this user role.",
                    actionLabel: "Change",
                    danger: true,
                    onConfirm: toggleRole,
                  })}
                >
                  {user.role === "USER" ? "Change To Admin" : "Change To User"}
                </button>
                <button
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-red-600 hover:bg-gray-100 cursor-pointer"
                  onClick={() => confirmToast({
                    title: "Delete User",
                    description: "This will permanently delete this user.",
                    actionLabel: "Delete",
                    danger: true,
                    onConfirm: RemoveUser,
                  })}
                >
                  Delete User
                </button>
              </>
              }
            </div>
          }
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${user.isBlocked ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"} `}>
          <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
          {user.isBlocked ? "blocked" : "active"}
        </span>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <CiCalendar />
          Joined{" "}
          {user?.createdAt &&
            new Date(user.createdAt).toLocaleDateString("en-Us", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
        </div>
      </div>
    </div>
  )
}
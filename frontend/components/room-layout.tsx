"use client";

import { useNotifications } from "@/hooks/use-notifications";
import { CurrentUserContext } from "@/lib/auth-provider";
import { CurrentRoomContext } from "@/lib/room-provider";
import Link from "next/link";
import { redirect, usePathname } from "next/navigation";
import { useContext } from "react";
import { AiOutlineGlobal } from "react-icons/ai";
import { FaArrowLeft } from "react-icons/fa";
import { RxPeople } from "react-icons/rx";

export default function RoomLayout({ children }: { children: React.ReactNode }) {
  const room = useContext(CurrentRoomContext);
  const user = useContext(CurrentUserContext);
  const pathname = usePathname();
  const notifcations = useNotifications();

  if (!room) redirect("/rooms");

  const tabs = [
    { label: "Notes", path: "notes" },
    { label: "Chat", path: "chat" },
    { label: "Files", path: "files" },
    user?.id === room.ownerId ? { label: "Approve", path: "approve" } : { label: "Edit Note", path: "edit" },
  ];

  return (
    <div className="flex flex-col gap-4 h-full min-h-0">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex items-center gap-3 ">
          <Link href="/rooms" className="text-gray-400 hover:text-gray-700">
            <FaArrowLeft />
          </Link>
          <div className="min-w-0 flex gap-2 items-center ">
            <AiOutlineGlobal className="p-2 size-8 bg-indigo-50 text-indigo-500 rounded-lg" />
            <div className="min-w-0 flex-1 ">
              <h1 className="text-sm font-semibold text-gray-900 truncate">{room.name}</h1>
              <p className="text-xs text-gray-400 truncate">{room.description}</p>
            </div>
          </div>
        </div>
        <Link
          href={`/rooms/${room.id}/members`}
          className={`
            flex justify-center items-center gap-2 rounded-md p-2.5 text-gray-900 border
            ${`/rooms/${room.id}/members` !== pathname ? "bg-white border-gray-200" : "border-indigo-500 text-indigo-600"}
            hover:border-indigo-500 hover:text-indigo-600
          `}
        >
          <RxPeople className="font-medium" />
          <span className="max-sm:hidden text-xs font-medium">Members</span>
        </Link>
      </div>
      <div className="flex max-md:justify-between md:gap-4 border-b border-gray-200">
        {tabs.map((tab) => {
          const href = `/rooms/${room.id}/${tab.path}`;
          const active = pathname === href;

          const chatUnread = tab.label === "Chat" && room.chatId
            ? notifcations.notifications.get(room.chatId)?.unreadCount ?? 0
            : 0;

          return (
            <Link
              key={tab.path}
              href={href}
              className={`relative px-3 py-2.5 text-sm font-medium border-b-2 ${active ? "border-indigo-500 text-indigo-600" : "text-gray-500 border-transparent"
                }`}
            >
              {chatUnread > 0 && (
                <span className="absolute top-2 animate-ping right-0 size-1 flex rounded-full bg-indigo-700 text-white text-[10px]">
                  {/* {chatUnread > 99 ? "99+" : chatUnread} */}
                </span>
              )}

              {tab.label}
            </Link>
          );
        })}
      </div>
      {children}
    </div>
  );
}

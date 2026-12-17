"use client";

import { useNotifications } from "@/hooks/use-notifications";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationBubble } from "./notificationBubble";
import { useFriendReq } from "@/hooks/use-friendReq";

export default function NavLink({
  to,
  label,
  onClick,
  className = "text-gray-400 hover:text-gray-100 hover:bg-gray-800",
  children,
}: {
  to: string;
  label: string;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const NotificationChat = useNotifications();
  const FriendReq = useFriendReq();
  const pathname = usePathname();
  const isActive = pathname === to || pathname.startsWith(`${to}/`);

  return (
    <Link
      href={to}
      prefetch={to === "/logout" ? false : undefined}
      onClick={onClick}
      className={`
        flex items-center gap-2.5 px-2.5 py-2
        rounded-md text-sm [&>svg]:text-base
        ${isActive ? "text-gray-100 bg-gray-800 [&>svg]:text-indigo-400" : className}
        `}
    >
      {children}
      {label}
      {to === "/chat" && NotificationChat.totalDirectUnread > 0 && (
        <NotificationBubble count={NotificationChat.totalDirectUnread} />
      )}
      {to === "/friends" && FriendReq.hasNotification && (
        <span className="ml-auto size-2 rounded-full bg-(--specific-color)" />
      )}
    </Link>
  );
}

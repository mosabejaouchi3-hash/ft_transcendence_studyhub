"use client";

import { ConfirmToaster } from "@/components/confirm-toster";
import { CurrentUserContext } from "@/lib/auth-provider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext } from "react";

export default function Admin({ children }: { children: React.ReactNode }) {
  const user = useContext(CurrentUserContext);
  const pathname = usePathname();

  if (user?.role !== "ADMIN" && user?.role !== "OWNER")
    return <h1 className="text-center pt-20 text-xl">Access denied</h1>;

  return (
    <div className="flex flex-col gap-4 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Admin</h1>
        <p className="text-sm text-gray-500">Management of Users</p>
      </div>
      <div className="flex gap-4 border-b border-gray-200">
        <Link
          className={`px-4 py-2.5 text-sm font-medium border-b-2 cursor-pointer ${pathname === "/admin/users" ? "border-indigo-500 text-indigo-600" : "text-gray-500 border-transparent"}`}
          href={"/admin/users"}
        >
          Users
        </Link>
        {user?.role === "OWNER" && (
          <Link
            className={`px-4 py-2.5 text-sm font-medium border-b-2 cursor-pointer ${pathname === "/admin/admins" ? "border-indigo-500 text-indigo-600" : "text-gray-500 border-transparent"}`}
            href={"/admin/admins"}
          >
            Admins
          </Link>
        )}
      </div>
      <div>
        {children}
        <ConfirmToaster />
      </div>
    </div>
  );
}

'use client'

import { Picture } from "@/components/Picture";
import { CurrentUserContext } from "@/lib/auth-provider";
import { GetAvatarPath } from "@/lib/getAvatarPath";
import Link from "next/link";
import { useContext } from "react";
import { CiCalendar } from "react-icons/ci";
import { HiOutlineMail } from "react-icons/hi";
import { LuPen } from "react-icons/lu";

export function ProfileCard() {
  const user = useContext(CurrentUserContext);

  return (
    <div
      className="
    min-w-0 pt-22 pb-4 px-8 rounded-xl border border-gray-200 bg-white
    relative before:absolute before:rounded-t-xl
    before:left-0 before:top-0 before:h-36 before:w-full
    before:bg-linear-to-bl before:from-indigo-600 before:to-indigo-400
    "
    >
      <div className="flex max-md:flex-col max-md:items-center md:justify-between items-end max-md:mb-2 gap-5">
        <div className="shrink-0">
          <Picture size={"size-30"} path={GetAvatarPath(user?.avatar ?? "")} shadow={true} />
        </div>
        <Link
          href="/settings"
          className="flex items-center gap-2.5 px-4 py-2 rounded-md text-sm text-white bg-indigo-500 hover:bg-indigo-600 border-2 border-white"
        >
          <LuPen />
          Edit
        </Link>
      </div>

      <div className="mt-10 flex flex-col max-md:items-center gap-4 min-w-0">
        <div className="flex flex-col gap-1.5 max-md:items-center min-w-0 max-w-full">
          <h2 className="text-xl font-bold text-gray-900 max-md:text-center wrap-anywhere">{user?.fullname}</h2>
          <p className="text-sm text-gray-500 max-md:text-center wrap-anywhere">@{user?.username}</p>
        </div>

        <p className="text-sm border-y p-2.5 border-y-gray-200 w-full max-md:text-center text-gray-700 leading-relaxed wrap-anywhere">
          {user?.bio}
        </p>

        <div className="flex flex-col max-md:items-center sm:flex-row gap-4 text-gray-500 min-w-0 max-w-full">
          <span className="flex items-start gap-1 min-w-0">
            <HiOutlineMail className="mt-1 shrink-0" />
            <span className="wrap-anywhere">{user?.email}</span>
          </span>
          <span className="flex items-center gap-1 sm:shrink-0">
            <CiCalendar />
            Joined{" "}
            {user?.createdAt &&
              new Date(user.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
          </span>
        </div>
      </div>
    </div>
  );
}
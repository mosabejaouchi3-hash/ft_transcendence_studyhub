import { Activities } from "@/components/Activities";
import ErrorPage from "@/components/error-page";
import { API } from "@/lib/getAPI";
import { ErrorCode, UserProfile } from "@/lib/types";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { redirect } from "next/navigation";
import { CiCalendar } from "react-icons/ci";
import { HiOutlineMail } from "react-icons/hi";
import { ProfileHeader } from "./ProfileHeader";

export default async function PublicProfile({ params }: { params: Promise<{ username: string }> }) {

  const { username } = await params;
  let res;

  try {
    res = await API<UserProfile>(`users/profile/${username}`, "GET");
  }
  catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />
  }

  if (!res.ok) {
    if (res.error.code === ErrorCode.NOT_FOUND) redirect("/dashboard")

    return <ErrorPage />
  }

  const user = res.data;

  return (
    <div className="flex flex-col justify-center gap-4 w-full min-w-0 max-w-4xl mx-auto">
      <div
        className="
    min-w-0 pt-22 pb-4 px-8 rounded-xl border border-gray-200 bg-white
    relative before:absolute before:rounded-t-xl
    before:left-0 before:top-0 before:h-36 before:w-full
    before:bg-linear-to-bl before:from-indigo-600 before:to-indigo-400
    "
      >
        <ProfileHeader user={user} />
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
      <Activities path={`activity-logs/${username}`} />
    </div>
  );
}

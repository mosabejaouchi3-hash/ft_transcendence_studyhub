import StateBox from "@/components/state-box";
import { FiBookOpen, FiClock, FiFileText, FiUsers } from "react-icons/fi";
import { ProfileCard } from "./ProfileCard";
import { Activities } from "@/components/Activities";
import { DashboardDto, ErrorCode } from "@/lib/types";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "@/components/error-page";
import { redirect } from "next/navigation";

export default async function MyProfile() {
  let res;
  try {
    res = await API<DashboardDto>("dashboard", "GET");
  }
  catch (error) {
    if (isRedirectError(error)) throw error;
    return <ErrorPage />
  }
  if (!res.ok) {
    if (res.error.code === ErrorCode.NOT_FOUND) redirect("/logout");
    else return <ErrorPage />;
  }

  return (
    <div className="flex flex-col gap-4 max-w-4xl mx-auto pb-4">
      <ProfileCard />
      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StateBox icon={FiBookOpen} title="Rooms" total={res.data.rooms.toString()} />
        <StateBox icon={FiUsers} title="Friends" total={res.data.friends.toString()} />
        <StateBox icon={FiClock} title="Hours" total={Math.floor(res.data.totalHours / 3600).toString()} />
        <StateBox icon={FiFileText} title="Files" total={res.data.files.toString()} />
      </div>
      <Activities path="activity-logs" />
    </div>
  );
}
import StateBox from "@/components/state-box";
import { DashboardDto } from "@/lib/types";
import { FiBookOpen, FiClock, FiFileText, FiUsers } from "react-icons/fi";

export default function StaticCard({ dashboard }: { dashboard: DashboardDto }) {
  const stats = [
    { icon: FiBookOpen, title: "Rooms", total: `${dashboard.rooms}` },
    { icon: FiUsers, title: "Friends", total: `${dashboard.friends}` },
    { icon: FiClock, title: "Hours", total: `${Math.floor(dashboard.totalHours / 3600)}` },
    { icon: FiFileText, title: "Files", total: `${dashboard.files}` }];
  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
      {stats.map((s) => (
        <StateBox key={s.title} icon={s.icon} title={s.title} total={s.total} />
      ))}
    </div>
  );
}
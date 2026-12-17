"use client";

import { ResponsiveContainer, XAxis, YAxis, Tooltip, AreaChart, Area, CartesianGrid } from "recharts";
import { Card, CardContent } from "../../../components/ui/card";
import StaticCard from "../../../components/staticCard";
import StudyHoursChart from "../../../components/pieChartX";
import { DashboardDto } from "@/lib/types";
import Link from "next/link";
import { LuCompass, LuUpload, LuUserPlus } from "react-icons/lu";


function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-semibold text-indigo-600">{payload[0].value} hours</p>
    </div>
  );
}

function QuickActions() {
  const style = `
      flex items-center justify-center gap-2
      rounded-md px-4 py-3
      text-sm font-medium
    `;

  const secondary = `
      bg-gray-100 text-gray-700
      hover:bg-gray-200
    `;
  return (
    <section className="w-full">
      <h2 className="mb-3 text-lg font-semibold text-gray-800">Quick actions</h2>
      <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
        <Link
          href="/rooms"
          className={`${style} bg-indigo-500 text-white hover:bg-indigo-600`}
        >
          <LuCompass size={20} />
          Browse rooms
        </Link>

        <Link
          href="/friends/search"
          className={`${style} ${secondary}`}
        >
          <LuUserPlus size={20} />
          Find friends
        </Link>

        <Link
          href="/files"
          className={`${style} ${secondary}`}
        >
          <LuUpload size={20} />
          Upload file
        </Link>
      </div>
    </section>
  )
}

export default function Dashboard({ dashboard }: { dashboard: DashboardDto }) {

  const totalSeconds = dashboard.week.reduce((sum, d) => sum + d.hours, 0);
  const total = totalSeconds / 3600;
  const average = total / dashboard.week.length;
  const chartData = dashboard.week.map(d => ({ day: d.day, hours: Math.floor(d.hours / 3600) }));

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 sm:gap-6 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Dashboard</h1>
      </div>
      <section className="w-full">
        <StaticCard dashboard={dashboard} />
      </section>
      <QuickActions />
      <section className="grid w-full grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <Card className="w-full rounded-3xl ring-0! border border-gray-300! bg-white shadow-sm xl:col-span-2">
          <CardContent className="flex h-full flex-col gap-6 p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 sm:text-2xl">Study Activity</h2>
                <p className="text-sm text-gray-500 sm:text-base">Hours studied per day this week</p>
              </div>

              <div className="flex gap-3">
                <div className="rounded-2xl bg-indigo-50 px-4 py-2">
                  <p className="text-xs text-indigo-400">Total</p>
                  <p className="text-base font-semibold text-indigo-700">{Math.floor(total)}h</p>
                </div>
                <div className="rounded-2xl bg-gray-50 px-4 py-2">
                  <p className="text-xs text-gray-400">Daily avg</p>
                  <p className="text-base font-semibold text-gray-700">{Math.round(average)}h</p>
                </div>
              </div>
            </div>

            <div className="h-60 w-full sm:h-80 lg:h-95">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="studyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#615fff" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#615fff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "gray", fontSize: 13 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 24]}
                    ticks={[0, 6, 12, 18, 24]}
                    tick={{ fill: "gray", fontSize: 13 }}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#615fff", strokeDasharray: 4 }} />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#615fff"
                    strokeWidth={2.5}
                    fill="url(#studyGradient)"
                    dot={{ r: 3, fill: "#fff", stroke: "#615fff", strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: "#615fff", stroke: "#fff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="w-full xl:col-span-1">
          <StudyHoursChart dashboard={dashboard} />
        </div>
      </section>
    </div>
  );
}
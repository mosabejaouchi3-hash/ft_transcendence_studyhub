'use client'

import { HiOutlineLightningBolt } from "react-icons/hi";

export default function Logo({ icon = false, dark = false, big = false }: { icon?: boolean; dark?: boolean; big?:boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`flex justify-center items-center ${ big ? "w-8 h-8" : "w-7 h-7"} bg-indigo-500 rounded-lg`}>
        <HiOutlineLightningBolt className={`${ big ? "w-4.5 h-4.5" : "w-4.5 h-4.5"} text-white`} />
      </div>
      {!icon && <p className={`${big ? "text-xl" : "text-sm"} font-semibold ${dark ? "text-gray-900" : "text-white"}`}>StudyHub</p>}
    </div>
  );
}

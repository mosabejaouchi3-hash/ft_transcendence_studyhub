'use client'

import { useContext, useState } from "react";
import Aside from "./aside";
import Header from "./header";
import { CurrentUserContext } from "@/lib/auth-provider";

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = useContext(CurrentUserContext);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full text-sm bg-gray-50">
      <Aside isOpen={isOpen} setIsOpen={setIsOpen} role={user?.role ?? "USER"}/>
      <div className="flex-1 flex flex-col min-w-0">
        <Header avatar={user?.avatar ?? ""} onClick={setIsOpen} />
        <main className="flex-1 px-4 sm:px-6 py-4 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
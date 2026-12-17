"use client";

import { CurrentUserContext } from "@/lib/auth-provider";
import { redirect } from "next/navigation";
import { useContext } from "react";

export default function Dashboard() {
  const user = useContext(CurrentUserContext);

  if (user?.role === "ADMIN" || user?.role === "OWNER")
    redirect("/admin/users");

  redirect("/dashboard");
}

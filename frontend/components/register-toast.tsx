"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SuccessToaster } from "./Toasts";

export default function RegisterToast() {
  const key = useSearchParams().get("toast");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (key !== "registered") return;

    SuccessToaster("Account created successfully!", "registered")
    router.replace(pathname);
  }, [key, pathname, router]);

  return null;
}
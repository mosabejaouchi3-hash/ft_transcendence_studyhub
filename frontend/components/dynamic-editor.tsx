"use client";

import dynamic from "next/dynamic";

export const Editor = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => (
    <div className="min-h-40 h-full animate-pulse rounded-md bg-gray-100" />
  ),
});
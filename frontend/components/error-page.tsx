"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ErrorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleRetry = () => {
    setLoading(true);
    router.refresh();
    setTimeout(() => setLoading(false), 800);
  };

  return (
    <main className="flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="text-2xl font-bold">Something went wrong!</h2>

      <p>Please try again later.</p>

      <button
        type="button"
        onClick={handleRetry}
        disabled={loading}
        className="flex cursor-pointer items-center gap-2 rounded-md bg-indigo-600 px-5 py-2 text-white transition-all hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading && (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
        )}

        {loading ? "Retrying..." : "Try again"}
      </button>
    </main>
  );
}
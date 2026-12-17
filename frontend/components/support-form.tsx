"use client";

import { SubmitEvent } from "react";

export default function SupportForm({ email }: { email: string }) {
  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const subject = encodeURIComponent(String(formData.get("subject") ?? ""));
    const body = encodeURIComponent(String(formData.get("body") ?? ""));

    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="subject" className="text-sm font-medium text-gray-700">
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          required
          placeholder="What is it about?"
          className={`h-9 rounded-md border border-gray-200 px-3 text-sm text-gray-900 outline-none focus:border-indigo-500`}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="body" className="text-sm font-medium text-gray-700">
          Message
        </label>
        <textarea
          id="body"
          name="body"
          required
          rows={8}
          maxLength={1500}
          placeholder="Describe your problem..."
          className={`py-2 rounded-md border border-gray-200 px-3 text-sm text-gray-900 outline-none focus:border-indigo-500`}
        />
      </div>

      <button
        type="submit"
        className="h-9 rounded-md bg-indigo-500 px-4 text-sm font-medium text-white hover:bg-indigo-600 cursor-pointer"
      >
        Send
      </button>
    </form>
  );
}
"use server";

import { ApiResult, ErrorCode } from "@/lib/types";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_URL = process.env.API_INTERNAL_URL;

export async function API<T>(path: string, method: string = "GET", body?: unknown): Promise<ApiResult<T>> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const isForm = body instanceof FormData;
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body !== undefined && !isForm  && { "Content-Type": "application/json" }),
    },
	...(body !== undefined && { body: isForm ? body : JSON.stringify(body) }),
    cache: "no-cache",
  });

  const data = await res.json();

  if (!res.ok) {
    if (data.code == ErrorCode.INVALID_TOKEN || data.code == ErrorCode.ACCOUNT_BLOCKED) redirect("/logout");
    
    return { ok: false, status: res.status, error: { code: data.code, message: data.message, details: data.details } };
  }

  return { ok: true, status: res.status, data };
}
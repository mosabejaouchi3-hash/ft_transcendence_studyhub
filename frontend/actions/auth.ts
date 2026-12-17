"use server";

import * as z from "zod";
import { LoginState, LoginFormSchema, registerState, RegisterFormSchema } from "@/lib/definitions";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ErrorCode, Token } from "@/lib/types";
import { API } from "@/lib/getAPI";

export async function loginAction(_state: LoginState, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const validatedFields = LoginFormSchema.safeParse({ email, password });

  if (!validatedFields.success)
    return {
      errors: z.flattenError(validatedFields.error).fieldErrors,
      values: { email },
      message: "",
    };

  let res;

  try {
    res = await API<Token>("auth/login", "POST", { email, password });
  } catch (error) {
    return {
      errors: {},
      values: { email },
      message: "Something went wrong. Please try later.",
    };
  }

  if (!res.ok) {
    if (
      res.error.code === ErrorCode.INVALID_CREDENTIALS ||
      res.error.code === ErrorCode.LOGIN_BLOCKED ||
      res.error.code === ErrorCode.OAUTH_LOGIN
    )
      return {
        errors: {},
        values: { email },
        message: res.error.message,
      };

    return {
      errors: {},
      values: { email },
      message: "Something went wrong. Please try later.",
    };
  }

  const cookieStore = await cookies();

  cookieStore.set("token", res.data.token, {
    httpOnly: true,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  redirect("/dashboard");
}

export async function registerAction(_state: registerState, formData: FormData) {
  const fullname = String(formData.get("fullname") ?? "");
  const username = String(formData.get("username") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const validatedFields = RegisterFormSchema.safeParse({ fullname, username, email, password });

  if (!validatedFields.success)
    return {
      errors: z.flattenError(validatedFields.error).fieldErrors,
      values: { fullname, username, email },
      message: "",
    };

  let res;

  try {
    res = await API<Token>("auth/register", "POST", { fullname, username, email, password });
  } catch (error) {
    return {
      errors: {},
      values: { fullname, username, email },
      message: "Something went wrong. Please try later.",
    };
  }

  if (!res.ok) {
    if (
      res.error.code === ErrorCode.USERNAME_EXISTS ||
      res.error.code === ErrorCode.EMAIL_EXISTS ||
      res.error.code === ErrorCode.OAUTH_LOGIN
    )
      return {
        errors: {
          username: res.error.code === ErrorCode.USERNAME_EXISTS ? [res.error.message] : undefined,
          email: res.error.code === ErrorCode.EMAIL_EXISTS ? [res.error.message] : undefined,
        },
        values: { fullname, username, email },
        message: res.error.code === ErrorCode.OAUTH_LOGIN ? res.error.message : "",
      };

    return {
      errors: {},
      values: { fullname, username, email },
      message: "Something went wrong. Please try later.",
    };
  }

  const cookieStore = await cookies();

  cookieStore.set("token", res.data.token, {
    httpOnly: true,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });
  
    redirect("/dashboard?toast=registered");
}

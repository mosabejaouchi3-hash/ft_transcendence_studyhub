import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const token = request.cookies.has("token");

  const { pathname } = request.nextUrl;

  if (!token && pathname != "/login" && pathname != "/register" && pathname != "/")
    return NextResponse.redirect(new URL("/login", request.url))

  if (token && (pathname == "/login" || pathname === "/" || pathname == "/register"))
    return NextResponse.redirect(new URL("/dashboard", request.url))

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard",
    "/rooms",
    "/friends",
    "/chat",
    "/files",
    "/profile",
    "/admin",
    "/settings",
    "/",
  ],
};
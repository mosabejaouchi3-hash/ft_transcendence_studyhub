import { cookies } from "next/headers";

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (token === undefined) {
    return Response.json(
      { message: "Missing authentication token" },
      { status: 401 }
    )
  }

  if (request.body === null) {
    return Response.json(
      { message: "Missing request body"},
      { status: 400}
    );
  }

  const contentType = request.headers.get("content-type");
  if (!contentType?.startsWith("multipart/form-data")) {
    return Response.json(
      { message: "Expected multipart/form-data"},
      { status: 415}
    );
  }

  const roomId = new URL(request.url).searchParams.get("roomId")

  const uploadPath =
    roomId !== null
    ? `rooms/${encodeURIComponent(roomId)}/files/upload`
    : "files/upload";
  const backendUrl = process.env.API_INTERNAL_URL + uploadPath;
  const response = await fetch(backendUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": contentType,
    },
    body: request.body,
    duplex: "half"
  } as RequestInit );
  return response;
}

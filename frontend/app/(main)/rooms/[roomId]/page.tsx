import { redirect } from "next/navigation";

export default async function Dashboard({params}: {params: Promise<{ roomId: String }>}) {
  const { roomId } = await params;

  redirect(`/rooms/${roomId}/notes`);
}

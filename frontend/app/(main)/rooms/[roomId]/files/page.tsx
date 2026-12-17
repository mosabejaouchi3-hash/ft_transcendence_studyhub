import { API } from "@/lib/getAPI";
import FileList from "./RoomFilesBrowser";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "@/components/error-page";

export type RoomFile = {
    id: string;
    name: string;
    extension: string;
    size: number | null;
    uploaderId: string;
    uploaderName: string;
    uploadedAt: string;
    canDelete: boolean
}

export default async function Files({params} : PageProps<'/rooms/[roomId]/files'>) {

  const { roomId } = await params;
  let res;
  try {
    res = await API <RoomFile[]>(`rooms/${roomId}/files`, 'GET')

  } catch (error) {
    if (isRedirectError(error)) throw error;
      return <ErrorPage />
  }
  if (!res.ok)
    return <ErrorPage />
  const roomFiles = res.data;
  return (
    <div className="w-full max-w-5xl mx-auto">
    <FileList files={roomFiles} roomId={roomId}/>
    </div>
  );
}

import ErrorPage from "@/components/error-page";
import NoteEditor from "@/components/note-editor";
import { API } from "@/lib/getAPI";
import { Note } from "@/lib/types";
import { PartialBlock } from "@blocknote/core";
import { isRedirectError } from "next/dist/client/components/redirect-error";

export default async function EditNote({ params }: { params: Promise<{ roomId: string }> }) {

	const { roomId } = await params;

	let res;
	try {
		res = await API<Note>(`notes/${roomId}`, "GET");
	}
	catch (error) {
		if (isRedirectError(error)) throw error;
		return <ErrorPage />
	}

	if (!res.ok) {
		return <ErrorPage />
	}

	const initialContent: PartialBlock[] = [
		{
			type: "paragraph",
			content: "Add your edit here the room owner will review it, if it accepted it will show in the notes page soon (don't forget o remove this line)"
		},
	];

	return (
		<NoteEditor
			noteId={res.data.id}
			initialContent={initialContent}
			state="edit"
			editable
		/>
	)
}
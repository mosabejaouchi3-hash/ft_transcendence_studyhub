import { Button } from '../../../../../@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/@/components/ui/dialog';
import { Input } from "@/@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil } from "lucide-react"
import { Editor } from "@/components/dynamic-editor";
import { PartialBlock } from "@blocknote/core";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { ErrorToaster, InfoToaster, SuccessToaster } from "@/components/Toasts";



function DeleteNote({ roomId, noteId }: { roomId: string, noteId: string }) {
    const router = useRouter();
    async function deletenote(e: React.MouseEvent<HTMLButtonElement>) {
        e.stopPropagation();
        let response
        try {
            response = await API<any>(`notes/${roomId}/community/${noteId}`, "DELETE");
            if (!response.ok) {
                ErrorToaster("Oops! You are not room owner");
                router.refresh();
                return;
            }
            else {
                InfoToaster("Note Deleted Successfully");
                router.refresh();
            }
        }
        catch (error) {
            if (isRedirectError(error)) throw error;
            ErrorToaster("Oops! Something went wrong");
        }
    }
    return (
        <>
            <Dialog>
                <DialogTrigger render={<Button onClick={(e: React.MouseEvent<HTMLButtonElement>) => e.stopPropagation()} className="w-full rounded-lg border bg-white px-6 py-2 font-medium text-red-600 transition-all duration-200 hover:bg-red-500 hover:text-white hover:shadow-lg">Delete </Button>} />
                <DialogContent className="bg-white ring-0! border border-gray-300">
                    <DialogHeader>
                        <DialogTitle className="font-bold text-gray-800 flex justify-center" >Are you sure ?</DialogTitle>
                    </DialogHeader>
                    <DialogTrigger render={<Button onClick={deletenote} className="w-full rounded-lg border border-red-500  px-6 py-2 font-medium text-red-600 transition-all duration-200 hover:bg-red-500 hover:text-white hover:shadow-lg">Delete note </Button>} />
                </DialogContent>
            </Dialog>
        </>
    )
}


function UpdateNote({ roomId, note }: { roomId: string, note: any }) {
    const router = useRouter();
    const [noteName, setnoteName] = useState(note.title || "");
    const [description, setDescription] = useState(note.description || "");
    const [content, setContent] = useState<PartialBlock[]>(note.content || []);
    const [open, setOpen] = useState(false);
    const [contentChanged, setContentChanged] = useState(false);
    const [IsLoading, setIsLoading] = useState(false);

    function handleOpenChange(val: boolean){
        setOpen(val);
        if (val)
        {
            setnoteName(note.title || "");
            setDescription(note.description || "");
            setContent(note.content || []);
            setContentChanged(false);
        }
    }

    async function handleSubmit(e: any) {
        e.preventDefault();
        const payload: any = {};
        if (noteName.trim()) payload.title = noteName.trim();
        if (description.trim()) payload.description = description.trim();
        if (contentChanged){
            payload.content = content;
        }
        if (IsLoading || Object.keys(payload).length === 0) return;
        setIsLoading(true)
        let response
        try {
            response = await API<any>(`notes/${roomId}/community/${note.id}`, "PATCH", payload);

            if (!response.ok) {
                ErrorToaster("Oops! You are not room owner");
                return;
            }
            else {
                InfoToaster("Note update Successfully");
                router.refresh();
                setOpen(false);
            }
        }
        catch (error) {
            if (isRedirectError(error)) throw error;
            ErrorToaster("Oops! Something went wrong");
        }
        finally
        {
            setIsLoading(false);
        }
    }
    return (
        <>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger render={<Button className="w-full cursor-pointer hover:bg-gray-100 hover:text-indigo-700"> <Pencil /> Edit </Button>} />
                <DialogContent className="sm:max-w-3xl bg-white ring-0! border border-gray-300!">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <DialogHeader>
                            <DialogTitle className="font-bold text-gray-900">Update your note info</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-2">
                            <p className="font-semibold text-gray-900">Note name </p>
                            <Input maxLength={50} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={noteName} onChange={(e) => setnoteName(e.target.value)} type="text" placeholder='Note name' />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900" >Description</p>
                            <Input maxLength={255} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={description} onChange={e => setDescription(e.target.value)} type="text" placeholder='Description' />
                        </div>
                        <p className="font-semibold text-gray-900" >Content</p>
                        <div className="h-100 flex-1 bg-white border border-gray-200 rounded-md  overflow-y-auto">
                            <Editor key={note.id} initialContent={ Array.isArray(note.content) && note.content.length > 0 ? note.content :  [
                                {
                                    type: "paragraph",
                                    content:
                                        "No notes added yet, try click on edit notes to add some",
                                },
                                { type: "paragraph", content: [] },
                            ]} editable={true} onChange={(blocks) => {setContent(blocks); setContentChanged(true)}} />
                        </div>
                        <div className="flex justify-center">
                            <Button className="w-60 bg-(--specific-color) hover:bg-(--hover-color) text-white" type="submit" disabled={IsLoading || noteName.trim().length < 3 || !description.trim()} >Update</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    )
}

function CreatNote({ roomId }: { roomId: string }) {
    const router = useRouter();
    const [NoteName, setNoteName] = useState("");
    const [description, setDescription] = useState("");
    const [content, setContent] = useState<PartialBlock[]>([]);
    const [open, setOpen] = useState(false);
    const [IsLoading, setIsLoading] = useState(false);
    const hasContent = content.some((b) => Array.isArray(b.content) && b.content.length > 0);

    function resetStat() {
        setNoteName("");
        setDescription("");
        setContent([]);
    }
    async function handleSubmit(e: any) {
        e.preventDefault();
        setIsLoading(true);
        let response;
        try {
            response = await API<any>(`notes/${roomId}/community`, "POST", { title: NoteName.trim(), description: description.trim(), content: content });
            if (!response.ok) {
                ErrorToaster("Oops! Something went wrong");
                return;

            }
            SuccessToaster("Note created successfully");
            resetStat();
            setOpen(false);
            router.refresh();
        }
        catch (error) {
            if (isRedirectError(error)) throw error;
            ErrorToaster("Oops! Something went wrong");
            resetStat();
            setOpen(false);
            return;
        }
        finally {
            setIsLoading(false);
        }
    }

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} >
                <DialogTrigger render={<Button className="h-10 w-10 shrink-0 rounded-lg bg-(--specific-color) hover:bg-(--hover-color) px-4 text-sm font-medium text-white sm:h-11 sm:px-6 sm:w-auto">
                    + <span className="hidden sm:inline" >New Note</span>
                </Button>} />
                <DialogContent className="sm:max-w-3xl bg-white ring-0! border border-gray-300!">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <DialogHeader>
                            <DialogTitle className="font-bold text-gray-900">Create a note</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-2">
                            <p className="font-semibold text-gray-900">Note name <span className="text-red-500">*</span></p>
                            <Input minLength={3} maxLength={50} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={NoteName} onChange={(e) => setNoteName(e.target.value)} type="text" placeholder='Note name' />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900" >Description <span className="text-red-500">*</span></p>
                            <Input minLength={3} maxLength={255} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={description} onChange={e => setDescription(e.target.value)} type="text" placeholder='Description' />
                        </div>
                        <p className="font-semibold text-gray-900" >Content <span className="text-red-500">*</span></p>
                        <div className="h-100 flex-1 bg-white border border-gray-200 rounded-md  overflow-y-auto">
                            <Editor initialContent={content.length > 0 ? content : [
                                {
                                    type: "paragraph",
                                },
                                { type: "paragraph", content: [] },
                            ]} editable={true} onChange={(blocks) => { setContent(blocks) }} />
                        </div>
                        <div className="flex justify-center">
                            <Button className="w-60 bg-(--specific-color) hover:bg-(--hover-color) text-white" disabled={IsLoading || NoteName.trim().length < 3 || !hasContent || !description.trim()} type="submit">{IsLoading ? "Create Note..." : "Create Note"}</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>)
}

export { DeleteNote, UpdateNote, CreatNote }

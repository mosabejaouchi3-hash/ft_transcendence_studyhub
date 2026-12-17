"use client";
import { API } from '@/lib/getAPI';
import { Button } from '../@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '../@/components/ui/dialog';
import { Input } from '../@/components/ui/input'
import {
    Select,
    SelectItem,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectGroup
} from '../@/components/ui/select'
import { useState } from 'react';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { useRouter } from 'next/navigation';
import { ErrorToaster, SuccessToaster } from './Toasts';
import { ErrorCode } from '@/lib/types';
import { socket } from '@/lib/socket/socket';
import { CHAT_EVENTS } from './chat/types.chat';

const categories = [
    "Computer Science",
    "Mathematics",
    "Chemistry",
    "Physics",
    "Philosophy",
    "Economics",
    "Biology",
    "History",
    "Literature",
    "Other",
];

export default function CreateRoom() {
    const router = useRouter();
    const [roomName, setRoomName] = useState("");
    const [category, setCategory] = useState<string | null>("");
    const [description, setDescription] = useState("");
    const [open, setOpen] = useState(false);
    const [IsLoading, setIsLoading] = useState(false);

    function resetStat() {
        setRoomName("");
        setCategory("");
        setDescription("");
    }

    async function handleSubmit(e: any) {
        e.preventDefault();
        if (IsLoading || !roomName.trim() || !category)
            return;
        setIsLoading(true)
        let response;
        try {
            response = await API<any>("rooms", "POST", { name: roomName.trim(), category, description: description.trim() })
        }
        catch (error) {
            if (isRedirectError(error)) throw error;
            ErrorToaster("Oops! Something went wrong");
            return;
        }
        finally {
            setIsLoading(false);
        }
        if (!response.ok) {
            if(response.error.code == ErrorCode.BAD_REQUEST)
            {
                if (!response.error.details)
                {
                    ErrorToaster(response.error.message);
                    router.refresh();
                    return;
                }
                else
                {
                    for (const x of response.error.details)
                    {
                        ErrorToaster(x);
                        router.refresh();
                        return;
                    }
                }
            }
            else
            {
                ErrorToaster("Oops! Something went wrong");
                router.refresh();
                return;
            }
        }
        else {
            setOpen(false);
            router.refresh();
            SuccessToaster("Room Created Successfully");
            socket.emit(CHAT_EVENTS.ROOM_JOIN, response.data.chatId);
            resetStat();
        }
    }
    return (<>
        <Dialog open={open} onOpenChange={setOpen} >
            <DialogTrigger render={<Button className="h-10 shrink-0 rounded-lg bg-(--specific-color) hover:bg-(--hover-color) px-4 text-sm font-medium text-white sm:h-11 sm:px-6">+ New room</Button>} />
            <DialogContent className="w-md bg-white ring-0! border border-gray-300!">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <DialogHeader>
                        <DialogTitle className="font-bold text-gray-900">Create a study room</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                        <p className="font-semibold text-gray-900">Room name <span className="text-red-500">*</span></p>
                        <Input maxLength={15} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={roomName} onChange={(e) => setRoomName(e.target.value)} type="text" placeholder='e.g. Algorithms Study Group' />
                    </div>
                    <div>
                        <p className="font-semibold text-gray-900" >Description</p>
                        <Input maxLength={80} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={description} onChange={e => setDescription(e.target.value)} type="text" placeholder='What will you be studying? Any prerequisites or goals?' />
                    </div>
                    <p className="font-semibold text-gray-900">Category <span className="text-red-500">*</span></p>
                    <Select value={category} onValueChange={(value) => setCategory(value)}>
                        <SelectTrigger className="h-11 rounded-lg border-(--specific-color) focus-visible:border-(--specific-color)">
                            <SelectValue placeholder="Select your category" />
                        </SelectTrigger>
                        <SelectContent className="rounded-lg border ring-0! border-gray-300! bg-white">
                            <SelectGroup>
                                {
                                    categories.map((CATEGORY) => (<SelectItem value={CATEGORY} key={CATEGORY} className="cursor-pointer text-gray-900 hover:bg-(--hover-color) hover:text-white">{CATEGORY}</SelectItem>))
                                }
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                    <div className="flex justify-center">
                        <Button className="w-60 bg-(--specific-color) hover:bg-(--hover-color) text-white" disabled={IsLoading || roomName.trim().length < 3 || !category} type="submit">Create Room</Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    </>);
}

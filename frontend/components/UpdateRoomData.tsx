import { Button } from '@/@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from '../@/components/ui/dialog';
import { API } from '@/lib/getAPI';
import { ErrorToaster, SuccessToaster } from './Toasts';
import { useRouter } from 'next/navigation';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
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

export default function UpdateRoomData({ room }: any) {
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
        const payload: any = {};
        if (roomName.trim()) payload.name = roomName.trim();
        if (category) payload.category = category;
        if (description.trim()) payload.description = description.trim();
        if (IsLoading || Object.keys(payload).length === 0) return;
        setIsLoading(true)
        let response;
        try {
            response = await API<any>(`rooms/${room.id}`, "PATCH", payload)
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
        if (!response.ok) {
            if (response.error.code == "OWNER_CAN_UPDTAE") {
                ErrorToaster(response.error.message);
                setOpen(false);
                router.refresh();
                resetStat();
                return;
            }
            else {
                if (!response.error.details) {
                    ErrorToaster(response.error.message);
                    router.refresh();
                    return;
                }
                for (const x of response.error.details) {
                    ErrorToaster(x);
                    router.refresh();
                    return;
                }
            }
        }
        else {
            SuccessToaster("Room updated successfully");
            setOpen(false);
            router.refresh();
            resetStat();
            return;
        }
    }
    return (
        <>
            <Dialog open={open} onOpenChange={setOpen} >
                <DialogTrigger render={<Button onClick={(e: React.MouseEvent<HTMLButtonElement>) => e.stopPropagation()} className="w-full border border-gray-500 text-gray-500 hover:border-green-600  font-medium"> Edit </Button>} />
                <DialogContent className="w-md bg-white ring-0! border border-gray-300">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <DialogHeader>
                            <DialogTitle className="font-bold text-gray-900">Update your room info</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-2">
                            <p className="font-semibold text-gray-900">Room name <span className="text-red-500">*</span></p>
                            <Input maxLength={15} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={roomName} onChange={(e) => setRoomName(e.target.value)} type="text" placeholder='New Room Name' />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-900" >Description</p>
                            <Input maxLength={80} className="rounded-lg h-11 border-2 border-gray-300 placeholder:text-gray-400 focus-visible:ring-0 focus-visible:border-(--specific-color)" value={description} onChange={e => setDescription(e.target.value)} type="text" placeholder='New Room Description' />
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
                            <Button onClick={(e: React.MouseEvent<HTMLButtonElement>) => e.stopPropagation()} disabled={IsLoading || (roomName.trim().length < 3 && !description.trim() && !category)} className=" w-60 bg-(--specific-color) hover:bg-(--hover-color) text-white" type="submit"> Update Room </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>);
}
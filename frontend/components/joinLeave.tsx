"use client";
import { Button } from '../@/components/ui/button'
import { API } from '@/lib/getAPI';
import { ErrorToaster, SuccessToaster } from './Toasts';
import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/hooks/use-socket';
import { CHAT_EVENTS } from './chat/types.chat';


export default function JoinLeave({ room }: any) {
    const isJoined = room.members.length > 0;
    const route = useRouter();
    const socket = useSocket();

    async function JoinRoom(e: React.MouseEvent<HTMLButtonElement>) {
        const action = isJoined ? "leave" : "join";
        const message = isJoined ? "Room Left Successfully" : "Room Joined Successfully";
        e.stopPropagation();
        let response
        try {
            response = await API<any>(`rooms/${room.id}/${action}`, "POST");

        }
        catch (error) {
            if (isRedirectError(error)) throw error;
            ErrorToaster("Oops! Something went wrong");
            return;
        }
        if (!response.ok) {
            if (response.error.code == "ROOM_IS_FULL") {
                ErrorToaster("Oops! Room is Full");
            }
            else if (response.error.code == "CANT_LEAVE") {
                ErrorToaster("You are the only member in this room, you must delete it instead.");
            }
            else ErrorToaster("Oops! Something went wrong");
            return;
        }
        else {

            if (action === 'join')
                socket.socket.emit(CHAT_EVENTS.ROOM_JOIN, response.data.room.chatId);
            else
                socket.socket.emit(CHAT_EVENTS.ROOM_LEAVE, response.data.room.chatId);

            SuccessToaster(message);
            route.refresh();
            return;

        }
    }
    return (
        <div className="flex justify-center w-full">
            {isJoined ?
                (<Button onClick={JoinRoom} className="w-full h-9 cursor-pointer border-(--specific-color) hover:border-red-500 text-gray-500 hover:text-red-600"> Leave room </Button>)
                :
                (<Button onClick={JoinRoom} className="w-full h-9 cursor-pointer bg-(--specific-color) hover:bg-(--hover-color) text-white"> Join room </Button>)}
        </div>
    )
}


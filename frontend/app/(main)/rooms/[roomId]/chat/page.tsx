'use client'

import { Chat } from "@/components/chat/chat";
import { CurrentRoomContext } from "@/lib/room-provider";
import { redirect } from "next/navigation";
import { useContext } from "react";
import { Toaster } from "sonner";

export default function PageChat() {
    const room = useContext(CurrentRoomContext);

    if (!room)
        redirect("/rooms");

    return (
        <div className="w-full h-full min-w-0 min-h-0">
             <Toaster
                id="chatError"
                position="bottom-right"
                richColors
                duration={3000}
            /> 
            <Chat
                key={room.chatId}
                chatId={room.chatId}
            />
        </div>
    );
}
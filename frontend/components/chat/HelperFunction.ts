import { UserInfoSearch } from "@/lib/types";


export function sorMap(map: Map<string, UserInfoSearch>)
{
    const Array = [...map.values()];

    Array.sort((a, b) => {
        
        const dateA = a.lastMessage
            ? new Date(a.lastMessage.createdAt).getTime()
            : 0;

        const dateB = b.lastMessage
            ? new Date(b.lastMessage.createdAt).getTime()
            : 0;

        return dateB - dateA;
    });


    return Array;
}

export function formatMessageTime(createdAt?: string): string {
    if (!createdAt)
        return "";

    const date = new Date(createdAt);

    if (Number.isNaN(date.getTime()))
        return "";

    const today = new Date();

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
        return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    }

    if (date.toDateString() === yesterday.toDateString())
        return "Yesterday";

    return date.toLocaleDateString("en-GB");
}


import { FriendsContext } from "@/app/(main)/chat/contexts/friends-context";
import { useContext } from "react";


export function useFriends()
{
    const context = useContext(FriendsContext);

    if (!context)
    {
        throw new Error("useFriends must be used within FriendsProvider");
    }

    return context;
}



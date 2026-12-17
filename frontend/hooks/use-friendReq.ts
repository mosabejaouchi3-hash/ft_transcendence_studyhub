"use client";

import { useContext } from "react";
import { FriendReqContext } from "@/contexts/friendReq-context";

export function useFriendReq() {
    const context = useContext(FriendReqContext);

    if (!context)
        throw new Error("useFriendReq must be used inside FriendReqProvider");

    return context;
}
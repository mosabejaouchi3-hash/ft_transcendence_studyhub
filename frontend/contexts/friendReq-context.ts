"use client";

import { createContext, Dispatch, SetStateAction } from "react";

type FriendReqContextType = {
    hasNotification: boolean;
    setHasNotification: Dispatch<SetStateAction<boolean>>;
};

export const FriendReqContext =
    createContext<FriendReqContextType | null>(null);
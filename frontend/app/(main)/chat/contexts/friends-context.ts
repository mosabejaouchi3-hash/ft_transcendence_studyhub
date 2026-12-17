'use client';

import type { UserInfoSearch } from "@/lib/types";
import { createContext } from "react";



interface FriendsContextType {
    friends: Map<string, UserInfoSearch>;
    setFriends: React.Dispatch<React.SetStateAction<Map<string, UserInfoSearch>>>;
}

export const FriendsContext = createContext<FriendsContextType | null>(null);


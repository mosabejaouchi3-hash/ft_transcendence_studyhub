'use client';

import React, { useState } from "react";
import type { UserInfoSearch } from "@/lib/types";
import { FriendsContext } from "../contexts/friends-context";




export function FriendsProvider({ children }: {children: React.ReactNode})
{
    const [friends, setFriends] = useState<Map<string, UserInfoSearch>>(new Map());

    

    return (<FriendsContext.Provider value={{ friends, setFriends }}>
        {children}
    </FriendsContext.Provider>)
}
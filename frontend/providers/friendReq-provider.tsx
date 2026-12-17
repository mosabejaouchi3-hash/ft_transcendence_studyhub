"use client";

import { useState } from "react";
import { FriendReqContext } from "@/contexts/friendReq-context";

export function FriendReqProvider({
    children,
    initialValue
}: {
    children: React.ReactNode;
    initialValue: boolean;
}) {
    const [hasNotification, setHasNotification] = useState(initialValue);

    return (
        <FriendReqContext.Provider
            value={{ hasNotification, setHasNotification }}
        >
            {children}
        </FriendReqContext.Provider>
    );
}
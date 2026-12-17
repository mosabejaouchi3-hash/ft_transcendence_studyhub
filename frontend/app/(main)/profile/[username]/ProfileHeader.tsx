'use client'

import { ChatButton } from "@/components/ChatButton";
import { Picture } from "@/components/Picture";
import { SendFriendButton } from "@/components/SendFriendButton";
import { CurrentUserContext } from "@/lib/auth-provider";
import { GetAvatarPath } from "@/lib/getAvatarPath";
import { UserProfile } from "@/lib/types";
import { redirect } from "next/navigation";
import { useContext } from "react";

export function ProfileHeader({ user }: { user: UserProfile }) {
    const me = useContext(CurrentUserContext);
    if (me?.username === user.username) redirect("/profile")

    return (
        <div className="flex max-md:flex-col max-md:items-center md:justify-between items-end max-md:mb-2 gap-5">
            <div className="shrink-0">
                <Picture size={"size-30"} path={GetAvatarPath(user?.avatar ?? "")} shadow={true} />
            </div>
            {user.friendState === "FRIEND" ?
            <ChatButton full={false} friendId={user.id} />
            : user.friendState === "SEND" ?
            <SendFriendButton id={user.id} full={false} />
            : null
            }
        </div>
    );
}
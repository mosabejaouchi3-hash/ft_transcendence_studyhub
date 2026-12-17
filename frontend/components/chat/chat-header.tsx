
import { UserInfoSearch } from '@/lib/types';
import { Picture } from '../Picture';
import './RoomChat.css';
import { GetAvatarPath } from '@/lib/getAvatarPath';
import { ChevronLeft } from "lucide-react";
import { useFriends } from '@/hooks/use-friends';


export function HeaderChatWindow({
    friend,
    handleBack
}: {
    friend?: UserInfoSearch;
    handleBack?: () => void;
}) {

    const {friends} = useFriends();

    if (!friend)
        return null;

    return (
            <div className="flex items-center gap-3 h-16
                px-4 bg-white
                shadow-sm rounded-t-2xl border-b-gray-200 border-b-2 ">

                <button
                    className="md:hidden shrink-0 p-2
                    rounded-xl text-gray-500
                    hover:bg-gray-100 transition-colors"
                    onClick={handleBack}
                    aria-label="Back to friends"
                >
                    <ChevronLeft size={22} />
                </button>

                <div className="shrink-0 relative">
                    <Picture
                        size="size-11"
                        path={GetAvatarPath(friend.avatar)}
                        shadow={false}
                    />
                    <span className={`
                        absolute bottom-0 right-0 h-3.5 w-3.5
                        rounded-full border-2 border-white
                        ${friends.get(friend.id)?.status ? "bg-green-500" : "bg-gray-400"}
                    `} />
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-sm font-semibold
                        text-gray-900 truncate ">
                        <a className='hover:underline' href={`profile/${friend.username}`}>{friend.username}</a>
                    </span>
                </div>

            </div>
    );
}
import { GetAvatarPath } from "@/lib/getAvatarPath";
import { Picture } from "@/components/Picture";
import Link from "next/link";
import { UserInfoSearch } from "@/lib/types";

export function UserInfo({ user, showStatus }: { user: UserInfoSearch, showStatus: boolean }) {
	return (
		<div className="max-md:gap-4 gap-2 flex items-center max-md:w-full">
			<div className="relative">
				<Picture size={"size-[70px]"} path={GetAvatarPath(user.avatar)} shadow={false} />
				{
					showStatus ? <span className={`absolute bottom-0.5 right-0.5 size-4 rounded-full border-2 border-white ${user.status ? "bg-green-500" : "bg-gray-400"}`} /> : ''
				}
			</div>
			<div className="flex flex-col items-start gap-1">
				<Link
					title={`${user.fullname}`}
					className="text-[14px] w-25 truncate hover:underline"
					href={`/profile/${user.username}`}
				>
					{user.fullname}
				</Link>
				<span
					title={`@${user.username}`}
					className="text-gray-500 text-[12px] w-25 truncate">
					@{user.username}
				</span>
			</div>
		</div>
	)
}
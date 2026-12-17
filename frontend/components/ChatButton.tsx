import Link from "next/link";
import { PiChatBold } from "react-icons/pi";

export function ChatButton({ full, friendId }: { full: boolean, friendId: string }) {
	return (
		<Link
			href={`/chat?friendId=${friendId}`}
			className={`${full ? 'max-md:w-full' : ''} bg-(--specific-color) py-3 px-5 rounded-md text-[#e5ebff] cursor-pointer duration-200 hover:scale-95 hover:bg-(--hover-color) flex justify-center items-center gap-2`}
		>
			<PiChatBold size={20} />
			chat
		</Link>
	);
}
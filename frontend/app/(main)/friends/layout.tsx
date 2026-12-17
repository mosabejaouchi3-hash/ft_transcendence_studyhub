'use client';

import { useFriendReq } from "@/hooks/use-friendReq";
import Link from "next/link";
import { usePathname } from "next/navigation";

function StaticFriendPage() {
	const Path = [
		{
			path: "/friends",
			name: "Your Friends"
		},
		{
			path: "/friends/requests",
			name: "Requests"
		},
		{
			path: "/friends/search",
			name: "Find Peoples"
		}
	];
	const currentPathName = usePathname();
	const { hasNotification } = useFriendReq();
	return (
		<>
			<h1 className="w-full max-md:text-3xl text-4xl font-semibold">Friends</h1>
			<div className="w-full max-md:justify-between flex  gap-x-5 border-b border-solid border-[#687690]">
				{Path.map(i => (
					<Link
						key={i.name}
						className={`relative max-md:text-[12px] py-3 px-2 text-center ${currentPathName === i.path ? 'text-(--specific-color) border-b-[3px] border-solid border-(--specific-color)' : 'hover:text-black text-[#687690]'}`}
						href={i.path} >
						{i.name}
						{hasNotification && i.path === "/friends/requests" &&
							<span className="absolute top-0 right-0 size-2 rounded-full bg-(--specific-color)" />
						}
					</Link>
				))}
			</div>
		</>
	);
}

export default function RootLayout({ children }: { children: React.ReactNode; }) {
	return (
		<section className="w-180 max-lg:w-full m-auto h-full flex flex-col items-center gap-y-7.5">
			<StaticFriendPage />
			{children}
		</section>
	);
}
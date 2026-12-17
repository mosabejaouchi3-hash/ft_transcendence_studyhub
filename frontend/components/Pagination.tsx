"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { MdKeyboardArrowRight } from "react-icons/md";

export function Pagination({ page, total, items }: { page: number; total: number, items:number }) {
	const paramSearch = useSearchParams();
	const pathname = usePathname();
	const { push } = useRouter();
	const displayPrev = page > 1 ? true : false;
	const displayNext = total > page * items ? true : false;

	function handlePage(value: number) {
		const params = new URLSearchParams(paramSearch);
		params.set("page", value.toString());
		push(`${pathname}?${params.toString()}`);
	}

	return (
		<div className="w-full pb-3 pt-6 flex items-center justify-center gap-10">
			<button
				onClick={() => (displayPrev ? handlePage(page - 1) : null)}
				className={`text-[#687690] pl-0 ${displayPrev ? ('cursor-pointer hover:bg-gray-300 hover:text-gray-900') : 'text-gray-300'} duration-200 rounded-[5px] py-2 px-2.5 flex justify-center items-center gap-1 text-[14px]`}
			>
				<MdKeyboardArrowLeft fontSize={25} />
				Prev
			</button>
			<span className="text-[#687690] border-[#687690] border-2 w-8.5 h-8.5 rounded-full flex justify-center items-center">{page}</span>
			<button
				onClick={() => (displayNext ? handlePage(page + 1) : null)}
				className={`text-[#687690] pr-0 ${displayNext ? ('cursor-pointer hover:bg-gray-300 hover:text-gray-900') : 'text-gray-300'} duration-200 rounded-[5px] py-2 px-2.5 flex justify-center items-center gap-1 text-[14px]`}
			>
				Next
				<MdKeyboardArrowRight fontSize={25} />
			</button>
		</div>
	);
}

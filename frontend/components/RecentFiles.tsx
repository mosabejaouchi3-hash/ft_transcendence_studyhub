import { FilesResources } from "@/app/(main)/files/utils";
import { API } from "@/lib/getAPI";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import ErrorPage from "./error-page";
import { getFileAppearance } from "@/app/(main)/files/fileAppearance";
import { NoResult } from "./NoResult";
import { isToday, isYesterday, format, differenceInCalendarDays } from "date-fns";
import Link from "next/link";
import { FaRegFolderOpen } from "react-icons/fa";


function getCreateTime(created: string) {
	const time = new Date(created);
	const now = new Date();

	if (isToday(time))
		return `Today, ${format(time, "p")}`;
	if (isYesterday(time))
		return "Yesterday";
	const daysPassed = differenceInCalendarDays(now, time);
	if (daysPassed > 1 && daysPassed <= 7)
		return `${daysPassed} days ago`;
	return time.toDateString();
}

export async function RecentFiles() {
	let res;
	try {
		res = await API<FilesResources[]>('files', 'GET');
	}
	catch (error) {
		if (isRedirectError(error)) throw error;
		return <ErrorPage />
	}

	if (!res.ok) {
		return <ErrorPage />
	}
	const files = res.data;
	return (
		<div className="flex flex-col bg-white rounded-xl w-full border border-gray-200">
			<div className="w-full flex justify-between items-center p-3.5 border-b border-gray-100">
				<p className="max-md:text-[14px] text-[16px] font-semibold">Recent Files</p>
				<Link
					className="text-(--specific-color) hover:underline max-md:text-[12px]"
					href="/files"
				>
					View all
				</Link>
			</div>
			{

				<div className="flex flex-col max-h-100 overflow-y-scroll w-full">
					{
						files.length ?
							files.map(file => {
								const obj = getFileAppearance(file.extension);
								return (
									<div key={file.id} className="w-full p-3 flex items-center gap-3 border-t border-t-gray-100">
										<span className={`${obj.background} p-2 rounded-md`}>{obj.icon}</span>
										<div className="w-8/10">
											<p
												title={file.name}
												className="w-full truncate max-md:text-xs text-[14px] text-gray-800"
											>
												{file.name}
											</p>
											<p className="mt-1 text-xs text-gray-400">
												{getCreateTime(file.uploadedAt)}
											</p>
										</div>
									</div>
								);
							}) :
							<NoResult
								Icon={FaRegFolderOpen}
								title="No recent files"
								desc="Your recently uploaded files will appear here"
							/>
					}
				</div>
			}
		</div>
	);
}
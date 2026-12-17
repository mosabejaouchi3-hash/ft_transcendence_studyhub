'use client'

import Button from "@/components/button";
import { ErrorToaster, SuccessToaster } from "@/components/Toasts";
import { ChangeEvent, useState } from "react";
import { API } from "@/lib/getAPI";
import { ErrorCode, User } from "@/lib/types";
import { GetAvatarPath } from "@/lib/getAvatarPath";
import { Picture } from "@/components/Picture";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { FiUpload } from "react-icons/fi";
import { Loading } from "@/components/loading";

async function changeAvatar(path: string, method: string, event: ChangeEvent<HTMLInputElement, HTMLInputElement>, { refresh }: { refresh: () => void }) {
	event.preventDefault();
	const limit = 2 * 1024 * 1024;
	const input = event.currentTarget;
	const file = input.files?.[0]
	const form = input.form;

	if (!file || !form) return false;

	const allowedTypes = [
		"image/jpeg",
		"image/png",
		"image/webp"
	];

	if (!allowedTypes.includes(file.type)) {
		ErrorToaster("Unsupported image format");
		return false;
	}
	
	if (file.size > limit) {
		ErrorToaster("Upload failed: avatar exceeds 2 MB");
		return false;
	}
	const formData = new FormData(input.form);
	let res;
	try {
		res = await API(path, method, formData);
	} catch (error) {
		if (isRedirectError(error)) throw error;
		ErrorToaster("Oops! Something went wrong");
		return false;
	}
	if (!res.ok) {
		if (res.error.code == ErrorCode.NOT_FOUND) ErrorToaster(res.error.message)
		else ErrorToaster("Oops! Something went wrong");
		return false;
	}
	SuccessToaster("Avatar changed");
	refresh();

	return true;
}

async function deleteAvatar(path: string, method: string, { refresh }: { refresh: () => void }) {
	let res;
	try {
		res = await API(path, method);
	} catch (error) {
		if (isRedirectError(error)) throw error;
		ErrorToaster("Oops! Something went wrong");
		return false;
	}
	if (!res.ok) {
		if (res.error.code === ErrorCode.NOT_FOUND) ErrorToaster(res.error.message)
		ErrorToaster("Oops! Something went wrong");
		return false;
	}
	SuccessToaster("Avatar Deleted");
	refresh();

	return true;
}

export function Avatar({ user, router }: { user: User, router: AppRouterInstance }) {
	const [isLoading, setIsLoading] = useState(0);

	const handleChange = async (event: any) => {
		setIsLoading(1);
		try {
			await changeAvatar("users/me/avatar", "PUT", event, router);
		} finally {
			setIsLoading(0);
		}
	}

	const handleDelete = async (event: any) => {
		event.preventDefault();
		setIsLoading(2);
		try {
			await deleteAvatar("users/me/avatar", "DELETE", router);
		} finally {
			setIsLoading(0);
		}
	}
	return (
		<div className="w-full flex flex-col gap-6 bg-white relative border border-solid border-border rounded-[10px] max-md:p-2 p-5">
			<h3 className="max-md:text-[18px] max-md:pl-1 text-[20px] font-semibold w-full">Change Avatar</h3>
			<div className="flex max-md:flex-col items-center max-md:mb-2 gap-5">
				<Picture size={"size-30"} path={`${GetAvatarPath(user.avatar)}`} shadow={true} />
				<div className="flex flex-col justify-center items-start gap-5">
					<div className="max-md:text-center">
						<h3 className="text-[15px]">Your profile picture</h3>
						<p className="text-gray-500 text-[12px] max-md:pl-1">support png, jpg, jpeg and webp</p>
					</div>
					<form className="flex justify-center items-center gap-2">
						<label

							htmlFor="avatar"
							className="w-25 py-2 flex justify-center items-center gap-2 cursor-pointer text-white bg-(--specific-color) hover:bg-(--hover-color) rounded-md text-sm font-medium hover:scale-95"
						>
							{isLoading === 1 ? (
								<Loading justIcon={false} />
							) : (
								<>
									<FiUpload />
									upload
								</>
							)}
						</label>
						<input
							id="avatar"
							type="file"
							name="avatar"
							accept=".jpg, .png, .jpeg, .webp"
							className="hidden"
							onChange={handleChange}
							disabled={isLoading !== 0}
						/>
						<Button
							disable={isLoading !== 0}
							onClick={handleDelete}
							className="cursor-pointer duration-300 py-2 border-none hover:bg-gray-200 hover:text-gray-600 hover:scale-95 w-25"
							bgColor="bg-gray-100" textColor="text-gray-400">
							{isLoading === 2 ? (
								<Loading justIcon={false} />
							) : (
								<>
									remove
								</>
							)}
						</Button>
					</form>
				</div>
			</div>
		</div>
	);
}
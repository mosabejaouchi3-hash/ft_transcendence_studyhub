'use client'

import Button from "@/components/button";
import Field from "@/components/field";
import { FiSave } from "react-icons/fi";
import { ErrorToaster, SuccessToaster } from "@/components/Toasts";
import { SubmitEvent, useState } from "react";
import { API } from "@/lib/getAPI";
import { ErrorCode, Message, User } from "@/lib/types";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { Loading } from "@/components/loading";
import { isEmail } from "class-validator";

async function updateInfo(path: string, method: string, event: SubmitEvent<HTMLFormElement>, { refresh }: { refresh: () => void }) {
	event.preventDefault();
	const formData = new FormData(event.currentTarget);
	const body = {
		fullname: formData.get("fullname"),
		username: formData.get("username"),
		email: formData.get("email"),
		bio: formData.get("bio"),
	}
	if (body.email && !isEmail(body.email))
	{
		ErrorToaster("Email is not valid")
		return false;
	}
	let res;
	try {
		res = await API<Message>(path, method, body);
	} catch (error) {
		if (isRedirectError(error)) throw error;
		ErrorToaster("Oops! Something went wrong");
		return false;
	}
	if (!res.ok) {
		if (res.error.code === ErrorCode.USERNAME_EXISTS || res.error.code === ErrorCode.EMAIL_EXISTS || res.error.code === ErrorCode.BAD_REQUEST) {
			if (!res.error.details)
				ErrorToaster(res.error.message);
			else {
				for (const detail of res.error.details)
					ErrorToaster(detail);
			}
		}
		else ErrorToaster("Oops! Something went wrong");
		return false;
	}
	SuccessToaster(res.data.message);
	refresh();

	return true;
}

export function Info({ user, router }: { user: User, router: AppRouterInstance }) {

	const [isLoading, setIsLoading] = useState(false);

	const handleInfo = async (event: any) => {
		setIsLoading(true);
		try {
			await updateInfo("users/me", "PATCH", event, router);
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<div className="w-full bg-white flex flex-col items-end gap-6 border border-solid border-border rounded-[10px] max-md:p-3 p-5">
			<h3 className="max-md:text-[18px] text-[20px] font-semibold w-full">Basic Information</h3>
			<form
				onSubmit={handleInfo}
				className="flex flex-col items-end gap-6 w-full"
			>
				<Field defaultValue={`${user.fullname}`} lable="Full Name" name="fullname" type="text" minLength={2} maxLength={100} />
				<Field defaultValue={`${user.username}`} lable="Username" name="username" type="text" minLength={3} maxLength={50}  pattern="[a-zA-Z0-9_]+" />
				<Field defaultValue={`${user.email}`} lable="Email Address" name="email" type="email" maxLength={254} />
				<div className="w-full">
					<p className="text-sm font-medium mb-1.5 text-gray-700">Bio</p>
					<textarea
						required
						name="bio"
						defaultValue={user.bio}
						maxLength={254}
						minLength={1}
						placeholder="Tell others about yourself..."
						className="w-full h-40 resize-none text-[16px] p-2.5 rounded-md border-solid border border-border outline-none shadow-xs placeholder:text-[#8d9ab3]"
					/>
				</div>
				<Button
					disable={isLoading}
					textColor="text-white"
					bgColor="bg-(--specific-color)"
					className="py-2 w-35 cursor-pointer hover:scale-95 hover:bg-(--hover-color) duration-300"
				>
					{isLoading ? (
						<Loading justIcon={false} />
					) : (
						<>
							<FiSave />
							Save Changes
						</>
					)}
				</Button>
			</form>
		</div>
	);
}

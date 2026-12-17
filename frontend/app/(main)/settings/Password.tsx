'use client'

import Button from "@/components/button";
import Field from "@/components/field";
import { FiSave } from "react-icons/fi";
import { ErrorToaster, SuccessToaster } from "@/components/Toasts";
import { SubmitEvent, useState } from "react";
import { API } from "@/lib/getAPI";
import { ErrorCode, Message } from "@/lib/types";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { Loading } from "@/components/loading";

type ParamType = {
	path: string,
	method: string,
	event: SubmitEvent<HTMLFormElement>,
	hasPassword: boolean,
}

async function updatePassword(param: ParamType, { refresh }: { refresh: () => void }) {
	param.event.preventDefault();
	const formData = new FormData(param.event.currentTarget);
	const body = param.hasPassword ? {
		password: formData.get("password"),
		newPassword: formData.get("newPassword")
	} : {
		password: formData.get("password")
	}
	let res;
	try {
		res = await API<Message>(param.path, param.method, body);
	} catch (error) {
		if (isRedirectError(error)) throw error;
		ErrorToaster("Oops! Something went wrong");
		return false;

	}
	if (!res.ok) {
		if (res.error.code === ErrorCode.UNAUTHORIZED || res.error.code === ErrorCode.BAD_REQUEST)
		{
			if (!res.error.details)
				ErrorToaster(res.error.message);
			else
			{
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

export function Password({ hasPassword, router }: { hasPassword: boolean, router: AppRouterInstance }) {
	const path = hasPassword ? "users/me/change-password" : "users/me/set-password";
	const name = hasPassword ? "newPassword" : "password";
	const method = "PATCH";
	const [isLoading, setIsLoading] = useState(false);

	const handlePsswd = async (event: any) => {
		setIsLoading(true);
		try {
			await updatePassword({ path, method, event, hasPassword }, router);
		} finally {
			setIsLoading(false);
		}
	}
	return (
		<div className="w-full bg-white flex flex-col items-end gap-6 border border-solid border-border rounded-[10px] max-md:p-3 p-5">
			<h3 className="max-md:text-[18px] text-[20px] font-semibold w-full">Change Password</h3>
			<form
				onSubmit={handlePsswd}
				className="w-full flex flex-col items-end gap-6"
			>
				{hasPassword ? <Field lable="Current Password" name="password" type="password" minLength={6} maxLength={64} /> : ''}
				<Field lable="New Password" name={name} type="password" minLength={6} maxLength={64} />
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
		</div >
	);
}
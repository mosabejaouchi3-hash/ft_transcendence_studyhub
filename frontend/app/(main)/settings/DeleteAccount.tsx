'use client'

import Button from "@/components/button";
import { GoTrash } from "react-icons/go";
import { ConfirmToaster, ErrorToaster, WarningToaster } from "@/components/Toasts";
import { API } from "@/lib/getAPI";
import { ErrorCode, Message } from "@/lib/types";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { isRedirectError } from "next/dist/client/components/redirect-error";

async function deleteAcc(path: string, method: string, { refresh }: { refresh: () => void }) {
    let res;
    try {
        res = await API<Message>(path, method);
    } catch (error) {
        if (isRedirectError(error)) throw error;
        ErrorToaster("Oops! Something went wrong");
        return false;
    }
    if (!res.ok) {
        if (res.error.code === ErrorCode.NOT_FOUND) ErrorToaster(res.error.message)
        else ErrorToaster("Oops! Something went wrong");
        return false;
    }
    refresh();
    return true;
}

export function DeleteAccount({ router, role }: { role: string, router: AppRouterInstance }) {
    return (
        <div className="w-full bg-white flex flex-col items-end gap-2 border border-solid border-border rounded-[10px] max-md:p-3 p-5">
            <h3 className="w-full max-md:text-[18px] text-[20px] font-semibold">Delete Account</h3>
            <p className="w-full text-gray-500 max-md:text-[11px] text-sm pb-2">You are about to permanently delete your account and all associated data. We can not restore it after this step</p>
            <Button
                onClick={() => {
                    if (role === "OWNER") WarningToaster("Owner can't delete account");
                    else ConfirmToaster("Are you sure you want to delete your account?", () => deleteAcc("users/me", "DELETE", router), "Account Deleted")
                }}
                textColor="text-red-500"
                bgColor="bg-white"
                className="py-2 w-36 border-red-500 cursor-pointer hover:bg-red-500 hover:text-white duration-300 hover:scale-98">
                <GoTrash />
                Delete Account
            </Button>
        </div>
    );
}

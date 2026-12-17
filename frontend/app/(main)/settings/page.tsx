'use client'

import { useContext } from "react";
import { CurrentUserContext } from "@/lib/auth-provider";
import { useRouter } from "next/navigation";
import { Avatar } from "./Avatar";
import { Info } from "./Info";
import { Password } from "./Password";
import { DeleteAccount } from "./DeleteAccount";

export default function Settings() {
  const user = useContext(CurrentUserContext);

  if (!user) throw new Error("Oops! Something went wrong")

  const router = useRouter();
  return (
    <section className="w-180 max-lg:w-full m-auto flex flex-col items-center gap-y-7.5">
      <div className="flex flex-col gap-1.5 w-full">
        <h1 className="max-md:text-3xl text-4xl font-semibold">Settings</h1>
        <p className="text-[#687690]">Manage your account preferences</p>
      </div>
      <div className="w-full flex flex-col justify-center items-start gap-y-5 pb-4">
        <Avatar user={user} router={router} />
        <Info user={user} router={router} />
        <Password hasPassword={user.hasPassword} router={router} />
        <DeleteAccount router={router} role={user.role} />
      </div>
    </section>
  );
}
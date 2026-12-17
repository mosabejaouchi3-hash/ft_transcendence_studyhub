'use client'

import { useActionState } from "react";
import { loginAction } from "@/actions/auth";
import Field from "./field";
import Button from "./button";

export default function LoginForm() {
  const [state, action] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <Field
        lable="Email adress"
        name="email"
        type="email"
        placeholder="Email"
        defaultValue={state?.values?.email}
        error={state?.errors?.email}
        maxLength={254}
      />
      <Field
        lable="Password"
        name="password"
        type="password"
        placeholder="••••••••"
        error={state?.errors?.password}
        maxLength={64}
        minLength={6}
      />
      {state?.message && (
        <p className="text-sm text-red-500">{state?.message}</p>
      )}
      <Button>Sign in</Button>
    </form>
  );
}

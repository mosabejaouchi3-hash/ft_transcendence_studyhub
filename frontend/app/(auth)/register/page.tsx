import Logo from "@/components/logo";
import RegisterForm from "@/components/register-form";
import { errorMessages } from "@/lib/types";
import Link from "next/link";
import { FcGoogle } from "react-icons/fc";

export default async function Register({ searchParams }: { searchParams: Promise<{ error?: string }> }) {

  const { error } = await searchParams;

  const errorMessage = error ? (errorMessages[error] ?? errorMessages.GOOGLE_LOGIN_FAILED) : null;

  return (
    <div className="flex flex-1 flex-col justify-center items-center p-6">
      <div className="flex flex-col w-full max-w-sm gap-7">
        <Logo dark big />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-sm text-gray-500">Join thousands of students already collaborating.</p>
        </div>
        <a
          href="/api/auth/google"
          className="
            inline-flex items-center justify-center gap-2 
            border rounded-md h-9 px-4 py-2
            text-sm font-medium text-slate-700
            border-border shadow-sm
          "
        >
          <FcGoogle className="w-5 h-auto" />
          Google
        </a>
        {errorMessage && (
          <p role="alert" className="text-sm text-red-500 text-center">
            {errorMessage}
          </p>
        )}
        <div
          className="
          flex items-center gap-3 text-xs text-slate-400
          before:h-px before:flex-1 before:bg-slate-200
          after:h-px after:flex-1 after:bg-slate-200
        "
        >
          or continue with email
        </div>
        <RegisterForm />
        <p className=" text-center text-gray-400 text-xs">
          By signing up you agree to our <Link href="/terms" className="text-gray-600">Terms of Service</Link> and <Link href="/privacy" className="text-gray-600">Privacy Policy</Link>.
        </p>
        <p className="text-center text-gray-500 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-500 hover:text-indigo-600 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

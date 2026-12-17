import Logo from "@/components/logo";
import SupportForm from "@/components/support-form";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function Support() {
  return (

    <main className="flex flex-col min-h-dvh bg-white">
      <header className="sticky top-0 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="flex items-center justify-between max-w-5xl h-14 m-auto px-4 sm:px-6">
          <Link href="/">
            <Logo dark />
          </Link>
        </div>
      </header>
      <section className="flex-1 flex flex-col justify-center gap-7 w-full max-w-lg mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col gap-1.5 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Support</h1>
          <p className="text-sm text-gray-500">Send us a message.</p>
        </div>

        <SupportForm email={process.env.CONTACT_EMAIL ?? ""} />
      </section>
      <footer className="border-t border-gray-100 py-6 px-4 sm:px-6">
        <div className="flex flex-col gap-2 items-center justify-center text-xs">
          <nav className="flex gap-1 text-gray-600">
            <Link href="/privacy" className="hover:text-gray-900">Privacy Policy</Link>
            ·
            <Link href="/terms" className="hover:text-gray-900">Terms of Service</Link>
            ·
            <Link href="/support" className="hover:text-gray-900">Contact</Link>
          </nav>
          <p className="text-gray-400">
            © 2026 StudyHub. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
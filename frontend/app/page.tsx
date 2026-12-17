import LandingBox from "@/components/landing-box";
import LandingButton from "@/components/landing-button";
import LandingSpan from "@/components/landing-span";
import Logo from "@/components/logo";
import Link from "next/link";
import { FiBookOpen, FiFileText, FiUsers } from "react-icons/fi";
import { MdOutlineChatBubbleOutline } from "react-icons/md";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <main className="flex flex-col min-h-dvh bg-white">

      <header className="sticky top-0 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="flex items-center justify-between max-w-5xl h-14 m-auto px-4 sm:px-6">
          <Logo dark></Logo>
          <nav className="flex gap-3">
            <LandingButton href="/login" colorStyle="hover:bg-gray-200/40 text-gray-600 hover:text-gray-900">
              Sign in
            </LandingButton>
            <LandingButton href="/register">
              Get started
            </LandingButton>
          </nav>
        </div>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-16 pb-12 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
          Study together,
          <span className="text-indigo-500"> achieve more</span>
        </h1>
        <p className="max-w-xl py-4 text-gray-500 leading-relaxed">
          StudyHub brings your study group into one workspace.
          Share notes, chat, exchange files, and stay organized — all in one place.
        </p>
        <div className="flex flex-col py-4 sm:flex-row gap-3 justify-center">
          <LandingButton href="/register" h="h-10" px="px-6">
            Create your workspace
          </LandingButton>
          <LandingButton href="/login" h="h-10" px="px-6"
            colorStyle="hover:bg-gray-200/40 text-gray-600 hover:text-gray-900 bg-[#f9fafb] border border-gray-200 shadow-xs"
          >
            Sign in to your account
          </LandingButton>
        </div>
        <div className="flex flex-wrap py-4 justify-center gap-x-3 gap-y-2">
          <LandingSpan>No video meetings — focused study only</LandingSpan>
          <LandingSpan>Works across all devices</LandingSpan>
          <LandingSpan>Free forever</LandingSpan>
        </div>
      </section>

      <section className="flex-1 border-t border-gray-100 bg-gray-50 py-14 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold text-gray-900 text-center mb-10">
            Everything you need to study effectively
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <LandingBox
              icon={FiBookOpen}
              title="Shared Notes"
              body="Collaborative rich-text editor with live sync and revision history."
            />
            <LandingBox
              icon={MdOutlineChatBubbleOutline}
              title="Study Rooms"
              body="Room and direct messaging with file attachments and reactions."
            />
            <LandingBox
              icon={FiUsers}
              title="Real-time Chat"
              body="Organized spaces for groups, subjects, and collaborative sessions."
            />
            <LandingBox
              icon={FiFileText}
              title="File Exchange"
              body="Upload, preview, and share study materials in one place."
            />
          </div>
        </div>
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
  )
}
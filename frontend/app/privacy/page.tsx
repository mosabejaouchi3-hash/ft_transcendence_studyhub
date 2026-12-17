import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const dynamic = "force-dynamic";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-gray-200 shadow-sm p-8 sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-500 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
        </div>
        <p className="text-sm text-gray-500 mb-8">Last updated: December 12, 2026</p>

        <div className="space-y-6 text-gray-700 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              1. Introduction
            </h2>
            <p>
              StudyHub is a student-built platform for sharing educational materials and studying
              together. This policy explains what happens to information when you create an
              account, use your personal workspace or contribute to a room.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              2. Your account and profile
            </h2>
            <p>
              When you register with email, you provide a full name, username, email address and
              password. StudyHub stores a salted password hash to verify future sign-ins. Your
              account also has an internal identifier, creation and update dates, a role and an
              account status. You can edit your profile and biography, upload an avatar or return
              to the default avatar in Settings.
            </p>
            <p className="mt-2">
              Other signed-in users can see your name, username, email address, biography, profile
              image and joining date on your profile. A person with the URL of an avatar can view
              that image without signing in. Consider this visibility when choosing an image or
              writing about yourself.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              3. Google sign-in and cookies
            </h2>
            <p>
              If you choose Google, your browser visits Google to authorize sign-in. StudyHub
              exchanges the returned code and verifies Google&apos;s identity token. It uses your
              Google account identifier, verified email and available name information to
              recognize you or create a profile and username. A new profile starts with the
              StudyHub default avatar. If a different StudyHub account already uses your email,
              Google sign-in does not automatically link the accounts.
            </p>
            <p className="mt-2">
              StudyHub uses an HTTP-only cookie containing a signed token to identify your session
              and authorize requests and real-time connections. The production cookie requires
              HTTPS. Email sign-in sets a browser session cookie. Google sign-in sets a temporary
              verification cookie for up to five minutes and a sign-in cookie for up to seven
              days. The signed token also has its own configured expiration. Logging out removes
              the sign-in cookie from that browser. You can set a local password in Settings if
              your Google-created account has none.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              4. Personal files and shared rooms
            </h2>
            <p>
              Your personal file space is tied to your account. StudyHub stores file contents and
              information such as the filename, type, size, upload time, category and any
              description you supply. Personal file controls let you organize, preview and remove
              your files. An upload can also put the original filename in your activity history.
            </p>
            <p className="mt-2">
              Other signed-in users can discover rooms and see information such as their names,
              descriptions, categories and member counts. Within a room, members can see its
              member list, including names and email addresses, and can read its chat and notes.
              Uploading a room file lets members see its filename and uploader information and
              preview or download it. While a member, you can remove a file you uploaded there.
              The room owner can also remove room files.
            </p>
            <p className="mt-2">
              The room owner maintains the official note. Members can send proposed edits for the
              owner to review. Community Notes store the title, description, rich-text content,
              author link and dates. Members can read and create them, authors can edit their own,
              and the author or room owner can remove them while in the room. Other members may
              keep copies of resources they receive.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              5. Friends, messages and presence
            </h2>
            <p>
              StudyHub records friendship requests, friendships, chat participants, messages, send
              times and read positions to deliver conversations and show unread counts and
              notifications. Direct conversations are intended for their participants. Starting a
              direct chat and sending new direct messages require friendship. Removing a friend
              leaves the existing conversation history in storage. Room conversations are shared
              with participants in the room.
            </p>
            <p className="mt-2">
              While you are connected, StudyHub maintains connection identifiers and an online
              status. Connected accounts can receive presence updates. Presence is visible beyond
              your friend list. Treat messages as information stored by the service and available
              to the people who receive them.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              6. Activity and study statistics
            </h2>
            <p>
              StudyHub records certain activities, including accepting friend requests,
              creating or joining rooms, and uploading personal files. These records may
              include usernames, room names or filenames.
            </p>
            <p className="mt-2">
              Users can view their own recent activity. Administrators and the platform
              owner can also view other users&apos; recent activity. Regular users cannot
              access this information about other accounts.
            </p>
            <p className="mt-2">
              StudyHub estimates study time based on how long your account remains
              connected, including periods of inactivity. Your dashboard displays daily
              and weekly study statistics, total study hours, and the number of personal
              files, friends and rooms you own.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              7. Storage, administration and external services
            </h2>
            <p>
              Account records, file metadata, social connections, messages, notes and activity
              records are stored in PostgreSQL. Uploaded file contents and avatars are stored
              separately on the server. The application uses HTTPS at its public proxy, password
              hashing and account, membership and role checks. People who operate the database,
              file storage or logging systems may have access to information held there.
            </p>
            <p className="mt-2">
              Administrators can review ordinary account records and restrict or restore access.
              The platform owner also manages administrator accounts and roles and can delete
              non-owner accounts. Account-management data can include profile and sign-in provider
              identifiers. The administrative interface focuses on accounts and recent activity.
            </p>
            <p className="mt-2">
              The proxy and application can record technical information such as the connecting IP
              address, requested URL, time, browser details and errors. URLs may include Google
              callback parameters. The application specifies no fixed retention period for
              these logs or backups.
            </p>
            <p className="mt-2">
              Google handles requests when you choose Google sign-in. StudyHub serves its
              application font from the site. Links contributed by users can take you to other
              services. If you contact the team using Support, the form prepares a message in your
              email application. Your email provider handles the message when you send it.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              8. Leaving and deleting content
            </h2>
            <p>
              Users and administrators can delete their own accounts through Settings.
              The platform-owner account is protected from deletion. Account deletion
              also removes rooms the account still owns. Contributions to other rooms,
              including shared files, Community Notes and text incorporated into
              official notes, may remain.
            </p>
            <p className="mt-2">
              Removing a friendship does not delete the existing direct conversation,
              and leaving a room does not delete previously sent messages. Individual
              chat messages cannot be edited or manually deleted by users.
            </p>
            <p className="mt-2">
              When one participant&apos;s account is deleted, their sent messages are
              removed, while the direct conversation and messages sent by the remaining
              participant may be retained. When both participants&apos; accounts are
              deleted, the conversation and its remaining associated records are
              permanently removed from the active database.
            </p>
            <p className="mt-2">
              Room owners can delete their rooms together with their shared content,
              including conversations and messages. Consider removing your own removable
              materials while you still have access to the room.
            </p>
            <p className="mt-2">
              The StudyHub Privacy Policy explains what happens to account records,
              messages, uploads, retained copies and other information that may
              remain after deletion.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              9. Questions and policy changes
            </h2>
            <p>
              Use the <Link href="/support" className="text-indigo-600 hover:text-indigo-500">StudyHub support form</Link> to prepare a privacy question or ask about information you cannot manage in Settings. Check the recipient in your email application before sending. The current policy is available on this page. Please revisit it when StudyHub changes the way a feature handles information. The <Link href="/terms" className="text-indigo-600 hover:text-indigo-500">StudyHub Terms of Service</Link> explain the rules for using the platform.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
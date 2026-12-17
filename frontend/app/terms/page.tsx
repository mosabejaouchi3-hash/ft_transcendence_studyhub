import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const dynamic = "force-dynamic";

export default function TermsOfServicePage() {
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
          <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
        </div>
        <p className="text-sm text-gray-500 mb-8">Last updated: December 12, 2026</p>

        <div className="space-y-6 text-gray-700 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              1. Introduction
            </h2>
           <p>
            StudyHub is a collaborative educational platform developed by students.
            By using StudyHub, you agree to these Terms of Service. Please read our{" "}
            <Link href="/privacy" className="text-indigo-600 hover:text-indigo-500">
              Privacy Policy
            </Link>{" "}
            to understand how we handle your information.
          </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              2. Your account
            </h2>
            <p>
              You may create an account to study, organize resources and collaborate where you are
              permitted to use the service. Register with a name, username, email and password, or
              use Google sign-in. Use an email account you control, keep your credentials private
              and sign out of shared devices. You are responsible for the material you choose to
              send or upload. Contact the team if you believe someone is using your account
              without permission.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              3. Using StudyHub respectfully
            </h2>
            <p>
              Use rooms, notes, files and messages for constructive collaboration. The following
              rules apply to public profiles, private conversations and shared rooms alike.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>
                Respect other people. Do not harass, threaten, impersonate or send abusive or
                discriminatory material. Do not spam users or repeatedly contact someone who has
                asked you to stop.
              </li>
              <li>
                Share personal information about others only with their permission. Avoid posting
                credentials, private correspondence or confidential school materials.
              </li>
              <li>
                Share work you created or have permission to use. Respect attribution
                requirements, copyright and restrictions set by the person or institution that
                supplied the material.
              </li>
              <li>
                Do not upload malicious files, distribute harmful content, access someone
                else&apos;s account or attempt to bypass authentication, membership checks or
                file upload restrictions.
              </li>
              <li>
                Do not disrupt the service, overload its storage or infrastructure, or interfere
                with other users&apos; access to their work.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              4. Your materials and shared resources
            </h2>
            <p>
              Uploading material does not transfer ownership to StudyHub. By submitting it, you
              allow StudyHub to store it and make it available as needed for the features and
              audience you choose. Permission to read a classmate&apos;s resource in a room does
              not by itself give you permission to republish it elsewhere.
            </p>
            <p className="mt-2">
              Personal files are stored in your private workspace, where you can organize,
              preview where applicable, download and delete them. Files uploaded to a room
              are available to its members. Uploads are subject to supported file types and
              individual file size restrictions. Keep your own copies of important materials,
              especially if you intend to leave or delete a room.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              5. Rooms and notes
            </h2>
            <p>
              Signed-in users can discover, create and join study rooms subject to capacity.
              Members can use the room chat, read its official note, send proposed edits and
              contribute Community Notes. The owner maintains the official note and reviews
              proposals. Authors can edit their Community Notes. The author or room owner can
              remove a Community Note, and the uploader or room owner can remove a room file while
              they are members.
            </p>
            <p className="mt-2">
              If you own a room, give it an accurate name and description, handle other
              people&apos;s contributions fairly and consider the effect on members before
              deleting shared work. You can update the room&apos;s details or delete it. If you
              leave while other members remain, ownership passes to the earliest remaining member.
              A sole owner must keep or delete the room.
            </p>
          </section>

         <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              6. Friendships and messages
            </h2>
            <p>
              You can send and respond to friend requests and remove friendships.
              Starting a direct conversation and sending new direct messages require
              an existing friendship. Direct conversations are accessible to their
              authorized participants, and room messages are shared with authorized
              room participants.
            </p>
            <p className="mt-2">
              Once a message has been sent, it cannot be edited or individually
              deleted by users. Review your messages carefully before sending them.
            </p>
            <p className="mt-2">
              Users can view the online or offline status of their friends.
              The presence interface displays the status of friends only.
            </p>
            <p className="mt-2">
              Treat conversations and downloaded resources with care. Removing a
              friendship or leaving a room does not erase the other participants&apos;
              history or copies they have already made.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              7. Account restrictions and concerns
            </h2>
            <p>
              Misuse may result in restricted access or account removal. Administrators can block
              or unblock ordinary accounts. The platform owner can also manage administrators,
              change roles and delete non-owner accounts. Room ownership gives authority over that
              room&apos;s resources and does not confer platform-wide administrative powers.
            </p>
            <p className="mt-2">
              Use the <Link href="/support" className="text-indigo-600 hover:text-indigo-500">StudyHub support form</Link> to raise a conduct, copyright or account concern or ask about a restriction. It opens a draft in your email application. Describe the material and where it appears, and include only the information needed to identify the issue.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              8. Leaving and deleting content
            </h2>
            <p>
              Users and administrators can delete their own accounts in Settings. The
              platform-owner account is protected from deletion. Account deletion removes
              your personal files from your workspace and rooms you still own. Materials
              you contributed to someone else&apos;s room, including shared files,
              Community Notes or text incorporated into an official note, may remain.
              Room owners can delete a room together with its shared content. Consider
              removing your own materials while you still have room access. The Privacy
              Policy explains what happens to account records, messages, uploads and
              retained copies.
            </p>
            <p className="mt-2">
              When one participant&apos;s account is deleted, messages sent by that
              account are removed, but the direct conversation and messages sent by
              the remaining participant may be retained. When both participants&apos;
              accounts have been deleted, the direct conversation and its remaining
              associated records are permanently deleted from the active database.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              9. Availability, other services and changes
            </h2>
            <p>
              Access can be interrupted by maintenance, connection loss or infrastructure resource constraints. A
              dashboard study-time total is an estimate based on connections. Google handles the
              Google part of optional sign-in. External links in learning materials lead to
              services with their own terms and privacy practices.
            </p>
            <p className="mt-2">
              The current terms are available on this page. Review them when StudyHub&apos;s features or rules change. For questions about these terms, contact the team through <Link href="/support" className="text-indigo-600 hover:text-indigo-500">StudyHub Support</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
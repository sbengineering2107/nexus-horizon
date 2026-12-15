import Link from "next/link";
import { Container } from "@nh/ui";
import type { SessionUser } from "@nh/db/auth";
import { signOut } from "./actions";

/** Frame for signed-in admin pages: section links, who is signed in, sign out. */
export function AdminShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div data-admin className="pb-16">
      <div className="border-b border-line bg-white">
        <Container className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 text-sm">
          <span className="font-semibold text-navy">Team area</span>
          <nav aria-label="Team area" className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/admin" className="text-basalt hover:text-navy">
              Projects
            </Link>
            <Link href="/admin/developers" className="text-basalt hover:text-navy">
              Developers
            </Link>
            {user.role === "owner" && (
              <Link href="/admin/team" className="text-basalt hover:text-navy">
                Team
              </Link>
            )}
          </nav>
          <form action={signOut} className="ml-auto flex items-center gap-3">
            <span className="text-slate">
              {user.name ?? user.email} · {user.role === "owner" ? "Owner" : "Editor"}
            </span>
            <button type="submit" className="font-semibold text-navy hover:underline">
              Sign out
            </button>
          </form>
        </Container>
      </div>
      <Container className="pt-8">{children}</Container>
    </div>
  );
}

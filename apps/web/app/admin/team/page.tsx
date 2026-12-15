import type { Metadata } from "next";
import { authStore, requireUser } from "@/lib/admin/auth";
import { AdminShell } from "../admin-shell";
import { removeMember } from "./actions";
import { AddMemberForm, LinkButton } from "./team-forms";

export const metadata: Metadata = { title: "Team", robots: { index: false, follow: false } };

export default async function TeamPage() {
  const me = await requireUser("owner");
  const users = await (await authStore()!).listUsers();
  return (
    <AdminShell user={me}>
      <h1 className="text-3xl">Team</h1>
      <p className="mt-2 max-w-2xl text-slate">
        Owners publish projects and manage the team. Editors prepare projects and mark them ready for review.
      </p>
      <div className="mt-6">
        <AddMemberForm />
      </div>
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
        {users.map((u) => (
          <li key={u.id} className={`flex flex-wrap items-start justify-between gap-3 p-4 ${u.disabled ? "opacity-50" : ""}`}>
            <div>
              <p className="font-semibold text-basalt">{u.name ?? u.email}</p>
              <p className="text-sm text-slate">
                {u.email} · {u.role === "owner" ? "Owner" : "Editor"}
                {u.disabled ? " · Removed" : u.lastLoginAt ? ` · last signed in ${u.lastLoginAt.toISOString().slice(0, 10)}` : " · not signed in yet"}
              </p>
            </div>
            {!u.disabled && (
              <div className="flex flex-col items-end gap-1">
                <LinkButton email={u.email} />
                {u.email !== me.email && (
                  <form action={removeMember}>
                    <input type="hidden" name="email" value={u.email} />
                    <button type="submit" className="text-sm text-red-700 hover:underline">
                      Remove
                    </button>
                  </form>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}

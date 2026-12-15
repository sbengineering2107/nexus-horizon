"use client";

import { useActionState } from "react";
import { addMember, makeLink, type TeamState } from "./actions";

const input = "mt-1 w-full rounded-md border border-mist-strong px-3 py-2 text-basalt focus:border-navy focus:outline-none";

export function AddMemberForm() {
  const [state, action, pending] = useActionState<TeamState, FormData>(addMember, undefined);
  return (
    <form action={action} className="grid gap-3 rounded-xl border border-line bg-white p-5 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
      <label className="text-sm font-semibold text-basalt">
        Name
        <input name="name" className={input} />
      </label>
      <label className="text-sm font-semibold text-basalt">
        Email
        <input name="email" type="email" required className={input} />
      </label>
      <label className="text-sm font-semibold text-basalt">
        Role
        <select name="role" className={input}>
          <option value="editor">Editor</option>
          <option value="owner">Owner</option>
        </select>
      </label>
      <button type="submit" disabled={pending} className="rounded-md bg-navy px-4 py-2 font-semibold text-white">
        Add member
      </button>
      {state?.error && <p className="text-sm text-red-700 sm:col-span-4">{state.error}</p>}
    </form>
  );
}

export function LinkButton({ email }: { email: string }) {
  const [state, action, pending] = useActionState<TeamState, FormData>(makeLink, undefined);
  return (
    <form action={action}>
      <input type="hidden" name="email" value={email} />
      <button type="submit" disabled={pending} className="text-sm font-semibold text-navy hover:underline">
        Create sign-in link
      </button>
      {state?.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state?.link && (
        <div className="mt-2 rounded-md bg-paper p-2 text-sm">
          <p className="text-slate">Valid for 24 hours, works once. Send it on WhatsApp:</p>
          <p className="mt-1 break-all font-mono text-xs text-basalt" data-testid="member-link">
            {state.link.url}
          </p>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Your Nexus Horizon team sign-in link (valid 24 hours): ${state.link.url}`)}`}
            target="_blank"
            rel="noopener"
            className="mt-1 inline-block font-semibold text-navy"
          >
            Share on WhatsApp
          </a>
        </div>
      )}
    </form>
  );
}

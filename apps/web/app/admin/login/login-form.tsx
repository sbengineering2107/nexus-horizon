"use client";

import { useActionState } from "react";
import { requestLoginLink, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestLoginLink, undefined);
  if (state?.sent) {
    return (
      <div className="rounded-xl border border-line bg-white p-6" role="status">
        <p className="font-semibold text-basalt">Check your email</p>
        <p className="mt-2 text-basalt">
          If that address is on the team, a sign-in link is on its way. It works once and expires in 15 minutes.
        </p>
        <p className="mt-2 text-sm text-slate">No email? Ask the owner to send you a sign-in link from the Team page.</p>
        {state.devLink && (
          <p className="mt-4 break-all text-sm">
            Local test link: <a href={state.devLink}>{state.devLink}</a>
          </p>
        )}
      </div>
    );
  }
  return (
    <form action={action} className="rounded-xl border border-line bg-white p-6">
      <label htmlFor="email" className="font-semibold text-basalt">
        Email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        className="mt-2 w-full rounded-md border border-mist-strong px-3 py-2.5 text-basalt focus:border-navy focus:outline-none"
      />
      {state?.error && <p className="mt-2 text-sm text-red-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="mt-4 w-full rounded-md bg-navy px-4 py-2.5 font-semibold text-white disabled:opacity-60">
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}

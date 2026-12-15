import type { Metadata } from "next";
import { Container } from "@nh/ui";
import { redeem } from "./actions";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

/**
 * The emailed link opens this page; the sign-in happens on the button press, so email scanners
 * that open links in advance don't use up the one-time link.
 */
export default async function AuthPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <Container className="max-w-md py-14">
      <h1 className="text-3xl">Sign in to the team area</h1>
      <form action={redeem} className="mt-6">
        <input type="hidden" name="token" value={token} />
        <button type="submit" className="w-full rounded-md bg-navy px-4 py-3 font-semibold text-white">
          Continue
        </button>
      </form>
    </Container>
  );
}

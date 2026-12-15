import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@nh/ui";
import { currentUser } from "@/lib/admin/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Team sign-in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ expired?: string }> }) {
  if (await currentUser()) redirect("/admin");
  const { expired } = await searchParams;
  return (
    <Container className="max-w-md py-14">
      <h1 className="text-3xl">Team sign-in</h1>
      <p className="mt-2 text-slate">For the Nexus Horizon team. We email you a link; there is no password.</p>
      {expired && <p className="mt-4 rounded-md bg-gold/15 px-3 py-2 text-sm text-gold-deep">That link has expired or was already used. Ask for a new one.</p>}
      <div className="mt-6">
        <LoginForm />
      </div>
    </Container>
  );
}

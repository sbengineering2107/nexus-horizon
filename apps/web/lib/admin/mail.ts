import "server-only";

/**
 * Emails a sign-in link with Resend. Needs RESEND_API_KEY. Until a sending domain is verified in
 * Resend, the default sender can only mail the Resend account's own address; the owner can always
 * create a link for a team member on the Team page and send it on WhatsApp instead.
 */
export async function sendLoginLink(to: string, link: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;
  const from = process.env.LEAD_ALERT_FROM?.trim() || "Nexus Horizon website <onboarding@resend.dev>";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Your Nexus Horizon sign-in link",
        text: `Tap to sign in to the Nexus Horizon team area:\n\n${link}\n\nThe link works once and expires in 15 minutes. If you didn't ask for it, ignore this email.`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[admin] sign-in email failed (HTTP ${res.status})`);
    return res.ok;
  } catch (err) {
    console.error(`[admin] sign-in email failed (${(err as Error).name ?? "Error"})`);
    return false;
  }
}

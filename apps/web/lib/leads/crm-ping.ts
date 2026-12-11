/*
 * Tells the CRM (crm.nexushorizonadvisors.com) that a new lead was saved, so it can
 * send phone notifications to the team straight away. The ping carries no lead
 * data: the CRM reads new leads from the shared database itself and announces
 * each one once, so an extra or missed ping does no harm (the CRM also checks daily).
 *
 * Optional setting: CRM_PING_URL to point somewhere else, or "off" to disable.
 */
export const DEFAULT_CRM_PING_URL = "https://crm.nexushorizonadvisors.com/api/alerts/nudge";

export function crmPingUrl(env: Record<string, string | undefined>): string | null {
  const value = env.CRM_PING_URL?.trim();
  if (value === "off") return null;
  return value || DEFAULT_CRM_PING_URL;
}

export async function pingCrm(url: string, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  try {
    const res = await fetchImpl(url, { method: "POST", signal: AbortSignal.timeout(5000) });
    return res.ok;
  } catch {
    console.error("[leads] CRM ping failed");
    return false;
  }
}

/**
 * Team sign-in: one-time links by email, then a 30-day session cookie. Tokens are random 32-byte
 * values; only their SHA-256 hashes are stored, so a database leak gives no working links or sessions.
 */
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";

import { getDb } from "./connection";
import { adminLoginTokens, adminSessions, adminUsers, type AdminUser } from "./schema";

export const LOGIN_LINK_MINUTES = 15;
export const SESSION_DAYS = 30;

export type SessionUser = Pick<AdminUser, "id" | "email" | "name" | "role">;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");
const normalise = (email: string) => email.trim().toLowerCase();

export type AuthStore = {
  /** A sign-in link token for a team member (or the configured owner), or null for anyone else. */
  requestLogin(email: string, opts: { ownerEmail?: string; now?: Date; ttlMinutes?: number }): Promise<{ token: string; email: string } | null>;
  /** Use a sign-in token once: returns a new session token, or null if invalid, used or expired. */
  redeemLogin(token: string, opts?: { now?: Date }): Promise<{ sessionToken: string; user: SessionUser } | null>;
  getSession(sessionToken: string, opts?: { now?: Date }): Promise<{ user: SessionUser } | null>;
  endSession(sessionToken: string): Promise<void>;
  listUsers(): Promise<AdminUser[]>;
  addUser(u: { email: string; name?: string; role: "owner" | "editor" }): Promise<void>;
  disableUser(email: string): Promise<void>;
  debugTokenStored(token: string): Promise<boolean>;
};

export async function createAuthStore(url: string): Promise<AuthStore> {
  const db = await getDb(url);
  const pick = (u: AdminUser): SessionUser => ({ id: u.id, email: u.email, name: u.name, role: u.role });

  return {
    async requestLogin(rawEmail, { ownerEmail, now = new Date(), ttlMinutes = LOGIN_LINK_MINUTES }) {
      const email = normalise(rawEmail);
      let [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, email));
      if (!user && ownerEmail && email === normalise(ownerEmail)) {
        [user] = await db.insert(adminUsers).values({ email, role: "owner" }).onConflictDoNothing().returning();
        user ??= (await db.select().from(adminUsers).where(eq(adminUsers.email, email)))[0];
      }
      if (!user || user.disabled) return null;
      const token = newToken();
      await db.insert(adminLoginTokens).values({ tokenHash: hash(token), email, expiresAt: new Date(now.getTime() + ttlMinutes * 60_000) });
      return { token, email };
    },

    async redeemLogin(token, { now = new Date() } = {}) {
      const [row] = await db
        .update(adminLoginTokens)
        .set({ usedAt: now })
        .where(and(eq(adminLoginTokens.tokenHash, hash(token)), isNull(adminLoginTokens.usedAt), gt(adminLoginTokens.expiresAt, now)))
        .returning();
      if (!row) return null;
      const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, row.email));
      if (!user || user.disabled) return null;
      const sessionToken = newToken();
      await db.insert(adminSessions).values({ tokenHash: hash(sessionToken), userId: user.id, expiresAt: new Date(now.getTime() + SESSION_DAYS * 86_400_000) });
      await db.update(adminUsers).set({ lastLoginAt: now }).where(eq(adminUsers.id, user.id));
      return { sessionToken, user: pick(user) };
    },

    async getSession(sessionToken, { now = new Date() } = {}) {
      const [row] = await db
        .select({ u: adminUsers })
        .from(adminSessions)
        .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
        .where(and(eq(adminSessions.tokenHash, hash(sessionToken)), gt(adminSessions.expiresAt, now), eq(adminUsers.disabled, false)));
      return row ? { user: pick(row.u) } : null;
    },

    async endSession(sessionToken) {
      await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hash(sessionToken)));
    },

    async listUsers() {
      return db.select().from(adminUsers).orderBy(adminUsers.createdAt);
    },

    async addUser({ email, name, role }) {
      const values = { email: normalise(email), name: name?.trim() || null, role, disabled: false };
      await db.insert(adminUsers).values(values).onConflictDoUpdate({ target: adminUsers.email, set: values });
    },

    async disableUser(email) {
      const [u] = await db.update(adminUsers).set({ disabled: true }).where(eq(adminUsers.email, normalise(email))).returning();
      if (u) await db.delete(adminSessions).where(eq(adminSessions.userId, u.id));
    },

    async debugTokenStored(token) {
      const rows = await db.select().from(adminLoginTokens).where(eq(adminLoginTokens.tokenHash, token));
      return rows.length > 0;
    },
  };
}

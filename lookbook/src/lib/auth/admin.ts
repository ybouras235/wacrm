import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "./password";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySession } from "./session";

/**
 * Single-administrator account.
 *
 * Credentials live in data/runtime/admin.json (scrypt hash). On first login
 * the file is bootstrapped from ADMIN_EMAIL / ADMIN_PASSWORD. Changing the
 * password bumps `version`, which invalidates every existing session.
 * Forgotten password: `npm run admin:reset-password -- "<new password>"`.
 */

type AdminRecord = { email: string; passwordHash: string; version: number };

const RUNTIME_DIR = process.env.RUNTIME_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "runtime");
const ADMIN_FILE = path.join(/*turbopackIgnore: true*/ RUNTIME_DIR, "admin.json");

async function saveAdmin(record: AdminRecord) {
  await fs.mkdir(/*turbopackIgnore: true*/ RUNTIME_DIR, { recursive: true });
  await fs.writeFile(/*turbopackIgnore: true*/ ADMIN_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
}

async function loadAdmin(): Promise<AdminRecord | null> {
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ ADMIN_FILE, "utf8")) as AdminRecord;
  } catch {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) return null;
    const record = { email: email.toLowerCase(), passwordHash: await hashPassword(password), version: 1 };
    await saveAdmin(record);
    return record;
  }
}

export async function checkCredentials(email: string, password: string): Promise<AdminRecord | null> {
  const admin = await loadAdmin();
  if (!admin) return null;
  const okPassword = await verifyPassword(password, admin.passwordHash);
  return okPassword && admin.email === email.trim().toLowerCase() ? admin : null;
}

export async function startSession(admin: AdminRecord) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const token = await signSession({ sub: admin.email, exp, ver: admin.version });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endSession() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
}

/** Returns the admin email if the request carries a valid, current session. */
export async function getAdminSession(): Promise<string | null> {
  const payload = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const admin = await loadAdmin();
  if (!admin || admin.email !== payload.sub || admin.version !== payload.ver) return null;
  return admin.email;
}

/** Guard for admin pages and every admin Server Action. */
export async function requireAdmin(): Promise<string> {
  const email = await getAdminSession();
  if (!email) redirect("/admin/login");
  return email;
}

export async function changePassword(current: string, next: string): Promise<boolean> {
  const admin = await loadAdmin();
  if (!admin || !(await verifyPassword(current, admin.passwordHash))) return false;
  await saveAdmin({ ...admin, passwordHash: await hashPassword(next), version: admin.version + 1 });
  return true;
}

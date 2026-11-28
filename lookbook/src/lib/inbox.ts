import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Newsletter subscribers and contact messages (MVP: JSON files in
 * data/runtime, git-ignored). Swap for an e-mail provider / CRM later.
 */

const RUNTIME_DIR = process.env.RUNTIME_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "runtime");

export type Subscriber = { email: string; createdAt: string };
export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
};

async function readList<T>(file: string): Promise<T[]> {
  try {
    return JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ RUNTIME_DIR, file), "utf8")) as T[];
  } catch {
    return [];
  }
}

let queue: Promise<unknown> = Promise.resolve();
function appendTo<T>(file: string, mutate: (list: T[]) => T[]) {
  const run = queue.then(async () => {
    const list = mutate(await readList<T>(file));
    await fs.mkdir(/*turbopackIgnore: true*/ RUNTIME_DIR, { recursive: true });
    const target = path.join(/*turbopackIgnore: true*/ RUNTIME_DIR, file);
    await fs.writeFile(/*turbopackIgnore: true*/ `${target}.tmp`, JSON.stringify(list, null, 2));
    await fs.rename(/*turbopackIgnore: true*/ `${target}.tmp`, target);
  });
  queue = run.catch(() => undefined);
  return run;
}

export async function addSubscriber(email: string): Promise<"created" | "exists"> {
  let result: "created" | "exists" = "created";
  await appendTo<Subscriber>("subscribers.json", (list) => {
    if (list.some((s) => s.email === email)) {
      result = "exists";
      return list;
    }
    return [...list, { email, createdAt: new Date().toISOString() }];
  });
  return result;
}

export async function addMessage(m: Omit<ContactMessage, "id" | "createdAt">) {
  await appendTo<ContactMessage>("messages.json", (list) => [
    ...list,
    { ...m, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
  ]);
}

export const getSubscribers = () => readList<Subscriber>("subscribers.json");
export const getMessages = async () =>
  (await readList<ContactMessage>("messages.json")).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

// --------------------------------------------------------------- anti-spam

const hits = new Map<string, number[]>();

/** Sliding-window in-memory rate limiter (per server instance). */
export function rateLimit(key: string, limit = 5, windowMs = 10 * 60_000, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

/**
 * Forms carry a hidden honeypot field and the time they were rendered.
 * Bots fill every field and submit instantly.
 */
export function looksLikeSpam(form: FormData, now = Date.now()): boolean {
  if (String(form.get("company") ?? "") !== "") return true;
  const renderedAt = Number(form.get("rendered_at"));
  return !Number.isFinite(renderedAt) || now - renderedAt < 1500;
}

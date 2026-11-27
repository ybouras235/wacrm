import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { contentSchema, type Content } from "./schema";

/**
 * File-based content repository.
 *
 * MVP storage: a single validated JSON document (data/content.json). All
 * reads go through `getContent()` and all writes through `updateContent()`,
 * so swapping this module for a headless CMS (Sanity, Strapi, Shopify…) only
 * means re-implementing these two functions.
 *
 * Note: serverless hosts (e.g. Vercel) have a read-only filesystem — deploy
 * on a Node host with a persistent disk, or plug in a CMS adapter.
 */

const CONTENT_FILE = process.env.CONTENT_FILE ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "content.json");

async function readFromDisk(): Promise<Content> {
  const raw = await fs.readFile(/*turbopackIgnore: true*/ CONTENT_FILE, "utf8");
  return contentSchema.parse(JSON.parse(raw));
}

/** Request-scoped (deduplicated) read of the whole content document. */
export const getContent = cache(readFromDisk);

let writeQueue: Promise<unknown> = Promise.resolve();

/**
 * Atomically read-modify-write the document. Writes are serialised in-process
 * and the file is replaced via rename, so readers never see a partial file.
 */
export function updateContent(mutate: (draft: Content) => Content | void): Promise<Content> {
  const run = writeQueue.then(async () => {
    const current = await readFromDisk();
    const draft = structuredClone(current);
    const next = contentSchema.parse(mutate(draft) ?? draft);
    const tmp = `${CONTENT_FILE}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(next, null, 2) + "\n", "utf8");
    await fs.rename(/*turbopackIgnore: true*/ tmp, CONTENT_FILE);
    return next;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

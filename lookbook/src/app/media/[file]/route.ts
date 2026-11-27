import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Serves images uploaded from the back-office (stored in data/runtime/uploads).
 * Files added after `next build` are not served from /public, hence this route.
 */
const UPLOAD_DIR = path.join(
  /*turbopackIgnore: true*/ process.env.RUNTIME_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "runtime"),
  "uploads",
);
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  // Strict whitelist of generated names: no path traversal possible.
  const m = /^[a-z0-9]+-[a-f0-9]{12}\.(jpg|png|webp|avif)$/.exec(file);
  if (!m) return new Response("Not found", { status: 404 });
  try {
    const data = await fs.readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": TYPES[m[1]],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

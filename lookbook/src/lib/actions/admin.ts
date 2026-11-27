"use server";

import { promises as fs } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { changePassword, checkCredentials, endSession, requireAdmin, startSession } from "@/lib/auth/admin";
import { rateLimit } from "@/lib/inbox";
import { updateContent } from "@/lib/content/store";
import {
  categorySchema,
  collectionSchema,
  lookSchema,
  productSchema,
  seasonSchema,
  settingsSchema,
  type Content,
} from "@/lib/content/schema";

/**
 * Back-office Server Actions. Every action starts with `requireAdmin()`:
 * Server Actions are public HTTP endpoints, the proxy check is not enough.
 */

export type AdminState = { status: "idle" | "success" | "error"; message?: string; email?: string };

const ok = (message = "Modifications enregistrées."): AdminState => ({ status: "success", message });
const fail = (message: string): AdminState => ({ status: "error", message });

function zodMessage(e: z.ZodError) {
  const i = e.issues[0];
  return i ? `${i.path.join(" › ") || "Formulaire"} : ${i.message}` : "Données invalides";
}

/** Refresh every statically rendered public page after a content change. */
function publish() {
  revalidatePath("/", "layout");
}

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

const json = (v: FormDataEntryValue | null) => {
  try {
    return JSON.parse(String(v ?? "null"));
  } catch {
    return null;
  }
};

const newId = (prefix: string, slug: string) => `${prefix}-${slug}-${randomBytes(2).toString("hex")}`;

function moveItem<T extends { id: string; order: number }>(list: T[], id: string, dir: -1 | 1) {
  const sorted = [...list].sort((a, b) => a.order - b.order);
  const i = sorted.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= sorted.length) return;
  [sorted[i], sorted[j]] = [sorted[j], sorted[i]];
  sorted.forEach((x, k) => (x.order = k));
}

function assertUniqueSlug(list: { id: string; slug: string }[], id: string, slug: string) {
  if (list.some((x) => x.slug === slug && x.id !== id)) throw new UserError(`Le slug « ${slug} » est déjà utilisé.`);
}

class UserError extends Error {}

async function guarded(run: () => Promise<AdminState>): Promise<AdminState> {
  await requireAdmin();
  try {
    return await run();
  } catch (e) {
    unstable_rethrow(e); // let redirect() through
    if (e instanceof UserError) return fail(e.message);
    if (e instanceof z.ZodError) return fail(zodMessage(e));
    console.error(e);
    return fail("Une erreur inattendue est survenue.");
  }
}

// --------------------------------------------------------------------- auth

export async function login(_prev: AdminState, form: FormData): Promise<AdminState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000)) return fail("Trop de tentatives. Réessayez dans 15 minutes.");
  const admin = await checkCredentials(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!admin) return { ...fail("Identifiants incorrects."), email: String(form.get("email") ?? "") };
  await startSession(admin);
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function updatePassword(_prev: AdminState, form: FormData): Promise<AdminState> {
  await requireAdmin();
  const next = String(form.get("next") ?? "");
  if (next.length < 10) return fail("Le nouveau mot de passe doit contenir au moins 10 caractères.");
  if (next !== String(form.get("confirm") ?? "")) return fail("Les deux mots de passe ne correspondent pas.");
  if (!(await changePassword(String(form.get("current") ?? ""), next))) return fail("Mot de passe actuel incorrect.");
  await endSession();
  redirect("/admin/login");
}

// --------------------------------------------------------------- collections

export async function saveCollection(_prev: AdminState, form: FormData): Promise<AdminState> {
  return guarded(async () => {
    const rawId = String(form.get("id") ?? "");
    const slug = String(form.get("slug") ?? "").trim();
    let savedId = rawId;
    await updateContent((c) => {
      const existing = c.collections.find((x) => x.id === rawId);
      const id = existing?.id ?? newId("c", slug);
      savedId = id;
      assertUniqueSlug(c.collections, id, slug);
      const data = collectionSchema.parse({
        id,
        slug,
        name: form.get("name"),
        season: seasonSchema.parse(form.get("season")),
        year: Number(form.get("year")),
        tagline: form.get("tagline") ?? "",
        description: form.get("description") ?? "",
        editorial: form.get("editorial") ?? "",
        cover: json(form.get("cover")),
        accent: form.get("accent"),
        styles: lines(form.get("styles")),
        order: existing?.order ?? c.collections.length,
        published: form.get("published") === "on",
      });
      if (existing) Object.assign(existing, data);
      else c.collections.push(data);
    });
    publish();
    if (!rawId) redirect(`/admin/collections/${savedId}?created=1`);
    return ok();
  });
}

export async function deleteCollection(id: string): Promise<AdminState> {
  return guarded(async () => {
    await updateContent((c) => {
      if (c.looks.some((l) => l.collectionId === id)) {
        throw new UserError("Cette collection contient des looks : supprimez-les ou déplacez-les d'abord.");
      }
      if (c.settings.hero.collectionId === id) throw new UserError("Collection utilisée en page d'accueil (hero).");
      c.collections = c.collections.filter((x) => x.id !== id);
      c.products.forEach((p) => p.collectionId === id && (p.collectionId = null));
    });
    publish();
    redirect("/admin/collections");
  });
}

// ------------------------------------------------------------------------ looks

/** The look editor posts the whole look as JSON; validated + cross-checked here. */
export async function saveLook(_prev: AdminState, form: FormData): Promise<AdminState> {
  return guarded(async () => {
    const payload = json(form.get("payload"));
    if (!payload || typeof payload !== "object") throw new UserError("Données du look manquantes.");
    let savedId = String(payload.id ?? "");
    const isNew = !payload.id;
    await updateContent((c) => {
      const existing = c.looks.find((x) => x.id === payload.id);
      const id = existing?.id ?? newId("l", String(payload.slug ?? "look"));
      savedId = id;
      const look = lookSchema.parse({ ...payload, id, order: existing?.order ?? c.looks.length });
      assertUniqueSlug(c.looks, id, look.slug);
      validateLookReferences(c, look);
      if (existing) Object.assign(existing, look);
      else c.looks.push(look);
    });
    publish();
    if (isNew) redirect(`/admin/looks/${savedId}?created=1`);
    return ok();
  });
}

function validateLookReferences(c: Content, look: z.infer<typeof lookSchema>) {
  if (!c.collections.some((x) => x.id === look.collectionId)) throw new UserError("Collection inconnue.");
  const productIds = new Set(c.products.map((p) => p.id));
  const seen = new Set<string>();
  for (const slot of look.slots) {
    if (seen.has(slot.category)) throw new UserError(`Emplacement en double : ${slot.category}.`);
    seen.add(slot.category);
    for (const pid of slot.productIds) if (!productIds.has(pid)) throw new UserError(`Produit inconnu : ${pid}.`);
    if (!slot.productIds.includes(slot.defaultProductId)) throw new UserError("Le produit par défaut doit faire partie des options.");
  }
  look.variants.forEach((v, i) => {
    for (const [cat, pid] of Object.entries(v.selection)) {
      const slot = look.slots.find((s) => s.category === cat);
      if (!slot || !slot.productIds.includes(pid!)) {
        throw new UserError(`Photo ${i + 1} : le produit choisi pour « ${cat} » ne fait pas partie des options.`);
      }
    }
  });
  if (new Set(look.variants.map((v) => v.id)).size !== look.variants.length) throw new UserError("Identifiants de photos en double.");
}

export async function deleteLook(id: string): Promise<AdminState> {
  return guarded(async () => {
    await updateContent((c) => {
      if (c.settings.lookOfTheDayId === id || c.settings.hero.lookId === id) {
        throw new UserError("Ce look est mis en avant en page d'accueil : choisissez-en un autre dans Pages & réglages.");
      }
      c.looks = c.looks.filter((x) => x.id !== id);
    });
    publish();
    redirect("/admin/looks");
  });
}

// --------------------------------------------------------------------- products

export async function saveProduct(_prev: AdminState, form: FormData): Promise<AdminState> {
  return guarded(async () => {
    const rawId = String(form.get("id") ?? "");
    const slug = String(form.get("slug") ?? "").trim();
    let savedId = rawId;
    await updateContent((c) => {
      const existing = c.products.find((x) => x.id === rawId);
      const id = existing?.id ?? newId("p", slug);
      savedId = id;
      assertUniqueSlug(c.products, id, slug);
      const colors = lines(form.get("colors")).map((line) => {
        const m = line.match(/^(.*?)\s*(#[0-9a-fA-F]{6})$/);
        if (!m) throw new UserError(`Couleur invalide : « ${line} » (format : Nom #RRGGBB).`);
        return { name: m[1].trim(), hex: m[2] };
      });
      const collectionId = String(form.get("collectionId") ?? "") || null;
      if (collectionId && !c.collections.some((x) => x.id === collectionId)) throw new UserError("Collection inconnue.");
      const data = productSchema.parse({
        id,
        slug,
        name: form.get("name"),
        category: categorySchema.parse(form.get("category")),
        collectionId,
        price: Number(String(form.get("price") ?? "").replace(",", ".")),
        description: form.get("description") ?? "",
        material: form.get("material") ?? "",
        care: form.get("care") ?? "",
        sizes: lines(form.get("sizes")),
        colors,
        images: json(form.get("images")),
        available: form.get("available") === "on",
        order: existing?.order ?? c.products.length,
        published: form.get("published") === "on",
      });
      if (existing && existing.category !== data.category) {
        const used = c.looks.some((l) => l.slots.some((s) => s.productIds.includes(id) && s.category !== data.category));
        if (used) throw new UserError("Ce produit est utilisé dans un look : sa catégorie ne peut pas changer.");
      }
      // Associate with looks (adds the product as an option of the matching slot).
      const lookIds = form.getAll("lookIds").map(String);
      for (const look of c.looks) {
        const slot = look.slots.find((s) => s.category === data.category);
        const wanted = lookIds.includes(look.id);
        if (wanted && slot && !slot.productIds.includes(id)) slot.productIds.push(id);
        if (wanted && !slot) look.slots.push({ category: data.category, productIds: [id], defaultProductId: id });
      }
      if (existing) Object.assign(existing, data);
      else c.products.push(data);
    });
    publish();
    if (!rawId) redirect(`/admin/products/${savedId}?created=1`);
    return ok();
  });
}

export async function deleteProduct(id: string): Promise<AdminState> {
  return guarded(async () => {
    await updateContent((c) => {
      const usedIn = c.looks.filter((l) => l.slots.some((s) => s.productIds.includes(id)));
      if (usedIn.length) {
        throw new UserError(`Produit utilisé dans : ${usedIn.map((l) => l.name).join(", ")}. Retirez-le de ces looks d'abord.`);
      }
      c.products = c.products.filter((x) => x.id !== id);
    });
    publish();
    redirect("/admin/products");
  });
}

// ---------------------------------------------------- generic list operations

type Kind = "collections" | "looks" | "products";

export async function togglePublished(kind: Kind, id: string): Promise<void> {
  await requireAdmin();
  await updateContent((c) => {
    const item = (c[kind] as { id: string; published: boolean }[]).find((x) => x.id === id);
    if (item) item.published = !item.published;
  });
  publish();
}

export async function move(kind: Kind, id: string, dir: -1 | 1): Promise<void> {
  await requireAdmin();
  await updateContent((c) => moveItem<{ id: string; order: number }>(c[kind], id, dir));
  publish();
}

// --------------------------------------------------------------------- settings

const SETTINGS_SECTIONS = ["brand", "hero", "lookOfTheDayId", "manifesto", "about", "contact", "socials", "faq", "legal", "privacy"] as const;

/** Each settings form posts one section as JSON (`section` + `payload`). */
export async function saveSettings(_prev: AdminState, form: FormData): Promise<AdminState> {
  return guarded(async () => {
    const section = String(form.get("section")) as (typeof SETTINGS_SECTIONS)[number];
    if (!SETTINGS_SECTIONS.includes(section)) throw new UserError("Section inconnue.");
    const value = json(form.get("payload"));
    await updateContent((c) => {
      const next = settingsSchema.parse({ ...c.settings, [section]: value });
      if (!c.looks.some((l) => l.id === next.lookOfTheDayId)) throw new UserError("Look du jour introuvable.");
      if (!c.looks.some((l) => l.id === next.hero.lookId)) throw new UserError("Look du hero introuvable.");
      if (!c.collections.some((x) => x.id === next.hero.collectionId)) throw new UserError("Collection du hero introuvable.");
      c.settings = next;
    });
    publish();
    return ok();
  });
}

// ----------------------------------------------------------------------- uploads

const UPLOAD_DIR = path.join(
  /*turbopackIgnore: true*/ process.env.RUNTIME_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "runtime"),
  "uploads",
);
const MAX_UPLOAD = 8 * 1024 * 1024;

/** Detect the real type from magic bytes (never trust the client's mime type). */
function sniff(buf: Buffer): "jpg" | "png" | "webp" | "avif" | null {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf.toString("ascii", 4, 12) === "ftypavif") return "avif";
  return null;
}

export async function uploadImage(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Aucun fichier." };
  if (file.size > MAX_UPLOAD) return { error: "Image trop lourde (8 Mo maximum)." };
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) return { error: "Format non pris en charge (JPEG, PNG, WebP ou AVIF)." };
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  await fs.mkdir(/*turbopackIgnore: true*/ UPLOAD_DIR, { recursive: true });
  await fs.writeFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), buf);
  return { url: `/media/${name}` };
}

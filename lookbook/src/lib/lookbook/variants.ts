import type { Category, Look, LookVariant } from "@/lib/content/schema";

export type Selection = Partial<Record<Category, string>>;

/** Selection made of every slot's default product. */
export function defaultSelection(look: Look): Selection {
  return Object.fromEntries(look.slots.map((s) => [s.category, s.defaultProductId]));
}

function score(variant: LookVariant, wanted: Selection): number {
  let n = 0;
  for (const [cat, pid] of Object.entries(wanted)) {
    if (variant.selection[cat as Category] === pid) n++;
  }
  return n;
}

/**
 * Find the pre-composed photo that best matches the wanted combination.
 *
 * Because the MVP uses pre-composed images (not virtual try-on), not every
 * combination necessarily has a photo. The rules are:
 *  1. if `pinned` is given (the garment the visitor just clicked), only
 *     variants showing it are candidates — the click must always be honoured;
 *  2. among candidates, keep the one matching the most other garments;
 *  3. ties are broken by declaration order (the admin's preferred photo first).
 *
 * The UI then adopts `variant.selection` as the new state so the thumbnails
 * always describe exactly what the photo shows.
 */
export function findBestVariant(
  look: Look,
  wanted: Selection,
  pinned?: { category: Category; productId: string },
): LookVariant {
  const candidates = pinned
    ? look.variants.filter((v) => v.selection[pinned.category] === pinned.productId)
    : look.variants;
  const pool = candidates.length > 0 ? candidates : look.variants;
  let best = pool[0];
  let bestScore = -1;
  for (const v of pool) {
    const s = score(v, wanted);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}

/** Initial variant: explicit id (shared link `?v=`) or the defaults' best match. */
export function initialVariant(look: Look, variantId?: string | null): LookVariant {
  return look.variants.find((v) => v.id === variantId) ?? findBestVariant(look, defaultSelection(look));
}

/** Products a visitor can actually reach for a slot (have at least one photo). */
export function reachableOptions(look: Look, category: Category): string[] {
  const slot = look.slots.find((s) => s.category === category);
  if (!slot) return [];
  return slot.productIds.filter((pid) => look.variants.some((v) => v.selection[category] === pid));
}

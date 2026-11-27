import {
  CATEGORY_LABELS,
  CATEGORY_LABELS_PLURAL,
  SEASON_LABELS,
  type Category,
  type Collection,
  type Content,
  type Look,
  type Product,
} from "./schema";
import type { Selection } from "@/lib/lookbook/variants";

/** Pure, framework-free selectors over a Content document (unit tested). */

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order;

export function publishedCollections(c: Content): Collection[] {
  return c.collections.filter((x) => x.published).sort(byOrder);
}

export function publishedLooks(c: Content): Look[] {
  const visible = new Set(publishedCollections(c).map((x) => x.id));
  return c.looks.filter((l) => l.published && visible.has(l.collectionId)).sort(byOrder);
}

export function publishedProducts(c: Content): Product[] {
  return c.products.filter((p) => p.published).sort(byOrder);
}

export function productMapForLook(c: Content, look: Look): Record<string, Product> {
  const ids = new Set(look.slots.flatMap((s) => s.productIds));
  return Object.fromEntries(c.products.filter((p) => ids.has(p.id) && p.published).map((p) => [p.id, p]));
}

export function selectionTotal(selection: Selection, products: Record<string, Product>): number {
  return Object.values(selection).reduce((sum, id) => sum + (id && products[id] ? products[id].price : 0), 0);
}

export function looksForProduct(c: Content, productId: string): Look[] {
  return publishedLooks(c).filter((l) => l.slots.some((s) => s.productIds.includes(productId)));
}

export function collectionLabel(col: Pick<Collection, "season" | "year">): string {
  return `${SEASON_LABELS[col.season]} ${col.year}`;
}

// ------------------------------------------------------------------ filters

export type ProductFilters = {
  category?: Category;
  collection?: string; // slug
  color?: string;
  size?: string;
  maxPrice?: number;
};

export function filterProducts(c: Content, f: ProductFilters): Product[] {
  const col = f.collection ? c.collections.find((x) => x.slug === f.collection) : undefined;
  return publishedProducts(c).filter(
    (p) =>
      (!f.category || p.category === f.category) &&
      (!f.collection || (col && p.collectionId === col.id)) &&
      (!f.color || p.colors.some((x) => x.name.toLowerCase() === f.color!.toLowerCase())) &&
      (!f.size || p.sizes.includes(f.size)) &&
      (f.maxPrice === undefined || p.price <= f.maxPrice),
  );
}

export function productFacets(c: Content) {
  const products = publishedProducts(c);
  const colors = new Map<string, string>();
  const sizes = new Set<string>();
  for (const p of products) {
    p.colors.forEach((x) => colors.set(x.name, x.hex));
    p.sizes.forEach((s) => sizes.add(s));
  }
  const sizeOrder = ["XS", "S", "M", "L", "XL", "S/M", "M/L", "Unique"];
  return {
    categories: [...new Set(products.map((p) => p.category))],
    colors: [...colors].map(([name, hex]) => ({ name, hex })).sort((a, b) => a.name.localeCompare(b.name, "fr")),
    sizes: [...sizes].sort((a, b) => {
      const na = Number(a), nb = Number(b);
      if (!isNaN(na) && !isNaN(nb)) return na - nb;
      if (!isNaN(na)) return 1;
      if (!isNaN(nb)) return -1;
      return sizeOrder.indexOf(a) - sizeOrder.indexOf(b);
    }),
    maxPrice: Math.max(0, ...products.map((p) => p.price)),
  };
}

export type CollectionFilters = { season?: string; year?: number; style?: string; category?: Category };

export function filterCollections(c: Content, f: CollectionFilters): Collection[] {
  return publishedCollections(c).filter(
    (col) =>
      (!f.season || col.season === f.season) &&
      (!f.year || col.year === f.year) &&
      (!f.style || col.styles.includes(f.style)) &&
      (!f.category || c.products.some((p) => p.published && p.collectionId === col.id && p.category === f.category)),
  );
}

// ------------------------------------------------------------------- search

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function searchContent(c: Content, query: string) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return { products: [], collections: [], looks: [] };
  const matches = (...fields: string[]) => {
    const hay = normalize(fields.join(" "));
    return terms.every((t) => hay.includes(t));
  };
  const cols = publishedCollections(c);
  const colName = (id: string | null) => cols.find((x) => x.id === id)?.name ?? "";
  return {
    products: publishedProducts(c).filter((p) =>
      matches(p.name, CATEGORY_LABELS[p.category], CATEGORY_LABELS_PLURAL[p.category], colName(p.collectionId), p.colors.map((x) => x.name).join(" "), p.material),
    ),
    collections: cols.filter((x) => matches(x.name, x.tagline, SEASON_LABELS[x.season], String(x.year), x.styles.join(" "))),
    looks: publishedLooks(c).filter((l) => matches(l.name, l.description, colName(l.collectionId))),
  };
}

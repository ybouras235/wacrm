import "server-only";
import { getContent } from "./store";
import * as sel from "./selectors";

/** Server-side read helpers used by pages (always published content only). */

export async function getSettings() {
  return (await getContent()).settings;
}

export async function getCollections() {
  return sel.publishedCollections(await getContent());
}

export async function getCollectionBySlug(slug: string) {
  return (await getCollections()).find((c) => c.slug === slug) ?? null;
}

export async function getCollectionById(id: string) {
  return (await getCollections()).find((c) => c.id === id) ?? null;
}

export async function getLooks() {
  return sel.publishedLooks(await getContent());
}

export async function getLookBySlug(slug: string) {
  return (await getLooks()).find((l) => l.slug === slug) ?? null;
}

export async function getProducts() {
  return sel.publishedProducts(await getContent());
}

export async function getProductBySlug(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

/** Everything the interactive lookbook needs, serialisable for the client. */
export async function getLookbookData() {
  const content = await getContent();
  const looks = sel.publishedLooks(content);
  const collections = sel.publishedCollections(content);
  const products = Object.fromEntries(
    looks.flatMap((l) => Object.entries(sel.productMapForLook(content, l))),
  );
  return { looks, collections, products, settings: content.settings };
}

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contentSchema } from "./schema";
import {
  filterCollections,
  filterProducts,
  productFacets,
  publishedLooks,
  searchContent,
  selectionTotal,
} from "./selectors";

const content = contentSchema.parse(
  JSON.parse(readFileSync(path.join(__dirname, "../../../data/content.json"), "utf8")),
);

describe("seed content integrity", () => {
  it("validates against the schema", () => {
    expect(content.looks.length).toBeGreaterThan(2);
  });

  it("every look references existing products and has a photo per default combination", () => {
    const ids = new Set(content.products.map((p) => p.id));
    for (const look of content.looks) {
      for (const slot of look.slots) {
        slot.productIds.forEach((id) => expect(ids.has(id), `${look.slug}: ${id}`).toBe(true));
        expect(slot.productIds).toContain(slot.defaultProductId);
      }
      for (const v of look.variants) {
        Object.values(v.selection).forEach((id) => expect(ids.has(id!)).toBe(true));
      }
    }
  });

  it("settings point to existing entities", () => {
    expect(content.looks.some((l) => l.id === content.settings.lookOfTheDayId)).toBe(true);
    expect(content.collections.some((c) => c.id === content.settings.hero.collectionId)).toBe(true);
  });
});

describe("selectors", () => {
  it("hides looks of unpublished collections", () => {
    const draft = structuredClone(content);
    draft.collections[0].published = false;
    const hidden = new Set(draft.looks.filter((l) => l.collectionId === draft.collections[0].id).map((l) => l.id));
    expect(publishedLooks(draft).some((l) => hidden.has(l.id))).toBe(false);
  });

  it("filters products by category, collection, colour, size and price", () => {
    expect(filterProducts(content, { category: "bag" }).every((p) => p.category === "bag")).toBe(true);
    const col = content.collections[1];
    expect(filterProducts(content, { collection: col.slug }).every((p) => p.collectionId === col.id)).toBe(true);
    expect(filterProducts(content, { color: "sauge" }).length).toBeGreaterThan(0);
    expect(filterProducts(content, { size: "38" }).every((p) => p.sizes.includes("38"))).toBe(true);
    expect(filterProducts(content, { maxPrice: 150 }).every((p) => p.price <= 150)).toBe(true);
  });

  it("builds facets with sorted numeric sizes", () => {
    const f = productFacets(content);
    expect(f.sizes.indexOf("34")).toBeLessThan(f.sizes.indexOf("42"));
    expect(f.maxPrice).toBeGreaterThan(0);
  });

  it("filters collections by season and by garment type", () => {
    expect(filterCollections(content, { season: "croisiere" }).map((c) => c.season)).toEqual(["croisiere"]);
    expect(filterCollections(content, { category: "shoes" }).length).toBeGreaterThan(0);
  });

  it("searches accent-insensitively across products, collections and looks", () => {
    const r = searchContent(content, "lumiere");
    expect(r.collections.map((c) => c.name)).toContain("Lumière de Sable");
    expect(searchContent(content, "pochette").products.length).toBeGreaterThan(0);
    expect(searchContent(content, "sand set").looks.map((l) => l.slug)).toContain("sand-set");
    expect(searchContent(content, "   ").products).toEqual([]);
  });

  it("sums the price of the visible outfit", () => {
    const products = Object.fromEntries(content.products.map((p) => [p.id, p]));
    const [a, b] = content.products;
    expect(selectionTotal({ jacket: a.id, top: b.id }, products)).toBe(a.price + b.price);
  });
});

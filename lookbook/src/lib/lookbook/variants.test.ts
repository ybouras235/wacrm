import { describe, expect, it } from "vitest";
import type { Look } from "@/lib/content/schema";
import { defaultSelection, findBestVariant, initialVariant, reachableOptions } from "./variants";

const look: Look = {
  id: "l",
  slug: "l",
  name: "L",
  collectionId: "c",
  description: "",
  accent: "#C9A27E",
  showTotal: true,
  order: 0,
  published: true,
  slots: [
    { category: "jacket", productIds: ["j1", "j2", "j3"], defaultProductId: "j1" },
    { category: "bottom", productIds: ["b1", "b2"], defaultProductId: "b1" },
    { category: "shoes", productIds: ["s1"], defaultProductId: "s1" },
  ],
  // j3 has no photo; j2+b2 has no photo
  variants: [
    { id: "v1", image: { src: "/1.svg", alt: "" }, selection: { jacket: "j1", bottom: "b1", shoes: "s1" } },
    { id: "v2", image: { src: "/2.svg", alt: "" }, selection: { jacket: "j2", bottom: "b1", shoes: "s1" } },
    { id: "v3", image: { src: "/3.svg", alt: "" }, selection: { jacket: "j1", bottom: "b2", shoes: "s1" } },
  ],
};

describe("lookbook variant matching", () => {
  it("starts from the default selection", () => {
    expect(defaultSelection(look)).toEqual({ jacket: "j1", bottom: "b1", shoes: "s1" });
    expect(initialVariant(look).id).toBe("v1");
  });

  it("honours a shared ?v= variant id and ignores unknown ones", () => {
    expect(initialVariant(look, "v3").id).toBe("v3");
    expect(initialVariant(look, "nope").id).toBe("v1");
  });

  it("finds the exact photo for a combination", () => {
    const v = findBestVariant(look, { jacket: "j2", bottom: "b1", shoes: "s1" }, { category: "jacket", productId: "j2" });
    expect(v.id).toBe("v2");
  });

  it("always honours the clicked garment, even if the rest must change", () => {
    // current outfit j2+b1, visitor picks b2: no j2+b2 photo exists
    const v = findBestVariant(look, { jacket: "j2", bottom: "b2", shoes: "s1" }, { category: "bottom", productId: "b2" });
    expect(v.selection.bottom).toBe("b2");
    expect(v.id).toBe("v3");
  });

  it("falls back gracefully when the clicked garment has no photo", () => {
    const v = findBestVariant(look, { jacket: "j3", bottom: "b1", shoes: "s1" }, { category: "jacket", productId: "j3" });
    expect(v.id).toBe("v1");
  });

  it("only lists options that have at least one photo", () => {
    expect(reachableOptions(look, "jacket")).toEqual(["j1", "j2"]);
    expect(reachableOptions(look, "bag")).toEqual([]);
  });
});

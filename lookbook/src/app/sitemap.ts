import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content/store";
import { publishedCollections, publishedLooks, publishedProducts } from "@/lib/content/selectors";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getContent();
  const staticPages = ["", "/lookbook", "/collections", "/products", "/about", "/contact", "/faq", "/legal", "/privacy"];
  return [
    ...staticPages.map((p) => ({ url: absoluteUrl(p || "/"), changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...publishedCollections(content).map((c) => ({ url: absoluteUrl(`/collections/${c.slug}`), priority: 0.8 })),
    ...publishedLooks(content).map((l) => ({
      url: absoluteUrl(`/lookbook/${l.slug}`),
      priority: 0.9,
      images: [absoluteUrl(l.variants[0].image.src)],
    })),
    ...publishedProducts(content).map((p) => ({
      url: absoluteUrl(`/products/${p.slug}`),
      priority: 0.7,
      images: p.images.map((i) => absoluteUrl(i.src)),
    })),
  ];
}

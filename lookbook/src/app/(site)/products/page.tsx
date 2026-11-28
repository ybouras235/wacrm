import type { Metadata } from "next";
import { getContent } from "@/lib/content/store";
import { CATEGORIES, CATEGORY_LABELS_PLURAL, type Category } from "@/lib/content/schema";
import { filterProducts, productFacets, publishedCollections } from "@/lib/content/selectors";
import { formatPrice } from "@/lib/format";
import { ProductCard } from "@/components/products/product-card";
import { FilterChips } from "@/components/ui/filter-chips";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Les pièces",
  description: "Vestes, hauts, bas, chaussures, sacs et accessoires de la Maison.",
  alternates: { canonical: "/products" },
};

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function ProductsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const content = await getContent();
  const facets = productFacets(content);
  const { currency, locale } = content.settings.brand;
  const category = CATEGORIES.includes(sp.category as Category) ? (sp.category as Category) : undefined;
  const maxPrice = sp.max ? Number(sp.max) : undefined;
  const products = filterProducts(content, {
    category,
    collection: sp.collection,
    color: sp.color,
    size: sp.size,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
  });
  const params = { category: sp.category, collection: sp.collection, color: sp.color, size: sp.size, max: sp.max };
  const priceSteps = [150, 250, 400].filter((p) => p < facets.maxPrice);

  return (
    <div className="pb-28 pt-[calc(var(--header-h)+4rem)]">
      <div className="container-editorial">
        <SectionHeading as="h1" eyebrow="Catalogue" title="Les pièces." intro="Chaque pièce se porte seule ou se compose avec les autres. Retrouvez-les portées dans le lookbook." />

        <details className="mt-12 border-y border-line py-4" open>
          <summary className="eyebrow cursor-pointer list-none py-2">
            Filtrer <span className="ml-2 text-ink">{products.length} pièce{products.length > 1 ? "s" : ""}</span>
          </summary>
          <div className="mt-4 space-y-4">
            <FilterChips label="Catégorie" param="category" basePath="/products" params={params} current={sp.category} options={facets.categories.map((c) => ({ value: c, label: CATEGORY_LABELS_PLURAL[c] }))} />
            <FilterChips label="Collection" param="collection" basePath="/products" params={params} current={sp.collection} options={publishedCollections(content).map((c) => ({ value: c.slug, label: c.name }))} />
            <FilterChips label="Couleur" param="color" basePath="/products" params={params} current={sp.color} options={facets.colors.map((c) => ({ value: c.name, label: c.name, swatch: c.hex }))} />
            <FilterChips label="Taille" param="size" basePath="/products" params={params} current={sp.size} options={facets.sizes.map((s) => ({ value: s, label: s }))} />
            <FilterChips label="Prix" param="max" basePath="/products" params={params} current={sp.max} options={priceSteps.map((p) => ({ value: String(p), label: `≤ ${formatPrice(p, currency, locale)}` }))} />
          </div>
        </details>

        {products.length === 0 ? (
          <p className="mt-20 font-serif text-3xl text-taupe">Aucune pièce ne correspond à ces filtres.</p>
        ) : (
          <div className="mt-14 grid grid-cols-2 gap-x-5 gap-y-14 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} currency={currency} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/store";
import { getProductBySlug, getProducts } from "@/lib/content/queries";
import { CATEGORY_LABELS } from "@/lib/content/schema";
import { looksForProduct, publishedProducts } from "@/lib/content/selectors";
import { formatPrice } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductOptions } from "@/components/products/product-options";
import { ProductCard } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/seo/json-ld";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.description} ${p.material}`.trim(),
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: p.description },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const content = await getContent();
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const { brand, contact } = content.settings;
  const collection = content.collections.find((c) => c.id === product.collectionId && c.published);
  const looks = looksForProduct(content, product.id);
  const related = publishedProducts(content)
    .filter((p) => p.id !== product.id && (p.collectionId === product.collectionId || looks.some((l) => l.slots.some((s) => s.productIds.includes(p.id)))))
    .slice(0, 4);
  const url = absoluteUrl(`/products/${product.slug}`);
  const lookWithProduct = looks[0]?.variants.find((v) => Object.values(v.selection).includes(product.id));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          description: product.description,
          image: product.images.map((i) => absoluteUrl(i.src)),
          brand: { "@type": "Brand", name: brand.name },
          material: product.material,
          color: product.colors.map((c) => c.name).join(", "),
          offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: brand.currency,
            availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url,
          },
        }}
      />
      <div className="pb-24 pt-[calc(var(--header-h)+2.5rem)]">
        <div className="container-editorial">
          <nav aria-label="Fil d'Ariane" className="eyebrow mb-8">
            <Link href="/products" className="link-underline">
              Pièces
            </Link>{" "}
            / {CATEGORY_LABELS[product.category]}
          </nav>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <ProductGallery images={product.images} name={product.name} />
            </div>
            <div className="lg:col-span-5 lg:pt-6">
              {collection && (
                <Link href={`/collections/${collection.slug}`} className="eyebrow link-underline">
                  {collection.name}
                </Link>
              )}
              <h1 className="mt-3 text-5xl leading-none md:text-6xl">{product.name}</h1>
              <p className="mt-4 font-serif text-2xl tabular-nums">{formatPrice(product.price, brand.currency, brand.locale)}</p>
              <p className="mt-6 leading-relaxed text-taupe">{product.description}</p>

              <div className="mt-10">
                <ProductOptions product={product} shopEnabled={brand.shopEnabled} whatsapp={contact.whatsapp} pageUrl={url} />
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {looks[0] && (
                  <ButtonLink href={`/lookbook/${looks[0].slug}${lookWithProduct ? `?v=${lookWithProduct.id}` : ""}`} variant="secondary" className="flex-1">
                    Voir le look complet
                  </ButtonLink>
                )}
                <ButtonLink href={`/contact?sujet=${encodeURIComponent(product.name)}`} variant="secondary" className="flex-1">
                  Contacter la marque
                </ButtonLink>
              </div>

              <dl className="mt-12 divide-y divide-line border-y border-line text-sm">
                {product.material && <Detail term="Matière">{product.material}</Detail>}
                {product.care && <Detail term="Entretien">{product.care}</Detail>}
                <Detail term="Disponibilité">{product.available ? "En stock" : "Bientôt de retour"}</Detail>
              </dl>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="container-editorial mt-28">
            <h2 id="related-title" className="text-4xl md:text-5xl">
              À composer avec
            </h2>
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} currency={brand.currency} locale={brand.locale} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

function Detail({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-4 py-4">
      <dt className="eyebrow pt-0.5">{term}</dt>
      <dd className="leading-relaxed">{children}</dd>
    </div>
  );
}

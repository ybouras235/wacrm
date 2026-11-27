import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/store";
import { getCollectionBySlug, getCollections } from "@/lib/content/queries";
import { collectionLabel, publishedLooks, publishedProducts } from "@/lib/content/selectors";
import { ProductCard } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCollections()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCollectionBySlug((await params).slug);
  if (!c) return {};
  return {
    title: `${c.name} — ${collectionLabel(c)}`,
    description: c.description,
    alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { title: c.name, description: c.description },
  };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const content = await getContent();
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();
  const looks = publishedLooks(content).filter((l) => l.collectionId === collection.id);
  const products = publishedProducts(content).filter((p) => p.collectionId === collection.id);
  const { currency, locale } = content.settings.brand;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: collection.name,
          description: collection.description,
          url: absoluteUrl(`/collections/${collection.slug}`),
        }}
      />
      <section
        className="relative pb-20 pt-[calc(var(--header-h)+3rem)] md:pb-28"
        style={{ backgroundColor: `color-mix(in oklab, ${collection.accent} 20%, #f4eee4)` }}
      >
        <div className="container-editorial grid items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="eyebrow">
              <Link href="/collections" className="link-underline">
                Collections
              </Link>{" "}
              / {collectionLabel(collection)}
            </p>
            <h1 className="mt-6 text-6xl leading-[0.92] md:text-8xl">{collection.name}</h1>
            <p className="mt-6 font-serif text-2xl italic text-ink/80">{collection.tagline}</p>
            <p className="mt-8 max-w-lg leading-relaxed text-taupe">{collection.editorial}</p>
            {looks[0] && (
              <ButtonLink href={`/lookbook/${looks[0].slug}`} className="mt-10">
                Ouvrir le lookbook
              </ButtonLink>
            )}
          </div>
          <div className="relative aspect-[4/5] overflow-hidden lg:col-span-5 lg:col-start-8">
            <SmartImage src={collection.cover.src} alt={collection.cover.alt} fill priority sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {looks.length > 0 && (
        <section aria-labelledby="looks-title" className="py-24">
          <div className="container-editorial">
            <h2 id="looks-title" className="text-5xl">
              Les looks <span className="text-taupe">({looks.length})</span>
            </h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {looks.map((look, i) => (
                <Reveal key={look.id} delay={i * 0.08}>
                  <Link href={`/lookbook/${look.slug}`} className="group block">
                    <div className="relative aspect-[3/4] overflow-hidden" style={{ background: look.accent }}>
                      <SmartImage src={look.variants[0].image.src} alt={look.variants[0].image.alt} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.03]" />
                    </div>
                    <h3 className="mt-4 text-3xl">{look.name}</h3>
                    <p className="mt-1 text-sm text-taupe">{look.description}</p>
                    <span className="link-underline mt-3 inline-block text-[0.7rem] uppercase tracking-[0.18em]">Composer ce look</span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section aria-labelledby="products-title" className="bg-cream py-24">
          <div className="container-editorial">
            <h2 id="products-title" className="text-5xl">
              Les pièces
            </h2>
            <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} currency={currency} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

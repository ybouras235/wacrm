import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { searchContent } from "@/lib/content/selectors";
import { ProductCard } from "@/components/products/product-card";
import { CollectionCard } from "@/components/collections/collection-card";
import { SmartImage } from "@/components/ui/smart-image";

export const metadata: Metadata = { title: "Recherche", robots: { index: false } };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").slice(0, 100);
  const content = await getContent();
  const r = searchContent(content, q);
  const count = r.products.length + r.collections.length + r.looks.length;
  const { currency, locale } = content.settings.brand;

  return (
    <div className="pb-28 pt-[calc(var(--header-h)+4rem)]">
      <div className="container-editorial">
        <form role="search" action="/search" className="flex border-b border-ink">
          <label htmlFor="q" className="sr-only">
            Rechercher
          </label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder="Rechercher…" className="min-h-16 min-w-0 flex-1 bg-transparent font-serif text-4xl outline-none md:text-6xl" />
          <button type="submit" className="px-2 text-[0.72rem] uppercase tracking-[0.18em]">
            Rechercher
          </button>
        </form>
        {q && (
          <p className="mt-6 text-taupe" role="status">
            {count} résultat{count > 1 ? "s" : ""} pour « {q} »
          </p>
        )}

        {r.looks.length > 0 && (
          <Group title="Looks">
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {r.looks.map((l) => (
                <Link key={l.id} href={`/lookbook/${l.slug}`} className="block">
                  <div className="relative aspect-[3/4] overflow-hidden" style={{ background: l.accent }}>
                    <SmartImage src={l.variants[0].image.src} alt={l.variants[0].image.alt} fill sizes="25vw" className="object-cover" />
                  </div>
                  <p className="mt-3 font-serif text-xl">{l.name}</p>
                </Link>
              ))}
            </div>
          </Group>
        )}
        {r.collections.length > 0 && (
          <Group title="Collections">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {r.collections.map((c) => (
                <CollectionCard key={c.id} collection={c} />
              ))}
            </div>
          </Group>
        )}
        {r.products.length > 0 && (
          <Group title="Pièces">
            <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4">
              {r.products.map((p) => (
                <ProductCard key={p.id} product={p} currency={currency} locale={locale} />
              ))}
            </div>
          </Group>
        )}
        {q && count === 0 && <p className="mt-16 font-serif text-3xl">Rien trouvé. Essayez « lin », « sac » ou « Terre Cuite ».</p>}
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-16">
      <h2 className="mb-8 text-4xl">{title}</h2>
      {children}
    </section>
  );
}

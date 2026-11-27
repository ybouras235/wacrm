import Link from "next/link";
import type { Collection, Look, Product } from "@/lib/content/schema";
import { CATEGORY_LABELS } from "@/lib/content/schema";
import { formatPrice } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";

export function LookOfTheDay({
  look,
  collection,
  products,
  total,
  currency,
  locale,
}: {
  look: Look;
  collection?: Collection;
  products: Product[];
  total: number;
  currency: string;
  locale: string;
}) {
  const variant = look.variants[0];
  return (
    <section aria-labelledby="lotd-title" className="bg-cream py-24 md:py-36">
      <div className="container-editorial grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
        <Reveal className="lg:col-span-5 lg:col-start-2">
          <Link href={`/lookbook/${look.slug}`} className="group relative block aspect-[3/4] overflow-hidden" style={{ background: look.accent }}>
            <SmartImage
              src={variant.image.src}
              alt={variant.image.alt}
              fill
              sizes="(min-width:1024px) 40vw, 100vw"
              className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          </Link>
        </Reveal>
        <Reveal className="lg:col-span-5" delay={0.1}>
          <p className="eyebrow">Look du jour</p>
          <h2 id="lotd-title" className="mt-5 text-5xl leading-none md:text-7xl">
            {look.name}
          </h2>
          {collection && <p className="mt-4 font-serif text-xl italic text-taupe">{collection.name}</p>}
          <p className="mt-6 max-w-md leading-relaxed text-taupe">{look.description}</p>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {products.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-6 py-3 text-sm">
                <span>
                  <span className="eyebrow mr-3 inline-block w-24">{CATEGORY_LABELS[p.category]}</span>
                  {p.name}
                </span>
                <span className="tabular-nums text-taupe">{formatPrice(p.price, currency, locale)}</span>
              </li>
            ))}
          </ul>
          {look.showTotal && (
            <p className="mt-5 flex items-baseline justify-between">
              <span className="eyebrow">Prix total indicatif</span>
              <span className="font-serif text-3xl tabular-nums">{formatPrice(total, currency, locale)}</span>
            </p>
          )}
          <ButtonLink href={`/lookbook/${look.slug}`} className="mt-10">
            Explorer ce look
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}

import { getContent } from "@/lib/content/store";
import { productMapForLook, publishedCollections, publishedLooks, selectionTotal } from "@/lib/content/selectors";
import { Hero } from "@/components/home/hero";
import { LookOfTheDay } from "@/components/home/look-of-the-day";
import { Manifesto } from "@/components/home/manifesto";
import { CollectionCard } from "@/components/collections/collection-card";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_URL } from "@/lib/site";

export default async function HomePage() {
  const content = await getContent();
  const { settings } = content;
  const collections = publishedCollections(content);
  const looks = publishedLooks(content);
  const heroCollection = collections.find((c) => c.id === settings.hero.collectionId) ?? collections[0];
  const heroLook = looks.find((l) => l.id === settings.hero.lookId) ?? looks[0];
  const lotd = looks.find((l) => l.id === settings.lookOfTheDayId) ?? looks[0];
  const lotdProducts = lotd ? productMapForLook(content, lotd) : {};
  const lotdSelection = lotd?.variants[0].selection ?? {};

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: settings.brand.name,
          url: SITE_URL,
          email: settings.contact.email,
          telephone: settings.contact.phone,
          sameAs: Object.values(settings.socials).filter(Boolean),
        }}
      />
      {heroCollection && (
        <Hero
          eyebrow={settings.hero.eyebrow}
          title={settings.hero.title}
          subtitle={settings.hero.subtitle}
          image={settings.hero.image}
          accent={heroCollection.accent}
          collectionHref={`/collections/${heroCollection.slug}`}
          lookbookHref={heroLook ? `/lookbook/${heroLook.slug}` : "/lookbook"}
        />
      )}

      {lotd && (
        <LookOfTheDay
          look={lotd}
          collection={collections.find((c) => c.id === lotd.collectionId)}
          products={Object.values(lotdSelection).flatMap((id) => (id && lotdProducts[id] ? [lotdProducts[id]] : []))}
          total={selectionTotal(lotdSelection, lotdProducts)}
          currency={settings.brand.currency}
          locale={settings.brand.locale}
        />
      )}

      <section aria-labelledby="collections-title" className="py-24 md:py-36">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <Reveal>
              <SectionHeading eyebrow="Les collections" title="Trois saisons, une même écriture." />
            </Reveal>
            <ButtonLink href="/collections" variant="ghost">
              Toutes les collections
            </ButtonLink>
          </div>
          <div className="mt-16 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.08} className={i === 1 ? "lg:mt-24" : undefined}>
                <CollectionCard collection={c} lookCount={looks.filter((l) => l.collectionId === c.id).length} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Manifesto manifesto={settings.manifesto} />

      <section aria-labelledby="newsletter-title" className="py-24 md:py-36">
        <div className="container-editorial grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="eyebrow">Newsletter</p>
            <h2 id="newsletter-title" className="mt-5 text-5xl leading-none md:text-6xl">
              Les nouvelles collections, <em>en avant-première.</em>
            </h2>
            <p className="mt-6 max-w-md text-taupe">
              Nouveautés, événements en boutique et offres exclusives — une lettre par saison, jamais plus.
            </p>
          </Reveal>
          <Reveal className="lg:col-span-5 lg:col-start-8 lg:self-end" delay={0.1}>
            <NewsletterForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}

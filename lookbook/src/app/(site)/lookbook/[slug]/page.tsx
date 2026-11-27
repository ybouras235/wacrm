import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLookBySlug, getLookbookData, getLooks } from "@/lib/content/queries";
import { Lookbook } from "@/components/lookbook/lookbook";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ v?: string }> };

export async function generateStaticParams() {
  return (await getLooks()).map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const look = await getLookBySlug(slug);
  if (!look) return {};
  const title = `${look.name} — Lookbook`;
  return {
    title,
    description: look.description,
    alternates: { canonical: `/lookbook/${look.slug}` },
    openGraph: { title, description: look.description, url: `/lookbook/${look.slug}` },
  };
}

export default async function LookPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { v } = await searchParams;
  const data = await getLookbookData();
  const look = data.looks.find((l) => l.slug === slug);
  if (!look) notFound();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: look.name,
          description: look.description,
          image: absoluteUrl(look.variants[0].image.src),
          url: absoluteUrl(`/lookbook/${look.slug}`),
        }}
      />
      <Lookbook
        key={look.slug}
        looks={data.looks}
        collections={data.collections}
        products={data.products}
        initialSlug={look.slug}
        initialVariantId={v}
        currency={data.settings.brand.currency}
        locale={data.settings.brand.locale}
        whatsapp={data.settings.contact.whatsapp}
        brandName={data.settings.brand.name}
      />
    </>
  );
}

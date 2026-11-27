import type { Metadata } from "next";
import { getSettings } from "@/lib/content/queries";
import { JsonLd } from "@/components/seo/json-ld";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Questions fréquentes",
  description: "Réservations, tailles, retouches, fabrication : vos questions, nos réponses.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const { faq } = await getSettings();
  return (
    <div className="pb-28 pt-[calc(var(--header-h)+4rem)]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
        }}
      />
      <div className="container-editorial grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow">FAQ</p>
          <h1 className="mt-6 text-6xl leading-[0.95]">Questions fréquentes</h1>
          <ButtonLink href="/contact" variant="secondary" className="mt-10">
            Poser une question
          </ButtonLink>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          {faq.map((f) => (
            <details key={f.question} className="group border-b border-line py-6 first:border-t">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-serif text-2xl [&::-webkit-details-marker]:hidden">
                {f.question}
                <span aria-hidden className="mt-1 text-xl transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-2xl leading-relaxed text-taupe">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

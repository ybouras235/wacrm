import type { Metadata } from "next";
import { getSettings } from "@/lib/content/queries";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: "La Maison", description: s.about.intro.slice(0, 160), alternates: { canonical: "/about" } };
}

export default async function AboutPage() {
  const { about, manifesto } = await getSettings();
  return (
    <div className="pt-[calc(var(--header-h)+4rem)]">
      <section className="container-editorial pb-20">
        <p className="eyebrow">La Maison</p>
        <h1 className="mt-6 max-w-5xl text-6xl leading-[0.95] md:text-8xl">{about.title}</h1>
        <p className="mt-10 max-w-2xl font-serif text-2xl leading-snug text-ink/80 md:text-3xl">{about.intro}</p>
      </section>

      {about.sections.map((s, i) => (
        <section key={s.title} className={cn("py-20 md:py-28", i % 2 === 0 ? "bg-cream" : "bg-bone")}>
          <div className="container-editorial grid items-center gap-12 lg:grid-cols-12">
            {s.image && (
              <Reveal className={cn("lg:col-span-5", i % 2 === 1 && "lg:order-2 lg:col-start-8")}>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <SmartImage src={s.image.src} alt={s.image.alt} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
                </div>
              </Reveal>
            )}
            <Reveal className={cn(s.image ? "lg:col-span-5 lg:col-start-7" : "lg:col-span-8", i % 2 === 1 && s.image && "lg:col-start-1")}>
              <p className="eyebrow">0{i + 1}</p>
              <h2 className="mt-4 text-5xl">{s.title}</h2>
              <p className="mt-6 text-lg leading-relaxed text-taupe">{s.text}</p>
            </Reveal>
          </div>
        </section>
      ))}

      <section className="bg-sand py-24">
        <div className="container-editorial">
          <h2 className="max-w-3xl text-5xl">{manifesto.title}</h2>
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {manifesto.values.map((v) => (
              <li key={v.title}>
                <p className="font-serif text-2xl">{v.title}</p>
                <p className="mt-3 leading-relaxed text-taupe">{v.text}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href="/collections" className="mt-14">
            Découvrir les collections
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}

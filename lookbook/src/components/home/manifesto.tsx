import type { Settings } from "@/lib/content/schema";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SmartImage } from "@/components/ui/smart-image";

export function Manifesto({ manifesto }: { manifesto: Settings["manifesto"] }) {
  return (
    <section aria-labelledby="manifesto-title" className="bg-sand py-24 md:py-36">
      <div className="container-editorial grid gap-14 lg:grid-cols-12 lg:gap-20">
        <Reveal className="lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden">
            <SmartImage src={manifesto.image.src} alt={manifesto.image.alt} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
          </div>
        </Reveal>
        <div className="lg:col-span-6 lg:col-start-7 lg:self-center">
          <Reveal>
            <p className="eyebrow">Manifeste</p>
            <h2 id="manifesto-title" className="mt-5 text-5xl leading-[1] md:text-6xl">
              {manifesto.title}
            </h2>
            <p className="mt-8 font-serif text-2xl leading-snug text-ink/85">{manifesto.text}</p>
          </Reveal>
          <ul className="mt-12 grid gap-8 sm:grid-cols-3">
            {manifesto.values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={0.08 * i}>
                <p className="font-serif text-lg">
                  <span className="mr-2 text-taupe">0{i + 1}</span>
                  {v.title}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-taupe">{v.text}</p>
              </Reveal>
            ))}
          </ul>
          <ButtonLink href="/about" variant="secondary" className="mt-12">
            En savoir plus
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

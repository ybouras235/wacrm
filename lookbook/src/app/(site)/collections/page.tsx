import type { Metadata } from "next";
import { getContent } from "@/lib/content/store";
import { CATEGORIES, CATEGORY_LABELS_PLURAL, SEASONS, SEASON_LABELS, type Category } from "@/lib/content/schema";
import { filterCollections, publishedCollections, publishedLooks } from "@/lib/content/selectors";
import { CollectionCard } from "@/components/collections/collection-card";
import { FilterChips } from "@/components/ui/filter-chips";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Collections",
  description: "Toutes les collections de la Maison : saisons, inspirations et looks.",
  alternates: { canonical: "/collections" },
};

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function CollectionsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const content = await getContent();
  const all = publishedCollections(content);
  const looks = publishedLooks(content);
  const category = CATEGORIES.includes(sp.type as Category) ? (sp.type as Category) : undefined;
  const filters = { season: sp.season, year: sp.year ? Number(sp.year) : undefined, style: sp.style, category };
  const collections = filterCollections(content, filters);
  const params = { season: sp.season, year: sp.year, style: sp.style, type: sp.type };

  const seasons = SEASONS.filter((s) => all.some((c) => c.season === s));
  const years = [...new Set(all.map((c) => c.year))].sort();
  const styles = [...new Set(all.flatMap((c) => c.styles))].sort();

  return (
    <div className="pb-28 pt-[calc(var(--header-h)+4rem)]">
      <div className="container-editorial">
        <SectionHeading as="h1" eyebrow="Collections" title="Des saisons qui se répondent." intro="Chaque collection est pensée comme une garde-robe : des pièces qui s'accordent entre elles, d'une saison à l'autre." />

        <details className="group mt-12 border-y border-line py-4 md:open:pb-6" open>
          <summary className="eyebrow cursor-pointer list-none py-2 marker:hidden">
            Filtrer <span className="ml-2 text-ink">{collections.length} / {all.length}</span>
          </summary>
          <div className="mt-4 space-y-4">
            <FilterChips label="Saison" param="season" basePath="/collections" params={params} current={sp.season} options={seasons.map((s) => ({ value: s, label: SEASON_LABELS[s] }))} />
            <FilterChips label="Année" param="year" basePath="/collections" params={params} current={sp.year} options={years.map((y) => ({ value: String(y), label: String(y) }))} />
            <FilterChips label="Style" param="style" basePath="/collections" params={params} current={sp.style} options={styles.map((s) => ({ value: s, label: s }))} />
            <FilterChips label="Vêtement" param="type" basePath="/collections" params={params} current={sp.type} options={CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS_PLURAL[c] }))} />
          </div>
        </details>

        {collections.length === 0 ? (
          <p className="mt-20 font-serif text-3xl text-taupe">Aucune collection ne correspond à ces filtres.</p>
        ) : (
          <div className="mt-16 grid gap-x-8 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((c, i) => (
              <Reveal key={c.id} delay={(i % 3) * 0.08}>
                <CollectionCard collection={c} priority={i < 3} lookCount={looks.filter((l) => l.collectionId === c.id).length} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

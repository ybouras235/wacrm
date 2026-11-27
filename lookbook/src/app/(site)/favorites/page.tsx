import type { Metadata } from "next";
import { getLooks } from "@/lib/content/queries";
import { FavoritesList } from "@/components/lookbook/favorites-list";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false } };

export default async function FavoritesPage() {
  const looks = await getLooks();
  const index = looks.map((l) => ({
    slug: l.slug,
    name: l.name,
    accent: l.accent,
    variants: l.variants.map((v) => ({ id: v.id, image: v.image })),
  }));
  return (
    <div className="pb-28 pt-[calc(var(--header-h)+4rem)]">
      <div className="container-editorial">
        <p className="eyebrow">Favoris</p>
        <h1 className="mt-6 text-6xl">Mes looks</h1>
        <p className="mt-4 max-w-md text-taupe">Vos compositions préférées, enregistrées dans ce navigateur.</p>
        <FavoritesList looks={index} />
      </div>
    </div>
  );
}

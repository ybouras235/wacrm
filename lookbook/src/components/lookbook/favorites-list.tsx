"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import type { ImageAsset } from "@/lib/content/schema";
import { FAVORITES_KEY, parseFavoriteId, useLocalList } from "@/hooks/use-local-list";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";

type LookIndex = { slug: string; name: string; accent: string; variants: { id: string; image: ImageAsset }[] };

export function FavoritesList({ looks }: { looks: LookIndex[] }) {
  const { list, remove } = useLocalList(FAVORITES_KEY);
  const items = list.flatMap((id) => {
    const { slug, variant } = parseFavoriteId(id);
    const look = looks.find((l) => l.slug === slug);
    const v = look?.variants.find((x) => x.id === variant);
    return look && v ? [{ id, look, variant: v }] : [];
  });

  if (items.length === 0) {
    return (
      <div className="mt-16 border-t border-line pt-12">
        <p className="font-serif text-3xl">Aucun look enregistré pour le moment.</p>
        <p className="mt-3 text-taupe">Composez une tenue dans le lookbook, puis touchez « Favori ».</p>
        <ButtonLink href="/lookbook" className="mt-8">
          Explorer le lookbook
        </ButtonLink>
      </div>
    );
  }
  return (
    <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
      <AnimatePresence>
        {items.map(({ id, look, variant }) => (
          <motion.li key={id} layout exit={{ opacity: 0, scale: 0.96 }}>
            <Link href={`/lookbook/${look.slug}?v=${variant.id}`} className="block">
              <div className="relative aspect-[3/4] overflow-hidden" style={{ background: look.accent }}>
                <SmartImage src={variant.image.src} alt={variant.image.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
              </div>
              <p className="mt-3 font-serif text-xl">{look.name}</p>
            </Link>
            <button type="button" onClick={() => remove(id)} className="link-underline mt-1 text-xs uppercase tracking-[0.16em] text-taupe">
              Retirer
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

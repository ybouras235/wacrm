"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORY_LABELS, type Category, type Collection, type Look, type Product } from "@/lib/content/schema";
import { collectionLabel, selectionTotal } from "@/lib/content/selectors";
import { findBestVariant, initialVariant, type Selection } from "@/lib/lookbook/variants";
import { track } from "@/lib/analytics";
import { formatPrice } from "@/lib/format";
import { absoluteUrl } from "@/lib/site";
import { LookStage } from "./look-stage";
import { GarmentSlot } from "./garment-slot";
import { LookSwitcher } from "./look-switcher";
import { FavoriteButton, ShareMenu } from "./look-actions";
import { WhatsAppLink } from "@/components/layout/whatsapp-button";
import { WhatsAppIcon } from "@/components/ui/icons";

export type LookbookProps = {
  looks: Look[];
  collections: Collection[];
  products: Record<string, Product>;
  initialSlug: string;
  initialVariantId?: string | null;
  currency: string;
  locale: string;
  whatsapp: string;
  brandName: string;
};

const LEFT: Category[] = ["jacket", "top", "bottom"];
const RIGHT: Category[] = ["shoes", "bag", "accessory"];
const ease = [0.22, 1, 0.36, 1] as const;

export function Lookbook(props: LookbookProps) {
  const { looks, collections, products, currency, locale, whatsapp, brandName } = props;

  const [index, setIndex] = useState(() => Math.max(0, looks.findIndex((l) => l.slug === props.initialSlug)));
  const look = looks[index];
  const [variantId, setVariantId] = useState(() => initialVariant(look, props.initialVariantId).id);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [activeCategory, setActiveCategory] = useState<Category>(look.slots[0].category);

  const variant = look.variants.find((v) => v.id === variantId) ?? look.variants[0];
  const selection: Selection = variant.selection;
  const collection = collections.find((c) => c.id === look.collectionId);

  // Slots resolved against published products; options limited to those with a photo.
  const slots = useMemo(
    () =>
      look.slots
        .map((slot) => {
          const current = products[selection[slot.category] ?? slot.defaultProductId];
          const options = slot.productIds
            .filter((pid) => products[pid] && look.variants.some((v) => v.selection[slot.category] === pid))
            .map((pid) => products[pid]);
          return current ? { category: slot.category, current, options } : null;
        })
        .filter((s): s is NonNullable<typeof s> => s !== null),
    [look, products, selection],
  );

  const total = selectionTotal(selection, products);
  const activeProduct = slots.find((s) => s.category === activeCategory)?.current ?? slots[0]?.current;
  const lookUrl = `/lookbook/${look.slug}?v=${variant.id}`;

  // ---------------------------------------------------------------- actions
  const goTo = useCallback(
    (next: number, dir?: 1 | -1) => {
      const i = (next + looks.length) % looks.length;
      if (i === index) return;
      setDirection(dir ?? (i > index ? 1 : -1));
      setIndex(i);
      setVariantId(initialVariant(looks[i]).id);
      setActiveCategory(looks[i].slots[0].category);
      track("look_view", { look: looks[i].slug });
    },
    [index, looks],
  );
  const prev = useCallback(() => goTo(index - 1, -1), [goTo, index]);
  const next = useCallback(() => goTo(index + 1, 1), [goTo, index]);

  const swap = (category: Category, productId: string) => {
    const v = findBestVariant(look, { ...selection, [category]: productId }, { category, productId });
    setVariantId(v.id);
    setActiveCategory(category);
    track("garment_swap", { look: look.slug, category, product: productId });
  };

  // ------------------------------------------------------------- side effects
  // Keep the URL shareable (/lookbook/<look>?v=<variant>) without a navigation.
  useEffect(() => {
    window.history.replaceState(window.history.state, "", lookUrl);
    document.title = `${look.name} — Lookbook · ${brandName}`;
  }, [lookUrl, look.name, brandName]);

  // Keyboard: ← / → change look (ignored while typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [role=menu]")) return;
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next]);

  // Warm the cache with every photo reachable in one click, so swaps are instant.
  useEffect(() => {
    const urls = new Set<string>();
    for (const slot of look.slots) {
      for (const pid of slot.productIds) {
        urls.add(findBestVariant(look, { ...selection, [slot.category]: pid }, { category: slot.category, productId: pid }).image.src);
      }
    }
    urls.add(looks[(index + 1) % looks.length].variants[0].image.src);
    const handle = window.setTimeout(() => urls.forEach((src) => (new window.Image().src = src)), 300);
    return () => window.clearTimeout(handle);
  }, [look, looks, index, selection]);

  const slotProps = (category: Category, i: number, layout: "list" | "card") => {
    const s = slots.find((x) => x.category === category);
    if (!s) return null;
    return (
      <GarmentSlot
        key={`${look.id}-${category}`}
        category={category}
        current={s.current}
        options={s.options}
        active={activeCategory === category}
        onFocusProduct={() => {
          setActiveCategory(category);
          track("product_click", { product: s.current.id, from: "lookbook" });
        }}
        onSwap={(pid) => swap(category, pid)}
        currency={currency}
        locale={locale}
        index={i}
        layout={layout}
      />
    );
  };

  const outfitLabel = `${look.name} : ${slots.map((s) => s.current.name).join(", ")}`;

  return (
    <section
      aria-labelledby="look-title"
      className="relative overflow-hidden pb-16 pt-[calc(var(--header-h)+1.5rem)] transition-[background-color] duration-1000"
      style={{ backgroundColor: `color-mix(in oklab, ${look.accent} 16%, #f4eee4)`, ["--accent" as string]: look.accent }}
    >
      {/* Giant watermark title, editorial touch */}
      <AnimatePresence mode="wait">
        <motion.p
          key={look.id}
          aria-hidden
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          transition={{ duration: 0.8, ease }}
          className="pointer-events-none absolute inset-x-0 top-[22%] hidden select-none whitespace-nowrap text-center font-serif text-[17vw] italic leading-none text-white/30 lg:block"
        >
          {look.name.replace(/^The /, "")}
        </motion.p>
      </AnimatePresence>

      <div className="container-editorial relative">
        <div className="mb-6 lg:mb-10">
          <LookSwitcher looks={looks} currentIndex={index} onSelect={(i) => goTo(i)} onPrev={prev} onNext={next} />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)_minmax(0,1fr)] lg:gap-12">
          {/* ---------------------------------------------------- left column */}
          <div className="order-2 lg:order-1 lg:pt-4">
            <LookIntro look={look} collection={collection} />
            <div className="mt-8 hidden pl-4 lg:block">{LEFT.map((c, i) => slotProps(c, i, "list"))}</div>
          </div>

          {/* ----------------------------------------------------------- model */}
          <div className="order-1 -mx-5 sm:mx-0 lg:order-2">
            <LookStage lookKey={look.id} variant={variant} direction={direction} onPrev={prev} onNext={next} label={outfitLabel} />
          </div>

          {/* --------------------------------------------------- right column */}
          <div className="order-3 lg:pt-4">
            <div className="hidden pl-4 lg:block">{RIGHT.map((c, i) => slotProps(c, i + 3, "list"))}</div>

            {/* Mobile: thumb-friendly horizontal carousel of the garments */}
            <div className="lg:hidden">
              <p className="eyebrow mb-3">Composer la tenue</p>
              <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">
                {[...LEFT, ...RIGHT].map((c, i) => slotProps(c, i, "card"))}
              </div>
            </div>

            <div className="mt-8 border-t border-ink/10 pt-6">
              <AnimatePresence mode="wait">
                {activeProduct && (
                  <motion.div
                    key={activeProduct.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <p className="eyebrow">Pièce sélectionnée · {CATEGORY_LABELS[activeProduct.category]}</p>
                    <p className="mt-2 font-serif text-2xl">{activeProduct.name}</p>
                    <p className="mt-1 text-sm text-taupe">
                      {formatPrice(activeProduct.price, currency, locale)}
                      {activeProduct.material && ` · ${activeProduct.material}`}
                    </p>
                    <Link
                      href={`/products/${activeProduct.slug}`}
                      onClick={() => track("product_click", { product: activeProduct.id, from: "lookbook_detail" })}
                      className="link-underline mt-3 inline-block text-[0.72rem] uppercase tracking-[0.16em]"
                    >
                      Voir la pièce
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>

              {look.showTotal && (
                <div className="mt-6 flex items-baseline justify-between border-t border-ink/10 pt-4">
                  <span className="eyebrow">Total du look</span>
                  <motion.span key={total} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="font-serif text-2xl tabular-nums">
                    {formatPrice(total, currency, locale)}
                  </motion.span>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <FavoriteButton lookSlug={look.slug} variantId={variant.id} lookName={look.name} />
                <ShareMenu url={absoluteUrl(lookUrl)} title={`${look.name} — ${brandName}`} image={absoluteUrl(variant.image.src)} />
              </div>
              <WhatsAppLink
                phone={whatsapp}
                context="lookbook"
                message={`Bonjour, le look « ${look.name} » m’intéresse (${slots.map((s) => s.current.name).join(", ")}). ${absoluteUrl(lookUrl)}`}
                className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 bg-ink px-6 text-[0.72rem] uppercase tracking-[0.18em] text-cream transition-colors hover:bg-clay"
              >
                <WhatsAppIcon /> Demander ce look
              </WhatsAppLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LookIntro({ look, collection }: { look: Look; collection?: Collection }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={look.id}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.5, ease }}
      >
        {collection && (
          <Link href={`/collections/${collection.slug}`} className="eyebrow link-underline">
            {collection.name} · {collectionLabel(collection)}
          </Link>
        )}
        <h1 id="look-title" className="mt-3 text-5xl leading-[0.95] md:text-6xl">
          {look.name}
        </h1>
        <p className="mt-4 max-w-sm leading-relaxed text-taupe">{look.description}</p>
      </motion.div>
    </AnimatePresence>
  );
}

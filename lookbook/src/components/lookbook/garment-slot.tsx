"use client";

import { motion } from "motion/react";
import { CATEGORY_LABELS, type Category, type Product } from "@/lib/content/schema";
import { cn, formatPrice } from "@/lib/format";
import { SmartImage } from "@/components/ui/smart-image";

/**
 * One garment position of the look (jacket, top…): the worn product as a
 * large thumbnail, plus the alternatives the visitor can swap in.
 */
export function GarmentSlot({
  category,
  current,
  options,
  active,
  onFocusProduct,
  onSwap,
  currency,
  locale,
  index,
  layout = "list",
}: {
  category: Category;
  current: Product;
  options: Product[];
  active: boolean;
  onFocusProduct: () => void;
  onSwap: (productId: string) => void;
  currency: string;
  locale: string;
  index: number;
  layout?: "list" | "card";
}) {
  const label = CATEGORY_LABELS[category];
  return (
    <motion.div
      role="group"
      aria-label={label}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "relative transition-colors duration-500",
        layout === "card" ? "w-[78vw] max-w-[300px] shrink-0 snap-start bg-cream/70 p-4" : "py-4",
        layout === "list" && "border-t border-ink/10",
      )}
    >
      {active && (
        <motion.span
          layoutId={`slot-indicator-${layout}`}
          aria-hidden
          className={cn("absolute bg-ink", layout === "list" ? "-left-4 top-4 bottom-4 w-px" : "inset-x-0 top-0 h-px")}
        />
      )}
      <button type="button" onClick={onFocusProduct} aria-pressed={active} className="flex w-full items-center gap-4 text-left">
        <span className="relative h-20 w-16 shrink-0 overflow-hidden bg-cream">
          <SmartImage src={current.images[0].src} alt="" fill sizes="64px" className="object-cover" />
        </span>
        <span className="min-w-0">
          <span className="eyebrow block">{label}</span>
          <motion.span key={current.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-1 block font-serif text-lg leading-tight">
            {current.name}
          </motion.span>
          <span className="mt-0.5 block text-sm text-taupe">{formatPrice(current.price, currency, locale)}</span>
        </span>
      </button>

      {options.length > 1 && (
        <div role="radiogroup" aria-label={`Changer : ${label.toLowerCase()}`} className="mt-3 flex gap-2 pl-20">
          {options.map((p) => {
            const checked = p.id === current.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={p.name}
                title={p.name}
                onClick={() => !checked && onSwap(p.id)}
                className={cn(
                  "relative h-12 w-10 overflow-hidden bg-cream outline-offset-2 transition-[outline-color,transform] duration-300 hover:-translate-y-0.5",
                  checked ? "outline outline-1 outline-ink" : "outline outline-1 outline-transparent",
                )}
              >
                <SmartImage src={p.images[0].src} alt="" fill sizes="40px" className="object-cover" />
                {p.colors[0] && (
                  <span aria-hidden className="absolute bottom-1 right-1 size-2 rounded-full ring-1 ring-cream" style={{ background: p.colors[0].hex }} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

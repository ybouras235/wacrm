"use client";

import { motion } from "motion/react";
import type { Look } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { SmartImage } from "@/components/ui/smart-image";
import { ArrowLeft, ArrowRight } from "@/components/ui/icons";

/** Strip of every look (thumbnail + name) with previous / next controls. */
export function LookSwitcher({
  looks,
  currentIndex,
  onSelect,
  onPrev,
  onNext,
}: {
  looks: Look[];
  currentIndex: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <nav aria-label="Choisir un look" className="flex items-center gap-4">
      <button type="button" onClick={onPrev} aria-label="Look précédent" className="hidden size-11 shrink-0 place-items-center lg:grid">
        <ArrowLeft />
      </button>
      <ul className="no-scrollbar flex flex-1 snap-x gap-3 overflow-x-auto lg:justify-center">
        {looks.map((look, i) => {
          const current = i === currentIndex;
          return (
            <li key={look.id} className="snap-start">
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "group flex items-center gap-3 rounded-full border py-1 pl-1 pr-4 transition-colors duration-300",
                  current ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink/60",
                )}
              >
                <span className="relative size-9 overflow-hidden rounded-full" style={{ background: look.accent }}>
                  <SmartImage src={look.variants[0].image.src} alt="" fill sizes="36px" className="object-cover object-top scale-150 translate-y-[18%]" />
                </span>
                <span className="whitespace-nowrap text-xs uppercase tracking-[0.14em]">
                  <span className={cn("mr-2", current ? "text-cream/60" : "text-taupe")}>{pad(i + 1)}</span>
                  {look.name.replace(/^The /, "")}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={onNext} aria-label="Look suivant" className="hidden size-11 shrink-0 place-items-center lg:grid">
        <ArrowRight />
      </button>
      <motion.span key={currentIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="hidden font-serif text-lg tabular-nums lg:block" aria-hidden>
        {pad(currentIndex + 1)} / {pad(looks.length)}
      </motion.span>
    </nav>
  );
}

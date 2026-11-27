"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import type { LookVariant } from "@/lib/content/schema";
import { SmartImage } from "@/components/ui/smart-image";
import { ArrowLeft, ArrowRight } from "@/components/ui/icons";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * The model. Two nested AnimatePresence:
 *  - outer, keyed by look: horizontal slide when the visitor changes look;
 *  - inner, keyed by variant: cross-fade when a garment is swapped.
 * Swipe left/right changes look on touch devices.
 */
export function LookStage({
  lookKey,
  variant,
  direction,
  onPrev,
  onNext,
  label,
}: {
  lookKey: string;
  variant: LookVariant;
  direction: 1 | -1;
  onPrev: () => void;
  onNext: () => void;
  label: string;
}) {
  const reduce = useReducedMotion();
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) onNext();
    else if (info.offset.x > 60 || info.velocity.x > 400) onPrev();
  };

  return (
    <div data-look-stage className="relative mx-auto aspect-[3/4] w-full max-h-[78svh] max-w-[calc(78svh*0.75)] overflow-hidden">
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={lookKey}
          custom={direction}
          className="absolute inset-0 touch-pan-y"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: direction * 80 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: direction * -80 }}
          transition={{ duration: 0.7, ease }}
          drag={reduce ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={onDragEnd}
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={variant.id}
              className="absolute inset-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.025, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.15 } }}
              transition={{ duration: 0.65, ease }}
            >
              <SmartImage
                src={variant.image.src}
                alt={variant.image.alt}
                fill
                priority
                draggable={false}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="pointer-events-none select-none object-cover"
              />
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Polite announcement for screen readers when the outfit changes */}
      <p className="sr-only" aria-live="polite">
        {label}
      </p>

      <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between lg:hidden">
        <StageArrow onClick={onPrev} label="Look précédent">
          <ArrowLeft />
        </StageArrow>
        <StageArrow onClick={onNext} label="Look suivant">
          <ArrowRight />
        </StageArrow>
      </div>
    </div>
  );
}

function StageArrow({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="pointer-events-auto grid size-11 place-items-center rounded-full bg-cream/80 backdrop-blur transition-colors hover:bg-cream"
    >
      {children}
    </button>
  );
}

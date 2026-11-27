"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { ImageAsset } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { SmartImage } from "@/components/ui/smart-image";

export function ProductGallery({ images, name }: { images: ImageAsset[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index];
  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {images.length > 1 && (
        <div role="tablist" aria-label={`Photos — ${name}`} className="flex gap-3 md:flex-col">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className={cn("relative h-24 w-20 overflow-hidden bg-cream outline outline-1 outline-offset-2", i === index ? "outline-ink" : "outline-transparent")}
            >
              <SmartImage src={img.src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div role="tabpanel" className="relative aspect-[4/5] flex-1 overflow-hidden bg-cream">
        <AnimatePresence initial={false}>
          <motion.div key={current.src} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <SmartImage src={current.src} alt={current.alt} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

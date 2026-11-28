"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { ImageAsset } from "@/lib/content/schema";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({
  eyebrow,
  title,
  subtitle,
  image,
  accent,
  collectionHref,
  lookbookHref,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: ImageAsset;
  accent: string;
  collectionHref: string;
  lookbookHref: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "12%"]);
  const words = title.split(" ");

  return (
    <section
      ref={ref}
      className="relative min-h-[100svh] overflow-hidden"
      style={{ backgroundColor: `color-mix(in oklab, ${accent} 22%, #f4eee4)` }}
    >
      <div className="container-editorial grid min-h-[100svh] items-end gap-10 pb-12 pt-[calc(var(--header-h)+2rem)] lg:grid-cols-12 lg:items-center lg:pb-16">
        <div className="relative z-10 lg:col-span-6 lg:pr-8">
          <motion.p className="eyebrow mb-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.2 }}>
            {eyebrow}
          </motion.p>
          <h1 className="text-[clamp(3rem,7.4vw,7.5rem)] leading-[0.92]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className={`inline-block ${i >= words.length - 2 ? "italic" : ""}`}
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, delay: 0.15 + i * 0.07, ease }}
                >
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7, ease }}
            className="mt-8 max-w-md text-base leading-relaxed text-taupe md:text-lg"
          >
            {subtitle}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85, ease }}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <ButtonLink href={collectionHref}>Découvrir la collection</ButtonLink>
            <ButtonLink href={lookbookHref} variant="secondary">
              Explorer le lookbook
            </ButtonLink>
          </motion.div>
        </div>

        <div className="relative -order-1 lg:order-none lg:col-span-6">
          <motion.div
            initial={reduce ? false : { clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 1.4, ease }}
            className="relative mx-auto aspect-[3/4] max-h-[78svh] w-full max-w-[calc(78svh*0.75)] overflow-hidden"
          >
            <motion.div style={{ y }} className="absolute inset-0 scale-[1.06]">
              <SmartImage src={image.src} alt={image.alt} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

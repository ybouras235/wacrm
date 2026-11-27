"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/format";
import { shareUrl, type ShareTarget } from "@/lib/share";
import { FAVORITES_KEY, favoriteId, useLocalList } from "@/hooks/use-local-list";
import { HeartIcon, LinkIcon, ShareIcon } from "@/components/ui/icons";

export function FavoriteButton({ lookSlug, variantId, lookName }: { lookSlug: string; variantId: string; lookName: string }) {
  const { has, toggle } = useLocalList(FAVORITES_KEY);
  const id = favoriteId(lookSlug, variantId);
  const saved = has(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => {
        if (toggle(id)) track("favorite_add", { look: lookSlug });
      }}
      className="inline-flex min-h-11 items-center gap-2 text-[0.72rem] uppercase tracking-[0.16em]"
    >
      <motion.span key={String(saved)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
        <HeartIcon filled={saved} />
      </motion.span>
      <span>{saved ? "Enregistré" : "Favori"}</span>
      <span className="sr-only"> : {lookName}</span>
    </button>
  );
}

/** Share menu: native share sheet when available, then WhatsApp / Facebook / Pinterest / copy link. */
export function ShareMenu({ url, title, image }: { url: string; title: string; image?: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [canNativeShare] = useState(() => typeof navigator !== "undefined" && typeof navigator.share === "function");

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const targets: { id: ShareTarget; label: string }[] = [
    { id: "whatsapp", label: "WhatsApp" },
    { id: "facebook", label: "Facebook" },
    { id: "pinterest", label: "Pinterest" },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={async () => {
          if (canNativeShare) {
            try {
              await navigator.share({ title, url });
              track("share", { via: "native" });
              return;
            } catch {
              /* cancelled → fall back to menu */
            }
          }
          setOpen((v) => !v);
        }}
        className="inline-flex min-h-11 items-center gap-2 text-[0.72rem] uppercase tracking-[0.16em]"
      >
        <ShareIcon /> Partager
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="menu"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full left-0 z-20 mb-2 min-w-52 border border-line bg-cream py-2 shadow-xl"
          >
            {targets.map((t) => (
              <li key={t.id} role="none">
                <a
                  role="menuitem"
                  href={shareUrl(t.id, url, title, image)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track("share", { via: t.id });
                    setOpen(false);
                  }}
                  className="block px-4 py-2.5 text-sm hover:bg-sand"
                >
                  {t.label}
                </a>
              </li>
            ))}
            <li role="none">
              <button
                role="menuitem"
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    setCopied(true);
                    track("share", { via: "copy" });
                    setTimeout(() => setCopied(false), 2000);
                  } catch {
                    window.prompt("Copiez le lien :", url);
                  }
                }}
                className={cn("flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm hover:bg-sand")}
              >
                <LinkIcon width={16} height={16} />
                <span aria-live="polite">{copied ? "Lien copié" : "Copier le lien"}</span>
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

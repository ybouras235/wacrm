"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/format";
import { FAVORITES_KEY, useLocalList } from "@/hooks/use-local-list";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon } from "@/components/ui/icons";

export const NAV = [
  { href: "/lookbook", label: "Lookbook" },
  { href: "/collections", label: "Collections" },
  { href: "/products", label: "Pièces" },
  { href: "/about", label: "La Maison" },
  { href: "/contact", label: "Contact" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Header({ brandName, shopEnabled }: { brandName: string; shopEnabled: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const { list: favorites } = useLocalList(FAVORITES_KEY);

  // Close overlays on navigation (state reset during render, no effect needed).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  const transparent = pathname === "/" && !scrolled && !menuOpen;

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-cream"
      >
        Aller au contenu
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
          transparent ? "border-b border-transparent bg-transparent" : "border-b border-line/70 bg-bone/90 backdrop-blur-md",
        )}
      >
        <div className="container-editorial flex h-[var(--header-h)] items-center justify-between gap-6">
          <div className="flex flex-1 items-center gap-2 lg:hidden">
            <IconButton label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="mobile-menu">
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </IconButton>
          </div>

          <Link href="/" className="whitespace-nowrap font-serif text-xl uppercase tracking-[0.08em] sm:text-2xl md:text-[1.7rem]" aria-label={`${brandName} — accueil`}>
            {brandName}
          </Link>

          <nav aria-label="Navigation principale" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-9">
              {NAV.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn("link-underline py-1 text-[0.72rem] uppercase tracking-[0.18em]", active && "bg-[length:100%_1px]")}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex flex-1 items-center justify-end gap-1">
            <IconButton label="Rechercher" onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </IconButton>
            <Link href="/favorites" aria-label={`Mes favoris (${favorites.length})`} className="relative grid size-11 place-items-center">
              <HeartIcon />
              {favorites.length > 0 && (
                <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-ink text-[0.6rem] text-cream">
                  {favorites.length}
                </span>
              )}
            </Link>
            {shopEnabled && (
              <Link href="/products" aria-label="Panier" className="grid size-11 place-items-center">
                <BagIcon />
              </Link>
            )}
            <Link
              href="/collections"
              className="ml-3 hidden min-h-10 items-center border border-ink/80 px-5 text-[0.68rem] uppercase tracking-[0.18em] transition-colors hover:bg-ink hover:text-cream xl:inline-flex"
            >
              Découvrir les collections
            </Link>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-40 bg-bone pt-[var(--header-h)] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
          >
            <nav aria-label="Navigation mobile" className="container-editorial flex h-full flex-col justify-between pb-10 pt-8">
              <ul className="space-y-2">
                {[{ href: "/", label: "Accueil" }, ...NAV, { href: "/faq", label: "FAQ" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.05, duration: 0.5, ease }}
                  >
                    <Link href={item.href} className="block py-1.5 font-serif text-4xl">
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <Link href="/collections" className="inline-flex min-h-12 items-center justify-center bg-ink px-6 text-xs uppercase tracking-[0.18em] text-cream">
                Découvrir les collections
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}</AnimatePresence>
    </>
  );
}

function IconButton({ label, children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} className="grid size-11 place-items-center" {...rest}>
      {children}
    </button>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => inputRef.current?.focus(), []);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby={id}
      className="fixed inset-0 z-[60] bg-ink/30 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="bg-bone"
        initial={{ y: -40 }}
        animate={{ y: 0 }}
        exit={{ y: -40 }}
        transition={{ duration: 0.45, ease }}
        onClick={(e) => e.stopPropagation()}
      >
        <form
          className="container-editorial flex items-center gap-4 py-8 md:py-12"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const q = inputRef.current?.value.trim();
            if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
          }}
        >
          <label id={id} htmlFor={`${id}-q`} className="sr-only">
            Rechercher une pièce, une collection ou un look
          </label>
          <SearchIcon width={28} height={28} />
          <input
            ref={inputRef}
            id={`${id}-q`}
            name="q"
            type="search"
            placeholder="Blazer, lin, Terre Cuite…"
            className="min-w-0 flex-1 bg-transparent font-serif text-3xl outline-none placeholder:text-taupe/60 md:text-5xl"
          />
          <button type="button" onClick={onClose} aria-label="Fermer la recherche" className="grid size-11 place-items-center">
            <CloseIcon />
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

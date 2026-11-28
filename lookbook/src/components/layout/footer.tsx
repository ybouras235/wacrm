import Link from "next/link";
import type { Settings } from "@/lib/content/schema";
import { NewsletterForm } from "@/components/forms/newsletter-form";

export function Footer({ settings }: { settings: Settings }) {
  const { brand, contact, socials } = settings;
  const socialLinks = [
    { label: "Instagram", href: socials.instagram },
    { label: "Pinterest", href: socials.pinterest },
    { label: "Facebook", href: socials.facebook },
    { label: "TikTok", href: socials.tiktok },
  ].filter((s) => s.href);

  return (
    <footer className="border-t border-line bg-cream">
      <div className="container-editorial grid gap-14 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-5">
          <Link href="/" className="font-serif text-3xl uppercase tracking-[0.08em]">
            {brand.name}
          </Link>
          <p className="mt-4 max-w-sm text-taupe">{brand.tagline}</p>
          <div className="mt-10 max-w-md">
            <p className="eyebrow mb-4">La lettre de la Maison</p>
            <NewsletterForm compact />
          </div>
        </div>

        <FooterCol title="Explorer" className="md:col-span-2">
          <FooterLink href="/lookbook">Lookbook</FooterLink>
          <FooterLink href="/collections">Collections</FooterLink>
          <FooterLink href="/products">Pièces</FooterLink>
          <FooterLink href="/favorites">Mes favoris</FooterLink>
        </FooterCol>
        <FooterCol title="La Maison" className="md:col-span-2">
          <FooterLink href="/about">À propos</FooterLink>
          <FooterLink href="/contact">Contact</FooterLink>
          <FooterLink href="/faq">FAQ</FooterLink>
        </FooterCol>
        <FooterCol title="Nous suivre" className="md:col-span-3">
          {socialLinks.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline">
                {s.label}
              </a>
            </li>
          ))}
          <li className="pt-4 text-taupe">
            <a href={`mailto:${contact.email}`} className="link-underline">
              {contact.email}
            </a>
          </li>
          <li className="text-taupe">{contact.phone}</li>
        </FooterCol>
      </div>
      <div className="container-editorial flex flex-col gap-3 border-t border-line py-6 text-xs text-taupe md:flex-row md:justify-between">
        <p>
          © {new Date().getFullYear()} {brand.name}. Tous droits réservés.
        </p>
        <ul className="flex gap-6">
          <li>
            <Link href="/legal" className="link-underline">
              Mentions légales
            </Link>
          </li>
          <li>
            <Link href="/privacy" className="link-underline">
              Politique de confidentialité
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}

function FooterCol({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title} className={className}>
      <p className="eyebrow mb-5">{title}</p>
      <ul className="space-y-3 text-sm">{children}</ul>
    </nav>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="link-underline">
        {children}
      </Link>
    </li>
  );
}

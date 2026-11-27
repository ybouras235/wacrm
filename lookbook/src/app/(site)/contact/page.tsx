import type { Metadata } from "next";
import { getSettings } from "@/lib/content/queries";
import { ContactForm } from "@/components/forms/contact-form";
import { WhatsAppLink } from "@/components/layout/whatsapp-button";
import { WhatsAppIcon } from "@/components/ui/icons";
import { buttonClass } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question, une réservation, un conseil de style ? Écrivez-nous.",
  alternates: { canonical: "/contact" },
};

type Props = { searchParams: Promise<{ sujet?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { sujet } = await searchParams;
  const { contact, brand } = await getSettings();
  return (
    <div className="pb-28 pt-[calc(var(--header-h)+4rem)]">
      <div className="container-editorial grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-6 text-6xl leading-[0.95] md:text-7xl">Parlons style.</h1>
          <p className="mt-8 max-w-md leading-relaxed text-taupe">
            Une question sur une pièce, une demande de réservation ou un conseil de taille : notre équipe vous répond sous 48 h, et plus vite encore sur WhatsApp.
          </p>
          <WhatsAppLink phone={contact.whatsapp} context="contact" message={`Bonjour ${brand.name}, `} className={buttonClass("primary", "mt-10")}>
            <WhatsAppIcon /> Écrire sur WhatsApp
          </WhatsAppLink>
          <dl className="mt-14 space-y-6 text-sm">
            <Info term="E-mail">
              <a href={`mailto:${contact.email}`} className="link-underline">
                {contact.email}
              </a>
            </Info>
            <Info term="Téléphone">
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="link-underline">
                {contact.phone}
              </a>
            </Info>
            <Info term="Boutique">{contact.address}</Info>
            <Info term="Horaires">{contact.hours}</Info>
          </dl>
        </div>
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-24">
          <ContactForm defaultSubject={sujet ? `Au sujet de : ${sujet.slice(0, 120)}` : ""} />
        </div>
      </div>
    </div>
  );
}

function Info({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="eyebrow">{term}</dt>
      <dd className="mt-1 text-base">{children}</dd>
    </div>
  );
}

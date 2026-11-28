import { getSettings } from "@/lib/content/queries";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { WhatsAppFab } from "@/components/layout/whatsapp-button";
import { ConsentAndAnalytics } from "@/components/layout/consent";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Header brandName={settings.brand.name} shopEnabled={settings.brand.shopEnabled} />
      <main id="contenu">{children}</main>
      <Footer settings={settings} />
      <WhatsAppFab phone={settings.contact.whatsapp} brandName={settings.brand.name} />
      <ConsentAndAnalytics domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN || undefined} />
    </>
  );
}

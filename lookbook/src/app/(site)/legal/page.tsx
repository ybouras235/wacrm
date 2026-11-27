import type { Metadata } from "next";
import { getSettings } from "@/lib/content/queries";
import { Prose } from "@/components/ui/prose";

export const metadata: Metadata = { title: "Mentions légales", alternates: { canonical: "/legal" } };

export default async function Page() {
  const settings = await getSettings();
  return (
    <div className="pb-28 pt-[calc(var(--header-h)+4rem)]">
      <article className="container-editorial max-w-3xl">
        <h1 className="text-5xl md:text-6xl">Mentions légales</h1>
        <Prose text={settings.legal} className="mt-12 text-ink/85" />
      </article>
    </div>
  );
}

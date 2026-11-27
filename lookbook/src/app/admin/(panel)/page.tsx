import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { getMessages, getSubscribers } from "@/lib/inbox";
import { AdminHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/fields";

export default async function Dashboard() {
  const [content, messages, subscribers] = await Promise.all([getContent(), getMessages(), getSubscribers()]);
  const stats = [
    { label: "Collections", value: content.collections.length, sub: `${content.collections.filter((c) => c.published).length} publiées`, href: "/admin/collections" },
    { label: "Looks", value: content.looks.length, sub: `${content.looks.reduce((n, l) => n + l.variants.length, 0)} photos`, href: "/admin/looks" },
    { label: "Produits", value: content.products.length, sub: `${content.products.filter((p) => !p.available).length} indisponibles`, href: "/admin/products" },
    { label: "Abonnés newsletter", value: subscribers.length, sub: "inscriptions", href: "#newsletter" },
  ];
  return (
    <>
      <AdminHeader title="Tableau de bord" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="border border-line bg-cream/60 p-5 transition-colors hover:border-ink">
            <p className="text-xs uppercase tracking-[0.12em] text-taupe">{s.label}</p>
            <p className="mt-2 font-serif text-5xl">{s.value}</p>
            <p className="mt-1 text-sm text-taupe">{s.sub}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card title={`Messages reçus (${messages.length})`}>
          {messages.length === 0 ? (
            <p className="text-sm text-taupe">Aucun message pour le moment.</p>
          ) : (
            <ul className="divide-y divide-line">
              {messages.slice(0, 20).map((m) => (
                <li key={m.id} className="py-4">
                  <p className="text-sm">
                    <strong className="font-medium">{m.name}</strong> ·{" "}
                    <a href={`mailto:${m.email}`} className="underline underline-offset-4">
                      {m.email}
                    </a>{" "}
                    <span className="text-taupe">· {new Date(m.createdAt).toLocaleString("fr-FR")}</span>
                  </p>
                  {m.subject && <p className="mt-1 text-sm font-medium">{m.subject}</p>}
                  <p className="mt-1 whitespace-pre-line text-sm text-taupe">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Newsletter">
          <div id="newsletter" />
          {subscribers.length === 0 ? (
            <p className="text-sm text-taupe">Aucun abonné pour le moment.</p>
          ) : (
            <ul className="max-h-96 space-y-1 overflow-auto text-sm">
              {subscribers.map((s) => (
                <li key={s.email} className="flex justify-between gap-3">
                  <span className="truncate">{s.email}</span>
                  <span className="shrink-0 text-taupe">{new Date(s.createdAt).toLocaleDateString("fr-FR")}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

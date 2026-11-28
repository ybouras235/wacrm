import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { CATEGORIES, CATEGORY_LABELS, CATEGORY_LABELS_PLURAL } from "@/lib/content/schema";
import { formatPrice } from "@/lib/format";
import { AdminHeader, Thumb } from "@/components/admin/page-header";
import { RowActions } from "@/components/admin/list-actions";

export default async function AdminProducts() {
  const content = await getContent();
  const sorted = [...content.products].sort((a, b) => a.order - b.order);
  return (
    <>
      <AdminHeader title="Produits" action={{ href: "/admin/products/new", label: "+ Nouveau produit" }} />
      {CATEGORIES.map((cat) => {
        const list = sorted.filter((p) => p.category === cat);
        if (list.length === 0) return null;
        return (
          <section key={cat} className="mb-10">
            <h2 className="mb-3 text-2xl">{CATEGORY_LABELS_PLURAL[cat]}</h2>
            <ul className="divide-y divide-line border-y border-line">
              {list.map((p) => {
                const i = sorted.indexOf(p);
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-4 py-3">
                    <Thumb src={p.images[0]?.src} />
                    <Link href={`/admin/products/${p.id}`} className="min-w-40 flex-1">
                      <span className="font-serif text-xl underline-offset-4 hover:underline">{p.name}</span>
                      <span className="block text-xs text-taupe">
                        {CATEGORY_LABELS[p.category]} · {formatPrice(p.price)} {p.available ? "" : "· indisponible"}
                      </span>
                    </Link>
                    <RowActions kind="products" id={p.id} published={p.published} first={i === 0} last={i === sorted.length - 1} />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}

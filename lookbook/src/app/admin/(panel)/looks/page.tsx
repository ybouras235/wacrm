import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { AdminHeader, Thumb } from "@/components/admin/page-header";
import { RowActions } from "@/components/admin/list-actions";

export default async function AdminLooks() {
  const content = await getContent();
  const list = [...content.looks].sort((a, b) => a.order - b.order);
  return (
    <>
      <AdminHeader title="Looks" action={{ href: "/admin/looks/new", label: "+ Nouveau look" }} />
      <ul className="divide-y divide-line border-y border-line">
        {list.map((l, i) => (
          <li key={l.id} className="flex flex-wrap items-center gap-4 py-3">
            <Thumb src={l.variants[0]?.image.src} accent={l.accent} />
            <Link href={`/admin/looks/${l.id}`} className="min-w-40 flex-1">
              <span className="font-serif text-xl underline-offset-4 hover:underline">{l.name}</span>
              <span className="block text-xs text-taupe">
                {content.collections.find((c) => c.id === l.collectionId)?.name} · {l.slots.length} emplacements · {l.variants.length} photo(s)
              </span>
            </Link>
            <RowActions kind="looks" id={l.id} published={l.published} first={i === 0} last={i === list.length - 1} />
          </li>
        ))}
      </ul>
    </>
  );
}

import Link from "next/link";
import { getContent } from "@/lib/content/store";
import { collectionLabel } from "@/lib/content/selectors";
import { AdminHeader, Thumb } from "@/components/admin/page-header";
import { RowActions } from "@/components/admin/list-actions";

export default async function AdminCollections() {
  const content = await getContent();
  const list = [...content.collections].sort((a, b) => a.order - b.order);
  return (
    <>
      <AdminHeader title="Collections" action={{ href: "/admin/collections/new", label: "+ Nouvelle collection" }} />
      <ul className="divide-y divide-line border-y border-line">
        {list.map((c, i) => (
          <li key={c.id} className="flex flex-wrap items-center gap-4 py-3">
            <Thumb src={c.cover.src} accent={c.accent} />
            <Link href={`/admin/collections/${c.id}`} className="min-w-40 flex-1">
              <span className="font-serif text-xl underline-offset-4 hover:underline">{c.name}</span>
              <span className="block text-xs text-taupe">
                {collectionLabel(c)} · {content.looks.filter((l) => l.collectionId === c.id).length} look(s)
              </span>
            </Link>
            <RowActions kind="collections" id={c.id} published={c.published} first={i === 0} last={i === list.length - 1} />
          </li>
        ))}
      </ul>
    </>
  );
}

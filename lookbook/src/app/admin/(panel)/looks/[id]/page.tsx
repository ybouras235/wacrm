import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/store";
import { deleteLook } from "@/lib/actions/admin";
import { AdminHeader } from "@/components/admin/page-header";
import { LookEditor } from "@/components/admin/look-editor";
import { DeleteButton } from "@/components/admin/delete-button";

export default async function EditLook({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const content = await getContent();
  const look = id === "new" ? undefined : content.looks.find((l) => l.id === id);
  if (id !== "new" && !look) notFound();
  const products = content.products.map((p) => ({ id: p.id, name: p.name, category: p.category, published: p.published, image: p.images[0].src }));
  return (
    <>
      <AdminHeader title={look?.name ?? "Nouveau look"} back={{ href: "/admin/looks", label: "Looks" }} />
      {look && (
        <p className="-mt-4 mb-6 text-sm">
          <Link href={`/lookbook/${look.slug}`} target="_blank" className="underline underline-offset-4">
            Voir dans le lookbook ↗
          </Link>
        </p>
      )}
      <LookEditor key={look?.id ?? "new"} look={look} collections={content.collections} products={products} />
      {look && (
        <div className="mt-10">
          <DeleteButton action={deleteLook.bind(null, look.id)} label={look.name} />
        </div>
      )}
    </>
  );
}

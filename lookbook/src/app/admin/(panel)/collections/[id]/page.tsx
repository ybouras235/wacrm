import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/store";
import { deleteCollection } from "@/lib/actions/admin";
import { AdminHeader } from "@/components/admin/page-header";
import { CollectionForm } from "@/components/admin/collection-form";
import { DeleteButton } from "@/components/admin/delete-button";

export default async function EditCollection({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const content = await getContent();
  const collection = id === "new" ? undefined : content.collections.find((c) => c.id === id);
  if (id !== "new" && !collection) notFound();
  return (
    <>
      <AdminHeader title={collection?.name ?? "Nouvelle collection"} back={{ href: "/admin/collections", label: "Collections" }} />
      <CollectionForm key={collection?.id ?? "new"} collection={collection} />
      {collection && (
        <div className="mt-10">
          <DeleteButton action={deleteCollection.bind(null, collection.id)} label={collection.name} />
        </div>
      )}
    </>
  );
}

import { notFound } from "next/navigation";
import { getContent } from "@/lib/content/store";
import { deleteProduct } from "@/lib/actions/admin";
import { AdminHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { DeleteButton } from "@/components/admin/delete-button";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const content = await getContent();
  const product = id === "new" ? undefined : content.products.find((p) => p.id === id);
  if (id !== "new" && !product) notFound();
  return (
    <>
      <AdminHeader title={product?.name ?? "Nouveau produit"} back={{ href: "/admin/products", label: "Produits" }} />
      <ProductForm
        key={product?.id ?? "new"}
        product={product}
        collections={content.collections}
        looks={content.looks.map((l) => ({ id: l.id, name: l.name, slots: l.slots }))}
      />
      {product && (
        <div className="mt-10">
          <DeleteButton action={deleteProduct.bind(null, product.id)} label={product.name} />
        </div>
      )}
    </>
  );
}

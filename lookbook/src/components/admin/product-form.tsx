"use client";

import { useActionState } from "react";
import { saveProduct, type AdminState } from "@/lib/actions/admin";
import { CATEGORIES, CATEGORY_LABELS, type Collection, type Look, type Product } from "@/lib/content/schema";
import { Card, Checkbox, Select, SubmitBar, TextArea, TextField } from "./fields";
import { ImageListField } from "./image-field";
import { SlugField } from "./slug-field";

export function ProductForm({
  product,
  collections,
  looks,
}: {
  product?: Product;
  collections: Collection[];
  looks: Pick<Look, "id" | "name" | "slots">[];
}) {
  const [state, action] = useActionState<AdminState, FormData>(saveProduct, { status: "idle" });
  const p = product;
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={p?.id ?? ""} />
      <Card title="Informations">
        <div className="grid gap-5 md:grid-cols-2">
          <SlugField initialName={p?.name ?? ""} initialSlug={p?.slug ?? ""} />
          <Select label="Catégorie" name="category" defaultValue={p?.category ?? "jacket"} options={CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }))} />
          <Select
            label="Collection"
            name="collectionId"
            defaultValue={p?.collectionId ?? ""}
            options={[{ value: "", label: "— Aucune —" }, ...collections.map((c) => ({ value: c.id, label: c.name }))]}
          />
          <TextField label="Prix (€)" name="price" type="number" min={0} step="1" required defaultValue={p?.price ?? ""} />
          <div className="flex flex-col justify-end gap-3 pb-1">
            <Checkbox label="Publié sur le site" name="published" defaultChecked={p?.published ?? false} />
            <Checkbox label="Disponible" name="available" defaultChecked={p?.available ?? true} />
          </div>
        </div>
      </Card>
      <Card title="Description">
        <div className="space-y-5">
          <TextArea label="Description" name="description" defaultValue={p?.description ?? ""} maxLength={2000} />
          <TextField label="Matière" name="material" defaultValue={p?.material ?? ""} />
          <TextArea label="Conseils d'entretien" name="care" defaultValue={p?.care ?? ""} maxLength={600} />
        </div>
      </Card>
      <Card title="Tailles & couleurs">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField label="Tailles" name="sizes" defaultValue={p?.sizes.join(", ") ?? ""} hint="Séparées par des virgules : 34, 36, 38 ou XS, S, M" />
          <TextArea
            label="Couleurs"
            name="colors"
            rows={3}
            defaultValue={p?.colors.map((c) => `${c.name} ${c.hex}`).join("\n") ?? ""}
            hint="Une par ligne : Nom #RRGGBB"
          />
        </div>
      </Card>
      <Card title="Images">
        <ImageListField name="images" initial={p?.images ?? []} />
      </Card>
      <Card title="Associer à des looks">
        <p className="mb-4 text-sm text-taupe">
          Le produit sera ajouté comme option de l&apos;emplacement correspondant à sa catégorie. Pensez ensuite à ajouter les photos précomposées dans l&apos;éditeur du look.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {looks.map((l) => {
            const linked = Boolean(p && l.slots.some((s) => s.productIds.includes(p.id)));
            return <Checkbox key={l.id} label={l.name} name="lookIds" value={l.id} defaultChecked={linked} disabled={linked} />;
          })}
        </div>
      </Card>
      <SubmitBar state={state} label={p ? "Enregistrer" : "Créer le produit"} />
    </form>
  );
}

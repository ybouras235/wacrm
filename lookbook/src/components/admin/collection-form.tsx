"use client";

import { useActionState } from "react";
import { saveCollection, type AdminState } from "@/lib/actions/admin";
import { SEASONS, SEASON_LABELS, type Collection } from "@/lib/content/schema";
import { Card, Checkbox, Field, inputClass, Select, SubmitBar, TextArea, TextField } from "./fields";
import { ImageField } from "./image-field";
import { SlugField } from "./slug-field";

export function CollectionForm({ collection }: { collection?: Collection }) {
  const [state, action] = useActionState<AdminState, FormData>(saveCollection, { status: "idle" });
  const c = collection;
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={c?.id ?? ""} />
      <Card title="Identité">
        <div className="grid gap-5 md:grid-cols-2">
          <SlugField initialName={c?.name ?? ""} initialSlug={c?.slug ?? ""} />
          <Select label="Saison" name="season" defaultValue={c?.season ?? "printemps-ete"} options={SEASONS.map((s) => ({ value: s, label: SEASON_LABELS[s] }))} />
          <TextField label="Année" name="year" type="number" min={2000} max={2100} required defaultValue={c?.year ?? new Date().getFullYear()} />
          <Field label="Couleur d'accent" hint="Teinte de fond du lookbook et des pages de la collection">
            <input type="color" name="accent" defaultValue={c?.accent ?? "#c9a27e"} className={`${inputClass} h-11 p-1`} />
          </Field>
          <TextField label="Styles" name="styles" defaultValue={c?.styles.join(", ") ?? ""} hint="Séparés par des virgules (filtres)" />
          <div className="flex items-end pb-3">
            <Checkbox label="Publiée sur le site" name="published" defaultChecked={c?.published ?? false} />
          </div>
        </div>
      </Card>
      <Card title="Textes">
        <div className="space-y-5">
          <TextField label="Accroche" name="tagline" defaultValue={c?.tagline ?? ""} maxLength={200} />
          <TextArea label="Description courte" name="description" defaultValue={c?.description ?? ""} maxLength={600} />
          <TextArea label="Texte éditorial" name="editorial" defaultValue={c?.editorial ?? ""} rows={6} maxLength={4000} />
        </div>
      </Card>
      <Card title="Image de couverture">
        <ImageField name="cover" initial={c?.cover ?? { src: "", alt: "" }} label="Couverture" />
      </Card>
      <SubmitBar state={state} label={c ? "Enregistrer" : "Créer la collection"} />
    </form>
  );
}

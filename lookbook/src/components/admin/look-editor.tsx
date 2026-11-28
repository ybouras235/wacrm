"use client";

import { useActionState, useMemo, useState } from "react";
import { saveLook, type AdminState } from "@/lib/actions/admin";
import { CATEGORIES, CATEGORY_LABELS, type Category, type Collection, type Look, type LookVariant, type Product } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { Card, Checkbox, Field, inputClass, Select, SubmitBar, TextArea } from "./fields";
import { ImageInput } from "./image-field";
import { slugify } from "./slug-field";

type ProductLite = Pick<Product, "id" | "name" | "category" | "published"> & { image: string };

type Draft = Omit<Look, "id" | "order"> & { id?: string };

const emptyLook = (collectionId: string): Draft => ({
  slug: "",
  name: "",
  collectionId,
  description: "",
  accent: "#c9a27e",
  slots: [],
  variants: [],
  showTotal: true,
  published: false,
});

/**
 * Look editor. A look = slots (garment positions with their selectable
 * products) + pre-composed photos, each tagged with the exact products the
 * model wears. The public lookbook picks the photo matching the visitor's
 * choices, so the more combinations are photographed, the freer the play.
 */
export function LookEditor({ look, collections, products }: { look?: Look; collections: Collection[]; products: ProductLite[] }) {
  const [state, action] = useActionState<AdminState, FormData>(saveLook, { status: "idle" });
  const [draft, setDraft] = useState<Draft>(() => (look ? structuredClone(look) : emptyLook(collections[0]?.id ?? "")));
  const [slugTouched, setSlugTouched] = useState(Boolean(look));
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  // ------------------------------------------------------------------ slots
  const slotOf = (cat: Category) => draft.slots.find((s) => s.category === cat);

  const toggleOption = (cat: Category, pid: string) =>
    setDraft((d) => {
      const slot = d.slots.find((s) => s.category === cat);
      let slots = d.slots;
      if (!slot) {
        slots = [...d.slots, { category: cat, productIds: [pid], defaultProductId: pid }].sort(
          (a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category),
        );
      } else {
        const has = slot.productIds.includes(pid);
        const productIds = has ? slot.productIds.filter((x) => x !== pid) : [...slot.productIds, pid];
        slots =
          productIds.length === 0
            ? d.slots.filter((s) => s.category !== cat)
            : d.slots.map((s) =>
                s.category === cat
                  ? { ...s, productIds, defaultProductId: productIds.includes(s.defaultProductId) ? s.defaultProductId : productIds[0] }
                  : s,
              );
      }
      // Keep photo compositions consistent with the available options.
      const variants = d.variants.map((v) => {
        const selection = { ...v.selection };
        for (const c of CATEGORIES) {
          const s = slots.find((x) => x.category === c);
          if (!s) delete selection[c];
          else if (!selection[c] || !s.productIds.includes(selection[c]!)) selection[c] = s.defaultProductId;
        }
        return { ...v, selection };
      });
      return { ...d, slots, variants };
    });

  const setDefault = (cat: Category, pid: string) =>
    set(
      "slots",
      draft.slots.map((s) => (s.category === cat ? { ...s, defaultProductId: pid } : s)),
    );

  // --------------------------------------------------------------- variants
  const nextVariantId = () => {
    let n = draft.variants.length + 1;
    while (draft.variants.some((v) => v.id === `v${n}`)) n++;
    return `v${n}`;
  };
  const addVariant = () =>
    set("variants", [
      ...draft.variants,
      {
        id: nextVariantId(),
        image: { src: "", alt: "" },
        selection: Object.fromEntries(draft.slots.map((s) => [s.category, s.defaultProductId])),
      },
    ]);
  const updateVariant = (i: number, v: LookVariant) => set("variants", draft.variants.map((x, k) => (k === i ? v : x)));

  const combos = draft.slots.reduce((n, s) => n * s.productIds.length, draft.slots.length ? 1 : 0);
  const covered = new Set(draft.variants.map((v) => draft.slots.map((s) => v.selection[s.category]).join("|"))).size;

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="payload" value={JSON.stringify(draft)} />

      <Card title="Le look">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Nom">
            <input
              className={inputClass}
              required
              value={draft.name}
              onChange={(e) => {
                const name = e.target.value;
                setDraft((d) => ({ ...d, name, slug: slugTouched ? d.slug : slugify(name) }));
              }}
            />
          </Field>
          <Field label="Adresse (slug)" hint={`/lookbook/${draft.slug || "…"}`}>
            <input
              className={inputClass}
              required
              value={draft.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", slugify(e.target.value));
              }}
            />
          </Field>
          <Select label="Collection" value={draft.collectionId} onChange={(e) => set("collectionId", e.target.value)} options={collections.map((c) => ({ value: c.id, label: c.name }))} />
          <Field label="Couleur d'ambiance">
            <input type="color" className={`${inputClass} h-11 p-1`} value={draft.accent} onChange={(e) => set("accent", e.target.value)} />
          </Field>
          <TextArea label="Description" className="md:col-span-2" value={draft.description} maxLength={1000} onChange={(e) => set("description", e.target.value)} />
          <Checkbox label="Afficher le prix total" checked={draft.showTotal} onChange={(e) => set("showTotal", e.target.checked)} />
          <Checkbox label="Publié sur le site" checked={draft.published} onChange={(e) => set("published", e.target.checked)} />
        </div>
      </Card>

      <Card title="Produits du look">
        <p className="mb-5 text-sm text-taupe">
          Cochez les pièces proposées pour chaque emplacement. Le bouton radio indique la pièce portée par défaut. Plusieurs pièces = le visiteur peut changer.
        </p>
        <div className="space-y-6">
          {CATEGORIES.map((cat) => {
            const slot = slotOf(cat);
            const options = products.filter((p) => p.category === cat);
            return (
              <fieldset key={cat} className="border-t border-line pt-4">
                <legend className="pr-3 text-xs font-medium uppercase tracking-[0.12em]">
                  {CATEGORY_LABELS[cat]} {slot && <span className="text-taupe">· {slot.productIds.length} option(s)</span>}
                </legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {options.map((p) => {
                    const checked = Boolean(slot?.productIds.includes(p.id));
                    return (
                      <div key={p.id} className={cn("flex items-center gap-3 border p-2", checked ? "border-ink bg-cream" : "border-line")}>
                        <input type="checkbox" aria-label={`Proposer ${p.name}`} checked={checked} onChange={() => toggleOption(cat, p.id)} className="size-4 accent-ink" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image} alt="" className="h-12 w-10 object-cover" />
                        <span className="min-w-0 flex-1 truncate text-sm">
                          {p.name}
                          {!p.published && <span className="ml-1 text-xs text-taupe">(brouillon)</span>}
                        </span>
                        {checked && (
                          <label className="flex items-center gap-1 text-xs text-taupe">
                            <input type="radio" name={`default-${cat}`} checked={slot?.defaultProductId === p.id} onChange={() => setDefault(cat, p.id)} className="accent-ink" />
                            défaut
                          </label>
                        )}
                      </div>
                    );
                  })}
                  {options.length === 0 && <p className="text-sm text-taupe">Aucun produit dans cette catégorie.</p>}
                </div>
              </fieldset>
            );
          })}
        </div>
      </Card>

      <Card title="Photos précomposées">
        <p className="mb-2 text-sm text-taupe">
          Une photo = le mannequin portant une combinaison précise. Indiquez pour chaque photo les pièces visibles.
        </p>
        <p className={cn("mb-6 text-sm", covered < combos ? "text-clay" : "text-[#3f6b45]")}>
          {covered} combinaison(s) photographiée(s) sur {combos} possible(s).
          {covered < combos && " Les combinaisons manquantes basculent vers la photo la plus proche."}
        </p>
        <div className="space-y-6">
          {draft.variants.map((v, i) => (
            <div key={v.id} className="grid gap-5 border-t border-line pt-5 lg:grid-cols-[1fr_1fr]">
              <ImageInput label={`Photo ${v.id}`} value={v.image} onChange={(image) => updateVariant(i, { ...v, image })} />
              <div className="grid gap-3 sm:grid-cols-2">
                {draft.slots.map((s) => (
                  <Select
                    key={s.category}
                    label={CATEGORY_LABELS[s.category]}
                    value={v.selection[s.category] ?? ""}
                    onChange={(e) => updateVariant(i, { ...v, selection: { ...v.selection, [s.category]: e.target.value } })}
                    options={s.productIds.map((pid) => ({ value: pid, label: byId[pid]?.name ?? pid }))}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => set("variants", draft.variants.filter((_, k) => k !== i))}
                  className="self-end justify-self-start text-xs uppercase tracking-[0.14em] text-[#9b3b2a] underline underline-offset-4"
                >
                  Retirer cette photo
                </button>
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addVariant}
          disabled={draft.slots.length === 0}
          className="mt-6 min-h-10 border border-ink px-4 text-xs uppercase tracking-[0.14em] disabled:opacity-40"
        >
          + Ajouter une photo
        </button>
      </Card>

      <SubmitBar state={state} label={look ? "Enregistrer le look" : "Créer le look"} />
    </form>
  );
}

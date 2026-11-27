"use client";

import { useState, useTransition } from "react";
import type { ImageAsset } from "@/lib/content/schema";
import { uploadImage } from "@/lib/actions/admin";
import { inputClass } from "./fields";

/**
 * Image picker: upload a file (stored server-side) or paste a URL, plus the
 * alternative text. Controlled — the parent decides how it is serialised.
 */
export function ImageInput({
  value,
  onChange,
  label = "Image",
  compact = false,
}: {
  value: ImageAsset;
  onChange: (v: ImageAsset) => void;
  label?: string;
  compact?: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.set("file", file);
    startTransition(async () => {
      const res = await uploadImage(fd);
      if (res.url) onChange({ ...value, src: res.url });
      else setError(res.error ?? "Échec de l'envoi.");
    });
  };

  return (
    <div className="flex gap-4">
      <div className={`relative shrink-0 overflow-hidden border border-line bg-sand ${compact ? "h-24 w-[4.5rem]" : "h-32 w-24"}`}>
        {value.src ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary URLs
          <img src={value.src} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center text-[0.6rem] uppercase text-taupe">Aucune</span>
        )}
        {pending && <span className="absolute inset-0 grid place-items-center bg-cream/80 text-xs">Envoi…</span>}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.12em] text-taupe">{label}</p>
        <input
          aria-label={`${label} — URL`}
          className={inputClass}
          placeholder="/images/... ou https://..."
          value={value.src}
          onChange={(e) => onChange({ ...value, src: e.target.value })}
        />
        <input
          aria-label={`${label} — texte alternatif`}
          className={inputClass}
          placeholder="Texte alternatif (description de l'image)"
          value={value.alt}
          onChange={(e) => onChange({ ...value, alt: e.target.value })}
        />
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs uppercase tracking-[0.14em] underline underline-offset-4">
          Téléverser une image
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        {error && <p className="text-xs text-[#9b3b2a]">{error}</p>}
      </div>
    </div>
  );
}

/** Single image serialised as JSON into a hidden input named `name`. */
export function ImageField({ name, initial, label }: { name: string; initial: ImageAsset; label?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <input type="hidden" name={name} value={JSON.stringify(value)} />
      <ImageInput value={value} onChange={setValue} label={label} />
    </>
  );
}

/** Ordered image list (product gallery) serialised as JSON. */
export function ImageListField({ name, initial }: { name: string; initial: ImageAsset[] }) {
  const [items, setItems] = useState<ImageAsset[]>(initial.length ? initial : [{ src: "", alt: "" }]);
  const update = (i: number, v: ImageAsset) => setItems((list) => list.map((x, k) => (k === i ? v : x)));
  const move = (i: number, d: -1 | 1) =>
    setItems((list) => {
      const j = i + d;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  return (
    <div className="space-y-5">
      <input type="hidden" name={name} value={JSON.stringify(items.filter((x) => x.src))} />
      {items.map((img, i) => (
        <div key={i} className="flex gap-3 border-b border-line pb-5 last:border-0">
          <div className="flex-1">
            <ImageInput value={img} onChange={(v) => update(i, v)} label={i === 0 ? "Image principale" : `Image ${i + 1}`} compact />
          </div>
          <div className="flex flex-col gap-1 text-xs">
            <button type="button" onClick={() => move(i, -1)} aria-label="Monter" className="size-8 border border-line">↑</button>
            <button type="button" onClick={() => move(i, 1)} aria-label="Descendre" className="size-8 border border-line">↓</button>
            <button type="button" onClick={() => setItems((l) => l.filter((_, k) => k !== i))} aria-label="Retirer" className="size-8 border border-line">×</button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => setItems((l) => [...l, { src: "", alt: "" }])} className="text-xs uppercase tracking-[0.14em] underline underline-offset-4">
        + Ajouter une image
      </button>
    </div>
  );
}

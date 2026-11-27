"use client";

import { useState } from "react";
import { TextField } from "./fields";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Name + URL slug; the slug follows the name until edited by hand. */
export function SlugField({ initialName, initialSlug, nameLabel = "Nom" }: { initialName: string; initialSlug: string; nameLabel?: string }) {
  const [name, setName] = useState(initialName);
  const [slug, setSlug] = useState(initialSlug);
  const [touched, setTouched] = useState(Boolean(initialSlug));
  return (
    <>
      <TextField
        label={nameLabel}
        name="name"
        required
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (!touched) setSlug(slugify(e.target.value));
        }}
      />
      <TextField
        label="Adresse (slug)"
        name="slug"
        required
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        value={slug}
        hint="Utilisée dans l'URL — minuscules, chiffres et tirets"
        onChange={(e) => {
          setTouched(true);
          setSlug(slugify(e.target.value));
        }}
      />
    </>
  );
}

"use client";

import { useState } from "react";
import type { Product } from "@/lib/content/schema";
import { cn } from "@/lib/format";
import { whatsappContactUrl } from "@/lib/share";
import { track } from "@/lib/analytics";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/icons";

/** Colour + size pickers and purchase / reservation actions. */
export function ProductOptions({
  product,
  shopEnabled,
  whatsapp,
  pageUrl,
}: {
  product: Product;
  shopEnabled: boolean;
  whatsapp: string;
  pageUrl: string;
}) {
  const [color, setColor] = useState(product.colors[0]?.name);
  const [size, setSize] = useState<string | undefined>(product.sizes.length === 1 ? product.sizes[0] : undefined);
  const message = `Bonjour, je souhaite réserver « ${product.name} »${color ? `, coloris ${color}` : ""}${size ? `, taille ${size}` : ""}. ${pageUrl}`;

  return (
    <div className="space-y-8">
      {product.colors.length > 0 && (
        <fieldset>
          <legend className="eyebrow">
            Couleur : <span className="text-ink">{color}</span>
          </legend>
          <div className="mt-3 flex gap-3">
            {product.colors.map((c) => (
              <label key={c.name} className="cursor-pointer">
                <input type="radio" name="color" value={c.name} checked={color === c.name} onChange={() => setColor(c.name)} className="peer sr-only" />
                <span className="block size-9 rounded-full border border-ink/15 ring-1 ring-transparent ring-offset-2 ring-offset-bone peer-checked:ring-ink peer-focus-visible:ring-ink" style={{ background: c.hex }} />
                <span className="sr-only">{c.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {product.sizes.length > 0 && (
        <fieldset>
          <legend className="eyebrow">Taille</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <label key={s} className="cursor-pointer">
                <input type="radio" name="size" value={s} checked={size === s} onChange={() => setSize(s)} className="peer sr-only" />
                <span className="grid min-h-11 min-w-12 place-items-center border border-line px-3 text-sm transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:outline peer-focus-visible:outline-1">
                  {s}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-3">
        {shopEnabled ? (
          <button type="button" disabled={!product.available || !size} className={buttonClass("primary", "w-full")}>
            {product.available ? (size ? "Ajouter au panier" : "Choisissez une taille") : "Indisponible"}
          </button>
        ) : (
          <a
            href={whatsappContactUrl(whatsapp, message)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { from: "product", product: product.id })}
            className={buttonClass("primary", "w-full")}
          >
            <WhatsAppIcon /> {product.available ? "Réserver sur WhatsApp" : "Être prévenu·e du retour"}
          </a>
        )}
        <p className={cn("text-xs text-taupe", shopEnabled && "hidden")}>
          Boutique en ligne bientôt disponible — réservation sans engagement, en boutique ou expédition.
        </p>
      </div>
    </div>
  );
}

import Link from "next/link";
import type { Collection } from "@/lib/content/schema";
import { collectionLabel } from "@/lib/content/selectors";
import { SmartImage } from "@/components/ui/smart-image";

export function CollectionCard({
  collection,
  lookCount,
  priority = false,
  sizes = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw",
}: {
  collection: Collection;
  lookCount?: number;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <article className="group">
      <Link href={`/collections/${collection.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden" style={{ background: collection.accent }}>
          <SmartImage
            src={collection.cover.src}
            alt={collection.cover.alt}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
          <span className="absolute inset-x-0 bottom-0 translate-y-full bg-cream/90 px-5 py-4 text-[0.7rem] uppercase tracking-[0.18em] backdrop-blur transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
            Découvrir la collection →
          </span>
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4">
          <h3 className="text-3xl">{collection.name}</h3>
          <p className="eyebrow shrink-0">{collectionLabel(collection)}</p>
        </div>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-taupe">{collection.description}</p>
        {lookCount !== undefined && (
          <p className="mt-3 text-xs uppercase tracking-[0.16em] text-taupe">
            {lookCount} look{lookCount > 1 ? "s" : ""}
          </p>
        )}
      </Link>
    </article>
  );
}

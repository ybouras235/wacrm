import Link from "next/link";
import { CATEGORY_LABELS, type Product } from "@/lib/content/schema";
import { formatPrice } from "@/lib/format";
import { SmartImage } from "@/components/ui/smart-image";

export function ProductCard({ product, currency, locale }: { product: Product; currency: string; locale: string }) {
  const [main, alt] = product.images;
  return (
    <article className="group">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-cream">
          <SmartImage src={main.src} alt={main.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-opacity duration-700" />
          {alt && (
            <SmartImage
              src={alt.src}
              alt=""
              fill
              sizes="(min-width:1024px) 25vw, 50vw"
              className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          )}
          {!product.available && (
            <span className="absolute left-3 top-3 bg-cream/90 px-2 py-1 text-[0.62rem] uppercase tracking-[0.16em]">Bientôt de retour</span>
          )}
        </div>
        <p className="eyebrow mt-4">{CATEGORY_LABELS[product.category]}</p>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <h3 className="font-serif text-xl leading-tight">{product.name}</h3>
          <p className="shrink-0 text-sm tabular-nums text-taupe">{formatPrice(product.price, currency, locale)}</p>
        </div>
        <span className="sr-only">Voir la pièce</span>
      </Link>
    </article>
  );
}

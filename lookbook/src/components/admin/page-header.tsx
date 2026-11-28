import Link from "next/link";

export function AdminHeader({ title, back, action }: { title: string; back?: { href: string; label: string }; action?: { href: string; label: string } }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && (
          <Link href={back.href} className="text-xs uppercase tracking-[0.14em] text-taupe underline underline-offset-4">
            ← {back.label}
          </Link>
        )}
        <h1 className="mt-2 text-4xl md:text-5xl">{title}</h1>
      </div>
      {action && (
        <Link href={action.href} className="inline-flex min-h-11 items-center bg-ink px-5 text-xs uppercase tracking-[0.16em] text-cream">
          {action.label}
        </Link>
      )}
    </header>
  );
}

export function Thumb({ src, accent }: { src?: string; accent?: string }) {
  return (
    <span className="relative block h-14 w-11 shrink-0 overflow-hidden bg-sand" style={accent ? { background: accent } : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" className="absolute inset-0 size-full object-cover" />}
    </span>
  );
}

import Link from "next/link";
import { cn } from "@/lib/format";

export type ChipOption = { value: string; label: string; swatch?: string };

/**
 * Server-rendered filter group: each chip is a plain link toggling one search
 * param, so filters work without JavaScript and every state has a shareable URL.
 */
export function FilterChips({
  label,
  param,
  options,
  current,
  basePath,
  params,
}: {
  label: string;
  param: string;
  options: ChipOption[];
  current?: string;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  const hrefFor = (value?: string) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== param) sp.set(k, v);
    if (value) sp.set(param, value);
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="eyebrow mr-2 w-24 shrink-0">{label}</span>
      <Chip href={hrefFor(undefined)} active={!current}>
        Tout
      </Chip>
      {options.map((o) => (
        <Chip key={o.value} href={hrefFor(current === o.value ? undefined : o.value)} active={current === o.value}>
          {o.swatch && (
            <span aria-hidden className="size-3 rounded-full border border-ink/15" style={{ background: o.swatch }} />
          )}
          {o.label}
        </Chip>
      ))}
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
        active ? "border-ink bg-ink text-cream" : "border-line text-ink hover:border-ink",
      )}
    >
      {children}
    </Link>
  );
}

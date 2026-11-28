import { move, togglePublished } from "@/lib/actions/admin";

type Kind = "collections" | "looks" | "products";

/** Publish toggle + reorder buttons (plain forms → Server Actions). */
export function RowActions({ kind, id, published, first, last }: { kind: Kind; id: string; published: boolean; first: boolean; last: boolean }) {
  return (
    <div className="flex items-center gap-1">
      <form action={togglePublished.bind(null, kind, id)}>
        <button
          type="submit"
          className={`min-h-9 min-w-24 border px-3 text-[0.65rem] uppercase tracking-[0.12em] ${published ? "border-[#3f6b45]/40 bg-[#e5eee3] text-[#2f5536]" : "border-line text-taupe"}`}
          aria-label={published ? "Dépublier" : "Publier"}
        >
          {published ? "Publié" : "Brouillon"}
        </button>
      </form>
      <form action={move.bind(null, kind, id, -1)}>
        <button type="submit" disabled={first} aria-label="Monter" className="size-9 border border-line disabled:opacity-30">
          ↑
        </button>
      </form>
      <form action={move.bind(null, kind, id, 1)}>
        <button type="submit" disabled={last} aria-label="Descendre" className="size-9 border border-line disabled:opacity-30">
          ↓
        </button>
      </form>
    </div>
  );
}

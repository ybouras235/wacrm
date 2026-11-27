/** Renders admin-edited plain text: blank lines separate paragraphs (no HTML injection). */
export function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className}>
      {text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className="mb-5 whitespace-pre-line leading-relaxed">
            {p}
          </p>
        ))}
    </div>
  );
}

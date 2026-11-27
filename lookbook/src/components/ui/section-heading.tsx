import { cn } from "@/lib/format";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  as: Tag = "h2",
  className,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <header className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
      <Tag className={cn(Tag === "h1" ? "text-5xl md:text-7xl" : "text-4xl md:text-6xl", "leading-[1.02]")}>{title}</Tag>
      {intro && <p className="mt-6 text-base leading-relaxed text-taupe md:text-lg">{intro}</p>}
    </header>
  );
}

"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/format";
import type { AdminState } from "@/lib/actions/admin";

export const inputClass =
  "mt-1.5 block w-full rounded-none border border-line bg-cream px-3 py-2.5 text-sm outline-none transition-colors focus:border-ink";

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="text-xs font-medium uppercase tracking-[0.12em] text-taupe">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-taupe/80">{hint}</span>}
    </label>
  );
}

export function TextField({
  label,
  hint,
  className,
  ...rest
}: { label: string; hint?: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={label} hint={hint} className={className}>
      <input className={inputClass} {...rest} />
    </Field>
  );
}

export function TextArea({
  label,
  hint,
  className,
  ...rest
}: { label: string; hint?: string; className?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Field label={label} hint={hint} className={className}>
      <textarea className={cn(inputClass, "min-h-24 leading-relaxed")} {...rest} />
    </Field>
  );
}

export function Select({
  label,
  hint,
  className,
  options,
  ...rest
}: {
  label: string;
  hint?: string;
  className?: string;
  options: { value: string; label: string }[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Field label={label} hint={hint} className={className}>
      <select className={inputClass} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({ label, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex items-center gap-2.5 text-sm">
      <input type="checkbox" className="size-4 accent-ink" {...rest} />
      {label}
    </label>
  );
}

export function Card({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border border-line bg-cream/60 p-5 md:p-6", className)}>
      {title && <h2 className="mb-5 font-serif text-2xl">{title}</h2>}
      {children}
    </section>
  );
}

/** Sticky save bar showing the last action result. */
export function SubmitBar({ state, label = "Enregistrer" }: { state: AdminState; label?: string }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex items-center gap-4 border-t border-line bg-bone/95 px-5 py-4 backdrop-blur md:-mx-8 md:px-8">
      <SubmitButton label={label} />
      {state.status !== "idle" && (
        <p role={state.status === "error" ? "alert" : "status"} className={cn("text-sm", state.status === "error" ? "text-[#9b3b2a]" : "text-[#3f6b45]")}>
          {state.message}
        </p>
      )}
    </div>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="min-h-11 bg-ink px-6 text-xs uppercase tracking-[0.16em] text-cream disabled:opacity-50">
      {pending ? "Enregistrement…" : label}
    </button>
  );
}

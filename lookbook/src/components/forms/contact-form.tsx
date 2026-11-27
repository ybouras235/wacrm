"use client";

import { useActionState, useEffect } from "react";
import { sendContactMessage, type FormState } from "@/lib/actions/public";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Honeypot } from "./honeypot";

const field =
  "mt-2 block w-full border-0 border-b border-line bg-transparent py-3 outline-none transition-colors focus:border-ink aria-[invalid=true]:border-[#9b3b2a]";

export function ContactForm({ defaultSubject = "" }: { defaultSubject?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendContactMessage, { status: "idle" });
  useEffect(() => {
    if (state.status === "success") track("contact_submit");
  }, [state]);

  if (state.status === "success") {
    return (
      <p role="status" className="font-serif text-3xl leading-snug">
        {state.message}
      </p>
    );
  }
  const err = state.fieldErrors ?? {};
  const v = state.values ?? {};
  return (
    <form action={action} className="relative space-y-8" noValidate>
      <Honeypot />
      <div className="grid gap-8 md:grid-cols-2">
        <Field label="Nom" name="name" defaultValue={v.name} error={err.name} autoComplete="name" required />
        <Field label="E-mail" name="email" type="email" defaultValue={v.email} error={err.email} autoComplete="email" required />
      </div>
      <Field label="Objet" name="subject" defaultValue={v.subject ?? defaultSubject} error={err.subject} />
      <div>
        <label htmlFor="message" className="eyebrow">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          defaultValue={v.message}
          aria-invalid={Boolean(err.message)}
          aria-describedby={err.message ? "message-err" : undefined}
          className={field}
        />
        {err.message && (
          <p id="message-err" className="mt-2 text-sm text-[#9b3b2a]">
            {err.message}
          </p>
        )}
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-[#9b3b2a]">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Envoi…" : "Envoyer le message"}
      </Button>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  ...rest
}: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="eyebrow">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-err` : undefined}
        className={field}
        {...rest}
      />
      {error && (
        <p id={`${name}-err`} className="mt-2 text-sm text-[#9b3b2a]">
          {error}
        </p>
      )}
    </div>
  );
}

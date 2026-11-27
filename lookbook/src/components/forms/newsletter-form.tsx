"use client";

import { useActionState, useEffect, useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { subscribeNewsletter, type FormState } from "@/lib/actions/public";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/format";
import { Honeypot } from "./honeypot";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeNewsletter, { status: "idle" });
  const id = useId();
  useEffect(() => {
    if (state.status === "success") track("newsletter_signup");
  }, [state]);

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {state.status === "success" ? (
          <motion.p
            key="ok"
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn("font-serif", compact ? "text-xl" : "text-2xl md:text-3xl")}
          >
            {state.message}
          </motion.p>
        ) : (
          <motion.form key="form" action={action} exit={{ opacity: 0 }} noValidate={false} className="relative">
            <Honeypot />
            <div className={cn("flex border-b border-ink", compact ? "" : "md:text-lg")}>
              <label htmlFor={`${id}-email`} className="sr-only">
                Adresse e-mail
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                defaultValue={state.values?.email}
                placeholder="Votre adresse e-mail"
                aria-describedby={state.status === "error" ? `${id}-err` : undefined}
                className="min-h-12 min-w-0 flex-1 bg-transparent outline-none placeholder:text-taupe"
              />
              <button type="submit" disabled={pending} className="px-2 text-[0.72rem] font-medium uppercase tracking-[0.18em] disabled:opacity-50">
                {pending ? "…" : "S'inscrire"}
              </button>
            </div>
            <label className="mt-3 flex items-start gap-2 text-xs text-taupe">
              <input type="checkbox" name="consent" required className="mt-0.5 accent-ink" />
              J&apos;accepte de recevoir les nouvelles collections, événements et offres exclusives. Désinscription en un clic.
            </label>
            {state.status === "error" && (
              <p id={`${id}-err`} role="alert" className="mt-2 text-sm text-[#9b3b2a]">
                {state.message}
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

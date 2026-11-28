"use client";

import { useActionState } from "react";
import { login, type AdminState } from "@/lib/actions/admin";
import { TextField } from "./fields";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(login, { status: "idle" });
  return (
    <form action={action} className="mt-10 space-y-5">
      <input type="hidden" name="next" value={next} />
      <TextField label="E-mail" name="email" type="email" autoComplete="username" required defaultValue={state.email} />
      <TextField label="Mot de passe" name="password" type="password" autoComplete="current-password" required />
      {state.status === "error" && (
        <p role="alert" className="text-sm text-[#9b3b2a]">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="min-h-12 w-full bg-ink text-xs uppercase tracking-[0.18em] text-cream disabled:opacity-50">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}

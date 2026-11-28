"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { addMessage, addSubscriber, looksLikeSpam, rateLimit } from "@/lib/inbox";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Submitted values, echoed back so the form keeps them after an error. */
  values?: Record<string, string>;
};

async function clientKey(scope: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  return `${scope}:${ip}`;
}

const newsletterSchema = z.object({
  email: z.email("Adresse e-mail invalide").max(200).transform((v) => v.trim().toLowerCase()),
  consent: z.literal("on", { error: "Merci de confirmer votre accord" }),
});

export async function subscribeNewsletter(_prev: FormState, form: FormData): Promise<FormState> {
  if (looksLikeSpam(form)) return { status: "success", message: "Merci ! Votre inscription est confirmée." };
  if (!rateLimit(await clientKey("newsletter"), 5)) {
    return { status: "error", message: "Trop de tentatives. Réessayez dans quelques minutes." };
  }
  const parsed = newsletterSchema.safeParse({ email: form.get("email"), consent: form.get("consent") });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Formulaire invalide", values: { email: String(form.get("email") ?? "") } };
  }
  const result = await addSubscriber(parsed.data.email);
  return {
    status: "success",
    message:
      result === "exists"
        ? "Vous êtes déjà inscrit·e — à très vite dans votre boîte mail."
        : "Merci ! Votre inscription est confirmée. Première lettre à la prochaine collection.",
  };
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom").max(100),
  email: z.email("Adresse e-mail invalide").max(200),
  subject: z.string().trim().max(150).default(""),
  message: z.string().trim().min(10, "Votre message est un peu court").max(4000),
});

export async function sendContactMessage(_prev: FormState, form: FormData): Promise<FormState> {
  if (looksLikeSpam(form)) return { status: "success", message: "Merci, votre message a bien été envoyé." };
  if (!rateLimit(await clientKey("contact"), 3)) {
    return { status: "error", message: "Trop de messages envoyés. Réessayez plus tard." };
  }
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    const values = Object.fromEntries(["name", "email", "subject", "message"].map((k) => [k, String(form.get(k) ?? "")]));
    return { status: "error", message: "Merci de vérifier le formulaire.", fieldErrors, values };
  }
  await addMessage(parsed.data);
  return { status: "success", message: "Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h." };
}

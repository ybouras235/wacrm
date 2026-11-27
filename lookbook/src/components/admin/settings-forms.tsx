"use client";

import { useActionState, useState } from "react";
import { saveSettings, updatePassword, type AdminState } from "@/lib/actions/admin";
import type { Settings } from "@/lib/content/schema";
import { Card, Checkbox, Select, SubmitBar, TextArea, TextField } from "./fields";
import { ImageInput } from "./image-field";

type Option = { value: string; label: string };
type SectionKey = "brand" | "hero" | "lookOfTheDayId" | "manifesto" | "about" | "contact" | "socials" | "faq" | "legal" | "privacy";

/** Generic wrapper: local state for one settings section, posted as JSON. */
function SectionForm<K extends SectionKey>({
  section,
  initial,
  title,
  children,
}: {
  section: K;
  initial: Settings[K];
  title: string;
  children: (value: Settings[K], set: (v: Settings[K]) => void) => React.ReactNode;
}) {
  const [state, action] = useActionState<AdminState, FormData>(saveSettings, { status: "idle" });
  const [value, setValue] = useState(initial);
  return (
    <form action={action} id={section} className="scroll-mt-24">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="payload" value={JSON.stringify(value)} />
      <Card title={title}>
        <div className="space-y-5">{children(value, setValue)}</div>
        <SubmitBar state={state} />
      </Card>
    </form>
  );
}

export function SettingsForms({ settings, looks, collections }: { settings: Settings; looks: Option[]; collections: Option[] }) {
  return (
    <div className="space-y-10">
      <SectionForm section="brand" initial={settings.brand} title="Marque">
        {(v, set) => (
          <div className="grid gap-5 md:grid-cols-2">
            <TextField label="Nom de la marque" value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} />
            <TextField label="Signature" value={v.tagline} onChange={(e) => set({ ...v, tagline: e.target.value })} />
            <Checkbox
              label="Boutique en ligne activée (panier et bouton « Ajouter au panier »)"
              checked={v.shopEnabled}
              onChange={(e) => set({ ...v, shopEnabled: e.target.checked })}
            />
          </div>
        )}
      </SectionForm>

      <SectionForm section="hero" initial={settings.hero} title="Accueil — bannière principale">
        {(v, set) => (
          <div className="grid gap-5 md:grid-cols-2">
            <TextField label="Surtitre" value={v.eyebrow} onChange={(e) => set({ ...v, eyebrow: e.target.value })} />
            <TextField label="Titre" value={v.title} onChange={(e) => set({ ...v, title: e.target.value })} />
            <TextArea label="Phrase d'introduction" className="md:col-span-2" value={v.subtitle} onChange={(e) => set({ ...v, subtitle: e.target.value })} />
            <Select label="Collection mise en avant" value={v.collectionId} options={collections} onChange={(e) => set({ ...v, collectionId: e.target.value })} />
            <Select label="Look ouvert par « Explorer le lookbook »" value={v.lookId} options={looks} onChange={(e) => set({ ...v, lookId: e.target.value })} />
            <div className="md:col-span-2">
              <ImageInput label="Visuel principal" value={v.image} onChange={(image) => set({ ...v, image })} />
            </div>
          </div>
        )}
      </SectionForm>

      <SectionForm section="lookOfTheDayId" initial={settings.lookOfTheDayId} title="Accueil — look du jour">
        {(v, set) => <Select label="Look du jour" value={v} options={looks} onChange={(e) => set(e.target.value)} />}
      </SectionForm>

      <SectionForm section="manifesto" initial={settings.manifesto} title="Accueil — manifeste">
        {(v, set) => (
          <>
            <TextField label="Titre" value={v.title} onChange={(e) => set({ ...v, title: e.target.value })} />
            <TextArea label="Texte" rows={4} value={v.text} onChange={(e) => set({ ...v, text: e.target.value })} />
            <ListEditor
              label="Valeurs"
              items={v.values}
              max={6}
              empty={{ title: "", text: "" }}
              onChange={(values) => set({ ...v, values })}
              render={(item, update) => (
                <div className="grid gap-3 md:grid-cols-[1fr_2fr]">
                  <TextField label="Valeur" value={item.title} onChange={(e) => update({ ...item, title: e.target.value })} />
                  <TextField label="Description" value={item.text} onChange={(e) => update({ ...item, text: e.target.value })} />
                </div>
              )}
            />
            <ImageInput label="Image" value={v.image} onChange={(image) => set({ ...v, image })} />
          </>
        )}
      </SectionForm>

      <SectionForm section="about" initial={settings.about} title="Page « La Maison »">
        {(v, set) => (
          <>
            <TextField label="Titre" value={v.title} onChange={(e) => set({ ...v, title: e.target.value })} />
            <TextArea label="Introduction" rows={4} value={v.intro} onChange={(e) => set({ ...v, intro: e.target.value })} />
            <ListEditor
              label="Sections"
              items={v.sections}
              max={8}
              empty={{ title: "", text: "" }}
              onChange={(sections) => set({ ...v, sections })}
              render={(item, update) => (
                <div className="space-y-3">
                  <TextField label="Titre" value={item.title} onChange={(e) => update({ ...item, title: e.target.value })} />
                  <TextArea label="Texte" value={item.text} onChange={(e) => update({ ...item, text: e.target.value })} />
                  <ImageInput label="Image (facultative)" value={item.image ?? { src: "", alt: "" }} onChange={(image) => update({ ...item, image: image.src ? image : undefined })} compact />
                </div>
              )}
            />
          </>
        )}
      </SectionForm>

      <SectionForm section="contact" initial={settings.contact} title="Coordonnées">
        {(v, set) => (
          <div className="grid gap-5 md:grid-cols-2">
            <TextField label="E-mail" type="email" value={v.email} onChange={(e) => set({ ...v, email: e.target.value })} />
            <TextField label="Téléphone" value={v.phone} onChange={(e) => set({ ...v, phone: e.target.value })} />
            <TextField
              label="Numéro WhatsApp"
              hint="Format international sans + ni espaces : 33612345678"
              value={v.whatsapp}
              onChange={(e) => set({ ...v, whatsapp: e.target.value.replace(/\D/g, "") })}
            />
            <TextField label="Horaires" value={v.hours} onChange={(e) => set({ ...v, hours: e.target.value })} />
            <TextField label="Adresse" className="md:col-span-2" value={v.address} onChange={(e) => set({ ...v, address: e.target.value })} />
          </div>
        )}
      </SectionForm>

      <SectionForm section="socials" initial={settings.socials} title="Réseaux sociaux">
        {(v, set) => (
          <div className="grid gap-5 md:grid-cols-2">
            {(["instagram", "pinterest", "facebook", "tiktok"] as const).map((k) => (
              <TextField key={k} label={k} type="url" placeholder="https://" value={v[k]} onChange={(e) => set({ ...v, [k]: e.target.value })} />
            ))}
          </div>
        )}
      </SectionForm>

      <SectionForm section="faq" initial={settings.faq} title="FAQ">
        {(v, set) => (
          <ListEditor
            label="Questions"
            items={v}
            max={40}
            empty={{ question: "", answer: "" }}
            onChange={set}
            render={(item, update) => (
              <div className="space-y-3">
                <TextField label="Question" value={item.question} onChange={(e) => update({ ...item, question: e.target.value })} />
                <TextArea label="Réponse" value={item.answer} onChange={(e) => update({ ...item, answer: e.target.value })} />
              </div>
            )}
          />
        )}
      </SectionForm>

      <SectionForm section="legal" initial={settings.legal} title="Mentions légales">
        {(v, set) => <TextArea label="Texte (une ligne vide sépare les paragraphes)" rows={12} value={v} onChange={(e) => set(e.target.value)} />}
      </SectionForm>

      <SectionForm section="privacy" initial={settings.privacy} title="Politique de confidentialité">
        {(v, set) => <TextArea label="Texte (une ligne vide sépare les paragraphes)" rows={12} value={v} onChange={(e) => set(e.target.value)} />}
      </SectionForm>
    </div>
  );
}

function ListEditor<T>({
  label,
  items,
  empty,
  max,
  onChange,
  render,
}: {
  label: string;
  items: T[];
  empty: T;
  max: number;
  onChange: (items: T[]) => void;
  render: (item: T, update: (v: T) => void) => React.ReactNode;
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 text-xs font-medium uppercase tracking-[0.12em] text-taupe">{label}</legend>
      {items.map((item, i) => (
        <div key={i} className="border-l-2 border-line pl-4">
          {render(item, (v) => onChange(items.map((x, k) => (k === i ? v : x))))}
          <button type="button" onClick={() => onChange(items.filter((_, k) => k !== i))} className="mt-2 text-xs uppercase tracking-[0.14em] text-[#9b3b2a] underline underline-offset-4">
            Retirer
          </button>
        </div>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, structuredClone(empty)])} className="text-xs uppercase tracking-[0.14em] underline underline-offset-4">
          + Ajouter
        </button>
      )}
    </fieldset>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState<AdminState, FormData>(updatePassword, { status: "idle" });
  return (
    <form action={action} id="password" className="scroll-mt-24">
      <Card title="Mot de passe administrateur">
        <div className="grid gap-5 md:grid-cols-3">
          <TextField label="Mot de passe actuel" name="current" type="password" autoComplete="current-password" required />
          <TextField label="Nouveau mot de passe" name="next" type="password" autoComplete="new-password" minLength={10} required />
          <TextField label="Confirmation" name="confirm" type="password" autoComplete="new-password" minLength={10} required />
        </div>
        <p className="mt-3 text-xs text-taupe">Toutes les sessions seront déconnectées. Mot de passe oublié : voir le README (commande de réinitialisation).</p>
        <SubmitBar state={state} label="Changer le mot de passe" />
      </Card>
    </form>
  );
}

import { z } from "zod";

/**
 * Content model for the whole site.
 *
 * Every entity is validated with zod both when the store is read and when
 * the back-office writes it, so the JSON file (or any future CMS adapter)
 * can never put the front-end in an inconsistent state.
 */

export const CATEGORIES = ["jacket", "top", "bottom", "shoes", "bag", "accessory"] as const;
export const categorySchema = z.enum(CATEGORIES);
export type Category = z.infer<typeof categorySchema>;

export const SEASONS = ["printemps-ete", "automne-hiver", "croisiere", "capsule"] as const;
export const seasonSchema = z.enum(SEASONS);
export type Season = z.infer<typeof seasonSchema>;

const slug = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug : minuscules, chiffres et tirets uniquement");

const id = z.string().min(1).max(80);

/** Local path (/images/...) or absolute https URL. */
const imageUrl = z
  .string()
  .min(1)
  .refine((v) => v.startsWith("/") || /^https:\/\//.test(v), "Chemin local (/...) ou URL https");

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Couleur hexadécimale #RRGGBB");

export const imageSchema = z.object({
  src: imageUrl,
  alt: z.string().max(240).default(""),
});
export type ImageAsset = z.infer<typeof imageSchema>;

export const colorSchema = z.object({
  name: z.string().min(1).max(40),
  hex: hexColor,
});

export const collectionSchema = z.object({
  id,
  slug,
  name: z.string().min(1).max(120),
  season: seasonSchema,
  year: z.number().int().min(2000).max(2100),
  tagline: z.string().max(200).default(""),
  description: z.string().max(600).default(""),
  editorial: z.string().max(4000).default(""),
  cover: imageSchema,
  accent: hexColor,
  styles: z.array(z.string().min(1).max(40)).default([]),
  order: z.number().int().default(0),
  published: z.boolean().default(true),
});
export type Collection = z.infer<typeof collectionSchema>;

export const productSchema = z.object({
  id,
  slug,
  name: z.string().min(1).max(120),
  category: categorySchema,
  collectionId: id.nullable().default(null),
  price: z.number().min(0).max(1_000_000),
  description: z.string().max(2000).default(""),
  material: z.string().max(300).default(""),
  care: z.string().max(600).default(""),
  sizes: z.array(z.string().min(1).max(12)).default([]),
  colors: z.array(colorSchema).default([]),
  images: z.array(imageSchema).min(1),
  available: z.boolean().default(true),
  order: z.number().int().default(0),
  published: z.boolean().default(true),
});
export type Product = z.infer<typeof productSchema>;

/**
 * A slot is one garment position in a look (jacket, top, ...). It lists the
 * products the visitor may pick for that position; the first one shown is
 * `defaultProductId`.
 */
export const lookSlotSchema = z.object({
  category: categorySchema,
  productIds: z.array(id).min(1),
  defaultProductId: id,
});
export type LookSlot = z.infer<typeof lookSlotSchema>;

/**
 * A variant is one pre-composed photograph of the model wearing a precise
 * combination of products (MVP method, cahier des charges §10.3).
 * `selection` maps a slot category to the product visible on the picture.
 */
export const lookVariantSchema = z.object({
  id,
  image: imageSchema,
  selection: z.partialRecord(categorySchema, id),
});
export type LookVariant = z.infer<typeof lookVariantSchema>;

export const lookSchema = z.object({
  id,
  slug,
  name: z.string().min(1).max(120),
  collectionId: id,
  description: z.string().max(1000).default(""),
  accent: hexColor,
  slots: z.array(lookSlotSchema).min(1),
  variants: z.array(lookVariantSchema).min(1),
  showTotal: z.boolean().default(true),
  order: z.number().int().default(0),
  published: z.boolean().default(true),
});
export type Look = z.infer<typeof lookSchema>;

export const faqItemSchema = z.object({
  question: z.string().min(1).max(300),
  answer: z.string().min(1).max(2000),
});

export const settingsSchema = z.object({
  brand: z.object({
    name: z.string().min(1).max(60),
    tagline: z.string().max(160),
    currency: z.string().length(3).default("EUR"),
    locale: z.string().default("fr-FR"),
    shopEnabled: z.boolean().default(false),
  }),
  hero: z.object({
    eyebrow: z.string().max(80),
    title: z.string().max(160),
    subtitle: z.string().max(300),
    image: imageSchema,
    collectionId: id,
    lookId: id,
  }),
  lookOfTheDayId: id,
  manifesto: z.object({
    title: z.string().max(160),
    text: z.string().max(2000),
    values: z.array(z.object({ title: z.string().max(60), text: z.string().max(300) })).max(6),
    image: imageSchema,
  }),
  about: z.object({
    title: z.string().max(160),
    intro: z.string().max(2000),
    sections: z
      .array(z.object({ title: z.string().max(120), text: z.string().max(3000), image: imageSchema.optional() }))
      .max(8),
  }),
  contact: z.object({
    email: z.email(),
    phone: z.string().max(40),
    whatsapp: z.string().regex(/^\d{6,15}$/, "Numéro international sans + ni espaces (ex : 33612345678)"),
    address: z.string().max(300),
    hours: z.string().max(200),
  }),
  socials: z.object({
    instagram: z.string().max(200).default(""),
    pinterest: z.string().max(200).default(""),
    facebook: z.string().max(200).default(""),
    tiktok: z.string().max(200).default(""),
  }),
  faq: z.array(faqItemSchema).max(40),
  legal: z.string().max(20000),
  privacy: z.string().max(20000),
});
export type Settings = z.infer<typeof settingsSchema>;

export const contentSchema = z.object({
  version: z.literal(1),
  settings: settingsSchema,
  collections: z.array(collectionSchema),
  looks: z.array(lookSchema),
  products: z.array(productSchema),
});
export type Content = z.infer<typeof contentSchema>;

export const CATEGORY_LABELS: Record<Category, string> = {
  jacket: "Veste",
  top: "Haut",
  bottom: "Bas",
  shoes: "Chaussures",
  bag: "Sac",
  accessory: "Accessoire",
};

export const CATEGORY_LABELS_PLURAL: Record<Category, string> = {
  jacket: "Vestes",
  top: "Hauts",
  bottom: "Bas",
  shoes: "Chaussures",
  bag: "Sacs",
  accessory: "Accessoires",
};

export const SEASON_LABELS: Record<Season, string> = {
  "printemps-ete": "Printemps-Été",
  "automne-hiver": "Automne-Hiver",
  croisiere: "Croisière",
  capsule: "Capsule",
};

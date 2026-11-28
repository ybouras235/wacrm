#!/usr/bin/env node
/**
 * Builds the demo content (data/content.json) and renders every placeholder
 * image into public/images. Run with `npm run seed`.
 *
 * WARNING: overwrites data/content.json — anything edited in the back-office
 * is lost. Real projects should run it once, then manage content from /admin.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderLook, renderProduct, renderTexture, renderDrape } from "./lib/illustrations.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = (p) => path.join(root, "public", p);
const write = (rel, svg) => {
  fs.mkdirSync(path.dirname(pub(rel)), { recursive: true });
  fs.writeFileSync(pub(rel), svg);
  return `/${rel}`;
};

// ------------------------------------------------------------------ collections
const collections = [
  {
    id: "c-lumiere",
    slug: "printemps-ete-2026",
    name: "Lumière de Sable",
    season: "printemps-ete",
    year: 2026,
    tagline: "Le lin, la lumière et le temps long.",
    description:
      "Des silhouettes fluides en lin lavé et soie sablée, pensées pour les journées qui s'étirent jusqu'au soir.",
    editorial:
      "Lumière de Sable est née d'un été passé entre les dunes de la côte atlantique. Les teintes sont celles du sable mouillé, de la paille et du caramel ; les coupes laissent l'air circuler. Chaque pièce se superpose, se noue, se porte ouverte ou fermée — une garde-robe qui se compose plutôt qu'elle ne s'impose.",
    accent: "#C9A27E",
    styles: ["Minimaliste", "Estival"],
    order: 1,
    published: true,
  },
  {
    id: "c-brume",
    slug: "automne-hiver-2026",
    name: "Brume Marine",
    season: "automne-hiver",
    year: 2026,
    tagline: "Bleus brumeux et lignes précises.",
    description:
      "Une collection tailleur adoucie : trench ivoire, mailles légères et bleus de mer d'hiver.",
    editorial:
      "Brume Marine explore le tailleur dans sa version la plus douce. Les épaules sont nettes mais les matières sont tendres — laine froide, maille de coton, popeline. Le bleu ciel dialogue avec le marine profond, comme la mer sous un ciel d'octobre.",
    accent: "#8FA9C4",
    styles: ["Tailoring", "Urbain"],
    order: 2,
    published: true,
  },
  {
    id: "c-terre",
    slug: "croisiere-2027",
    name: "Terre Cuite",
    season: "croisiere",
    year: 2027,
    tagline: "La chaleur des argiles du Sud.",
    description:
      "Daim, côtes et jupes midi dans une palette terracotta, pour voyager léger vers le soleil.",
    editorial:
      "Terre Cuite emprunte ses couleurs aux poteries vernissées et aux murs ocres des villages du Sud. Les pièces se froissent sans se fatiguer, se roulent dans une valise et se portent du marché au dîner.",
    accent: "#C46F4E",
    styles: ["Bohème", "Voyage"],
    order: 3,
    published: true,
  },
];

// --------------------------------------------------------------------- products
// `art` only drives the placeholder illustrations; it is stripped from content.json.
const P = (id, name, category, collectionId, price, colorName, hex, art, extra = {}) => ({
  id,
  slug: id.replace(/^[a-z]-/, ""),
  name,
  category,
  collectionId,
  price,
  colorName,
  hex,
  art,
  ...extra,
});

const productDefs = [
  // jackets
  P("j-blazer-dune", "Blazer en lin Dune", "jacket", "c-lumiere", 390, "Dune", "#D8C3A5", "blazer", { material: "100 % lin lavé, doublure en cupro", sizes: ["34", "36", "38", "40", "42"] }),
  P("j-blazer-azur", "Blazer en lin Azur", "jacket", "c-brume", 390, "Azur", "#A9C1D9", "blazer", { material: "100 % lin lavé, doublure en cupro", sizes: ["34", "36", "38", "40", "42"] }),
  P("j-veste-daim-terre", "Veste en daim Terre", "jacket", "c-terre", 640, "Terre", "#B8643F", "blazer", { material: "Daim d'agneau, doublure soie", sizes: ["34", "36", "38", "40"] }),
  P("j-trench-ivoire", "Trench Ivoire", "jacket", "c-brume", 520, "Ivoire", "#EEE6D8", "trench", { material: "Gabardine de coton déperlante", sizes: ["34", "36", "38", "40", "42"] }),
  P("j-surchemise-sauge", "Surchemise Sauge", "jacket", "c-lumiere", 260, "Sauge", "#A8B59A", "overshirt", { material: "Lin et coton", sizes: ["XS", "S", "M", "L"] }),
  P("j-surchemise-sable", "Surchemise Sable", "jacket", "c-terre", 260, "Sable", "#D6BD98", "overshirt", { material: "Lin et coton", sizes: ["XS", "S", "M", "L"] }),
  // tops
  P("t-caraco-creme", "Caraco en soie Crème", "top", "c-lumiere", 180, "Crème", "#F3EBDD", "camisole", { material: "100 % soie sablée", sizes: ["XS", "S", "M", "L"] }),
  P("t-maille-ciel", "Top maille Ciel", "top", "c-brume", 160, "Ciel", "#CBD9E6", "knit", { material: "Coton et cachemire", sizes: ["XS", "S", "M", "L"] }),
  P("t-chemise-blanche", "Chemise popeline Blanche", "top", "c-brume", 150, "Blanc", "#FAF7F2", "shirt", { material: "Popeline de coton bio", sizes: ["XS", "S", "M", "L", "XL"] }),
  P("t-debardeur-brique", "Débardeur côtelé Brique", "top", "c-terre", 95, "Brique", "#C77A57", "tank", { material: "Côte de coton et modal", sizes: ["XS", "S", "M", "L"] }),
  P("t-pull-sauge", "Pull fin Sauge", "top", "c-lumiere", 210, "Sauge", "#BFC8AF", "knit", { material: "Laine mérinos extra-fine", sizes: ["XS", "S", "M", "L"] }),
  // bottoms
  P("b-pantalon-dune", "Pantalon large Dune", "bottom", "c-lumiere", 240, "Dune", "#CDB797", "trousers", { material: "100 % lin lavé", sizes: ["34", "36", "38", "40", "42"] }),
  P("b-pantalon-marine", "Pantalon à pinces Marine", "bottom", "c-brume", 260, "Marine", "#3E4A61", "trousers", { material: "Laine froide", sizes: ["34", "36", "38", "40", "42"] }),
  P("b-jupe-ivoire", "Jupe midi Ivoire", "bottom", "c-brume", 220, "Ivoire", "#EFE7DA", "skirt", { material: "Satin de viscose", sizes: ["34", "36", "38", "40"] }),
  P("b-jupe-terracotta", "Jupe midi Terracotta", "bottom", "c-terre", 220, "Terracotta", "#B5603D", "skirt", { material: "Satin de viscose", sizes: ["34", "36", "38", "40"] }),
  P("b-pantalon-sauge", "Pantalon fluide Sauge", "bottom", "c-lumiere", 230, "Sauge", "#9EAB8F", "trousers", { material: "Crêpe fluide", sizes: ["34", "36", "38", "40", "42"] }),
  // shoes
  P("s-mules-caramel", "Mules en cuir Caramel", "shoes", "c-lumiere", 290, "Caramel", "#A87452", "mules", { material: "Cuir de veau tanné végétal", sizes: ["36", "37", "38", "39", "40", "41"] }),
  P("s-mocassins-noirs", "Mocassins Noirs", "shoes", "c-brume", 320, "Noir", "#2A2623", "loafers", { material: "Cuir box poli", sizes: ["36", "37", "38", "39", "40", "41"] }),
  P("s-sandales-creme", "Sandales Crème", "shoes", "c-terre", 210, "Crème", "#E9DCC6", "sandals", { material: "Cuir nappa", sizes: ["36", "37", "38", "39", "40", "41"] }),
  // bags
  P("g-cabas-cognac", "Cabas Cognac", "bag", "c-lumiere", 450, "Cognac", "#9A5B34", "tote", { material: "Cuir pleine fleur", sizes: ["Unique"] }),
  P("g-sac-epaule-creme", "Sac épaule Crème", "bag", "c-terre", 380, "Crème", "#EADFCB", "shoulder", { material: "Cuir grainé", sizes: ["Unique"] }),
  P("g-pochette-ciel", "Pochette Ciel", "bag", "c-brume", 240, "Ciel", "#B7CBDF", "clutch", { material: "Cuir lisse", sizes: ["Unique"] }),
  P("g-pochette-sauge", "Pochette Sauge", "bag", "c-lumiere", 240, "Sauge", "#A9B79B", "clutch", { material: "Cuir lisse", sizes: ["Unique"] }),
  // accessories
  P("a-chapeau-paille", "Chapeau de paille", "accessory", "c-lumiere", 140, "Paille", "#D9C49A", "hat", { material: "Paille naturelle tressée", sizes: ["S/M", "M/L"] }),
  P("a-foulard-azur", "Foulard en soie Azur", "accessory", "c-brume", 120, "Azur", "#9DB6CF", "scarf", { material: "Twill de soie", sizes: ["Unique"] }),
  P("a-lunettes-ecaille", "Lunettes Écaille", "accessory", "c-terre", 190, "Écaille", "#6B4A33", "sunglasses", { material: "Acétate, verres catégorie 3", sizes: ["Unique"] }),
];

const DESCRIPTIONS = {
  jacket: "Une pièce structurée mais souple, coupée pour se porter ouverte sur une silhouette fluide ou fermée comme une veste tailleur.",
  top: "Un essentiel à la main délicate, pensé pour se glisser sous une veste ou se suffire à lui-même.",
  bottom: "Une ligne longue et fluide qui allonge la silhouette et accompagne le mouvement.",
  shoes: "Montées à la main, confortables dès le premier jour et pensées pour durer.",
  bag: "Assez grand pour l'essentiel, assez léger pour le quotidien. Finitions bord-franc peintes à la main.",
  accessory: "Le détail qui signe la silhouette.",
};
const CARE = {
  jacket: "Nettoyage à sec recommandé. Repasser à température moyenne sur l'envers.",
  top: "Lavage à la main à 30 °C. Séchage à plat.",
  bottom: "Lavage délicat à 30 °C. Ne pas sécher en machine.",
  shoes: "Nourrir le cuir régulièrement avec une crème incolore.",
  bag: "Stocker dans sa housse en coton, à l'abri de la lumière.",
  accessory: "Ranger à plat, à l'abri de l'humidité.",
};

const products = productDefs.map((p, i) => {
  const main = write(`images/products/${p.id}.svg`, renderProduct({ category: p.category, kind: p.art, color: p.hex, label: p.name }));
  const detail = write(`images/products/${p.id}-detail.svg`, renderTexture({ color: p.hex, label: `Détail matière — ${p.name}` }));
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    collectionId: p.collectionId,
    price: p.price,
    description: DESCRIPTIONS[p.category],
    material: p.material ?? "",
    care: CARE[p.category],
    sizes: p.sizes ?? [],
    colors: [{ name: p.colorName, hex: p.hex }],
    images: [
      { src: main, alt: `${p.name}, présenté à plat sur fond crème` },
      { src: detail, alt: `Gros plan sur la matière : ${p.material ?? p.name}` },
    ],
    available: i % 9 !== 8,
    order: i,
    published: true,
  };
});
const byId = Object.fromEntries(productDefs.map((p) => [p.id, p]));

// ------------------------------------------------------------------------ looks
const lookDefs = [
  {
    id: "l-sand",
    slug: "sand-set",
    name: "The Sand Set",
    collectionId: "c-lumiere",
    accent: "#C9A27E",
    description: "Blazer en lin, caraco de soie et pantalon large : l'uniforme d'été, dans toutes les nuances du sable.",
    slots: {
      jacket: ["j-blazer-dune", "j-surchemise-sauge", "j-blazer-azur"],
      top: ["t-caraco-creme"],
      bottom: ["b-pantalon-dune", "b-jupe-ivoire"],
      shoes: ["s-mules-caramel"],
      bag: ["g-cabas-cognac", "g-pochette-sauge"],
      accessory: ["a-chapeau-paille"],
    },
  },
  {
    id: "l-sky",
    slug: "sky-set",
    name: "The Sky Set",
    collectionId: "c-brume",
    accent: "#8FA9C4",
    description: "Le bleu ciel à l'honneur : blazer en lin, maille légère et pantalon marine pour une allure nette.",
    slots: {
      jacket: ["j-blazer-azur", "j-trench-ivoire", "j-blazer-dune"],
      top: ["t-maille-ciel", "t-chemise-blanche"],
      bottom: ["b-pantalon-marine"],
      shoes: ["s-mocassins-noirs"],
      bag: ["g-pochette-ciel", "g-cabas-cognac"],
      accessory: ["a-foulard-azur"],
    },
  },
  {
    id: "l-terracotta",
    slug: "terracotta-set",
    name: "The Terracotta Set",
    collectionId: "c-terre",
    accent: "#C46F4E",
    description: "Daim terre, côtes brique et jupe midi : une silhouette solaire, pensée pour voyager.",
    slots: {
      jacket: ["j-veste-daim-terre", "j-surchemise-sable", "j-trench-ivoire"],
      top: ["t-debardeur-brique"],
      bottom: ["b-jupe-terracotta", "b-pantalon-dune"],
      shoes: ["s-sandales-creme"],
      bag: ["g-sac-epaule-creme", "g-cabas-cognac"],
      accessory: ["a-lunettes-ecaille"],
    },
  },
  {
    id: "l-sage",
    slug: "sage-set",
    name: "The Sage Set",
    collectionId: "c-lumiere",
    accent: "#9EAB8F",
    description: "Ton sur ton végétal : surchemise et pantalon fluide sauge, adoucis par la soie crème.",
    slots: {
      jacket: ["j-surchemise-sauge", "j-blazer-dune", "j-surchemise-sable"],
      top: ["t-pull-sauge", "t-caraco-creme"],
      bottom: ["b-pantalon-sauge"],
      shoes: ["s-mules-caramel"],
      bag: ["g-pochette-sauge", "g-sac-epaule-creme"],
      accessory: ["a-chapeau-paille"],
    },
  },
  {
    id: "l-ivory",
    slug: "ivory-set",
    name: "The Ivory Set",
    collectionId: "c-brume",
    accent: "#BFB3A0",
    description: "Trench ivoire et jupe satinée : l'élégance tranquille d'une journée de demi-saison.",
    slots: {
      jacket: ["j-trench-ivoire", "j-blazer-azur", "j-veste-daim-terre"],
      top: ["t-chemise-blanche"],
      bottom: ["b-jupe-ivoire", "b-pantalon-marine"],
      shoes: ["s-mocassins-noirs"],
      bag: ["g-pochette-ciel", "g-sac-epaule-creme"],
      accessory: ["a-foulard-azur"],
    },
  },
];

const ORDER = ["jacket", "top", "bottom", "shoes", "bag", "accessory"];

/** Cartesian product of every slot's options = every pre-composed photo. */
function combinations(slots) {
  return ORDER.filter((c) => slots[c]).reduce(
    (acc, cat) => acc.flatMap((sel) => slots[cat].map((pid) => ({ ...sel, [cat]: pid }))),
    [{}],
  );
}

const looks = lookDefs.map((l, li) => {
  const combos = combinations(l.slots);
  const variants = combos.map((selection, vi) => {
    const outfit = Object.fromEntries(
      Object.entries(selection).map(([cat, pid]) => [cat, { kind: byId[pid].art, color: byId[pid].hex }]),
    );
    const names = Object.values(selection).map((pid) => byId[pid].name.toLowerCase());
    const alt = `Mannequin portant ${names.slice(0, -1).join(", ")} et ${names.at(-1)}`;
    const src = write(
      `images/looks/${l.slug}/v${vi + 1}.svg`,
      renderLook({ accent: l.accent, outfit, hair: li % 2 ? "long" : "chignon", label: alt }),
    );
    return { id: `v${vi + 1}`, image: { src, alt }, selection };
  });
  return {
    id: l.id,
    slug: l.slug,
    name: l.name,
    collectionId: l.collectionId,
    description: l.description,
    accent: l.accent,
    slots: ORDER.filter((c) => l.slots[c]).map((category) => ({
      category,
      productIds: l.slots[category],
      defaultProductId: l.slots[category][0],
    })),
    variants,
    showTotal: true,
    order: li,
    published: true,
  };
});

// Collection covers: the first look of each collection on its accent.
for (const c of collections) {
  const look = looks.find((l) => l.collectionId === c.id);
  c.cover = { src: look.variants[0].image.src, alt: `${c.name} — ${look.name}` };
}

// ------------------------------------------------------------------- editorial
const drape = write(
  "images/editorial/atelier.svg",
  renderDrape({ colors: ["#D8C3A5", "#C9A27E", "#B8643F", "#EFE7DA"], label: "Drapé de lin et de soie dans l'atelier" }),
);
const drapeBlue = write(
  "images/editorial/brume.svg",
  renderDrape({ colors: ["#CBD9E6", "#8FA9C4", "#3E4A61", "#F1ECE3"], label: "Drapé de laine bleu brume" }),
);
const drapeSage = write(
  "images/editorial/sauge.svg",
  renderDrape({ colors: ["#BFC8AF", "#9EAB8F", "#C9A27E", "#F3EEE5"], label: "Drapé de lin sauge et sable" }),
);

const settings = {
  brand: { name: "Maison Soline", tagline: "Vêtements composés, pour durer.", currency: "EUR", locale: "fr-FR", shopEnabled: false },
  hero: {
    eyebrow: "Collection Printemps-Été 2026",
    title: "L'élégance se compose de détails.",
    subtitle: "Lumière de Sable : lin lavé, soie sablée et cuir caramel, pour des silhouettes qui se composent pièce par pièce.",
    image: { ...looks[0].variants[0].image },
    collectionId: "c-lumiere",
    lookId: "l-sand",
  },
  lookOfTheDayId: "l-sky",
  manifesto: {
    title: "Moins de pièces, mieux pensées.",
    text: "Maison Soline dessine des vêtements qui se répondent. Chaque collection est construite comme une garde-robe : des matières nobles, des coupes intemporelles et des couleurs qui s'accordent entre elles, d'une saison à l'autre.",
    values: [
      { title: "Matières nobles", text: "Lin lavé, soie, laine froide et cuirs tannés végétal, sélectionnés auprès d'ateliers européens." },
      { title: "Fabrication raisonnée", text: "Des séries courtes, produites au Portugal et en Italie, pour limiter les invendus." },
      { title: "Pièces qui durent", text: "Des coupes pensées pour traverser les saisons, et un service de retouche offert." },
    ],
    image: { src: drape, alt: "Drapé de lin et de soie dans l'atelier" },
  },
  about: {
    title: "Une maison de vêtements composés",
    intro:
      "Fondée en 2019 à Bordeaux, Maison Soline imagine des vestiaires plutôt que des pièces isolées. Notre conviction : une silhouette réussie est une affaire de proportions, de matières et de détails.",
    sections: [
      { title: "L'atelier", text: "Chaque pièce est dessinée dans notre atelier bordelais, puis prototypée et ajustée sur plusieurs morphologies avant d'être confiée à nos ateliers partenaires.", image: { src: drapeSage, alt: "Matières et échantillons de l'atelier" } },
      { title: "Les matières", text: "Nous travaillons avec des filatures certifiées et privilégions les fibres naturelles, traçables et durables : lin européen, soie, laine mérinos, coton biologique.", image: { src: drapeBlue, alt: "Échantillons de laine bleu brume" } },
      { title: "Le service", text: "Conseil de style, retouches offertes, réparation : nous accompagnons chaque pièce bien après son achat." },
    ],
  },
  contact: {
    email: "bonjour@maison-soline.example",
    phone: "+33 5 56 00 00 00",
    whatsapp: "33600000000",
    address: "12 rue des Remparts, 33000 Bordeaux",
    hours: "Du mardi au samedi, 10 h – 19 h",
  },
  socials: {
    instagram: "https://www.instagram.com/",
    pinterest: "https://www.pinterest.com/",
    facebook: "https://www.facebook.com/",
    tiktok: "",
  },
  faq: [
    { question: "Puis-je acheter les pièces en ligne ?", answer: "La boutique en ligne ouvrira prochainement. En attendant, vous pouvez réserver une pièce par WhatsApp ou par e-mail : nous la mettons de côté en boutique ou l'expédions après confirmation." },
    { question: "Comment choisir ma taille ?", answer: "Nos coupes sont plutôt amples. Chaque fiche produit précise les tailles disponibles ; notre équipe vous conseille volontiers par WhatsApp." },
    { question: "Les photos du lookbook sont-elles contractuelles ?", answer: "Les couleurs peuvent légèrement varier selon votre écran. N'hésitez pas à demander des photos complémentaires." },
    { question: "Proposez-vous des retouches ?", answer: "Oui, les retouches simples (ourlets, manches) sont offertes en boutique." },
    { question: "Où sont fabriqués vos vêtements ?", answer: "Nos pièces sont fabriquées au Portugal et en Italie, dans des ateliers partenaires que nous visitons chaque saison." },
  ],
  legal:
    "Éditeur du site : Maison Soline SAS, au capital de 10 000 €, RCS Bordeaux 000 000 000, 12 rue des Remparts, 33000 Bordeaux.\n\nDirectrice de la publication : [à compléter].\n\nHébergeur : [nom, adresse et téléphone de l'hébergeur à compléter].\n\nPropriété intellectuelle : l'ensemble des contenus (textes, photographies, illustrations, logos) est la propriété exclusive de Maison Soline, sauf mention contraire. Toute reproduction sans autorisation est interdite.",
  privacy:
    "Responsable du traitement : Maison Soline SAS.\n\nDonnées collectées : adresse e-mail (newsletter), nom, e-mail et message (formulaire de contact). Ces données servent uniquement à vous répondre et à vous envoyer nos actualités si vous l'avez demandé.\n\nDurée de conservation : 3 ans à compter du dernier contact.\n\nMesure d'audience : uniquement après votre consentement, via un outil respectueux de la vie privée, sans cookie publicitaire.\n\nFavoris : vos looks favoris sont enregistrés uniquement dans votre navigateur (stockage local) et ne nous sont pas transmis.\n\nVos droits : accès, rectification, effacement, opposition. Écrivez-nous à l'adresse indiquée sur la page Contact. Vous pouvez également saisir la CNIL.",
};

const content = { version: 1, settings, collections, looks, products };
fs.mkdirSync(path.join(root, "data"), { recursive: true });
fs.writeFileSync(path.join(root, "data/content.json"), JSON.stringify(content, null, 2) + "\n");
console.log(
  `Seeded ${collections.length} collections, ${looks.length} looks (${looks.reduce((n, l) => n + l.variants.length, 0)} variants), ${products.length} products.`,
);

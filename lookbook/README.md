# Maison Soline — Fashion Lookbook Experience

Site vitrine premium avec **lookbook interactif** : un mannequin au centre, les pièces du look autour,
le visiteur change une pièce et la photo du mannequin se met à jour avec une transition fondue.

> Application autonome (Next.js 16) placée dans `lookbook/`. Elle a sa propre chaîne d'outils et
> n'interagit pas avec le reste du dépôt.

## Démarrage

```bash
cd lookbook
npm install
cp .env.example .env.local      # puis renseigner SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run dev                     # http://localhost:3000 — back-office : /admin
```

| Script | Rôle |
| --- | --- |
| `npm run build` / `npm start` | Build et serveur de production |
| `npm test` | Tests unitaires (variantes du lookbook, filtres, recherche, sessions, intégrité du contenu) |
| `npm run typecheck` / `npm run lint` | Vérifications statiques |
| `npm run seed` | **Réinitialise** `data/content.json` et régénère les illustrations de démonstration |
| `npm run admin:reset-password -- "nouveau-mdp"` | Mot de passe administrateur oublié |

## Architecture

```
src/
  app/
    (site)/                 pages publiques (header, footer, WhatsApp)
      page.tsx              accueil : hero, look du jour, collections, manifeste, newsletter
      lookbook/[slug]/      lookbook interactif (?v=<variante> = composition partageable)
      collections/[slug]/   liste filtrable + détail d'une collection
      products/[slug]/      catalogue filtrable + fiche produit
      about, contact, faq, legal, privacy, favorites, search
    admin/                  back-office (login + (panel) protégé)
    media/[file]/           images téléversées depuis le back-office
    sitemap.ts, robots.ts, opengraph-image.tsx
  components/
    lookbook/               Lookbook (état), LookStage (fondu/swipe), GarmentSlot, LookSwitcher, actions
    home/ collections/ products/ forms/ layout/ ui/ seo/ admin/
  lib/
    content/schema.ts       modèle de données (zod) — source de vérité unique
    content/store.ts        dépôt de contenu (JSON validé, écriture atomique)
    content/selectors.ts    sélecteurs purs : publication, filtres, recherche, totaux
    lookbook/variants.ts    choix de la photo précomposée correspondant à la tenue
    actions/                Server Actions publiques (newsletter, contact) et admin
    auth/                   sessions signées HMAC, mots de passe scrypt, garde admin
  proxy.ts                  barrière optimiste sur /admin (Next 16 : ex-middleware)
data/content.json           contenu du site (collections, looks, produits, pages)
data/runtime/               (ignoré par git) compte admin, newsletter, messages, uploads
```

### Modèle de données

- **Collection** : nom, slug, saison, année, accroche, textes, couverture, couleur d'accent, styles, ordre, publication.
- **Produit** : catégorie (`jacket`, `top`, `bottom`, `shoes`, `bag`, `accessory`), collection, prix, matière,
  entretien, tailles, couleurs, galerie, disponibilité, ordre, publication.
- **Look** : collection, description, accent, **emplacements** (catégorie → produits proposés + produit par défaut)
  et **variantes** : chaque variante est une *photo précomposée* associée aux produits exacts portés par le mannequin.
- **Réglages** : marque, hero, look du jour, manifeste, page À propos, contact, réseaux sociaux, FAQ, textes légaux.

### Changement de tenue (MVP : images précomposées)

Quand le visiteur choisit une pièce, `findBestVariant` cherche la photo qui la montre **et** qui garde le plus
possible des autres pièces. L'interface adopte ensuite la composition de cette photo : les vignettes décrivent
toujours exactement ce que montre l'image. Toutes les combinaisons n'ont donc pas besoin d'être photographiées ;
l'éditeur de look affiche le taux de couverture. Une évolution vers des calques ou l'essayage virtuel ne
toucherait que ce module et `LookStage`.

## Contenu de démonstration

Les visuels de `public/images` sont des **illustrations SVG générées** (`scripts/lib/illustrations.mjs`) qui
remplacent provisoirement les photos : 5 looks × 12 compositions, 26 produits, 3 collections.
Pour passer aux vraies photos, téléversez-les depuis le back-office (JPEG/PNG/WebP/AVIF, converties
automatiquement en AVIF/WebP par `next/image`) : format portrait 3:4, même cadrage et même fond pour toutes
les variantes d'un look, afin que la transition reste fluide.

## Back-office (`/admin`)

- Collections, looks, produits : création, modification, suppression (bloquée si l'élément est utilisé),
  ordre d'affichage, publication / dépublication, images (téléversement ou URL).
- Éditeur de look : produits par emplacement, produit par défaut, photos précomposées et leur composition.
- Pages & réglages : textes, bannières, contact, WhatsApp, réseaux sociaux, FAQ, mentions légales, mot de passe.
- Tableau de bord : messages du formulaire de contact et inscrits à la newsletter.

Sécurité : cookie de session `httpOnly` signé (HMAC-SHA256, 8 h), mot de passe haché (scrypt), changement de mot
de passe = révocation des sessions, `requireAdmin()` dans chaque Server Action, limitation des tentatives de
connexion, validation zod de toutes les écritures, détection du vrai type des fichiers téléversés,
en-têtes de sécurité, honeypot + délai minimal + limitation de débit sur les formulaires publics.

## Déploiement

Le stockage MVP écrit sur disque (`data/`) : déployez sur un hôte Node avec disque persistant
(VPS, Railway, Render, Fly.io…) et sauvegardez `data/` régulièrement. Sur Vercel (système de fichiers en
lecture seule), remplacez `lib/content/store.ts` et `lib/inbox.ts` par un adaptateur CMS (Sanity, Strapi,
Shopify) ou base de données : ce sont les deux seuls points d'accès au stockage.

Variables : voir `.env.example` (`NEXT_PUBLIC_SITE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
`NEXT_PUBLIC_PLAUSIBLE_DOMAIN` optionnel, `IMAGE_REMOTE_HOSTS` pour un CDN d'images).

## Couverture du cahier des charges (MVP)

Inclus : accueil premium, header/footer, lookbook interactif (changement de pièce et de look, transitions,
swipe, clavier, URL partageable), collections avec filtres (saison, année, style, type de vêtement),
catalogue avec filtres (catégorie, collection, couleur, taille, prix), fiches produit, favoris locaux,
partage (WhatsApp, Facebook, Pinterest, lien), recherche, contact et WhatsApp prérempli, newsletter,
back-office, SEO (métadonnées, Open Graph, sitemap, robots, JSON-LD), accessibilité (navigation clavier,
`prefers-reduced-motion`, textes alternatifs, contrastes AA), mesure d'audience après consentement.

À prévoir ensuite : photos réelles, panier/paiement (Shopify Storefront API ; l'interrupteur « boutique » est
déjà dans les réglages), envoi d'e-mails (newsletter et réinitialisation de mot de passe par e-mail),
multilingue.

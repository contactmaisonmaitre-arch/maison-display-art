# Écran TV Maison Maitre

Affichage en boutique (1920×1080), React + Vite, hébergé par Lovable
(`maison-display-art.lovable.app`). Le module caisse (`/caisse`) vit dans le même repo.

## Comment la TV se met à jour

| Contenu | Source | Fréquence |
|---|---|---|
| Événements à Dole (à venir uniquement) | `scripts/fetch-dole-events.mjs` | chaque jour |
| Produits + prix | catalogue public maisonmaitre.com | chaque jour (`daily-shop.yml`) |
| Note + avis Google | API Google Places (clé requise) | chaque jour |
| Photos Instagram | API Instagram (jeton requis) | chaque jour |
| Météo, lever/coucher du soleil | open-meteo.com | toutes les 10 min, en direct |
| Qualité de l'air, pollens | air-quality-api.open-meteo.com | toutes les 30 min, en direct |
| Vacances scolaires (zone A) + « Ce jour-là » (Wikipédia, filtré) | `scripts/fetch-infos.mjs` | chaque jour |
| Marchés, jours fériés, changement d'heure, lune, horoscope | calculés dans l'app (`src/data/dole-pratique.ts`, `horoscope.ts`) | — |

**Important :** la TV lit ses données (`public/data/*.json`) **directement sur
GitHub** (`raw.githubusercontent.com`), pas dans le site publié par Lovable.
Avant, Lovable ne republiant pas tout seul, la TV restait figée sur les
données du jour de publication. Maintenant, tout commit sur `main`
est visible sur la TV en moins de 30 min, **sans republier Lovable**.

Il faut republier sur Lovable uniquement quand le **code** change (nouvelle
scène, nouveau design). La TV se recharge seule chaque nuit à 4h30.

## Noël et feu de cheminée

- **Feu de cheminée** : vraie vidéo, version légère `videos/cheminee-720.mp4`
  (720p, 20 s qui bouclent sans raccord, 3,4 Mo au lieu de 15 Mo). Dans
  playlist.json → interlude, `every` règle la fréquence (3 = toutes les 3 scènes).
- **Slides photo** : `public/data/slides.json` (scène `edito`, 4 mises en page :
  split, full, trio, chiffre). Aperçu : `?scene=edito&slide=ID&pause&noel`.
- **Noël** : `public/data/noel.json` (dates, recettes, théière de Noël, conseils du
  barista, photo d'ouverture). Pendant ses dates : rubans tartan, scènes `grain`, `noel-menu`, `conseil`. Aperçu hors dates : `&noel`.

## Infos pour les Dolois et les touristes

- **Bandeau du haut** : une info pratique toutes les 7 s (météo, marché ouvert,
  pluie, soleil, air/pollen, événement du jour, vacances, jour férié,
  changement d'heure, lune). Les infos importantes passent en premier.
- **Aujourd'hui à Dole**, **Dole à pied** (FR/EN), **L'horoscope du café**
  (6 signes par passage), **Ce jour-là** (saute si pas de données du jour).

## La carte interactive

- **Selon l'heure** : `moments` dans `carte.json` (matin → Café & Miam,
  après-midi → Glacé & Au chaud, fin de journée → Glouglou). La section du
  moment est encadrée « En ce moment » et nourrit la scène « vedette ».
- **Scène vedette** : une boisson en grand à chaque passage (`vedette: true`,
  phrase `pitch`, photo `image` facultative). Jamais une boisson épuisée.
- **Pastilles** : `tags` → `nouveau`, `coeur`, `vegetal` (100 % végétal), `glace`.
- **Carte mobile** : `/carte` (QR code sur la TV). Allergènes affichés si le
  champ `allergenes` est renseigné pour la boisson.
- **Épuisé en un clic** : `/carte/equipe` sur le téléphone de l'équipe.
  À la première ouverture, coller un jeton GitHub : github.com → Settings →
  Developer settings → Fine-grained tokens → Generate, dépôt
  `maison-display-art` uniquement, permission « Contents : Read and write ».
  La TV et la carte mobile suivent en ~2 minutes.

## Modifier le contenu sans coder

Sur github.com → dossier `public/data/` → ouvrir le fichier → crayon ✏️ →
« Commit changes ». Chaque fichier a une ligne `_aide` qui explique ses champs.

- `carte.json` — la carte des boissons, les moments, les vedettes et les éphémères (avec dates).
- `dispo.json` — boissons épuisées (géré par `/carte/equipe`).
- `playlist.json` — ordre, durée et dates de passage des scènes.
- `annonces.json` — annonces datées (événements, fermetures, nouveautés).
- `coups-de-coeur.json` — thé et café mis en avant, produits exclus, notes.

Aperçu d'une scène : ajouter `?scene=carte&pause` à l'adresse de la TV.

## Brancher les avis Google (5 min, gratuit dans les quotas)

1. console.cloud.google.com → créer un projet → activer **Places API (New)**.
2. Identifiants → Créer une clé API (la restreindre à Places API).
3. GitHub → repo → Settings → Secrets and variables → Actions →
   New repository secret : `GOOGLE_PLACES_API_KEY`.
4. Actions → « Refresh boutique » → Run workflow.

Sans clé : la TV affiche la vraie note relevée à la main (4,8 · 341 avis au
23/09/2026) et trois vrais avis. Aucun avis inventé.

## Brancher Instagram

Compte Instagram professionnel requis. Créer une app sur developers.facebook.com
(produit « Instagram API with Instagram Login »), générer un jeton longue durée,
puis secret GitHub `IG_ACCESS_TOKEN`. Le jeton dure 60 jours : pour qu'il se
prolonge tout seul, ajouter aussi un secret `GH_PAT` (jeton GitHub avec droit
« Secrets: write » sur ce repo). Une publication avec `#notv` dans la légende
n'apparaît pas sur la TV. Sans jeton : les 25 photos choisies à la main.

## Vidéos, feu de cheminée et Club (oct. 2026)

- **Test de la télé** : ouvrir `maison-display-art.lovable.app/test-video.html`
  sur la TV. Pastilles vertes/rouges pour chaque format, verdict en haut au
  bout de 15 s (vidéo depuis le site vs depuis GitHub, photos, GIF).
- **Les vidéos sont servies par le site publié** (`public/videos/`), pas
  par GitHub : raw.githubusercontent.com ne les sert pas comme de vraies
  vidéos. Ajouter ou changer une vidéo = republier sur Lovable.
- **Préparer une vidéo** : `scripts/convert-video.sh <fichier> <nom>`
  → MP4 H.264 1080p sans son + image fixe .webp dans `public/videos/`.
- **Scène vidéo** : dans `playlist.json`,
  `{ "type": "video", "seconds": 15, "src": "/videos/nom.mp4", "poster": "/videos/nom.webp" }`.
  Si la vidéo ne démarre pas en 4 s, l'image fixe reste : jamais d'écran noir.
- **Feu de cheminée** : `playlist.json` → `interlude` (du 15/10 au 15/03,
  6 s, entre chaque scène). `"enabled": false` pour le couper. La vidéo est
  `public/videos/cheminee.mp4` ; sans elle, des braises en CSS s'affichent.
- **Club** : scène `club` à partir du 4/11/2026, textes et niveaux dans
  `public/data/club.json` (noms, seuils, rendu de carte : creme, or,
  platine, bronze, noir). Annonce « le Club » du 4 au 30/11 dans `annonces.json`.
- Aperçus : `?scene=club&pause`, `?scene=cheminee&pause`, `?scene=video&pause`.

## Pub Evie Theory (scène `evie-theory`)

Cheffe privée à domicile : 6 écrans, 78 s, un seul QR code vers evietheory.com/particuliers.
Textes et prix dans `src/components/signage/scenes/EvieTheoryScene.tsx` (à garder d'accord avec son site),
photos dans `public/evie-theory/`. Aperçu : `?scene=evie-theory&pause&step=1` (1 à 6).
Ses écrans passent un par un, dispersés entre les autres scènes : clé `pubEclatee` de `public/data/playlist.json`
(durées, nombre de passages, `"enabled": false` pour couper).

## Dev

```bash
npm install
npm run dev      # données locales de public/data
npm test
```

## Plan animé de Dole (scène `plan`)

Plan dessiné de la vieille ville (données © les contributeurs OpenStreetMap, rendu en une image : `public/plan/plan-dole.webp`).
La caméra part de la vue d'ensemble, zoome sur la boutique (écusson MM), puis sur la Collégiale, la maison natale de Pasteur et les Halles avec le trajet à pied en pointillés, et finit sur tous les trajets (~39 s).
Les lieux et textes sont dans `src/components/signage/scenes/PlanScene.tsx`. Pour couper la scène : `"enabled": false` sur l'entrée `plan` de `public/data/playlist.json`.

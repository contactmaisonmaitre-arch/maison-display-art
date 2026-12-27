import type { InterludeEntry, PlaylistEntry, Scene } from "@/types/signage";
import { COFFEE_ANECDOTES } from "@/data/anecdotes";
import { GOOD_NEWS_OF_THE_DAY } from "@/data/good-news";

// Utilitaire : ordre aléatoire stable pour cette session/page
const shuffled = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Index aléatoires d'anecdotes café / bonnes nouvelles (renouvelés à chaque chargement)
const ANECDOTE_ORDER = shuffled(COFFEE_ANECDOTES.map((_, i) => i));
const NEWS_ORDER = shuffled(GOOD_NEWS_OF_THE_DAY.map((_, i) => i));

/**
 * Programmation par défaut — utilisée si public/data/playlist.json est
 * injoignable. La version « vivante » est dans public/data/playlist.json
 * (modifiable sur GitHub sans republier Lovable).
 */
export const DEFAULT_PLAYLIST: PlaylistEntry[] = [
  { type: "grain", seconds: 16, from: "2026-11-17", until: "2027-01-04" },
  { type: "café", seconds: 12 },
  { type: "noel-menu", seconds: 24, from: "2026-11-17", until: "2027-01-04" },
  { type: "conseil", seconds: 16, from: "2026-11-17", until: "2027-01-04" },
  { type: "chatperche-maison", seconds: 16, until: "2026-09-27" },
  { type: "aujourdhui", seconds: 18 },
  { type: "carte", seconds: 20 },
  { type: "chatperche-produits", seconds: 18, until: "2026-09-27" },
  { type: "review", seconds: 18 },
  { type: "horoscope", seconds: 30 },
  { type: "instagram", seconds: 25 },
  { type: "dole", seconds: 15 },
  { type: "ephemeres", seconds: 16 },
  { type: "produits", seconds: 16 },
  { type: "nouveautes", seconds: 18 },
  { type: "thedesmaitre", seconds: 30 },
  { type: "chat-heureux", seconds: 16 },
  { type: "chatperche-program", seconds: 14, until: "2026-09-27" },
  { type: "dole-a-pied", seconds: 20 },
  { type: "ephemeride", seconds: 18 },
  { type: "anecdote", seconds: 14 },
  { type: "annonce", seconds: 14 },
  { type: "club", seconds: 30, from: "2026-11-04" },
  { type: "evie-theory", seconds: 78 },
];

/**
 * Vidéo du feu de cheminée (servie par le site publié, pas par GitHub).
 * Version légère : 720p, 25 i/s, 20 s qui bouclent sans raccord visible, 3,4 Mo
 * (l'ancienne faisait 15 Mo en 1080p et faisait ramer le Fire TV Stick).
 */
export const CHEMINEE_SRC = "/videos/cheminee-720.mp4";
export const CHEMINEE_POSTER = "/videos/cheminee.webp";

/** Interlude par défaut : le feu entre chaque scène, l'automne et l'hiver. */
export const DEFAULT_INTERLUDE: InterludeEntry = {
  type: "cheminee",
  seconds: 30,
  from: "2026-10-15",
  until: "2027-03-15",
};

/** "2026-09-27" → comparable avec la date du jour (heure de Paris). */
const todayIso = (now: Date) =>
  now.toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }); // AAAA-MM-JJ

/** Contenus dont dépend l'affichage de certaines scènes. */
export interface SceneContext {
  annonceCount: number;
  ephemeres: boolean;
  /** Éphémérides du jour disponibles (sinon la scène « Ce jour-là » saute). */
  ephemeride?: boolean;
}

export const isEntryActive = (e: PlaylistEntry, now: Date, ctx: SceneContext) => {
  if (e.enabled === false) return false;
  const today = todayIso(now);
  if (e.from && today < e.from) return false;
  if (e.until && today > e.until) return false;
  if (e.days?.length) {
    // Jour de la semaine à Paris (midi pour éviter tout effet de fuseau).
    const day = new Date(`${today}T12:00:00`).getDay();
    if (!e.days.includes(day)) return false;
  }
  if (e.type === "annonce" && ctx.annonceCount === 0) return false;
  if (e.type === "ephemeres" && !ctx.ephemeres) return false;
  if (e.type === "ephemeride" && ctx.ephemeride === false) return false;
  return true;
};

/**
 * Construit la liste des scènes du jour : filtre par dates/jours, et donne à
 * chaque occurrence d'un même type un contenu différent (produit, anecdote…).
 */
export const buildScenes = (
  playlist: PlaylistEntry[],
  now: Date,
  ctx: SceneContext = { annonceCount: 0, ephemeres: true },
  interlude: InterludeEntry | null = null,
): Scene[] => {
  const seen: Partial<Record<string, number>> = {};
  const scenes = playlist
    .filter((e) => isEntryActive(e, now, ctx))
    .map((e): Scene => {
      const n = (seen[e.type] = (seen[e.type] ?? -1) + 1);
      const scene: Scene = { type: e.type, duration: Math.max(4, e.seconds) * 1000 };
      if (e.src) scene.src = e.src;
      if (e.poster) scene.poster = e.poster;
      if (e.slide) scene.slide = e.slide;
      if (e.page) scene.page = e.page;
      switch (e.type) {
        case "instagram":
          scene.reelIndex = n;
          break;
        case "produits":
          scene.productOffset = n * 3;
          break;
        case "anecdote":
          scene.anecdoteIndex = ANECDOTE_ORDER[n % ANECDOTE_ORDER.length] ?? 0;
          break;
        case "goodnews":
          scene.newsOffset = NEWS_ORDER[n % NEWS_ORDER.length] ?? 0;
          break;
        case "annonce":
          scene.annonceIndex = n;
          break;
        case "conseil":
          scene.conseilIndex = n;
          break;
        case "vedette":
          scene.vedetteIndex = n;
          break;
        case "horoscope":
          scene.page = n;
          break;
      }
      return scene;
    });
  const base = scenes.length > 0 ? scenes : [{ type: "café", duration: 15000 } as Scene];
  return insertInterludes(base, interlude, now, ctx);
};

/**
 * Glisse l'interlude (feu de cheminée) après chaque scène. Jamais deux
 * interludes à la suite, ni à côté d'une scène du même type déjà présente
 * dans la liste (la boucle repart au début : on regarde aussi la première).
 */
export const insertInterludes = (
  scenes: Scene[],
  interlude: InterludeEntry | null | undefined,
  now: Date,
  ctx: SceneContext,
): Scene[] => {
  if (!interlude || !isEntryActive(interlude, now, ctx) || scenes.length < 2) return scenes;
  const make = (): Scene => ({
    type: interlude.type,
    duration: Math.max(3, interlude.seconds) * 1000,
    interlude: true,
    ...(interlude.src ? { src: interlude.src } : {}),
    ...(interlude.poster ? { poster: interlude.poster } : {}),
  });
  const out: Scene[] = [];
  // every : le feu toutes les N scènes (1 = après chaque scène, comportement d'origine).
  const every = Math.max(1, Math.round(interlude.every ?? 1));
  // Les écrans de pub dispersés ne comptent pas : le feu garde son rythme.
  let n = 0;
  scenes.forEach((s, i) => {
    out.push(s);
    if (s.type === "evie-theory" && s.page) return;
    n += 1;
    const next = scenes[(i + 1) % scenes.length];
    if (n % every !== 0) return;
    if (s.type !== interlude.type && next.type !== interlude.type) out.push(make());
  });
  return out;
};

/** Une pub en plusieurs écrans, dispersés un par un dans tout le programme. */
export interface PubEclatee {
  type: PlaylistEntry["type"];
  enabled?: boolean;
  /** Durée de chaque écran, en secondes, dans l'ordre. */
  ecrans: number[];
  /** Nombre de fois où la série complète passe par tour. */
  passages?: number;
}

/**
 * Répartit les écrans d'une pub à intervalles réguliers entre les scènes du
 * jour (déjà filtrées par date) : jamais deux à la suite s'il y a assez de scènes.
 * Clé « pubEclatee » de playlist.json.
 */
export const repartirPub = (scenes: PlaylistEntry[], pub?: PubEclatee | null): PlaylistEntry[] => {
  if (!pub || pub.enabled === false || !pub.ecrans?.length) return scenes;
  const pages = Array.from({ length: Math.max(1, pub.passages ?? 1) }).flatMap(() =>
    pub.ecrans.map((seconds, i): PlaylistEntry => ({ type: pub.type, seconds, page: i + 1 })),
  );
  const pas = scenes.length / pages.length;
  const out: PlaylistEntry[] = [];
  let k = 0;
  scenes.forEach((s, i) => {
    out.push(s);
    while (k < pages.length && i + 1 >= (k + 0.5) * pas) out.push(pages[k++]);
  });
  return [...out, ...pages.slice(k)];
};

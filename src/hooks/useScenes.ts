import { useMemo } from "react";
import type { InterludeEntry, PlaylistEntry, Scene } from "@/types/signage";
import { DEFAULT_INTERLUDE, DEFAULT_PLAYLIST, buildScenes, isEntryActive, repartirPub, type PubEclatee } from "@/data/scenes";
import { useRemoteJson } from "./useRemoteJson";
import { useToday } from "./useToday";
import { useAnnonces } from "./useAnnonces";
import { ephemeresActive, type CarteJson } from "@/data/carte";
import { useInfos } from "./useInfos";

interface PlaylistJson {
  scenes: PlaylistEntry[];
  /** Pub en plusieurs écrans, dispersés un par un entre les scènes. */
  pubEclatee?: PubEclatee | null;
  /** Feu de cheminée entre les scènes. Absent = interlude par défaut. */
  interlude?: InterludeEntry | null;
}

/**
 * Scènes du jour : programmation de public/data/playlist.json (ou celle par
 * défaut), filtrée selon la date. Recalculée à minuit et quand le fichier
 * change sur GitHub.
 */
export const useScenes = (): Scene[] => {
  const json = useRemoteJson<PlaylistJson>("data/playlist.json", 15 * 60 * 1000);
  const today = useToday();
  const annonces = useAnnonces();
  const carte = useRemoteJson<CarteJson>("data/carte.json", 30 * 60 * 1000);
  // Tant que la carte n'est pas chargée, on suppose les éphémères actifs.
  const eph = carte ? ephemeresActive(carte) : true;
  const infos = useInfos();
  const todayIso = today.toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" });
  const ephemeride = infos ? infos.ephemerides?.date === todayIso && (infos.ephemerides.events.length > 0) : false;
  const playlist = json?.scenes?.length ? json.scenes : DEFAULT_PLAYLIST;
  const interlude = json && "interlude" in json ? json.interlude ?? null : DEFAULT_INTERLUDE;
  const pub = json?.pubEclatee;
  const key = JSON.stringify([playlist, interlude, pub]);
  // Aperçu : ?scene=club montre la scène même hors de ses dates (ex. avant son lancement).
  const wanted = new URLSearchParams(window.location.search).get("scene");
  // Aperçu d'une slide « edito » précise : ?scene=edito&slide=bienvenue
  const wantedSlide = new URLSearchParams(window.location.search).get("slide");
  return useMemo(() => {
    if (wanted === "edito" && wantedSlide) {
      return [{ type: "edito" as const, duration: 20_000, slide: wantedSlide }];
    }
    const ctx = { annonceCount: annonces.length, ephemeres: eph, ephemeride };
    const scenes = buildScenes(repartirPub(playlist.filter((e) => isEntryActive(e, today, ctx)), pub), today, ctx, interlude);
    const entry = wanted && !scenes.some((s) => s.type === wanted) ? playlist.find((e) => e.type === wanted) : undefined;
    return entry ? [...scenes, { type: entry.type, duration: Math.max(4, entry.seconds) * 1000 }] : scenes;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, today, annonces.length, eph, ephemeride, wanted, wantedSlide]);
};

import { describe, expect, it } from "vitest";
import { buildScenes, DEFAULT_PLAYLIST, isEntryActive, repartirPub } from "@/data/scenes";
import { selectProducts } from "@/hooks/useProducts";
import { ephemeresActive, type CarteJson } from "@/data/carte";
import { mapProduct, isTvEligible } from "../../scripts/lib/products-map.mjs";
import playlist from "../../public/data/playlist.json";
import carte from "../../public/data/carte.json";
import products from "../../public/data/products.json";
import coups from "../../public/data/coups-de-coeur.json";
import club from "../../public/data/club.json";
import { pickNouveautes } from "@/components/signage/scenes/NouveautesScene";
import { teasForPage } from "@/components/signage/scenes/TheDesMaitreScene";
import the from "../../public/data/the-des-maitre.json";

const at = (iso: string) => new Date(`${iso}T10:00:00+02:00`);
const ctx = { annonceCount: 1, ephemeres: true };

describe("programmation", () => {
  it("les scènes Chat Perché disparaissent après le 27/09/2026", () => {
    const before = buildScenes(DEFAULT_PLAYLIST, at("2026-09-26"), ctx).map((s) => s.type);
    const after = buildScenes(DEFAULT_PLAYLIST, at("2026-09-28"), ctx).map((s) => s.type);
    expect(before).toContain("chatperche-maison");
    expect(after).not.toContain("chatperche-maison");
  });

  it("pas de scène annonce / éphémères sans contenu", () => {
    const s = buildScenes(DEFAULT_PLAYLIST, at("2026-10-10"), { annonceCount: 0, ephemeres: false });
    expect(s.map((x) => x.type)).not.toContain("annonce");
    expect(s.map((x) => x.type)).not.toContain("ephemeres");
  });

  it("filtre par jour de la semaine", () => {
    const s = buildScenes([{ type: "anecdote", seconds: 10, days: [5, 6] }, { type: "café", seconds: 10 }], at("2026-09-23"), ctx);
    expect(s.map((x) => x.type)).toEqual(["café"]); // mercredi
  });

  it("chaque passage produits montre un produit différent", () => {
    const s = buildScenes(DEFAULT_PLAYLIST, at("2026-10-10"), ctx).filter((x) => x.type === "produits");
    expect(new Set(s.map((x) => x.productOffset)).size).toBe(s.length);
  });

  it("les 6 écrans d'Evie Theory sont dispersés, deux fois chacun, jamais deux à la suite", () => {
    for (const jour of ["2026-12-27", "2027-01-20"]) {
      const l = buildScenes(repartirPub((playlist.scenes as never[]).filter((e) => isEntryActive(e, at(jour), ctx)), playlist.pubEclatee as never), at(jour), ctx);
      const evie = l.filter((x) => x.type === "evie-theory");
      expect(evie.map((x) => x.page)).toEqual([1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6]);
      expect(l.some((x, i) => x.type === "evie-theory" && l[(i + 1) % l.length].type === "evie-theory")).toBe(false);
    }
  });

  it("playlist.json est valide", () => {
    const s = buildScenes(playlist.scenes as never, at("2026-10-10"), ctx);
    expect(s.length).toBeGreaterThan(10);
  });
});

describe("carte", () => {
  it("éphémères de Noël : les 3 recettes du menu de Noël", () => {
    expect(ephemeresActive(carte as CarteJson)).toBeTypeOf("boolean");
    const c = carte as CarteJson;
    expect(c.ephemeres?.items.length).toBe(3);
    expect(c.columns.flat().map((s) => s.title)).toEqual(["Café", "Au chaud", "Glacé", "Glouglou", "Miam"]);
  });
});

describe("produits", () => {
  it("coups de cœur trouvés dans le catalogue", () => {
    const sel = selectProducts(products as never, coups);
    expect(sel.featuredTea?.name).toMatch(/^Le Chat Heureux/);
    expect(sel.featuredCoffee?.name).toMatch(/^Altiplano/);
    expect(sel.pool.some((p) => p.name.startsWith("Aguacero"))).toBe(false); // exclu (remplacé par Ataco)
    expect(sel.pool.length).toBeGreaterThan(15);
  });

  it("mapProduct nettoie les titres Shopify", () => {
    const p = mapProduct({
      handle: "x",
      title: "Tomber dans les Poires - Infusion Pomme Poire Thé des Maitre - 100g",
      product_type: "Infusion",
      body_html: "<p>Une infusion pomme-poire, tendre.Deuxième phrase.</p>",
      images: [{ src: "https://cdn.shopify.com/a.png" }],
      variants: [{ title: "Default Title", price: "9.75", available: true }],
    });
    expect(p.name).toBe("Tomber dans les Poires");
    expect(p.cat).toBe("Infusion des Maitre · Pomme Poire");
    expect(p.price).toBe("9,75 € · 100 g");
    expect(p.notes).toBe("Une infusion pomme-poire, tendre.");
  });

  it("exclut les formats pro 1 kg", () => {
    expect(isTvEligible({ title: "Altiplano – 1 kg PRO", product_type: "café" })).toBe(false);
  });
});

import { eventDate } from "@/hooks/useDoleEvents";
describe("événements Dole", () => {
  it("lit la date dans le texte et repère le passé", () => {
    const now = new Date("2026-09-23T10:00:00+02:00");
    expect(eventDate({ emoji: "", title: "x", body: "Samedi 12 sept. à Dole · Musée." }, now)).toBe("2026-09-12");
    expect(eventDate({ emoji: "", title: "x", body: "Mardi 06 janv. à Dole." }, new Date("2026-12-20"))).toBe("2027-01-06");
  });
});

import { currentMoment, slug, vedettePool, allItems } from "@/data/carte";
describe("carte interactive", () => {
  const c = carte as CarteJson;
  it("slug stable", () => {
    expect(slug("Chaï latte")).toBe("chai-latte");
    expect(slug("Jus d'orange")).toBe("jus-d-orange");
  });
  it("moment selon l'heure de Paris", () => {
    expect(currentMoment(c, new Date("2026-10-10T09:00:00+02:00"))?.focus).toContain("Café");
    expect(currentMoment(c, new Date("2026-10-10T15:00:00+02:00"))?.focus).toContain("Glacé");
    expect(currentMoment(c, new Date("2026-10-10T18:00:00+02:00"))?.focus).toContain("Glouglou");
  });
  it("vedette : seulement avec photo, jamais une boisson épuisée", () => {
    const pool = vedettePool(c, ["tiramisu-latte"], new Date("2026-10-10T18:00:00+02:00"));
    expect(pool.every((i) => i.image)).toBe(true);
    expect(pool.map((i) => i.id)).not.toContain("tiramisu-latte");
  });
  it("tous les identifiants de boissons sont uniques", () => {
    const ids = allItems(c).map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

import { marketStatus, holidays, nextHoliday, moonPhase } from "@/data/dole-pratique";
import { SIGNES, horoscopeDuJour } from "@/data/horoscope";
describe("infos pratiques", () => {
  it("marché : jeudi matin ouvert, lundi → prochain mardi", () => {
    expect(marketStatus(new Date("2026-09-24T10:00:00+02:00"))?.open).toBe(true); // jeudi
    expect(marketStatus(new Date("2026-09-28T10:00:00+02:00"))?.text).toMatch(/demain/); // lundi → mardi
  });
  it("jours fériés 2027 : Pâques au 29 mars → lundi 29 mars", () => {
    const lp = holidays(2027).find((h) => h.name === "Lundi de Pâques")!;
    expect(lp.date.getMonth()).toBe(2);
    expect(lp.date.getDate()).toBe(29);
    expect(nextHoliday(new Date("2026-09-24T10:00:00+02:00")).name).toBe("Toussaint");
  });
  it("lune : pleine lune du 26/09/2026 (à ±1 j)", () => {
    expect(moonPhase(new Date("2026-09-26T20:00:00Z")).name).toMatch(/Pleine|gibbeuse/);
  });
  it("horoscope : 12 phrases différentes le même jour", () => {
    const p = SIGNES.map((_, i) => horoscopeDuJour(i, "2026-09-24", ["A"]).phrase);
    expect(new Set(p).size).toBe(12);
  });
});

describe("feu de cheminée entre les scènes", () => {
  const fire = { type: "cheminee" as const, seconds: 6, from: "2026-10-15", until: "2027-03-15" };
  const list = [
    { type: "café" as const, seconds: 10 },
    { type: "carte" as const, seconds: 10 },
    { type: "review" as const, seconds: 10 },
  ];

  it("glisse le feu après chaque scène pendant la période", () => {
    const s = buildScenes(list, at("2026-11-10"), ctx, fire).map((x) => x.type);
    expect(s).toEqual(["café", "cheminee", "carte", "cheminee", "review", "cheminee"]);
  });

  it("jamais deux feux à la suite, même avec un feu déjà dans la liste", () => {
    const s = buildScenes([...list, { type: "cheminee", seconds: 8 }], at("2026-11-10"), ctx, fire);
    const types = s.map((x) => x.type);
    for (let i = 0; i < types.length; i++) {
      expect(types[i] === "cheminee" && types[(i + 1) % types.length] === "cheminee").toBe(false);
    }
  });

  it("pas de feu hors période ni quand il est coupé", () => {
    expect(buildScenes(list, at("2026-06-10"), ctx, fire).map((x) => x.type)).not.toContain("cheminee");
    expect(buildScenes(list, at("2026-11-10"), ctx, { ...fire, enabled: false }).map((x) => x.type)).not.toContain("cheminee");
  });

  it("playlist.json : feu actif en novembre", () => {
    const p = playlist as unknown as { scenes: never; interlude: typeof fire };
    const s = buildScenes(p.scenes, at("2026-11-10"), ctx, p.interlude);
    expect(s.filter((x) => x.interlude).length).toBeGreaterThan(5);
  });
});

describe("Club", () => {
  it("la scène club n'apparaît qu'à partir du 4 novembre 2026", () => {
    const p = playlist as unknown as { scenes: never };
    expect(buildScenes(p.scenes, at("2026-11-03"), ctx).map((x) => x.type)).not.toContain("club");
    expect(buildScenes(p.scenes, at("2026-11-04"), ctx).map((x) => x.type)).toContain("club");
  });
});

describe("club", () => {
  it("niveaux du moins au plus prestigieux, seuils croissants, étapes renseignées", () => {
    expect(club.tiers.map((t) => t.name)).toEqual(["Bronze", "Gold", "Platine"]);
    const seuils = club.tiers.map((t) => t.threshold);
    expect(seuils).toEqual([...seuils].sort((a, b) => a - b));
    expect(club.steps.length).toBeGreaterThan(0);
    expect(club.footer).not.toMatch(/n'expire jamais/);
  });
});

describe("nouveautés", () => {
  it("les produits récents de la boutique, sans les boissons à emporter", () => {
    const sel = pickNouveautes(products.products as never, at("2026-10-27"));
    expect(sel.length).toBeGreaterThan(0);
    expect(sel.length).toBeLessThanOrEqual(4);
    expect(sel.every((p) => p.type !== "boisson à emporter" && p.img)).toBe(true);
    expect(sel.map((p) => p.name).some((n) => n.startsWith("Ataco"))).toBe(true);
  });
});

describe("thé des maitre", () => {
  it("coffret à 29,90 €, thés avec prix et image, défilement par 4 sans trou", () => {
    expect(the.coffret?.prix).toBe("29,90 €");
    expect(the.teas.every((t) => t.prix && t.img.startsWith("/the-des-maitre/"))).toBe(true);
    const vus = new Set([0, 1, 2, 3, 4].flatMap((p) => teasForPage(the.teas, p).map((t) => t.nom)));
    expect(vus.size).toBe(the.teas.length);
    expect(buildScenes((playlist as unknown as { scenes: never }).scenes, at("2026-10-28"), ctx).map((x) => x.type)).toContain("thedesmaitre");
  });
});

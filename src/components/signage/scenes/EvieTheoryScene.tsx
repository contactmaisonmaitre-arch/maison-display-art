import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { QrCode } from "../QrCode";
import { useToday } from "@/hooks/useToday";

/**
 * Pub « Evie Theory », cheffe privée à domicile (evietheory.com) : 6 écrans.
 * Un seul QR code, visible du début à la fin, puis en très grand sur le dernier.
 * Textes, prix, photos, couleurs et autocollants : repris de son site (version du 26/12/2026).
 * Aperçu d'un écran : ?scene=evie-theory&pause&step=3
 */
const URL_QR = "https://evietheory.com/particuliers";

// Charte du site evietheory.com
const WINE = "#640018";
const CREAM = "#FBF6EE";
const BEIGE = "#ECD8B2";
const BLUE = "#8ACAF1";
const SKY = "#E2F3FE";
const GREEN = "#B5CB8E";
const GOLD = "#DBBD81";
const ORANGE = "#EEB28E";
const PINK = "#F3ABAF";
const PEACH = "#F9D1BA";

const img = (n: string) => `/evie-theory/${n}.webp`;
const PHOTOS = ["assiette", "courge", "cuisine", "portrait", "hiver", "printemps", "ete", "automne", "diner", "fete", "atelier", "mealprep", "mascotte"];

/** Part de la durée totale donnée à chaque écran (le dernier reste plus longtemps, pour scanner). */
const WEIGHTS = [11, 12, 13, 14, 12, 16];
const TOTAL = WEIGHTS.reduce((a, b) => a + b, 0);

const TOP = 118; // barre du haut
const SIDE = 400; // colonne QR
const serif: CSSProperties = { fontFamily: "'Fraunces Evie', Georgia, serif", fontWeight: 600, letterSpacing: "-0.01em" };
const sans: CSSProperties = { fontFamily: "'Inter Evie', Arial, sans-serif" };
const rise = (d: number): CSSProperties => ({ animation: `mm-slide-up 0.9s ease-out ${d}s both` });
const pop = (d: number): CSSProperties => ({ animation: `mm-pop 0.8s ease-out ${d}s both` });

/** Nappe à carreaux du site. */
const vichy = (base: string, carreau: string, t = 44): CSSProperties => ({
  backgroundColor: base,
  backgroundImage: `repeating-linear-gradient(0deg, ${carreau} 0 ${t}px, transparent ${t}px ${t * 2}px), repeating-linear-gradient(90deg, ${carreau} 0 ${t}px, transparent ${t}px ${t * 2}px)`,
});
const NAPPE = vichy(BEIGE, "rgba(219,189,129,0.5)");
const NAPPE_BLEUE = vichy(BEIGE, "rgba(138,202,241,0.6)");

const Photo = ({ src, style, position = "50% 50%" }: { src: string; style?: CSSProperties; position?: string }) => (
  <div className="overflow-hidden" style={style}>
    <div
      className="h-full w-full"
      style={{ backgroundImage: `url(${img(src)})`, backgroundSize: "cover", backgroundPosition: position, animation: "mm-cave-kenburns 16s ease-out forwards" }}
    />
  </div>
);

const H = ({ children, size, color = WINE, delay = 0.2 }: { children: ReactNode; size: number; color?: string; delay?: number }) => (
  <h2 style={{ ...serif, fontSize: size, lineHeight: 1.08, color, ...rise(delay) }}>{children}</h2>
);

/** Petite ligne écrite à la main, au-dessus des titres. */
const Main = ({ children, color = WINE, size = 84 }: { children: ReactNode; color?: string; size?: number }) => (
  <div style={{ ...rise(0.1) }}>
    <div style={{ fontFamily: "'Sacramento Evie', cursive", fontSize: size, lineHeight: 1.1, color, transform: "rotate(-3deg)", transformOrigin: "left" }}>{children}</div>
  </div>
);

const Mention = ({ color = WINE }: { color?: string }) => (
  <p style={{ ...sans, fontSize: 19, color, marginTop: 26 }}>L'abus d'alcool est dangereux pour la santé, à consommer avec modération.</p>
);

// Autocollants du site.
const STICKERS = {
  tomate: (
    <>
      <path fill="#D8432F" d="M50 28c22-9 40 5 40 28 0 22-17 36-40 36S10 78 10 56c0-23 18-37 40-28z" />
      <path fill="#7C8F5E" d="M50 30c-6 9-14 12-22 10 4-5 8-9 14-11-6-1-10-4-13-8 8-2 14 0 19 5 0-6 1-11 5-16 4 5 4 10 2 16 6-4 12-5 19-3-3 5-8 7-13 8 6 2 10 6 12 11-9 1-17-3-23-12z" />
    </>
  ),
  carotte: (
    <>
      <path fill="#7C8F5E" d="M50 31C44 22 42 12 47 5c6 5 7 12 6 20 3-9 9-15 17-16 1 9-5 16-14 21 7-3 14-3 19 1-5 6-14 8-22 5z" />
      <path fill="#E8874A" d="M34 38c4-8 27-9 33 0 5 9-9 44-19 56-10-10-19-45-14-56z" />
      <path fill="none" d="M36 50h11M64 58H53M42 71h9" />
    </>
  ),
  citron: (
    <>
      <circle cx="50" cy="50" r="42" fill="#F2C43D" />
      <circle cx="50" cy="50" r="34" fill="#FBF0C4" strokeWidth="0" />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <path key={r} transform={`rotate(${r} 50 50)`} fill="#F6D45F" strokeWidth="1.6" d="M50 45c-6-7-11-15-12-22 7-5 17-5 24 0-1 7-6 15-12 22z" />
      ))}
    </>
  ),
  pois: (
    <>
      <path fill="#7C8F5E" d="M10 30c4-5 9-6 14-4 2 26 24 46 62 44 5 3 7 7 6 11-46 14-84-9-82-51z" />
      <path fill="#A9BF80" d="M22 32c25-3 58 12 66 38-38 3-62-13-66-38z" />
      <circle cx="37" cy="45" r="8" fill="#C6DB98" />
      <circle cx="52" cy="54" r="9" fill="#C6DB98" />
      <circle cx="69" cy="61" r="8" fill="#C6DB98" />
    </>
  ),
  champignon: (
    <>
      <path fill="#FBF0DC" d="M39 54h23c-1 12 1 22 6 31-10 8-26 8-36 0 5-9 8-19 7-31z" />
      <path fill="#C98B5B" d="M8 55c0-26 18-43 42-43s42 17 42 43c-12 8-72 8-84 0z" />
    </>
  ),
};
/** Contour crème découpé : la même forme en épais, posée dessous. */
const CONTOUR = {
  tomate: "M50 28c22-9 40 5 40 28 0 22-17 36-40 36S10 78 10 56c0-23 18-37 40-28zM50 30l-22 10 14-11-13-8 19 5 5-16 2 16 19-3-13 8 12 11z",
  carotte: "M50 31C44 22 42 12 47 5c6 5 7 12 6 20 3-9 9-15 17-16 1 9-5 16-14 21 7-3 14-3 19 1-5 6-14 8-22 5zM34 38c4-8 27-9 33 0 5 9-9 44-19 56-10-10-19-45-14-56z",
  citron: "M50 8a42 42 0 1 0 .1 0z",
  pois: "M10 30c4-5 9-6 14-4l64 44 4 11c-46 14-84-9-82-51zM22 32c25-3 58 12 66 38-38 3-62-13-66-38z",
  champignon: "M39 54h23c-1 12 1 22 6 31-10 8-26 8-36 0 5-9 8-19 7-31zM8 55c0-26 18-43 42-43s42 17 42 43c-12 8-72 8-84 0z",
};
const Sticker = ({ n, size = 150, r = 0, d = 1, style }: { n: keyof typeof STICKERS; size?: number; r?: number; d?: number; style: CSSProperties }) => (
  <div className="absolute" style={{ width: size, ...pop(d), ...style }}>
    <svg viewBox="-10 -10 120 120" style={{ transform: `rotate(${r}deg)`, display: "block" }} stroke={WINE} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d={CONTOUR[n]} fill={CREAM} stroke={CREAM} strokeWidth="14" />
      {STICKERS[n]}
    </svg>
  </div>
);

const Accroche = () => {
  const jour = useToday().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }).slice(5);
  const hiver = jour >= "12-01" || jour < "03-20";
  return (
    <div className="relative flex h-full items-center" style={{ background: BEIGE, padding: "0 0 0 90px" }}>
      <div style={{ width: 730 }}>
        <Main size={104}>{hiver ? "cet hiver" : "à la maison"}</Main>
        <div style={{ marginTop: 14 }}>
          <H size={86}>{hiver ? <>N’attendez pas les beaux jours pour vous offrir un moment à&nbsp;deux</> : <>Et si le resto venait chez&nbsp;vous&nbsp;?</>}</H>
        </div>
        <p style={{ ...sans, ...rise(0.9), marginTop: 40, fontSize: 36, lineHeight: 1.4, color: WINE }}>
          Je m’appelle Evie, je suis <b>cheffe privée à&nbsp;Dole</b>. Je viens cuisiner chez vous.
        </p>
      </div>
      <div className="absolute" style={{ right: 250, top: 60, ...pop(0.4) }}>
        <Photo src="assiette" style={{ width: 400, height: 534, borderRadius: 28, transform: "rotate(-4deg)" }} />
      </div>
      <div className="absolute" style={{ right: 50, bottom: 50, ...pop(0.9) }}>
        <Photo src="courge" style={{ width: 340, height: 454, borderRadius: 28, transform: "rotate(5deg)" }} />
      </div>
      <Sticker n="citron" r={12} size={140} d={1.6} style={{ right: 60, top: 70 }} />
      <Sticker n="carotte" r={-20} size={160} d={1.9} style={{ right: 420, bottom: 90 }} />
    </div>
  );
};

const PourTous = () => (
  <div className="h-full" style={{ ...NAPPE, padding: 60 }}>
    <div className="relative flex h-full items-center" style={{ background: PINK, borderRadius: 36, padding: "0 60px 0 740px" }}>
      <div className="absolute" style={{ left: 60, top: 90, ...pop(0.3) }}>
        <Photo src="cuisine" style={{ width: 370, height: 540, borderRadius: 26, transform: "rotate(-4deg)" }} position="35% 50%" />
      </div>
      <div className="absolute" style={{ left: 345, top: 190, ...pop(0.7) }}>
        <Photo src="portrait" style={{ width: 360, height: 520, borderRadius: 26, transform: "rotate(4deg)" }} position="60% 50%" />
      </div>
      <div>
        <Main size={78}>pour tout le monde</Main>
        <div style={{ marginTop: 8 }}>
          <H size={60}>Une cheffe privée, ce n’est pas que pour les grandes occasions</H>
        </div>
        <p style={{ ...sans, ...rise(1), marginTop: 30, fontSize: 31, lineHeight: 1.4, color: WINE }}>
          Un mardi soir à deux, un dimanche en famille, un anniversaire entre amis.
        </p>
        <p style={{ ...sans, ...rise(1.6), marginTop: 24, fontSize: 33, lineHeight: 1.35, fontWeight: 700, color: WINE }}>
          Je m’occupe de tout, à partir de 55&nbsp;€ par&nbsp;personne.
        </p>
        <Mention />
      </div>
      <Sticker n="pois" r={6} size={165} d={1.4} style={{ left: -45, bottom: 30 }} />
      <Sticker n="tomate" r={12} size={150} d={1.8} style={{ right: -35, top: -45 }} />
      <Sticker n="champignon" r={-6} size={140} d={2.1} style={{ left: 640, bottom: -40 }} />
    </div>
  </div>
);

const SAISONS = [
  { p: "hiver", t: "L’hiver", d: "Betteraves, courges et racines rôties", bg: BLUE },
  { p: "printemps", t: "Le printemps", d: "Petits pois, jeunes légumes et fleurs", bg: GREEN },
  { p: "ete", t: "L’été", d: "Tomates mûres et fruits rouges", bg: GOLD },
  { p: "automne", t: "L’automne", d: "Figues, raisins, noix et fromages", bg: ORANGE },
];
const Saisons = () => (
  <div className="flex h-full flex-col justify-center" style={{ background: SKY, padding: "0 60px 0 80px" }}>
    <H size={74}>Chaque saison raconte une histoire</H>
    <div className="flex" style={{ gap: 26, marginTop: 48 }}>
      {SAISONS.map((s, i) => (
        <div key={s.p} className="flex-1 overflow-hidden" style={{ background: s.bg, borderRadius: 28, color: WINE, ...pop(0.7 + i * 0.7) }}>
          <Photo src={s.p} style={{ height: 440 }} />
          <div style={{ padding: "26px 26px 30px" }}>
            <div style={{ ...serif, fontSize: 41, lineHeight: 1.1, whiteSpace: "nowrap" }}>{s.t}</div>
            <div style={{ ...sans, fontSize: 27, lineHeight: 1.35, marginTop: 12, minHeight: 74 }}>{s.d}</div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const OFFRES = [
  { p: "diner", t: "Dîner privé", q: "2 à 12 convives", prix: "55 €", u: "par personne" },
  { p: "fete", t: "Anniversaire, fête", q: "2 à 20 convives", prix: "85 €", u: "par personne" },
  { p: "atelier", t: "Atelier de cuisine", q: "1 à 8 personnes", prix: "105 €", u: "par personne" },
  { p: "mealprep", t: "Vos plats de la semaine", q: "1 à 4 personnes", prix: "180 €", u: "la semaine" },
];
const Offres = () => (
  <div className="flex h-full flex-col justify-center" style={{ background: PEACH, padding: "0 60px 0 80px" }}>
    <H size={68}>
      Dites-moi ce qui vous ferait plaisir,
      <br />
      je m’occupe du reste
    </H>
    <div className="flex" style={{ gap: 24, marginTop: 36 }}>
      {OFFRES.map((o, i) => (
        <div key={o.t} className="flex flex-1 flex-col overflow-hidden" style={{ background: CREAM, borderRadius: 28, ...pop(0.6 + i * 0.6) }}>
          <Photo src={o.p} style={{ height: 250 }} />
          <div style={{ padding: "22px 26px 26px", color: WINE }}>
            <div style={{ ...serif, fontSize: 36, lineHeight: 1.1, minHeight: 80 }}>{o.t}</div>
            <div style={{ ...sans, fontSize: 25, marginTop: 6 }}>{o.q}</div>
            <div style={{ ...sans, fontSize: 24, marginTop: 20 }}>à partir de</div>
            <div style={{ ...serif, fontSize: 70, lineHeight: 1.05 }}>{o.prix}</div>
            <div style={{ ...sans, fontSize: 24, marginTop: 4 }}>{o.u}</div>
          </div>
        </div>
      ))}
    </div>
    <p style={{ ...sans, ...rise(3.2), marginTop: 28, fontSize: 30, fontWeight: 600, color: WINE }}>Courses, cuisine, service et rangement compris.</p>
  </div>
);

const CARTES = [
  { prix: "105 €", t: "L’atelier", q: "Pour 1 personne", d: "Un cours de cuisine à domicile, ingrédients compris", bg: BLUE },
  { prix: "170 €", t: "Le dîner", q: "Pour 2 personnes", d: "Entrée, plat, dessert, cuisinés et servis à domicile", bg: GREEN },
  { prix: "375 €", t: "L’expérience", q: "Pour 2 personnes", d: "Un grand dîner façon tapas, avec 3 vins du Jura", bg: PINK },
];
const Cadeau = () => (
  <div className="h-full" style={{ ...NAPPE_BLEUE, padding: 60 }}>
    <div className="relative flex h-full flex-col justify-center" style={{ background: WINE, borderRadius: 36, padding: "0 56px" }}>
      <Main size={80} color={BEIGE}>la carte cadeau</Main>
      <H size={76} color={CREAM}>Offrir un moment à table</H>
      <div className="flex" style={{ gap: 26, marginTop: 40 }}>
        {CARTES.map((c, i) => (
          <div key={c.t} className="flex flex-1 flex-col justify-between" style={{ background: c.bg, color: WINE, borderRadius: 28, height: 390, padding: 32, ...pop(0.7 + i * 0.8) }}>
            <div>
              <div style={{ ...serif, fontSize: 48, lineHeight: 1.1 }}>{c.t}</div>
              <div style={{ ...sans, fontSize: 26, fontWeight: 700, marginTop: 10 }}>{c.q}</div>
              <div style={{ ...sans, fontSize: 26, lineHeight: 1.35, marginTop: 10 }}>{c.d}</div>
            </div>
            <div style={{ ...serif, fontSize: 82, lineHeight: 1 }}>{c.prix}</div>
          </div>
        ))}
      </div>
      <p style={{ ...sans, ...rise(3), marginTop: 34, fontSize: 30, lineHeight: 1.35, color: CREAM }}>Le cadeau se choisit ici, la date se décide plus tard. Valable 12 mois.</p>
      <Mention color="rgba(251,246,238,0.8)" />
      <Sticker n="citron" r={-10} size={160} d={1.8} style={{ right: -30, top: -40 }} />
    </div>
  </div>
);

/** Dernier écran, pleine largeur : le QR code en très grand. */
const Reserver = () => (
  <div className="h-full" style={{ ...NAPPE, padding: 50 }}>
    <div className="relative flex h-full items-center" style={{ background: CREAM, borderRadius: 40, padding: "0 70px 0 90px", gap: 70 }}>
      <div className="flex-1">
        <img src={img("mascotte")} alt="" style={{ height: 230, ...rise(0.1) }} />
        <H size={104}>
          Racontez-moi
          <br />
          vos envies
        </H>
        <p style={{ ...sans, ...rise(0.8), marginTop: 30, fontSize: 38, lineHeight: 1.4, color: WINE }}>
          Scannez, choisissez votre date.
          <br />
          Devis sous 48 h.
        </p>
        <p style={{ ...sans, ...rise(1.2), marginTop: 30, fontSize: 36, fontWeight: 700, color: WINE }}>
          evietheory.com
          <br />
          <span style={{ fontWeight: 400 }}>Instagram @evietheory</span>
        </p>
      </div>
      <div style={{ background: WINE, borderRadius: 40, padding: 34, ...pop(0.4) }}>
        <div className="overflow-hidden" style={{ borderRadius: 18 }}>
          <QrCode value={URL_QR} size={620} fg={WINE} bg="#FFFFFF" />
        </div>
        <div className="text-center" style={{ ...serif, marginTop: 22, fontSize: 44, color: CREAM }}>Réserver avec Evie</div>
      </div>
      <Sticker n="tomate" r={10} size={160} d={1.4} style={{ left: 740, top: 50 }} />
      <Sticker n="carotte" r={24} size={170} d={1.8} style={{ left: 830, bottom: 40 }} />
    </div>
  </div>
);

/** Colonne de droite, présente sur les 5 premiers écrans : on peut scanner à tout moment. */
const ColonneQr = () => (
  <div className="absolute right-0 flex flex-col items-center justify-center" style={{ top: TOP, bottom: 0, width: SIDE, background: CREAM, color: WINE, paddingRight: 24 }}>
    <img src={img("mascotte")} alt="" style={{ width: 250, animation: "mm-float 5s ease-in-out infinite" }} />
    <div style={{ ...serif, fontSize: 50, lineHeight: 1, marginTop: 10 }}>Evie Theory</div>
    <div className="text-center" style={{ ...sans, fontSize: 25, lineHeight: 1.3, marginTop: 12 }}>Cheffe privée à domicile</div>
    <div style={{ border: `8px solid ${WINE}`, borderRadius: 24, overflow: "hidden", marginTop: 28 }}>
      <QrCode value={URL_QR} size={300} fg={WINE} bg="#FFFFFF" />
    </div>
    <div className="text-center" style={{ ...sans, fontSize: 29, fontWeight: 700, lineHeight: 1.25, marginTop: 22 }}>
      Scannez pour
      <br />
      réserver
    </div>
    <div style={{ ...sans, fontSize: 25, marginTop: 12 }}>evietheory.com</div>
  </div>
);

const STEPS = [Accroche, PourTous, Saisons, Offres, Cadeau, Reserver];

export const EvieTheoryScene = ({ active = true, duration = 78_000, page }: { active?: boolean; duration?: number; page?: number }) => {
  // Écran imposé : par l'aperçu (?step=) ou par le programme (écrans dispersés).
  const forced = Number(new URLSearchParams(window.location.search).get("step")) || page || 0;
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);

  // Photos chargées dès le préchargement de la scène : pas de trou à l'écran.
  useEffect(() => {
    PHOTOS.forEach((p) => {
      new Image().src = img(p);
    });
  }, []);

  useEffect(() => {
    if (!active) return;
    setRun((r) => r + 1);
    setStep(0);
    if (forced) return;
    let t = 0;
    const ids = WEIGHTS.slice(0, -1).map((w, i) => {
      t += (w / TOTAL) * duration;
      return window.setTimeout(() => setStep(i + 1), t);
    });
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [active, duration, forced]);

  const current = forced ? Math.min(forced, STEPS.length) - 1 : step;
  const last = current === STEPS.length - 1;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: CREAM }}>
      {!last && <ColonneQr />}
      {/* L'écran précédent reste dessous pendant que le nouveau apparaît en fondu. */}
      {(forced ? [current] : [current - 1, current]).map((i) => {
        const Step = STEPS[i];
        if (!Step) return null;
        return (
          <div
            key={`${run}-${i}`}
            className="absolute left-0"
            style={{ top: TOP, bottom: 0, right: i === STEPS.length - 1 ? 0 : SIDE, animation: "mm-fade-in 0.7s ease-out both" }}
          >
            <Step />
          </div>
        );
      })}
    </div>
  );
};

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { QrCode } from "../QrCode";
import { useToday } from "@/hooks/useToday";

/**
 * Pub « Evie Theory », cheffe privée à domicile (evietheory.com) : 6 écrans.
 * Un seul QR code, visible du début à la fin, puis en très grand sur le dernier.
 * Textes, prix et photos : repris du site d'Evie (page Particuliers, Galerie, Carte cadeau).
 * Aperçu d'un écran : ?scene=evie-theory&pause&step=3
 */
const URL_QR = "https://evietheory.com/particuliers";

// Charte du site evietheory.com
const WINE = "#640018";
const CREAM = "#FDF5EE";
const BLUE = "#BCD8E6";
const YELLOW = "#F6DFA9";
const RED = "#C22026";

const img = (n: string) => `/evie-theory/${n}.webp`;
const PHOTOS = ["canard", "evie", "focaccia", "printemps", "ricotta", "apero", "fenouil", "atelier", "maison", "mascotte"];

/** Part de la durée totale donnée à chaque écran (le dernier reste plus longtemps, pour scanner). */
const WEIGHTS = [11, 12, 13, 14, 12, 16];
const TOTAL = WEIGHTS.reduce((a, b) => a + b, 0);

const TOP = 118; // barre du haut
const SIDE = 400; // colonne QR
const serif: CSSProperties = { fontFamily: "'Fraunces Evie', Georgia, serif" };
const sans: CSSProperties = { fontFamily: "'Jost Variable', Jost, sans-serif" };
const rise = (d: number): CSSProperties => ({ animation: `mm-slide-up 0.9s ease-out ${d}s both` });
const pop = (d: number): CSSProperties => ({ animation: `mm-pop 0.8s ease-out ${d}s both` });

const Photo = ({ src, style, position = "50% 50%" }: { src: string; style?: CSSProperties; position?: string }) => (
  <div className="overflow-hidden" style={style}>
    <div
      className="h-full w-full"
      style={{
        backgroundImage: `url(${img(src)})`,
        backgroundSize: "cover",
        backgroundPosition: position,
        animation: "mm-cave-kenburns 16s ease-out forwards",
      }}
    />
  </div>
);

const H = ({ children, size, color, delay = 0.2 }: { children: ReactNode; size: number; color: string; delay?: number }) => (
  <h2 style={{ ...serif, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.02em", fontWeight: 700, color, ...rise(delay) }}>{children}</h2>
);

const Accroche = () => (
  <div className="flex h-full" style={{ background: WINE }}>
    <div className="flex flex-1 flex-col justify-center" style={{ padding: "0 60px 0 90px" }}>
      <div style={{ ...sans, ...rise(0.1), fontSize: 32, fontWeight: 600, color: YELLOW }}>Cheffe privée à domicile</div>
      <div style={{ marginTop: 28 }}>
        <H size={128} color={CREAM}>
          Et si le resto venait <em style={{ color: YELLOW }}>chez vous&nbsp;?</em>
        </H>
      </div>
      <p style={{ ...sans, ...rise(0.9), marginTop: 44, fontSize: 38, lineHeight: 1.3, color: CREAM }}>
        Evie cuisine dans votre cuisine,
        <br />à Dole et dans tout le Jura.
      </p>
      <p style={{ ...sans, ...rise(1.2), marginTop: 48, fontSize: 18, color: "rgba(253,245,238,0.75)" }}>
        L'abus d'alcool est dangereux pour la santé, à consommer avec modération.
      </p>
    </div>
    <Photo src="canard" style={{ width: 660, height: "100%" }} position="40% 50%" />
  </div>
);

const Promesse = () => (
  <div className="flex h-full" style={{ background: BLUE }}>
    <Photo src="evie" style={{ width: 600, height: "100%" }} position="30% 50%" />
    <div className="flex flex-1 flex-col justify-center" style={{ padding: "0 50px 0 80px" }}>
      <H size={88} color={WINE}>
        Vous restez à&nbsp;table.
        <br />
        <em style={{ color: RED }}>Evie fait tout.</em>
      </H>
      <div className="flex flex-col" style={{ gap: 24, marginTop: 52 }}>
        {["Le menu, choisi avec vous", "Les courses", "La cuisine et le service", "Et votre cuisine, rendue propre"].map((t, i) => (
          <div key={t} className="flex items-center" style={{ gap: 26, ...rise(1 + i * 0.8) }}>
            <svg width="54" height="54" viewBox="0 0 54 54" className="shrink-0">
              <circle cx="27" cy="27" r="27" fill={WINE} />
              <path d="M15 28l8.5 8.5L39 20" fill="none" stroke={YELLOW} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ ...sans, fontSize: 42, fontWeight: 500, color: WINE }}>{t}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PLATS = [
  { p: "focaccia", t: "Focaccia, burrata et jambon cru" },
  { p: "printemps", t: "Légumes de printemps" },
  { p: "apero", t: "Apéritif dînatoire" },
  { p: "ricotta", t: "Ricotta, fraises et pistaches" },
];
const Assiettes = () => (
  <div className="flex h-full flex-col justify-center" style={{ background: YELLOW, padding: "0 60px 0 80px" }}>
    <H size={96} color={WINE}>
      Ça donne faim, <em style={{ color: RED }}>non&nbsp;?</em>
    </H>
    <div className="flex" style={{ gap: 26, marginTop: 44 }}>
      {PLATS.map((d, i) => (
        <div key={d.p} className="flex-1" style={pop(0.7 + i * 0.6)}>
          <Photo src={d.p} style={{ height: 500, borderRadius: 28 }} />
          <div style={{ ...sans, marginTop: 18, fontSize: 30, lineHeight: 1.2, fontWeight: 600, color: WINE, minHeight: 72 }}>{d.t}</div>
        </div>
      ))}
    </div>
  </div>
);

const OFFRES = [
  { p: "fenouil", t: "Dîner privé", q: "2 à 12 convives", prix: "55 €", u: "par personne" },
  { p: "apero", t: "Anniversaire, fête", q: "2 à 20 convives", prix: "85 €", u: "par personne" },
  { p: "atelier", t: "Atelier de cuisine", q: "4 à 8 personnes", prix: "75 €", u: "par personne" },
  { p: "maison", t: "Vos plats de la semaine", q: "1 à 4 personnes", prix: "180 €", u: "la semaine" },
];
const Offres = () => (
  <div className="flex h-full flex-col justify-center" style={{ background: BLUE, padding: "0 60px 0 80px" }}>
    <H size={84} color={WINE}>
      À deux ou à vingt, <em style={{ color: RED }}>elle vient.</em>
    </H>
    <div className="flex" style={{ gap: 24, marginTop: 40 }}>
      {OFFRES.map((o, i) => (
        <div key={o.t} className="flex flex-1 flex-col overflow-hidden" style={{ background: CREAM, borderRadius: 28, ...pop(0.6 + i * 0.6) }}>
          <Photo src={o.p} style={{ height: 270 }} />
          <div className="flex flex-1 flex-col" style={{ padding: "24px 26px 26px", color: WINE }}>
            <div style={{ ...serif, fontSize: 36, lineHeight: 1.08, fontWeight: 700, minHeight: 78 }}>{o.t}</div>
            <div style={{ ...sans, fontSize: 25, marginTop: 8 }}>{o.q}</div>
            <div style={{ ...sans, fontSize: 24, marginTop: 24 }}>à partir de</div>
            <div style={{ ...serif, fontSize: 72, lineHeight: 1, fontWeight: 700, color: RED }}>{o.prix}</div>
            <div style={{ ...sans, fontSize: 24, marginTop: 6 }}>{o.u}</div>
          </div>
        </div>
      ))}
    </div>
    <p style={{ ...sans, ...rise(3.2), marginTop: 30, fontSize: 31, fontWeight: 500, color: WINE }}>Courses, cuisine, service et rangement compris.</p>
  </div>
);

const CARTES = [
  { prix: "75 €", t: "L'atelier", d: "Une place en atelier de cuisine", bg: BLUE },
  { prix: "170 €", t: "Le dîner", d: "Un dîner privé pour deux", bg: YELLOW },
  { prix: "375 €", t: "L'expérience", d: "Le grand menu, accordé aux vins du Jura", bg: CREAM },
];
const Cadeau = () => {
  const noel = useToday().toLocaleDateString("sv-SE", { timeZone: "Europe/Paris" }).slice(5);
  const avantNoel = noel >= "11-15" && noel <= "12-25";
  return (
    <div className="flex h-full flex-col justify-center" style={{ background: WINE, padding: "0 60px 0 80px" }}>
      <H size={84} color={CREAM}>
        {avantNoel ? "Le cadeau de Noël" : "Un cadeau"} <em style={{ color: YELLOW }}>qui se mange.</em>
      </H>
      <div className="flex" style={{ gap: 28, marginTop: 54 }}>
        {CARTES.map((c, i) => (
          <div key={c.t} className="flex flex-1 flex-col justify-between" style={{ background: c.bg, color: WINE, borderRadius: 30, height: 390, padding: 36, ...pop(0.7 + i * 0.8) }}>
            <div>
              <div style={{ ...sans, fontSize: 24, fontWeight: 500 }}>Carte cadeau</div>
              <div style={{ ...serif, fontSize: 52, fontWeight: 700, lineHeight: 1.1, marginTop: 6 }}>{c.t}</div>
              <div style={{ ...sans, fontSize: 29, lineHeight: 1.25, marginTop: 14 }}>{c.d}</div>
            </div>
            <div style={{ ...serif, fontSize: 88, fontWeight: 700, lineHeight: 1, color: RED }}>{c.prix}</div>
          </div>
        ))}
      </div>
      <p style={{ ...sans, ...rise(3), marginTop: 40, fontSize: 32, lineHeight: 1.3, color: CREAM }}>
        Valable 12 mois. Vous offrez, ils choisissent la date.
      </p>
      <p style={{ ...sans, ...rise(3.2), marginTop: 14, fontSize: 18, color: "rgba(253,245,238,0.75)" }}>
        L'abus d'alcool est dangereux pour la santé, à consommer avec modération.
      </p>
    </div>
  );
};

/** Dernier écran, pleine largeur : le QR code en très grand. */
const Reserver = () => (
  <div className="flex h-full items-center" style={{ background: CREAM, padding: "0 110px 0 90px", gap: 80 }}>
    <div className="flex-1">
      <img src={img("mascotte")} alt="" style={{ height: 250, ...rise(0.1) }} />
      <H size={124} color={WINE}>
        On mange quand <em style={{ color: RED }}>chez vous&nbsp;?</em>
      </H>
      <p style={{ ...sans, ...rise(0.8), marginTop: 34, fontSize: 40, lineHeight: 1.3, color: WINE }}>
        Scannez, choisissez votre date.
        <br />
        Devis sous 48 h.
      </p>
      <p style={{ ...sans, ...rise(1.2), marginTop: 34, fontSize: 40, fontWeight: 700, color: WINE }}>
        evietheory.com <span style={{ fontWeight: 400 }}>· Instagram @evietheory</span>
      </p>
    </div>
    <div style={{ background: WINE, borderRadius: 44, padding: 36, ...pop(0.4) }}>
      <div className="overflow-hidden" style={{ borderRadius: 18 }}>
        <QrCode value={URL_QR} size={660} fg={WINE} bg="#FFFFFF" />
      </div>
      <div className="text-center" style={{ ...sans, marginTop: 24, fontSize: 40, fontWeight: 600, color: CREAM }}>Réserver avec Evie</div>
    </div>
  </div>
);

/** Colonne de droite, présente sur les 5 premiers écrans : on peut scanner à tout moment. */
const ColonneQr = () => (
  <div className="absolute right-0 flex flex-col items-center justify-center" style={{ top: TOP, bottom: 0, width: SIDE, background: CREAM, color: WINE, paddingRight: 24 }}>
    <img src={img("mascotte")} alt="" style={{ width: 250, animation: "mm-float 5s ease-in-out infinite" }} />
    <div style={{ ...serif, fontSize: 50, fontWeight: 700, lineHeight: 1, marginTop: 10 }}>Evie Theory</div>
    <div style={{ border: `8px solid ${WINE}`, borderRadius: 24, overflow: "hidden", marginTop: 30 }}>
      <QrCode value={URL_QR} size={300} fg={WINE} bg="#FFFFFF" />
    </div>
    <div className="text-center" style={{ ...sans, fontSize: 29, fontWeight: 600, lineHeight: 1.25, marginTop: 22 }}>
      Scannez pour
      <br />
      réserver
    </div>
    <div style={{ ...sans, fontSize: 25, marginTop: 14 }}>evietheory.com</div>
  </div>
);

const STEPS = [Accroche, Promesse, Assiettes, Offres, Cadeau, Reserver];

export const EvieTheoryScene = ({ active = true, duration = 78_000 }: { active?: boolean; duration?: number }) => {
  const forced = Number(new URLSearchParams(window.location.search).get("step")) || 0;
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
    let t = 0;
    const ids = WEIGHTS.slice(0, -1).map((w, i) => {
      t += (w / TOTAL) * duration;
      return window.setTimeout(() => setStep(i + 1), t);
    });
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [active, duration]);

  const current = forced ? Math.min(forced, STEPS.length) - 1 : step;
  const last = current === STEPS.length - 1;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: CREAM }}>
      {!last && <ColonneQr />}
      {/* L'écran précédent reste dessous pendant que le nouveau apparaît en fondu. */}
      {[current - 1, current].map((i) => {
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

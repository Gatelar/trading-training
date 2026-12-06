import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  interpolateColors,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/JetBrainsMono";
import T from "./timing.json";
import {
  CHART, ENTRY, ENTRY_X, FUT, HIST, MINI, R, SL, SLOT, TP, py, slotX, type Candle,
} from "./data";

const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

// Charte TapeSense : trois rôles seulement, tout le reste est une opacité de l'un d'eux.
const BG = "#10140f";
const ACCENT = "#CDFC8A";
const LOSS = "#FF5C5C";
const TEXT = "#F4F5F6";
const MUTED = "#8A938B";
const ACCENT_GLOW = "rgba(205, 252, 138, 0.35)";

const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inn = Easing.bezier(0.7, 0, 0.84, 0);

const io = (
  f: number,
  range: [number, number],
  values: [number, number],
  easing: (t: number) => number = inOut,
) =>
  interpolate(f, range, values, {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const BRUSH_F = Math.round(T.futStart + T.brushIdx * T.futStep + 3);
const GROW = 4;

const usePop = (start: number, damping = 13) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - start, fps, config: { damping, stiffness: 190, mass: 0.6 } });
};

/* ---------------------------------------------------------------- Graphique */

const CandleMark: React.FC<{ c: Candle; x: number; appear: number }> = ({ c, x, appear }) => {
  const frame = useCurrentFrame();
  const t = io(frame, [appear, appear + GROW], [0, 1], out);
  if (t <= 0) return null;
  const cur = c.o + (c.c - c.o) * t;
  const bull = c.c >= c.o;
  const top = Math.max(c.o, cur);
  const bot = Math.min(c.o, cur);
  const wickTop = top + (c.h - Math.max(c.o, c.c)) * t;
  const wickBot = bot - (Math.min(c.o, c.c) - c.l) * t;
  const w = SLOT * 0.58;
  const bodyH = Math.max(3, py(bot) - py(top));
  const stroke = bull ? ACCENT : "rgba(244,245,246,0.55)";
  return (
    <g>
      <line x1={x} x2={x} y1={py(wickTop)} y2={py(wickBot)} stroke={stroke} strokeWidth={2} />
      <rect
        x={x - w / 2}
        y={py(top)}
        width={w}
        height={bodyH}
        fill={bull ? ACCENT : BG}
        stroke={stroke}
        strokeWidth={bull ? 0 : 2}
        rx={1.5}
      />
    </g>
  );
};

const histAppear = (i: number) => T.histStart + i * T.histStep;
const futAppear = (j: number) => T.futStart + j * T.futStep;

// Dernier prix tracé, pour la ligne de prix qui suit le marché.
const livePrice = (frame: number) => {
  let p = HIST[0].o;
  HIST.forEach((c, i) => {
    const t = io(frame, [histAppear(i), histAppear(i) + GROW], [0, 1], out);
    if (t > 0) p = c.o + (c.c - c.o) * t;
  });
  FUT.forEach((c, j) => {
    const t = io(frame, [futAppear(j), futAppear(j) + GROW], [0, 1], out);
    if (t > 0) p = c.o + (c.c - c.o) * t;
  });
  return p;
};

const Pill: React.FC<{
  x: number; y: number; label: string; bg: string; color: string; anchor: "left" | "right";
  opacity: number;
}> = ({ x, y, label, bg, color, anchor, opacity }) => {
  const w = label.length * 15 + 26;
  const left = anchor === "left" ? x : x - w;
  return (
    <g opacity={opacity}>
      <rect x={left} y={y - 18} width={w} height={36} rx={8} fill={bg} />
      <text
        x={left + w / 2}
        y={y + 7}
        textAnchor="middle"
        fontFamily={fontFamily}
        fontWeight={700}
        fontSize={22}
        fill={color}
      >
        {label}
      </text>
    </g>
  );
};

const LevelLine: React.FC<{
  price: number; color: string; start: number; from: number; width?: number;
}> = ({ price, color, start, from, width = 3 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - start, fps, config: { damping: 11, stiffness: 260, mass: 0.5 } });
  if (frame < start) return null;
  const y = py(price) + (1 - s) * from;
  const len = (CHART.x1 - ENTRY_X) * io(frame, [start, start + 5], [0, 1], out);
  return (
    <line
      x1={ENTRY_X}
      x2={ENTRY_X + len}
      y1={y}
      y2={y}
      stroke={color}
      strokeWidth={width}
      strokeDasharray="14 10"
    />
  );
};

const Chart: React.FC = () => {
  const frame = useCurrentFrame();

  // Caméra : légère dérive, poussée dans le graphique figé, puis recul pour le reveal.
  const scale =
    frame < T.shot2
      ? io(frame, [0, T.shot2], [1, 1.03], (t) => t)
      : frame < T.shot3
        ? io(frame, [T.shot2, T.shot2 + 42], [1.03, 1.22])
        : io(frame, [T.shot3, T.shot3 + 26], [1.22, 1]);
  const shakeDecay = Math.max(0, 1 - (frame - T.slam) / 9) * (frame >= T.slam ? 1 : 0);
  const shakeX = Math.sin(frame * 3.1) * 12 * shakeDecay;
  const shakeY = Math.cos(frame * 2.3) * 8 * shakeDecay;
  const exitY = io(frame, [T.shot4, T.shot4 + 16], [0, -260], inn);
  const exitO = io(frame, [T.shot4, T.shot4 + 14], [1, 0]);

  const hudO = io(frame, [2, 14], [0, 1]);
  // L'en-tête sortirait du cadre pendant la poussée : il s'efface le temps du zoom.
  const headerO = hudO * Math.max(io(frame, [T.shot2, T.shot2 + 10], [1, 0]), io(frame, [T.shot3 + 12, T.shot3 + 24], [0, 1]));
  const hiddenIn = io(frame, [44, 60], [0, 1]);
  const revealed = Math.min(FUT.length, Math.max(0, (frame - T.futStart) / T.futStep + 1));
  const hiddenLeft = ENTRY_X + revealed * SLOT;
  const qO = io(frame, [T.futStart - 8, T.futStart + 2], [1, 0]);

  const price = livePrice(frame);
  const zonesO = io(frame, [T.tp + 4, T.tp + 14], [0, 1]);
  const entryO = io(frame, [T.entry, T.entry + 6], [0, 1]);
  const slPillO = io(frame, [T.sl + 3, T.sl + 8], [0, 1]);
  const tpPillO = io(frame, [T.tp + 3, T.tp + 8], [0, 1]);

  const brush = io(frame, [BRUSH_F, BRUSH_F + 2], [0, 1], out) * io(frame, [BRUSH_F + 4, BRUSH_F + 16], [1, 0]);
  const tpGlow = io(frame, [T.tpHit, T.tpHit + 2], [0, 1], out) * io(frame, [T.tpHit + 4, T.tpHit + 30], [1, 0.35]);

  return (
    <AbsoluteFill
      style={{
        transform: `translate(${shakeX}px, ${shakeY + exitY}px) scale(${scale})`,
        transformOrigin: "700px 1000px",
        opacity: exitO,
      }}
    >
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <pattern id="hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="16" stroke="rgba(244,245,246,0.07)" strokeWidth="3" />
          </pattern>
          <filter id="glow" x="-20%" y="-200%" width="140%" height="500%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Grille */}
        {[30, 40, 50, 60, 70, 80, 90].map((p) => (
          <line key={p} x1={CHART.x0} x2={CHART.x1} y1={py(p)} y2={py(p)} stroke="rgba(244,245,246,0.05)" strokeWidth={1.5} />
        ))}

        {/* En-tête du graphique */}
        <g opacity={headerO} fontFamily={fontFamily} fontSize={24} fill={MUTED}>
          <text x={CHART.x0} y={CHART.top - 40} fontWeight={700} fill={TEXT}>XAU/USD</text>
          <text x={CHART.x0 + 140} y={CHART.top - 40}>· M15</text>
          <text x={CHART.x1} y={CHART.top - 40} textAnchor="end" letterSpacing="3">SCÉNARIO SIMULÉ</text>
        </g>

        {/* Futur masqué */}
        <g opacity={hiddenIn}>
          <rect x={hiddenLeft} y={CHART.top - 10} width={Math.max(0, CHART.x1 - hiddenLeft)} height={CHART.bottom - CHART.top + 10} fill="url(#hatch)" />
          <line x1={hiddenLeft} x2={hiddenLeft} y1={CHART.top - 10} y2={CHART.bottom} stroke="rgba(244,245,246,0.18)" strokeWidth={2} strokeDasharray="6 8" />
          <text x={(ENTRY_X + CHART.x1) / 2} y={py(70)} textAnchor="middle" fontFamily={fontFamily} fontWeight={800} fontSize={120} fill="rgba(244,245,246,0.14)" opacity={qO}>?</text>
        </g>

        {/* Zones risque / objectif */}
        <g opacity={zonesO}>
          <rect x={ENTRY_X} y={py(TP)} width={CHART.x1 - ENTRY_X} height={py(ENTRY) - py(TP)} fill="rgba(205,252,138,0.06)" />
          <rect x={ENTRY_X} y={py(ENTRY)} width={CHART.x1 - ENTRY_X} height={py(SL) - py(ENTRY)} fill="rgba(255,92,92,0.08)" />
        </g>

        {/* Ligne de prix en direct */}
        <line x1={CHART.x0} x2={CHART.x1} y1={py(price)} y2={py(price)} stroke="rgba(244,245,246,0.16)" strokeWidth={1.5} strokeDasharray="4 8" opacity={hudO} />

        {HIST.map((c, i) => <CandleMark key={`h${i}`} c={c} x={slotX(i)} appear={histAppear(i)} />)}
        {FUT.map((c, j) => <CandleMark key={`f${j}`} c={c} x={slotX(HIST.length + j)} appear={futAppear(j)} />)}

        {/* Entrée, stop, objectif */}
        <line x1={ENTRY_X} x2={CHART.x1} y1={py(ENTRY)} y2={py(ENTRY)} stroke="rgba(244,245,246,0.5)" strokeWidth={2} strokeDasharray="6 6" opacity={entryO} />
        <Pill x={CHART.x1} y={py(ENTRY) + 34} label="ENTRÉE" bg="rgba(244,245,246,0.1)" color={TEXT} anchor="right" opacity={entryO} />

        <line x1={ENTRY_X} x2={CHART.x1} y1={py(SL)} y2={py(SL)} stroke={LOSS} strokeWidth={14} opacity={brush * 0.5} filter="url(#glow)" />
        <LevelLine price={SL} color={LOSS} start={T.sl} from={50} width={3 + brush * 3} />
        <Pill x={ENTRY_X - 12} y={py(SL)} label="SL" bg={LOSS} color={BG} anchor="right" opacity={slPillO} />

        <line x1={ENTRY_X} x2={CHART.x1} y1={py(TP)} y2={py(TP)} stroke={ACCENT} strokeWidth={14} opacity={tpGlow * 0.6} filter="url(#glow)" />
        <LevelLine price={TP} color={ACCENT} start={T.tp} from={-50} width={3 + tpGlow * 2} />
        <Pill x={ENTRY_X - 12} y={py(TP)} label="TP" bg={ACCENT} color={BG} anchor="right" opacity={tpPillO} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------- Textes */

const headline: React.CSSProperties = {
  fontFamily,
  fontWeight: 800,
  color: TEXT,
  letterSpacing: "-0.04em",
  lineHeight: 1.08,
};

// Le hook tient en deux temps : une amorce (lead) lisible dès LEAD_IN, puis le slam
// à T.slam, calé sur le kick de la bande-son. Sans amorce, le slam reste seul, à sa
// position d'origine : c'est la variante contrôle, identique à la vidéo d'avant.
const LEAD_IN = 6;

const Hook: React.FC<{ lead: string[]; slam: HookSegment[][]; emphasis: Emphasis }> = ({ lead, slam, emphasis }) => {
  const frame = useCurrentFrame();
  const s = usePop(T.slam, 11);
  const exit = io(frame, [T.shot2, T.shot2 + 10], [1, 0]);
  const exitY = io(frame, [T.shot2, T.shot2 + 10], [0, -70], inn);
  const hasLead = lead.length > 0;
  const color = emphasis === "loss" ? LOSS : ACCENT;

  const leadO = io(frame, [LEAD_IN, LEAD_IN + 8], [0, 1]) * io(frame, [T.slam, T.slam + 8], [1, 0.35]) * exit;
  const leadY = io(frame, [LEAD_IN, LEAD_IN + 10], [24, 0], out);

  const scale = 1.55 - 0.55 * s;
  const slamO = io(frame, [T.slam, T.slam + 3], [0, 1]) * exit;
  return (
    <>
      {hasLead && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 150, opacity: leadO, transform: `translateY(${leadY + exitY}px)` }}>
          {lead.map((l) => (
            <div key={l} style={{ ...headline, fontSize: 56 }}>{l}</div>
          ))}
        </div>
      )}
      {frame >= T.slam && (
        <div style={{ position: "absolute", left: 70, right: 70, top: hasLead ? 320 : 220, opacity: slamO, transform: `translateY(${exitY}px) scale(${scale})`, transformOrigin: "left center" }}>
          {slam.map((line, i) => (
            <div key={i} style={{ ...headline, fontSize: 88 }}>
              {line.map((seg, k) => (
                <span key={k} style={seg.accent ? { color } : undefined}>{seg.text}</span>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

// Mention permanente : le graphique est un scénario, aucun résultat n'est réel.
const SimTag: React.FC = () => {
  const frame = useCurrentFrame();
  const o = io(frame, [2, 14], [0, 1]);
  return (
    <div style={{ position: "absolute", right: 70, top: 96, opacity: o * 0.62, fontFamily, fontSize: 22, fontWeight: 700, color: TEXT, letterSpacing: "0.12em" }}>
      SIMULATION · AUCUN GAIN RÉEL
    </div>
  );
};

const Triad: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = ["Un graphique.", "Une décision.", "Un résultat."];
  const exit = io(frame, [T.shot4, T.shot4 + 14], [1, 0]);
  const exitY = io(frame, [T.shot4, T.shot4 + 16], [0, -120], inn);
  return (
    <div style={{ position: "absolute", left: 70, top: 150, opacity: exit, transform: `translateY(${exitY}px)` }}>
      {lines.map((l, i) => {
        const st = T.lines[i];
        const o = io(frame, [st, st + 4], [0, 1]);
        const x = io(frame, [st, st + 7], [-40, 0], out);
        return (
          <div key={l} style={{ ...headline, fontSize: 80, opacity: o, transform: `translateX(${x}px)`, color: i === 2 ? ACCENT : TEXT }}>
            {l}
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------- Décision (plan 2) */

const BTN_TOP = 1480;
const BTN_H = 130;
const LONG_C = { x: 100 + 210, y: BTN_TOP + BTN_H / 2 };

const Decision: React.FC = () => {
  const frame = useCurrentFrame();
  const inS = usePop(T.buttonsIn, 14);
  const tapS = usePop(T.tap, 9);
  const rPop = usePop(T.rEnd, 10);
  if (frame < T.buttonsIn) return null;

  const exitO = io(frame, [T.shot3, T.shot3 + 10], [1, 0]);
  const tapped = frame >= T.tap;
  const press = tapped ? 0.94 + 0.06 * tapS : 1;
  const longBg = interpolateColors(frame, [T.tap, T.tap + 3], ["rgba(205,252,138,0)", ACCENT]);
  const longFg = interpolateColors(frame, [T.tap, T.tap + 3], [ACCENT, BG]);
  const shortO = io(frame, [T.tap, T.tap + 6], [1, 0.3]);

  const btn = (extra: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    top: BTN_TOP,
    width: 420,
    height: BTN_H,
    borderRadius: 26,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    fontFamily,
    fontWeight: 800,
    fontSize: 54,
    letterSpacing: "-0.02em",
    ...extra,
  });

  // Doigt : entre par le bas, va sur LONG, tape.
  const cx = io(frame, [T.cursorIn, T.tap - 4], [980, LONG_C.x], inOut);
  const cy = io(frame, [T.cursorIn, T.tap - 4], [1960, LONG_C.y + 20], inOut);
  const cO = io(frame, [T.cursorIn, T.cursorIn + 6], [0, 1]) * io(frame, [T.tap + 10, T.tap + 18], [1, 0]);
  const cScale = tapped ? 0.75 + 0.25 * io(frame, [T.tap, T.tap + 6], [0, 1]) : 1;
  const ring = io(frame, [T.tap, T.tap + 14], [0, 1], out);

  const rO = io(frame, [T.rStart - 2, T.rStart + 4], [0, 1]);
  const rVal = io(frame, [T.rStart, T.rEnd], [0, R], out);
  const rScale = frame >= T.rEnd ? 1.12 - 0.12 * rPop : 1;

  const y = (1 - inS) * 160;
  return (
    <AbsoluteFill style={{ opacity: exitO }}>
      <div style={{ ...btn({ left: 100, background: longBg, color: longFg, border: `3px solid ${ACCENT}` }), transform: `translateY(${y}px) scale(${press})`, opacity: inS }}>
        LONG <span style={{ fontSize: 46 }}>↑</span>
      </div>
      <div style={{ ...btn({ left: 560, color: TEXT, border: "3px solid rgba(244,245,246,0.25)" }), transform: `translateY(${y}px)`, opacity: inS * shortO }}>
        SHORT <span style={{ fontSize: 46 }}>↓</span>
      </div>

      {frame >= T.cursorIn && (
        <>
          <div style={{ position: "absolute", left: LONG_C.x - 60, top: LONG_C.y - 60, width: 120, height: 120, borderRadius: 60, border: `3px solid ${TEXT}`, opacity: (1 - ring) * (tapped ? 0.8 : 0), transform: `scale(${0.6 + ring * 1.4})` }} />
          <div style={{ position: "absolute", left: cx - 38, top: cy - 38, width: 76, height: 76, borderRadius: 38, background: "rgba(244,245,246,0.22)", border: "3px solid rgba(244,245,246,0.9)", opacity: cO, transform: `scale(${cScale})` }} />
        </>
      )}

      <div style={{ position: "absolute", left: 0, right: 0, top: 1665, textAlign: "center", opacity: rO, fontFamily }}>
        <div style={{ fontSize: 24, color: MUTED, letterSpacing: "0.22em", fontWeight: 500 }}>RISQUE / RENDEMENT</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: TEXT, letterSpacing: "-0.03em", transform: `scale(${rScale})`, marginTop: 6 }}>
          <span style={{ color: MUTED }}>R =</span> {rVal.toFixed(1)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------- Reveal (plan 3) */

const Badge: React.FC = () => {
  const frame = useCurrentFrame();
  const s = usePop(T.tpHit + 2, 9);
  if (frame < T.tpHit + 2) return null;
  const exit = io(frame, [T.shot4, T.shot4 + 14], [1, 0]);
  const exitY = io(frame, [T.shot4, T.shot4 + 16], [0, -200], inn);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily, opacity: Math.min(1, s * 1.6) * exit, transform: `translateY(${exitY}px)` }}>
      <div style={{ fontSize: 26, color: MUTED, letterSpacing: "0.22em", fontWeight: 500 }}>SIMULATION · TAKE-PROFIT ATTEINT</div>
      <div
        style={{
          display: "inline-block",
          fontSize: 168,
          fontWeight: 800,
          color: ACCENT,
          letterSpacing: "-0.05em",
          textShadow: `0 0 50px ${ACCENT_GLOW}, 0 0 120px rgba(205,252,138,0.18)`,
          transform: `scale(${0.4 + 0.6 * s})`,
        }}
      >
        +{R.toFixed(1)}R
      </div>
    </div>
  );
};

/* ---------------------------------------------------------- Niveaux (plan 4) */

const LEVELS = [
  { n: "01", name: "Débutant", desc: "Tendances nettes, peu de bruit.", meta: "6 modules · 71 min", mini: MINI.debutant },
  { n: "02", name: "Intermédiaire", desc: "Retournements et pullbacks.", meta: "6 modules · 82 min", mini: MINI.intermediaire },
  { n: "03", name: "Expérimenté", desc: "Range, faux signaux, volatilité.", meta: "6 modules · 87 min", mini: MINI.experimente },
];
const CARD_TOPS = [560, 880, 1200];
const CARD_H = 280;
const MID_Y = 960;

const MiniChart: React.FC<{ pts: [number, number][]; start: number }> = ({ pts, start }) => {
  const frame = useCurrentFrame();
  const W = 250;
  const H = 150;
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${(x * W).toFixed(1)},${((1 - y) * H).toFixed(1)}`).join(" ");
  const draw = io(frame, [start + 4, start + 22], [1, 0], out);
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg width={W + 20} height={H + 20} viewBox={`-10 -10 ${W + 20} ${H + 20}`}>
      <path d={d} fill="none" stroke={ACCENT} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
      <circle cx={lx * W} cy={(1 - ly) * H} r={7} fill={ACCENT} opacity={io(frame, [start + 20, start + 24], [0, 1])} />
    </svg>
  );
};

const LevelCard: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const start = T.cardsIn + i * T.cardStep;
  const s = usePop(start, 15);
  if (frame < start) return null;
  const lv = LEVELS[i];
  const top = CARD_TOPS[i];

  // Repli : chaque carte s'écrase vers le centre et devient une ligne.
  const c = io(frame, [T.collapse, T.collapse + 14], [0, 1], inOut);
  const toMid = (MID_Y - (top + CARD_H / 2)) * c;
  const scaleY = 1 - 0.988 * c;
  const contentO = io(frame, [T.collapse, T.collapse + 5], [1, 0]);
  // Le contour passe au vert d'abord ; le fond ne se remplit qu'en fin de course,
  // sinon la carte traverse un gris terne à mi-repli.
  const border = interpolateColors(c, [0, 0.4], ["rgba(205,252,138,0.14)", ACCENT]);
  const bg = interpolateColors(c, [0, 0.75, 1], ["rgba(255,255,255,0.035)", "rgba(255,255,255,0.035)", ACCENT]);
  const gone = io(frame, [T.collapse + 14, T.collapse + 18], [1, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 100,
        width: 880,
        top,
        height: CARD_H,
        borderRadius: 28 * (1 - c) + 2,
        border: `2px solid ${border}`,
        background: bg,
        opacity: Math.min(1, s * 1.4) * gone,
        transform: `translateY(${(1 - s) * 320 + toMid}px) scaleY(${scaleY})`,
        boxSizing: "border-box",
        padding: "0 40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily,
      }}
    >
      <div style={{ opacity: contentO }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: ACCENT, letterSpacing: "0.1em" }}>{lv.n}</div>
        <div style={{ fontSize: 52, fontWeight: 800, color: TEXT, letterSpacing: "-0.04em", marginTop: 6 }}>{lv.name}</div>
        <div style={{ fontSize: 25, color: MUTED, marginTop: 10 }}>{lv.desc}</div>
        <div style={{ fontSize: 22, color: MUTED, marginTop: 14, letterSpacing: "0.04em" }}>{lv.meta}</div>
      </div>
      <div style={{ opacity: contentO }}>
        <MiniChart pts={lv.mini} start={start} />
      </div>
    </div>
  );
};

const Levels: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < T.shot4) return null;
  const hO = io(frame, [T.shot4 + 8, T.shot4 + 16], [0, 1]) * io(frame, [T.collapse, T.collapse + 8], [1, 0]);
  const hY = io(frame, [T.shot4 + 8, T.shot4 + 18], [30, 0], out);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 100, top: 340, opacity: hO, transform: `translateY(${hY}px)`, fontFamily }}>
        <div style={{ fontSize: 24, color: MUTED, letterSpacing: "0.22em", fontWeight: 500 }}>3 PARCOURS · 18 MODULES</div>
        <div style={{ ...headline, fontSize: 66, marginTop: 14 }}>Choisis ton terrain.</div>
      </div>
      {LEVELS.map((_, i) => <LevelCard key={i} i={i} />)}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ Logo (plan 5) */

const LINE_Y = 1000;

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < T.collapse + 8) return null;
  const lineO = io(frame, [T.collapse + 8, T.collapse + 14], [0, 1]);
  const w = io(frame, [T.wordmark - 2, T.wordmark + 10], [880, 680]);
  const y = io(frame, [T.wordmark - 2, T.wordmark + 10], [MID_Y, LINE_Y]);
  const rise = io(frame, [T.wordmark + 2, T.wordmark + 16], [100, 0], out);
  const subO1 = io(frame, [T.subtitle, T.subtitle + 8], [0, 1]);
  const subO2 = io(frame, [T.subtitle + 5, T.subtitle + 13], [0, 1]);
  const subY1 = io(frame, [T.subtitle, T.subtitle + 10], [24, 0], out);
  const subY2 = io(frame, [T.subtitle + 5, T.subtitle + 15], [24, 0], out);
  const pulse = 0.55 + 0.25 * Math.sin((frame - T.wordmark) / 7);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 340, width: 680, top: LINE_Y - 170, height: 170, overflow: "hidden" }}>
        <div style={{ ...headline, fontSize: 134, letterSpacing: "-0.045em", textAlign: "center", lineHeight: "170px", transform: `translateY(${rise}%)` }}>
          TapeSense
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 540 - w / 2,
          width: w,
          top: y - 3,
          height: 6,
          borderRadius: 3,
          background: ACCENT,
          opacity: lineO,
          boxShadow: `0 0 ${30 * pulse}px ${ACCENT_GLOW}`,
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: LINE_Y + 56, textAlign: "center", fontFamily }}>
        <div style={{ fontSize: 46, fontWeight: 700, color: TEXT, letterSpacing: "-0.03em", opacity: subO1, transform: `translateY(${subY1}px)` }}>
          Entraîne ton œil.
        </div>
        <div style={{ fontSize: 36, fontWeight: 500, color: MUTED, letterSpacing: "-0.02em", marginTop: 14, opacity: subO2, transform: `translateY(${subY2}px)` }}>
          Sans risquer un centime.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------- CTA et mentions légales */

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const s = usePop(T.cta, 12);
  if (frame < T.cta) return null;
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top: 1240, textAlign: "center", fontFamily, opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 60}px)` }}>
      <div
        style={{
          background: ACCENT,
          color: BG,
          borderRadius: 26,
          height: 124,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 50,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          boxShadow: `0 0 40px ${ACCENT_GLOW}`,
        }}
      >
        Essaie gratuitement
      </div>
      <div style={{ fontSize: 30, color: MUTED, marginTop: 22, fontWeight: 500 }}>3 exercices par jour · 0 €</div>
    </div>
  );
};

const Disclaimer: React.FC = () => {
  const frame = useCurrentFrame();
  const o = io(frame, [T.disclaimer, T.disclaimer + 10], [0, 1]);
  if (frame < T.disclaimer) return null;
  return (
    <div style={{ position: "absolute", left: 100, right: 100, top: 1470, textAlign: "center", fontFamily, fontSize: 24, fontWeight: 500, lineHeight: 1.5, color: "rgba(244,245,246,0.72)", opacity: o }}>
      Le trading comporte un risque de perte en capital.
      <br />
      TapeSense est un outil de formation.
    </div>
  );
};

/* ---------------------------------------------------------------- Habillage */

const Flashes: React.FC = () => {
  const frame = useCurrentFrame();
  const red = io(frame, [BRUSH_F, BRUSH_F + 2], [0, 1], out) * io(frame, [BRUSH_F + 3, BRUSH_F + 14], [1, 0]);
  const white = io(frame, [T.slam, T.slam + 1], [0, 1]) * io(frame, [T.slam + 1, T.slam + 7], [1, 0]);
  return (
    <>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 260px 40px rgba(255,92,92,${0.55 * red})` }} />
      <AbsoluteFill style={{ background: `rgba(244,245,246,${0.07 * white})` }} />
    </>
  );
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08, mixBlendMode: "screen" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(frame / 2)} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};

export type HookSegment = { text: string; accent?: boolean };
export type Emphasis = "accent" | "loss";
export type PromoProps = {
  lead: string[];
  slam: HookSegment[][];
  emphasis: Emphasis;
};

// Contrôle : la vidéo d'origine, hook inchangé.
export const HOOK_CONTROL: PromoProps = {
  lead: [],
  slam: [[{ text: "Le marché" }], [{ text: "ne t'attendra " }, { text: "pas.", accent: true }]],
  emphasis: "accent",
};

export const TapeSensePromo: React.FC<PromoProps> = ({ lead, slam, emphasis }) => (
  <AbsoluteFill style={{ background: BG }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 50%, rgba(205,252,138,0.045), rgba(0,0,0,0) 70%)" }} />
    <Chart />
    <Hook lead={lead} slam={slam} emphasis={emphasis} />
    <Triad />
    <Decision />
    <Badge />
    <Levels />
    <EndCard />
    <Cta />
    <Disclaimer />
    <SimTag />
    <Flashes />
    <Grain />
    <Audio src={staticFile("audio.wav")} />
  </AbsoluteFill>
);

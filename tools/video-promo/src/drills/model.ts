// Modèle pur d'un « 3-Second Drill » : schéma JSON, validation, bougies, issue du trade
// et timeline. Aucun import : ce fichier est aussi chargé tel quel par
// scripts/check-drills.mjs (Node retire les types à la volée).

export type CandleRow = number | [number, number, number, number];
export type Direction = "long" | "short";
export type SceneName = "hook" | "decision" | "reveal" | "debrief" | "outro";
export type Outcome = "tp" | "sl";

export type Labels = {
  kicker: string;
  simTag: string;
  scenarioTag: string;
  long: string;
  short: string;
  decideIn: string;
  pick: string;
  riskReward: string;
  openPnl: string;
  tpHit: string;
  slHit: string;
  debrief: string;
  happened: string;
  rule: string;
};

export type Scenario = {
  id: string;
  ticker: string;
  timeframe: string;
  // Lignes du hook ; *texte* passe en accent.
  hook: { lines: string[] };
  // Ligne = clôture seule (mèches générées, jamais assez longues pour toucher SL/TP)
  // ou [open, high, low, close] explicite.
  candles: { open: number; history: CandleRow[]; future: CandleRow[]; seed?: string };
  // entry par défaut : clôture de la dernière bougie d'historique.
  trade: { direction: Direction; entry?: number; sl: number; tp: number };
  // Garde-fou d'écriture : le rendu échoue si les bougies racontent autre chose.
  expectedOutcome?: Outcome;
  // Deux blocs, lisibles sans pause : ce qui s'est passé (une phrase), la règle.
  debrief: { happened: string; rule: string };
  outro?: { title?: string; subtitle?: string; cta?: string; ctaNote?: string; disclaimer?: string };
  labels?: Partial<Labels>;
  // Durée de chaque scène, en secondes.
  timing?: Partial<Record<SceneName, number>>;
};

export type Candle = { o: number; h: number; l: number; c: number };

export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const DEFAULT_LABELS: Labels = {
  kicker: "3-SECOND DRILL",
  simTag: "SIMULATION • NO REAL CAPITAL",
  scenarioTag: "SIMULATED SCENARIO",
  long: "LONG",
  short: "SHORT",
  decideIn: "DECIDE IN",
  pick: "MOST BEGINNERS PICK THIS",
  riskReward: "RISK : REWARD",
  openPnl: "OPEN P/L",
  tpHit: "TAKE PROFIT HIT",
  slHit: "STOPPED OUT",
  debrief: "DEBRIEF",
  happened: "WHAT HAPPENED",
  rule: "THE RULE",
};

export const DEFAULT_OUTRO = {
  title: "TapeSense",
  subtitle: "Train your eye. Risk nothing.",
  cta: "Try it free",
  // Le bouton n'est pas cliquable sur TikTok / Reels / Shorts.
  ctaNote: "LINK IN BIO",
  disclaimer:
    "Trading involves a risk of capital loss. TapeSense is a training tool. All scenarios are simulated.",
};

// Total par défaut : 20,15 s.
export const DEFAULT_SECONDS: Record<SceneName, number> = {
  hook: 3.4,
  decision: 3,
  reveal: 5,
  debrief: 5.25,
  outro: 3.5,
};

const MIN_SECONDS: Record<SceneName, number> = {
  hook: 3,
  decision: 2.5,
  reveal: 3.5,
  debrief: 4,
  outro: 3,
};

// Longueurs maximales du débrief, pour une lecture sans pause.
export const DEBRIEF_MAX = { happened: 110, rule: 90 };

export const TOTAL_SECONDS = { min: 18, max: 21 };

/* ------------------------------------------------------------- Bougies */

// Hash FNV-1a + mulberry32 : mêmes mèches à chaque rendu, sans dépendance.
const rand = (key: string) => {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let t = (h + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const closeOf = (r: CandleRow) => (typeof r === "number" ? r : r[3]);

// Trajet du prix dans une bougie : haussière O→L→H→C, baissière O→H→L→C.
// Il sert à l'animation ET à la détection du premier niveau touché : les deux
// ne peuvent pas se contredire.
export const pathOf = (k: Candle): number[] =>
  k.c >= k.o ? [k.o, k.l, k.h, k.c] : [k.o, k.h, k.l, k.c];

const pathTimes = (p: number[]) => {
  const d = [Math.abs(p[1] - p[0]), Math.abs(p[2] - p[1]), Math.abs(p[3] - p[2])];
  const total = d[0] + d[1] + d[2];
  if (total === 0) return [0, 1 / 3, 2 / 3, 1];
  return [0, d[0] / total, (d[0] + d[1]) / total, 1];
};

// État d'une bougie à t ∈ [0, 1] : prix courant, plus haut et plus bas déjà tracés.
export const candleAt = (k: Candle, t: number) => {
  const p = pathOf(k);
  const ts = pathTimes(p);
  const tt = Math.min(1, Math.max(0, t));
  let price = p[0];
  let hi = p[0];
  let lo = p[0];
  for (let s = 0; s < 3; s++) {
    if (tt <= ts[s]) break;
    const span = ts[s + 1] - ts[s];
    const f = span === 0 ? 1 : Math.min(1, (tt - ts[s]) / span);
    price = p[s] + (p[s + 1] - p[s]) * f;
    hi = Math.max(hi, price);
    lo = Math.min(lo, price);
  }
  return { price, hi, lo };
};

// Premier instant t où le trajet atteint level (par le haut si up, par le bas sinon).
export const crossTime = (k: Candle, level: number, up: boolean): number | null => {
  const p = pathOf(k);
  const ts = pathTimes(p);
  const reached = (v: number) => (up ? v >= level : v <= level);
  if (reached(p[0])) return 0;
  for (let s = 0; s < 3; s++) {
    const a = p[s];
    const b = p[s + 1];
    if (reached(b)) {
      const f = b === a ? 1 : (level - a) / (b - a);
      return ts[s] + (ts[s + 1] - ts[s]) * Math.min(1, Math.max(0, f));
    }
  }
  return null;
};

/* ---------------------------------------------------------- Timeline */

export type Timeline = ReturnType<typeof buildTimeline>;

export const buildTimeline = (
  sec: Record<SceneName, number>,
  nHistory: number,
  nFuture: number,
  hitIndex: number,
  hitT: number,
) => {
  const f = (s: number) => Math.round(s * FPS);
  const decision = f(sec.hook);
  const reveal = decision + f(sec.decision);
  const debrief = reveal + f(sec.reveal);
  const outro = debrief + f(sec.debrief);
  const end = outro + f(sec.outro);

  const histStart = f(0.12);
  const histEnd = f(1.6);
  const revealStart = reveal + f(0.15);
  // La dernière bougie se ferme 1,6 s avant le débrief : temps de lire le résultat.
  const revealEnd = debrief - f(1.6);
  const futStep = (revealEnd - revealStart) / nFuture;
  const hit = revealStart + (hitIndex + hitT) * futStep;

  return {
    duration: end,
    decision,
    reveal,
    debrief,
    outro,
    // Hook et chrono
    hudIn: f(0.05),
    hookIn: f(0.2),
    histStart,
    histStep: (histEnd - histStart) / Math.max(1, nHistory),
    histGrow: f(0.14),
    maskIn: f(1.1),
    buttonsIn: f(0.5),
    // 3, 2, 1 : 0,8 s chacun, le « 1 » se termine pile sur la sélection du bouton.
    countdown: [decision - f(2.4), decision - f(1.6), decision - f(0.8)],
    countdownEnd: decision,
    // Décision piège
    pick: decision,
    pickTag: decision + f(0.3),
    entryLine: decision + f(0.65),
    slLine: decision + f(1.0),
    tpLine: decision + f(1.35),
    rrIn: decision + f(1.75),
    // Reveal
    revealStart,
    revealEnd,
    futStep,
    hit,
    resultIn: hit + f(0.12),
    chartOut: debrief - f(0.35),
    // Débrief
    debriefIn: debrief + f(0.05),
    happenedIn: debrief + f(0.5),
    ruleIn: debrief + f(1.3),
    debriefOut: outro - f(0.3),
    // Outro
    outroIn: outro + f(0.1),
    bar: outro + f(0.4),
    subtitle: outro + f(0.65),
    cta: outro + f(1.0),
    disclaimer: outro + f(1.45),
    f,
  };
};

/* ------------------------------------------------------- Dérivation */

export type Drill = ReturnType<typeof derive>;

export const derive = (s: Scenario) => {
  const id = typeof s?.id === "string" ? s.id : "?";
  const fail = (msg: string): never => {
    throw new Error(`[drill ${id}] ${msg}`);
  };
  const num = (v: unknown, what: string) =>
    typeof v === "number" && Number.isFinite(v) ? v : fail(`${what} doit être un nombre fini`);

  if (!/^[a-z0-9-]+$/i.test(id)) fail(`id "${id}" : lettres, chiffres et tirets uniquement`);
  if (!s.ticker || !s.timeframe) fail("ticker et timeframe sont requis");
  if (!Array.isArray(s.hook?.lines) || s.hook.lines.length < 1 || s.hook.lines.length > 3)
    fail("hook.lines : 1 à 3 lignes");
  for (const key of ["happened", "rule"] as const) {
    const v = s.debrief?.[key];
    if (typeof v !== "string" || v.trim() === "") fail(`debrief.${key} : texte requis`);
    if (v.length > DEBRIEF_MAX[key]) fail(`debrief.${key} : ${v.length} caractères, ${DEBRIEF_MAX[key]} maximum (lisibilité)`);
  }

  const { history: hRows, future: fRows } = s.candles ?? ({} as Scenario["candles"]);
  const open = num(s.candles?.open, "candles.open");
  if (!Array.isArray(hRows) || hRows.length < 8) fail("candles.history : au moins 8 bougies");
  if (!Array.isArray(fRows) || fRows.length < 1) fail("candles.future : au moins 1 bougie");
  if (hRows.length + fRows.length > 60) fail("history + future : 60 bougies maximum (lisibilité)");

  const dir = s.trade?.direction === "long" ? 1 : s.trade?.direction === "short" ? -1 : fail('trade.direction : "long" ou "short"');
  const entry = s.trade.entry === undefined ? closeOf(hRows[hRows.length - 1]) : num(s.trade.entry, "trade.entry");
  const sl = num(s.trade.sl, "trade.sl");
  const tp = num(s.trade.tp, "trade.tp");
  if (dir === 1 && !(sl < entry && entry < tp)) fail(`long : il faut sl < entry < tp (${sl} / ${entry} / ${tp})`);
  if (dir === -1 && !(tp < entry && entry < sl)) fail(`short : il faut tp < entry < sl (${tp} / ${entry} / ${sl})`);
  const risk = Math.abs(entry - sl);
  const rr = Math.abs(tp - entry) / risk;

  // Unité de mèche : 60 % de la variation moyenne entre clôtures.
  const closes = [open, ...hRows.map(closeOf), ...fRows.map(closeOf)];
  let moves = 0;
  for (let i = 1; i < closes.length; i++) moves += Math.abs(closes[i] - closes[i - 1]);
  const unit = (moves / (closes.length - 1)) * 0.6 || Math.abs(open) * 0.0005 || 1;
  const seed = s.candles.seed ?? id;
  const upper = Math.max(sl, tp);
  const lower = Math.min(sl, tp);

  const expand = (rows: CandleRow[], firstOpen: number, part: string, clampToLevels: boolean) => {
    let prev = firstOpen;
    return rows.map((r, i): Candle => {
      let k: Candle;
      if (typeof r === "number") {
        const c = num(r, `${part}[${i}]`);
        const o = prev;
        let h = Math.max(o, c) + unit * (0.2 + rand(`${seed}-${part}-h-${i}`) * 0.8);
        let l = Math.min(o, c) - unit * (0.2 + rand(`${seed}-${part}-l-${i}`) * 0.8);
        // Une mèche générée ne déclenche jamais SL/TP : seule une clôture au-delà du
        // niveau, ou une bougie [o,h,l,c] explicite, peut le faire.
        if (clampToLevels) {
          const eps = unit * 0.06;
          if (Math.max(o, c) < upper) h = Math.min(h, upper - eps);
          if (Math.min(o, c) > lower) l = Math.max(l, lower + eps);
        }
        k = { o, h, l, c };
      } else {
        if (!Array.isArray(r) || r.length !== 4) fail(`${part}[${i}] : nombre ou [open, high, low, close]`);
        const [o, h, l, c] = r.map((v, j) => num(v, `${part}[${i}][${j}]`));
        if (h < Math.max(o, c) || l > Math.min(o, c)) fail(`${part}[${i}] : high/low incohérents avec open/close`);
        k = { o, h, l, c };
      }
      prev = k.c;
      return k;
    });
  };

  const history = expand(hRows, open, "history", false);
  const futureAll = expand(fRows, history[history.length - 1].c, "future", true);

  // Premier niveau touché, dans l'ordre du trajet intra-bougie.
  let hitIndex = -1;
  let hitT = 1;
  let outcome: Outcome = "sl";
  for (let j = 0; j < futureAll.length && hitIndex < 0; j++) {
    const tTp = crossTime(futureAll[j], tp, dir === 1);
    const tSl = crossTime(futureAll[j], sl, dir === -1);
    if (tTp === null && tSl === null) continue;
    hitIndex = j;
    if (tSl !== null && (tTp === null || tSl <= tTp)) {
      outcome = "sl";
      hitT = tSl;
    } else {
      outcome = "tp";
      hitT = tTp as number;
    }
  }
  if (hitIndex < 0) fail("aucune bougie future ne touche le SL ni le TP : prolonge candles.future");
  if (s.expectedOutcome && s.expectedOutcome !== outcome)
    fail(`expectedOutcome "${s.expectedOutcome}" mais les bougies touchent d'abord "${outcome}" (bougie future #${hitIndex})`);

  // Le reveal s'arrête sur la bougie qui clôt le trade.
  const future = futureAll.slice(0, hitIndex + 1);
  const resultR = outcome === "tp" ? rr : -1;

  let lo = Math.min(sl, tp);
  let hi = Math.max(sl, tp);
  for (const k of [...history, ...future]) {
    lo = Math.min(lo, k.l);
    hi = Math.max(hi, k.h);
  }
  const pad = (hi - lo) * 0.08;

  const sec = { ...DEFAULT_SECONDS };
  for (const name of Object.keys(DEFAULT_SECONDS) as SceneName[]) {
    const v = s.timing?.[name];
    if (v !== undefined) sec[name] = num(v, `timing.${name}`);
    if (sec[name] < MIN_SECONDS[name]) fail(`timing.${name} : ${MIN_SECONDS[name]} s minimum`);
  }
  const total = sec.hook + sec.decision + sec.reveal + sec.debrief + sec.outro;
  if (total < TOTAL_SECONDS.min || total > TOTAL_SECONDS.max)
    fail(`durée totale ${total.toFixed(2)} s hors de [${TOTAL_SECONDS.min}, ${TOTAL_SECONDS.max}]`);

  return {
    scenario: s,
    labels: { ...DEFAULT_LABELS, ...s.labels },
    outro: { ...DEFAULT_OUTRO, ...s.outro },
    history,
    future,
    dir,
    entry,
    sl,
    tp,
    risk,
    rr,
    outcome,
    resultR,
    hitIndex,
    pMin: lo - pad,
    pMax: hi + pad,
    seconds: sec,
    totalSeconds: total,
    timeline: buildTimeline(sec, history.length, future.length, hitIndex, hitT),
  };
};

/* ------------------------------------------------------- Formatage */

export const fmtR = (r: number) => `${r > 0.05 ? "+" : r < -0.05 ? "-" : ""}${Math.abs(r).toFixed(1)}R`;

export const fmtRR = (rr: number) => `1 : ${rr.toFixed(1)}`;

// "Long or *short?*" → segments, l'accent entre astérisques.
export const parseAccent = (line: string) =>
  line.split("*").map((text, i) => ({ text, accent: i % 2 === 1 })).filter((seg) => seg.text.length > 0);

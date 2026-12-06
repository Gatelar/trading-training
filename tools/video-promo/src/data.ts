import { random } from "remotion";

export type Candle = { o: number; h: number; l: number; c: number };

// Prix en unités abstraites. Entrée à 60, stop à 50, objectif à 84 : R = 24 / 10 = 2.4.
export const ENTRY = 60;
export const SL = 50;
export const TP = 84;
export const R = (TP - ENTRY) / (ENTRY - SL);

const HIST_CLOSES = [
  32, 35, 34, 38, 41, 39, 37, 40, 44, 47, 46, 50, 53, 51, 48, 47, 50, 54, 57, 56,
  59, 62, 60, 58, 57, 59, 61, 60,
];

// Le futur masqué : repli qui frôle le stop (bougie 5, longue mèche basse),
// puis rallye jusqu'à l'objectif, touché par la mèche haute de la dernière bougie.
const FUT_CLOSES = [
  58.5, 57, 58, 55.5, 54, 55.5, 58, 61, 60, 64, 67, 66, 70, 73, 72.5, 76, 80, 83,
];

const build = (closes: number[], firstOpen: number, seed: string): Candle[] => {
  let prev = firstOpen;
  return closes.map((c, i) => {
    const o = prev;
    prev = c;
    const up = 0.6 + random(`${seed}-h-${i}`) * 1.6;
    const dn = 0.6 + random(`${seed}-l-${i}`) * 1.6;
    return { o, c, h: Math.max(o, c) + up, l: Math.min(o, c) - dn };
  });
};

export const HIST = build(HIST_CLOSES, 30, "hist");
export const FUT = build(FUT_CLOSES, ENTRY, "fut");
FUT[5].l = SL + 0.4;
FUT[FUT.length - 1].h = TP;

export const N_SLOTS = HIST.length + FUT.length;

// Géométrie du graphique, en pixels du cadre 1080x1920.
export const CHART = { x0: 70, x1: 1010, top: 600, bottom: 1360, pMin: 26, pMax: 90 };
export const SLOT = (CHART.x1 - CHART.x0) / N_SLOTS;
export const slotX = (i: number) => CHART.x0 + (i + 0.5) * SLOT;
export const py = (p: number) =>
  CHART.bottom - ((p - CHART.pMin) / (CHART.pMax - CHART.pMin)) * (CHART.bottom - CHART.top);
export const ENTRY_X = CHART.x0 + HIST.length * SLOT;

// Mini-graphiques des trois niveaux : points normalisés (0..1, y vers le haut).
export const MINI: Record<string, [number, number][]> = {
  debutant: [
    [0, 0.08], [0.1, 0.16], [0.2, 0.13], [0.3, 0.28], [0.4, 0.34], [0.5, 0.31],
    [0.6, 0.5], [0.7, 0.58], [0.8, 0.55], [0.9, 0.76], [1, 0.9],
  ],
  intermediaire: [
    [0, 0.7], [0.1, 0.78], [0.2, 0.62], [0.3, 0.5], [0.4, 0.38], [0.5, 0.18],
    [0.6, 0.3], [0.7, 0.26], [0.8, 0.52], [0.9, 0.66], [1, 0.84],
  ],
  experimente: [
    [0, 0.45], [0.08, 0.72], [0.16, 0.3], [0.26, 0.62], [0.34, 0.2], [0.44, 0.8],
    [0.52, 0.38], [0.62, 0.66], [0.72, 0.24], [0.82, 0.7], [0.9, 0.4], [1, 0.56],
  ],
};

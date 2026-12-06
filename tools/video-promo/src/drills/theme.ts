import type React from "react";
import { Easing, interpolate } from "remotion";
import { loadFont as loadSans } from "@remotion/google-fonts/Outfit";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

export const SANS = loadSans("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
export const MONO = loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#10140F",
  accent: "#CDFC8A",
  loss: "#E85D5D",
  text: "#F4F6F2",
  muted: "#7D857B",
} as const;

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const glow = (hex: string, k = 1) =>
  `0 0 ${Math.round(22 * k)}px ${rgba(hex, 0.38)}, 0 0 ${Math.round(64 * k)}px ${rgba(hex, 0.16)}`;

// Courbe de la charte : sèche, sans rebond.
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN = Easing.bezier(0.64, 0, 0.78, 0);
export const LINEAR = (t: number) => t;

// 0 → 1 entre deux frames, bornée.
export const ramp = (frame: number, from: number, to: number, easing: (t: number) => number = EASE) =>
  to <= from
    ? frame >= to
      ? 1
      : 0
    : interpolate(frame, [from, to], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

export const mono = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: MONO,
  fontSize: size,
  fontWeight: 500,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  ...extra,
});

export const sans = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: 800,
  letterSpacing: "-0.03em",
  lineHeight: 1.04,
  ...extra,
});

// Mise en page 1080×1920.
export const L = {
  padX: 70,
  simTagTop: 92,
  kickerTop: 150,
  hookTop: 192,
  headerY: 478,
  plot: { x0: 70, x1: 898, top: 520, bottom: 1150 },
  axisX1: 1010,
  readoutTop: 1192,
  btn: { top: 1446, h: 128, gap: 40 },
} as const;

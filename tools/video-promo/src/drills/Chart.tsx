import React from "react";
import { useCurrentFrame } from "remotion";
import { candleAt, type Candle, type Drill } from "./model";
import { C, L, LINEAR, MONO, SANS, ramp, rgba } from "./theme";

const { plot } = L;

export const geometry = (d: Drill) => {
  const n = d.history.length + d.future.length;
  const slot = (plot.x1 - plot.x0) / n;
  return {
    slot,
    x: (i: number) => plot.x0 + (i + 0.5) * slot,
    y: (p: number) => plot.bottom - ((p - d.pMin) / (d.pMax - d.pMin)) * (plot.bottom - plot.top),
    entryX: plot.x0 + d.history.length * slot,
  };
};

// Progression (0..1) de chaque bougie à une frame donnée.
const histT = (d: Drill, i: number, frame: number) => {
  const tl = d.timeline;
  const s = tl.histStart + i * tl.histStep;
  return ramp(frame, s, s + tl.histGrow, LINEAR);
};
const futT = (d: Drill, j: number, frame: number) => {
  const tl = d.timeline;
  const s = tl.revealStart + j * tl.futStep;
  return ramp(frame, s, s + tl.futStep, LINEAR);
};

// Dernier prix tracé à l'écran.
export const livePrice = (d: Drill, frame: number) => {
  let p = d.history[0].o;
  d.history.forEach((k, i) => {
    const t = histT(d, i, frame);
    if (t > 0) p = candleAt(k, t).price;
  });
  d.future.forEach((k, j) => {
    const t = futT(d, j, frame);
    if (t > 0) p = candleAt(k, t).price;
  });
  return p;
};

const CandleMark: React.FC<{ k: Candle; t: number; x: number; w: number; y: (p: number) => number }> = ({ k, t, x, w, y }) => {
  if (t <= 0) return null;
  const { price, hi, lo } = candleAt(k, t);
  const bull = price >= k.o;
  const top = y(Math.max(k.o, price));
  const bodyH = Math.max(2, y(Math.min(k.o, price)) - top);
  const stroke = bull ? C.accent : C.muted;
  return (
    <g>
      <line x1={x} x2={x} y1={y(hi)} y2={y(lo)} stroke={stroke} strokeWidth={2} />
      {bull ? (
        <rect x={x - w / 2} y={top} width={w} height={bodyH} fill={C.accent} rx={1.5} />
      ) : (
        <rect x={x - w / 2 + 0.75} y={top} width={w - 1.5} height={bodyH} fill="#151A14" stroke={C.muted} strokeWidth={1.5} rx={1.5} />
      )}
    </g>
  );
};

type Level = { key: "entry" | "sl" | "tp"; price: number; start: number };

// Badges dans la colonne d'axe, écartés d'au moins 42 px pour rester lisibles.
const badgeYs = (levels: Level[], y: (p: number) => number) => {
  const sorted = levels.map((l) => ({ key: l.key, y: y(l.price) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < sorted.length; i++) sorted[i].y = Math.max(sorted[i].y, sorted[i - 1].y + 42);
  const over = sorted[sorted.length - 1].y - (plot.bottom - 4);
  if (over > 0) sorted.forEach((s) => (s.y -= over));
  return Object.fromEntries(sorted.map((s) => [s.key, s.y])) as Record<Level["key"], number>;
};

export const Chart: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const { slot, x, y, entryX } = geometry(d);
  const bodyW = Math.min(26, slot * 0.6);

  const hud = ramp(frame, tl.hudIn, tl.hudIn + 14);
  const mask = ramp(frame, tl.maskIn, tl.maskIn + 18);
  const revealed = Math.max(0, Math.min(d.future.length, (frame - tl.revealStart) / tl.futStep));
  // Le bord du masque garde une longueur d'avance sur la bougie en cours.
  const lead = ramp(frame, tl.revealStart - 8, tl.revealStart) * 0.85;
  const maskLeft = Math.min(plot.x1, entryX + (revealed + lead) * slot);
  const qO = 1 - ramp(frame, tl.revealStart - 10, tl.revealStart + 4);

  const price = livePrice(d, frame);
  const win = d.outcome === "tp";
  const hitPulse = ramp(frame, tl.hit, tl.hit + 3) * (1 - 0.6 * ramp(frame, tl.hit + 6, tl.hit + 40));
  const afterHit = ramp(frame, tl.hit, tl.hit + 12);

  const levels: Level[] = [
    { key: "entry", price: d.entry, start: tl.entryLine },
    { key: "sl", price: d.sl, start: tl.slLine },
    { key: "tp", price: d.tp, start: tl.tpLine },
  ];
  const by = badgeYs(levels, y);
  const lineLen = (start: number) => (plot.x1 - entryX) * ramp(frame, start, start + 21);
  const shown = (start: number) => ramp(frame, start, start + 12);

  const slActive = !win;
  const lvlDim = (isHitLevel: boolean) => (isHitLevel ? 1 : 1 - 0.55 * afterHit);
  const zoneO = (start: number, isHitLevel: boolean) =>
    shown(start) * (0.1 + (isHitLevel ? 0.1 * hitPulse + 0.04 * afterHit : -0.05 * afterHit));

  const gridRows = 6;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="14" stroke={rgba(C.text, 0.07)} strokeWidth="3" />
        </pattern>
        <filter id="soft" x="-30%" y="-300%" width="160%" height="700%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Grille horizontale */}
      <g opacity={hud}>
        {Array.from({ length: gridRows + 1 }, (_, i) => {
          const gy = plot.top + ((plot.bottom - plot.top) * i) / gridRows;
          return <line key={i} x1={plot.x0} x2={L.axisX1} y1={gy} y2={gy} stroke={rgba(C.text, 0.05)} strokeWidth={1.5} />;
        })}
      </g>

      {/* En-tête */}
      <g opacity={hud} fontFamily={MONO} fontSize={24} letterSpacing="3">
        <text x={plot.x0} y={L.headerY} fill={C.text} fontWeight={700}>
          {d.scenario.ticker}
          <tspan fill={C.muted} fontWeight={500}>{`  ·  ${d.scenario.timeframe}`}</tspan>
        </text>
        <text x={L.axisX1} y={L.headerY} textAnchor="end" fill={C.muted} fontSize={20}>
          {d.labels.scenarioTag}
        </text>
      </g>

      {/* Zones risque / objectif */}
      <rect x={entryX} y={y(Math.max(d.entry, d.sl))} width={plot.x1 - entryX} height={Math.abs(y(d.sl) - y(d.entry))} fill={C.loss} opacity={zoneO(tl.slLine, slActive)} />
      <rect x={entryX} y={y(Math.max(d.entry, d.tp))} width={plot.x1 - entryX} height={Math.abs(y(d.tp) - y(d.entry))} fill={C.accent} opacity={zoneO(tl.tpLine, win)} />

      {/* Ligne du dernier prix */}
      <line x1={plot.x0} x2={plot.x1} y1={y(price)} y2={y(price)} stroke={rgba(C.text, 0.16)} strokeWidth={1.5} strokeDasharray="3 7" opacity={hud * ramp(frame, tl.histStart, tl.histStart + 20)} />

      {d.history.map((k, i) => (
        <CandleMark key={`h${i}`} k={k} t={histT(d, i, frame)} x={x(i)} w={bodyW} y={y} />
      ))}
      {d.future.map((k, j) => (
        <CandleMark key={`f${j}`} k={k} t={futT(d, j, frame)} x={x(d.history.length + j)} w={bodyW} y={y} />
      ))}

      {/* Futur masqué */}
      {maskLeft < plot.x1 - 0.5 && (
        <g opacity={mask}>
          <rect x={maskLeft} y={plot.top} width={plot.x1 - maskLeft} height={plot.bottom - plot.top} fill={rgba("#000000", 0.28)} />
          <rect x={maskLeft} y={plot.top} width={plot.x1 - maskLeft} height={plot.bottom - plot.top} fill="url(#hatch)" />
          <line x1={maskLeft} x2={maskLeft} y1={plot.top} y2={plot.bottom} stroke={rgba(C.text, 0.28)} strokeWidth={2} strokeDasharray="6 8" />
          <text x={(entryX + plot.x1) / 2} y={(plot.top + plot.bottom) / 2 + 52} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={150} fill={rgba(C.text, 0.12)} opacity={qO}>
            ?
          </text>
        </g>
      )}

      {/* Lignes de trade */}
      {(
        [
          { key: "sl", price: d.sl, start: tl.slLine, color: C.loss, hit: slActive },
          { key: "tp", price: d.tp, start: tl.tpLine, color: C.accent, hit: win },
        ] as const
      ).map((lv) => (
        <g key={lv.key} opacity={lvlDim(lv.hit)}>
          {lv.hit && <line x1={entryX} x2={plot.x1} y1={y(lv.price)} y2={y(lv.price)} stroke={lv.color} strokeWidth={16} opacity={0.55 * hitPulse} filter="url(#soft)" />}
          <line x1={entryX} x2={entryX + lineLen(lv.start)} y1={y(lv.price)} y2={y(lv.price)} stroke={lv.color} strokeWidth={2.5 + (lv.hit ? 2 * hitPulse : 0)} strokeDasharray="10 8" />
        </g>
      ))}
      <line x1={entryX} x2={entryX + lineLen(tl.entryLine)} y1={y(d.entry)} y2={y(d.entry)} stroke={rgba(C.text, 0.6)} strokeWidth={2} strokeDasharray="6 6" />
      <circle cx={entryX} cy={y(d.entry)} r={7} fill={C.text} opacity={shown(tl.entryLine)} />

      {/* Badges */}
      {(
        [
          { key: "entry", label: "ENTRY", bg: rgba(C.text, 0.14), fg: C.text, start: tl.entryLine, dim: false, glowC: null },
          { key: "sl", label: "SL", bg: C.loss, fg: C.bg, start: tl.slLine, dim: win, glowC: null },
          { key: "tp", label: "TP", bg: C.accent, fg: C.bg, start: tl.tpLine, dim: !win, glowC: C.accent },
        ] as const
      ).map((b) => {
        const bx = plot.x1 + 12;
        const bw = L.axisX1 - bx;
        const o = shown(b.start) * (b.dim ? 1 - 0.55 * afterHit : 1);
        const slide = (1 - ramp(frame, b.start, b.start + 14)) * 18;
        return (
          <g key={b.key} opacity={o} transform={`translate(${slide} 0)`}>
            {b.glowC && <rect x={bx} y={by[b.key] - 17} width={bw} height={34} rx={17} fill={b.glowC} opacity={0.45} filter="url(#soft)" />}
            <rect x={bx} y={by[b.key] - 17} width={bw} height={34} rx={17} fill={b.bg} stroke={b.key === "entry" ? rgba(C.text, 0.3) : "none"} strokeWidth={1.5} />
            <text x={bx + bw / 2} y={by[b.key] + 7} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={19} letterSpacing="2.5" fill={b.fg}>
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

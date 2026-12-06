import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { livePrice } from "./Chart";
import { fmtR, fmtRR, parseAccent, type Drill } from "./model";
import { C, L, LINEAR, glow, mono, ramp, rgba, sans } from "./theme";

/* ----------------------------------------------------------------- Hook */

export const Hook: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const kO = ramp(frame, tl.hudIn, tl.hudIn + 14);
  return (
    <div style={{ position: "absolute", left: L.padX, right: L.padX, top: L.kickerTop }}>
      <div style={{ ...mono(20, { color: C.muted }), opacity: kO }}>{d.labels.kicker}</div>
      <div style={{ marginTop: 18 }}>
        {d.scenario.hook.lines.map((line, i) => {
          const s = tl.hookIn + i * 6;
          const t = ramp(frame, s, s + 22);
          return (
            <div key={i} style={{ ...sans(66, { color: C.text }), opacity: t, transform: `translateY(${(1 - t) * 26}px)` }}>
              {parseAccent(line).map((seg, k) => (
                <span key={k} style={seg.accent ? { color: C.accent, textShadow: `0 0 28px ${rgba(C.accent, 0.3)}` } : undefined}>
                  {seg.text}
                </span>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* --------------------------------------------- Bloc central sous le graphique */

const Block: React.FC<{ o: number; children: React.ReactNode; y?: number }> = ({ o, children, y = 0 }) =>
  o <= 0.001 ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: L.readoutTop, textAlign: "center", opacity: o, transform: `translateY(${y}px)` }}>
      {children}
    </div>
  );

// 3 → 2 → 1 posé juste au-dessus des boutons. Chaque chiffre entre sec (3 frames,
// léger dépassement d'échelle) et coupe net au suivant ; le « 1 » coupe sur le clic.
const DIGIT = 168;
const DIGIT_TOP = L.btn.top - 34 - DIGIT;

const Countdown: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const marks = [...tl.countdown, tl.countdownEnd];
  let k = -1;
  for (let i = 0; i < 3; i++) if (frame >= marks[i]) k = i;
  if (k < 0 || frame >= tl.countdownEnd) return null;
  const at = marks[k];
  const next = marks[k + 1];
  const o = ramp(frame, at, at + 3, LINEAR) * (1 - ramp(frame, next - 3, next, LINEAR));
  const s = 1.18 - 0.18 * ramp(frame, at, at + 9);
  const flash = 1 - ramp(frame, at, at + 18);
  const labelO = ramp(frame, marks[0], marks[0] + 6);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: DIGIT_TOP - 40, textAlign: "center", ...mono(20, { color: C.muted }), opacity: labelO }}>
        {d.labels.decideIn}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: DIGIT_TOP,
          height: DIGIT,
          textAlign: "center",
          ...mono(DIGIT, { color: C.text, fontWeight: 700, letterSpacing: "0", lineHeight: `${DIGIT}px` }),
          opacity: o,
          transform: `scale(${s})`,
          textShadow: `0 0 ${Math.round(36 * flash)}px ${rgba(C.text, 0.35 * flash)}`,
        }}
      >
        {3 - k}
      </div>
    </>
  );
};

const RiskReward: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const t = ramp(frame, tl.rrIn, tl.rrIn + 18);
  const o = t * (1 - ramp(frame, tl.revealStart - 6, tl.revealStart + 4));
  return (
    <Block o={o} y={(1 - t) * 16}>
      <div style={mono(20, { color: C.muted })}>{d.labels.riskReward}</div>
      <div style={{ ...sans(92, { color: C.text }), marginTop: 18 }}>{fmtRR(d.rr)}</div>
    </Block>
  );
};

const OpenPnl: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const o = ramp(frame, tl.revealStart, tl.revealStart + 10) * (1 - ramp(frame, tl.resultIn - 4, tl.resultIn + 2));
  const r = Math.max(-1, Math.min(d.rr, ((livePrice(d, frame) - d.entry) * d.dir) / d.risk));
  const color = r > 0.05 ? C.accent : r < -0.05 ? C.loss : C.text;
  return (
    <Block o={o}>
      <div style={mono(20, { color: C.muted })}>{d.labels.openPnl}</div>
      <div style={{ ...sans(92, { color, fontVariantNumeric: "tabular-nums" }), marginTop: 18 }}>{fmtR(r)}</div>
    </Block>
  );
};

const Result: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  if (frame < tl.resultIn) return null;
  const t = ramp(frame, tl.resultIn, tl.resultIn + 22);
  const color = d.outcome === "tp" ? C.accent : C.loss;
  return (
    <Block o={ramp(frame, tl.resultIn, tl.resultIn + 8)}>
      <div style={mono(22, { color, fontWeight: 700 })}>{d.outcome === "tp" ? d.labels.tpHit : d.labels.slHit}</div>
      <div style={{ ...sans(176, { color, letterSpacing: "-0.05em", lineHeight: 1 }), marginTop: 8, textShadow: glow(color, 1.4), transform: `scale(${0.88 + 0.12 * t})` }}>
        {fmtR(d.resultR)}
      </div>
    </Block>
  );
};

export const Readout: React.FC<{ d: Drill }> = ({ d }) => (
  <>
    <Countdown d={d} />
    <RiskReward d={d} />
    <OpenPnl d={d} />
    <Result d={d} />
  </>
);

/* ------------------------------------------------------ Boutons de décision */

const Arrow: React.FC<{ up: boolean; color: string }> = ({ up, color }) => (
  <svg width={40} height={40} viewBox="0 0 24 24" style={{ transform: up ? undefined : "rotate(180deg)" }}>
    <path d="M12 20 V5 M5.5 11.5 L12 5 L18.5 11.5" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DecisionButtons: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const inT = ramp(frame, tl.buttonsIn, tl.buttonsIn + 24);
  const lit = ramp(frame, tl.pick, tl.pick + 5);
  const press = frame >= tl.pick ? 0.97 + 0.03 * ramp(frame, tl.pick, tl.pick + 14) : 1;
  const w = (L.axisX1 - L.padX - L.btn.gap) / 2;
  const chosen = d.dir === 1 ? 0 : 1;
  const tagO = ramp(frame, tl.pickTag, tl.pickTag + 14);

  const buttons = [
    { label: d.labels.long, up: true },
    { label: d.labels.short, up: false },
  ];
  return (
    <>
      {buttons.map((b, i) => {
        const isChosen = i === chosen;
        const bg = isChosen ? interpolateColors(lit, [0, 1], [rgba(C.text, 0.03), C.accent]) : rgba(C.text, 0.03);
        const fg = isChosen ? interpolateColors(lit, [0, 1], [C.text, C.bg]) : C.text;
        const border = isChosen ? interpolateColors(lit, [0, 1], [rgba(C.text, 0.2), C.accent]) : rgba(C.text, 0.2);
        return (
          <div
            key={b.label}
            style={{
              position: "absolute",
              left: L.padX + i * (w + L.btn.gap),
              top: L.btn.top,
              width: w,
              height: L.btn.h,
              boxSizing: "border-box",
              borderRadius: 28,
              border: `2px solid ${border}`,
              background: bg,
              boxShadow: isChosen && lit > 0 ? glow(C.accent, lit) : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
              color: fg,
              ...sans(50, { fontWeight: 700, letterSpacing: "0.02em" }),
              opacity: inT * (isChosen ? 1 : 1 - 0.55 * lit),
              transform: `translateY(${(1 - inT) * 40}px) scale(${isChosen ? press : 1})`,
            }}
          >
            {b.label}
            <Arrow up={b.up} color={fg} />
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: L.padX + chosen * (w + L.btn.gap),
          width: w,
          top: L.btn.top + L.btn.h + 24,
          textAlign: "center",
          ...mono(18, { color: C.accent }),
          opacity: tagO * 0.9,
          transform: `translateY(${(1 - tagO) * 10}px)`,
        }}
      >
        {d.labels.pick}
      </div>
    </>
  );
};

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Drill } from "./model";
import { C, glow, mono, ramp, rgba, sans } from "./theme";

const TITLE_TOP = 640;

export const Outro: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const o = d.outro;
  const rise = ramp(frame, tl.outroIn, tl.outroIn + 26);
  const bar = ramp(frame, tl.bar, tl.bar + 26);
  const sub = ramp(frame, tl.subtitle, tl.subtitle + 20);
  const cta = ramp(frame, tl.cta, tl.cta + 22);
  const note = ramp(frame, tl.cta + 10, tl.cta + 28);
  const disc = ramp(frame, tl.disclaimer, tl.disclaimer + 20);
  const pulse = 1 + 0.18 * Math.sin((frame - tl.cta) / 11);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 32% at 50% 44%, ${rgba(C.accent, 0.06 * rise)}, rgba(0,0,0,0) 70%)` }} />

      <div style={{ position: "absolute", left: 0, right: 0, top: TITLE_TOP, height: 170, overflow: "hidden", textAlign: "center" }}>
        <div style={{ ...sans(150, { color: C.text, letterSpacing: "-0.045em", lineHeight: "170px" }), transform: `translateY(${(1 - rise) * 100}%)` }}>{o.title}</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 540 - 270 * bar,
          width: 540 * bar,
          top: TITLE_TOP + 186,
          height: 5,
          borderRadius: 3,
          background: C.accent,
          boxShadow: glow(C.accent, 0.8),
        }}
      />
      <div style={{ position: "absolute", left: 80, right: 80, top: TITLE_TOP + 236, textAlign: "center", ...sans(44, { color: rgba(C.text, 0.82), fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.2 }), opacity: sub, transform: `translateY(${(1 - sub) * 18}px)` }}>
        {o.subtitle}
      </div>

      <div
        style={{
          position: "absolute",
          left: 540 - 310,
          width: 620,
          top: TITLE_TOP + 400,
          height: 128,
          borderRadius: 28,
          background: C.accent,
          color: C.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...sans(50, { fontWeight: 700, letterSpacing: "-0.02em" }),
          boxShadow: glow(C.accent, 1.1 * pulse),
          opacity: cta,
          transform: `translateY(${(1 - cta) * 30}px) scale(${0.96 + 0.04 * cta})`,
        }}
      >
        {o.cta}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: TITLE_TOP + 400 + 128 + 34, textAlign: "center", ...mono(21, { color: rgba(C.text, 0.62), letterSpacing: "0.18em" }), opacity: note, transform: `translateY(${(1 - note) * 10}px)` }}>
        {o.ctaNote}
      </div>

      <div style={{ position: "absolute", left: 100, right: 100, bottom: 150, textAlign: "center", ...mono(17, { color: C.muted, letterSpacing: "0.12em", lineHeight: 1.65 }), opacity: disc }}>
        {o.disclaimer}
      </div>
    </AbsoluteFill>
  );
};

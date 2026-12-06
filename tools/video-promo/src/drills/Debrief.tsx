import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { fmtR, type Drill } from "./model";
import { C, EASE_IN, L, mono, ramp, rgba, sans } from "./theme";

export const Debrief: React.FC<{ d: Drill }> = ({ d }) => {
  const frame = useCurrentFrame();
  const tl = d.timeline;
  const inT = ramp(frame, tl.debriefIn, tl.debriefIn + 24);
  const outT = ramp(frame, tl.debriefOut, tl.outro + 6, EASE_IN);
  const { happened, rule } = d.scenario.debrief;
  const color = d.outcome === "tp" ? C.accent : C.loss;
  const enter = (at: number) => {
    const t = ramp(frame, at, at + 20);
    return { opacity: t, transform: `translateY(${(1 - t) * 22}px)` };
  };

  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: `150px ${L.padX - 10}px 120px`, opacity: inT * (1 - outT) }}>
      <div
        style={{
          transform: `translateY(${(1 - inT) * 50 - outT * 50}px)`,
          borderRadius: 32,
          border: `1.5px solid ${rgba(C.text, 0.09)}`,
          background: rgba(C.text, 0.03),
          padding: "52px 56px 56px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={mono(20, { color: C.muted })}>{d.labels.debrief}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 18px", borderRadius: 999, background: rgba(color, 0.1), border: `1.5px solid ${rgba(color, 0.35)}` }}>
            <span style={sans(30, { color, letterSpacing: "-0.02em", lineHeight: 1 })}>{fmtR(d.resultR)}</span>
            <span style={mono(16, { color })}>{d.outcome === "tp" ? d.labels.tpHit : d.labels.slHit}</span>
          </div>
        </div>
        <div style={{ height: 1.5, background: rgba(C.text, 0.08), margin: "34px 0 40px" }} />

        <div style={enter(tl.happenedIn)}>
          <div style={mono(19, { color: C.muted, fontWeight: 700 })}>{d.labels.happened}</div>
          <div style={sans(44, { color: rgba(C.text, 0.92), fontWeight: 500, letterSpacing: "-0.015em", lineHeight: 1.24, marginTop: 14 })}>{happened}</div>
        </div>

        <div
          style={{
            marginTop: 48,
            padding: "30px 34px 34px",
            borderRadius: 20,
            borderLeft: `5px solid ${C.accent}`,
            background: rgba(C.accent, 0.07),
            ...enter(tl.ruleIn),
          }}
        >
          <div style={mono(19, { color: C.accent, fontWeight: 700 })}>{d.labels.rule}</div>
          <div style={sans(52, { color: C.text, fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1.14, marginTop: 14 })}>{rule}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

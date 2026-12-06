import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, type CalculateMetadataFunction } from "remotion";
import { Chart } from "./Chart";
import { Debrief } from "./Debrief";
import { derive, type Scenario } from "./model";
import { Outro } from "./Outro";
import { DecisionButtons, Hook, Readout } from "./Stage";
import { C, EASE_IN, L, mono, ramp, rgba } from "./theme";

// La durée vient du scénario (timing) : le rendu échoue ici, avec un message clair,
// si le JSON est invalide ou si ses bougies ne touchent ni le SL ni le TP.
export const drillMetadata: CalculateMetadataFunction<Scenario> = ({ props }) => ({
  durationInFrames: derive(props).timeline.duration,
});

const SimTag: React.FC<{ label: string }> = ({ label }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", right: L.padX, top: L.simTagTop, ...mono(19, { color: rgba(C.text, 0.55) }), opacity: ramp(frame, 0, 10) }}>
      {label}
    </div>
  );
};

const HitFlash: React.FC<{ color: string; at: number }> = ({ color, at }) => {
  const frame = useCurrentFrame();
  const t = ramp(frame, at, at + 3) * (1 - ramp(frame, at + 4, at + 36));
  if (t <= 0) return null;
  return <AbsoluteFill style={{ boxShadow: `inset 0 0 280px 30px ${rgba(color, 0.32 * t)}` }} />;
};

// Sound design : sons générés par make_drill_sfx.py, calés sur la timeline du scénario.
const Sfx: React.FC<{ d: ReturnType<typeof derive> }> = ({ d }) => {
  const tl = d.timeline;
  const cue = (key: string, at: number, file: string, seconds: number) => (
    <Sequence key={key} from={Math.round(at)} durationInFrames={tl.f(seconds)} layout="none">
      <Audio src={staticFile(`drills/sfx/${file}.wav`)} />
    </Sequence>
  );
  // Tapis ambiant sur toute la vidéo : fondu d'entrée 0,4 s, de sortie 0,6 s
  // calé sur la dernière frame, quelle que soit la durée du scénario.
  const fadeIn = tl.f(0.4);
  const fadeOut = tl.f(0.6);
  const ambientVolume = (frame: number) =>
    Math.max(0, Math.min(1, frame / fadeIn, (tl.duration - 1 - frame) / fadeOut));
  return (
    <>
      <Audio src={staticFile("drills/sfx/ambient.wav")} volume={ambientVolume} />
      {tl.countdown.map((at, i) => cue(`tick${i}`, at, "tick", 0.1))}
      {cue("click", tl.pick, "click", 0.2)}
      {d.outcome === "tp" ? cue("win", tl.hit, "win", 1.85) : cue("loss", tl.hit, "loss", 0.75)}
    </>
  );
};

export const Drill: React.FC<Scenario> = (props) => {
  const d = useMemo(() => derive(props), [props]);
  const frame = useCurrentFrame();
  const tl = d.timeline;

  // Plan graphique : légère poussée continue, puis sortie vers le haut avant le débrief.
  const out = ramp(frame, tl.chartOut, tl.debrief + 8, EASE_IN);
  const push = 1 + 0.025 * ramp(frame, 0, tl.debrief, (t) => t);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 45% at 50% 46%, ${rgba(C.accent, 0.035)}, rgba(0,0,0,0) 70%)` }} />

      {frame < tl.debrief + 10 && (
        <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${-60 * out}px) scale(${push})`, transformOrigin: "540px 900px" }}>
          <Chart d={d} />
          <Hook d={d} />
          <Readout d={d} />
          <DecisionButtons d={d} />
        </AbsoluteFill>
      )}
      <HitFlash color={d.outcome === "tp" ? C.accent : C.loss} at={tl.hit} />

      {frame >= tl.debrief - 4 && frame < tl.outro + 10 && <Debrief d={d} />}
      {frame >= tl.outro - 4 && <Outro d={d} />}

      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
      <SimTag label={d.labels.simTag} />
      <Sfx d={d} />
    </AbsoluteFill>
  );
};

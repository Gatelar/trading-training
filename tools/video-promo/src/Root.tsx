import { Composition, Folder } from "remotion";
import { HOOK_CONTROL, TapeSensePromo, type PromoProps } from "./TapeSensePromo";
import T from "./timing.json";
import { Drill, drillMetadata } from "./drills/Drill";
import { FPS, HEIGHT, WIDTH } from "./drills/model";
import { SCENARIOS } from "./drills/registry";

// Test d'ads n°1 : une seule variable, le hook. Corps, CTA et mentions légales communs.
const HOOK_B: PromoProps = {
  lead: ["Ce graphique", "monte ou casse ?"],
  slam: [[{ text: "Tu as" }], [{ text: "3 secondes.", accent: true }]],
  emphasis: "accent",
};

const HOOK_C: PromoProps = {
  lead: ["Personne ne t'apprend", "à lire un graphique."],
  slam: [[{ text: "On te vend" }], [{ text: "des signaux.", accent: true }]],
  emphasis: "loss",
};

// A2 : les mots du contrôle, découpés comme B et C (amorce dès 0,2 s, slam à 1,9 s).
// Seule la copie change par rapport à B et C : c'est elle qui isole l'effet des mots.
const HOOK_A2: PromoProps = {
  lead: ["Le marché"],
  slam: [[{ text: "ne t'attendra" }], [{ text: "pas.", accent: true }]],
  emphasis: "accent",
};

const VARIANTS: { id: string; props: PromoProps }[] = [
  { id: "AdA-Controle", props: HOOK_CONTROL },
  { id: "AdA2-ControleAmorce", props: HOOK_A2 },
  { id: "AdB-Defi", props: HOOK_B },
  { id: "AdC-AntiSignaux", props: HOOK_C },
];

export const RemotionRoot: React.FC = () => (
  <>
    {VARIANTS.map((v) => (
      <Composition
        key={v.id}
        id={v.id}
        component={TapeSensePromo}
        defaultProps={v.props}
        durationInFrames={T.duration}
        fps={T.fps}
        width={1080}
        height={1920}
      />
    ))}
    {/* 3-Second Drills : une composition par fichier de src/drills/scenarios. */}
    <Folder name="Drills">
      {SCENARIOS.map((s) => (
        <Composition
          key={s.id}
          id={`Drill-${s.id}`}
          component={Drill}
          defaultProps={s}
          calculateMetadata={drillMetadata}
          durationInFrames={19 * FPS}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
      ))}
    </Folder>
  </>
);

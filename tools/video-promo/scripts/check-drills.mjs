// Valide chaque scénario de src/drills/scenarios sans lancer Remotion :
//   npm run drills:check
// Affiche l'issue réelle du trade (premier niveau touché), le R, la durée.
import { readdirSync, readFileSync } from "node:fs";
import { derive } from "../src/drills/model.ts";

const dir = new URL("../src/drills/scenarios/", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
let failed = 0;

for (const file of files) {
  try {
    const d = derive(JSON.parse(readFileSync(new URL(file, dir), "utf8")));
    const result = d.outcome === "tp" ? `TP  +${d.rr.toFixed(1)}R` : "SL  -1.0R";
    console.log(
      `ok    ${file.padEnd(36)} ${d.scenario.trade.direction.padEnd(5)} ${result}  ` +
        `bougie future #${d.hitIndex + 1}/${d.future.length}  ${d.totalSeconds.toFixed(1)} s  → Drill-${d.scenario.id}`,
    );
  } catch (e) {
    failed++;
    console.log(`ERREUR ${file}\n       ${e instanceof Error ? e.message : e}`);
  }
}
if (files.length === 0) console.log("Aucun scénario dans src/drills/scenarios.");
process.exit(failed ? 1 : 0);

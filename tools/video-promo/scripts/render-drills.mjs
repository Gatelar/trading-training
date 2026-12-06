// Rend les drills en MP4 1080×1920 / 60 fps dans out/drills/ :
//   npm run drills:render                       → tous les scénarios
//   npm run drills:render -- btcusd-panic-short → seulement ces id
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dir = new URL("../src/drills/scenarios/", import.meta.url);
const only = process.argv.slice(2);

// Les sons ne sont pas versionnés : on les synthétise s'il en manque un.
const SFX = ["tick", "click", "win", "loss", "ambient"];
const missing = SFX.filter((n) => !existsSync(new URL(`../public/drills/sfx/${n}.wav`, import.meta.url)));
if (missing.length) {
  console.log(`Sons manquants (${missing.join(", ")}) : python make_drill_sfx.py`);
  const sfx = spawnSync("python", ["make_drill_sfx.py"], { cwd: root, stdio: "inherit" });
  if (sfx.status !== 0) {
    console.error("Échec de la génération des sons (Python 3 + numpy requis).");
    process.exit(sfx.status ?? 1);
  }
}

const check = spawnSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/check-drills.mjs"], { cwd: root, stdio: "inherit" });
if (check.status !== 0) process.exit(check.status ?? 1);

const ids = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")).id)
  .filter((id) => only.length === 0 || only.includes(id));

const unknown = only.filter((id) => !ids.includes(id));
if (unknown.length) {
  console.error(`id inconnu(s) : ${unknown.join(", ")}`);
  process.exit(1);
}

for (const id of ids) {
  console.log(`\n▶ Drill-${id}`);
  // id validé par check-drills ([a-z0-9-]) : la ligne de commande est sûre.
  const r = spawnSync(`npx remotion render Drill-${id} out/drills/${id}.mp4`, { cwd: root, stdio: "inherit", shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

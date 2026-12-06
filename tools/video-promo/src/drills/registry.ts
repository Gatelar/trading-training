import type { Scenario } from "./model";

// Chaque .json déposé dans scenarios/ devient une composition « Drill-<id> », sans
// rien déclarer ailleurs. require.context est résolu par le webpack de Remotion.
type Ctx = { keys(): string[]; (key: string): unknown };
const ctx = (require as unknown as { context(dir: string, deep: boolean, re: RegExp): Ctx }).context("./scenarios", false, /\.json$/);

export const SCENARIOS: Scenario[] = ctx
  .keys()
  .sort()
  .map((k) => ctx(k) as Scenario);

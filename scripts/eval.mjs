// Runs the checker on the fictional test set and prints what it caught and missed.
// Usage: npm run eval
import { scoreTestSet } from "../src/testset/score.js";

const s = scoreTestSet();
const pct = (a, b) => b ? `${Math.round((a / b) * 100)}%` : "n/a";

console.log("\nCase  Planted                      Caught                       Missed                     Extra flags");
for (const r of s.rows){
  const col = (v, w) => (v.join(", ") || "-").padEnd(w);
  console.log(`${r.id.padEnd(5)} ${col(r.expected, 28)} ${col(r.caught, 28)} ${col(r.missed, 26)} ${r.extra.join(", ") || "-"}`);
}
console.log(`
Seeded petitions:   ${s.seeded}
Planted problems:   ${s.planted}
Caught:             ${s.caught} (${pct(s.caught, s.planted)})
Flags raised:       ${s.raised}
Not planted:        ${s.extra} (false-flag rate ${pct(s.extra, s.raised)})
Clean controls:     ${s.cleanControls} of ${s.controls}
`);

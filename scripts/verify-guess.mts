/**
 * Checks the written guesstimates: every factor of the model is in its text, the second route lands inside the range,
 * swing factors match their labels, and each "a × b = c" in the statement, sanity check, table and sample answers is recomputed.
 */
import { GUESS_PROBLEMS, GUESS_RUBRIC, totalOf } from "../src/data/problems-guess";
import { MUTANTS, chains, near } from "./arith.mts";
import { LESSON } from "./guess-lesson.mts";
const bad: string[] = []; let sums = 0;
for (const p of GUESS_PROBLEMS) {
  const t = totalOf(p), s = p.second!.factors.reduce((a, b) => a * b, 1), say = (m: string) => bad.push(`${p.id}: ${m}`);
  if (!(p.range[0] < t && t < p.range[1])) say("the model is outside its range"); if (!(p.range[0] <= s && s <= p.range[1])) say(`the second route (${s}) is outside the range`);
  for (const r of p.model) for (const f of r.factors) { const nums = [...r.assumption.matchAll(/₹?[\d,]+(?:\.\d+)?/g)].map((m) => Number(m[0].replace(/[₹,]/g, ""))).concat([...r.segment.matchAll(/[\d,]+/g)].map((m) => Number(m[0].replace(/,/g, "")))); if (![f, f * 100, f / 1e5, 1 / f].some((x) => nums.some((n) => near(n, x, 1e-6))) && !(f === 1 / 12 && /one in 12/.test(r.assumption))) say(`${f} is not in "${r.assumption}"`); }
  for (const w of p.swings!) { const lo = totalOf(p, [[w, 0]]), hi = totalOf(p, [[w, 1]]); if (!(Math.min(lo, hi) < t && t < Math.max(lo, hi))) say(`swing "${w.what}" does not surround the model`); }
  const strong = p.samples!.find((x) => x.label === "Strong")!; if (strong.got.length !== GUESS_RUBRIC.length) say("the strong answer misses points"); for (const x of p.samples!) if (x.got.some((g) => g < 0 || g >= GUESS_RUBRIC.length)) say("unknown rubric point");
  for (const [where, text] of [["second", p.second!.text], ["sanity", p.sanity], ...p.model.map((r) => ["model", r.assumption]), ...p.samples!.filter((x) => x.label !== "Weak").map((x) => [x.label, x.text])] as [string, string][]) for (const [src, got, want] of chains(text)) { sums++; if (!near(got, want)) say(`${where}: ${src} gives ${got}`); }
  console.log(p.id, "model", t.toPrecision(5), p.unit, "| second", s.toPrecision(4), "| range", p.range.map((x) => x.toPrecision(4)).join(" to "), "|", p.swings!.map((w) => `${w.what}: ${totalOf(p, [[w, 0]]).toPrecision(4)} to ${totalOf(p, [[w, 1]]).toPrecision(4)}`).join("; "));
}
for (const [src, got, want] of chains(LESSON)) { sums++; if (!near(got, want)) bad.push(`lesson: ${src} gives ${got}`); }
for (const wrong of MUTANTS) if (!chains(wrong).some(([, a, b]) => !near(a, b))) bad.push(`the checker misses ${wrong}`);
console.log(`${GUESS_PROBLEMS.length} guesstimates, ${sums} products recomputed`); if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log("guesstimates OK");

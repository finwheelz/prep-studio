/**
 * Written cases: reads the numbers back out of the exhibits as the learner sees them, solves each case a second way
 * (orders, hours, minutes and groups one at a time), and compares with the checked answers. Then recomputes every written calculation.
 */
import { WRITTEN_CASES } from "../src/data/problems-written";
import { MUTANTS, chains, near } from "./arith.mts";
const bad: string[] = []; let sums = 0, compared = 0;
const by = Object.fromEntries(WRITTEN_CASES.map((c) => [c.id, c]));
const nums = (s: string) => [...s.replace(/(\d),(?=\d)/g, "$1").matchAll(/(\d+(?:\.\d+)?)\s?(lakh|crore)?/g)].map((m) => Number(m[1]) * (m[2] === "lakh" ? 1e5 : m[2] === "crore" ? 1e7 : 1));
const row = (id: string, start: string) => { const l = by[id].statement.split("\n").find((x) => x.startsWith(`| ${start}`)); if (!l) throw new Error(`${id}: no row ${start}`); return nums(l.slice(start.length + 2)); };
const fences = (id: string) => [...by[id].statement.matchAll(/```chart\n(.+)\n```/g)].map((m) => JSON.parse(m[1]) as { series: { values: number[] }[] });
const say = (id: string, got: number[]) => { const want = by[id].sections.flatMap((s) => (s.checks ?? []).map((c) => ({ ...c, s: s.id }))); if (want.length !== got.length) return void bad.push(`${id}: ${want.length} checks, ${got.length} recomputed`); want.forEach((w, i) => { compared++; if (Math.abs(w.value - got[i]) > w.tol / 2 + 1e-9) bad.push(`${id} ${w.label}: ${w.value} but the exhibits give ${got[i]}`); if (!(w.tol < Math.abs(w.value) * 0.06 + 1e-9)) bad.push(`${id} ${w.label}: tolerance too wide`); }); };
{ const id = "case-laundry", [hn0, hn1] = row(id, "Home orders"), hp = row(id, "Price per home order"), hv = row(id, "Cost that changes with each home order"), tn = row(id, "Hotel orders"), tp = row(id, "Price per hotel order"), tv = row(id, "Cost that changes with each hotel order"), fx = row(id, "Rent, salaries");
  const [hh, th] = nums(/A home order takes .*?, a hotel order [\d.]+/.exec(by[id].statement)![0]); const pr = (y: number, h: number, t: number) => { let p = -fx[y]; for (let i = 0; i < h; i++) p += hp[y] - hv[y]; for (let i = 0; i < t; i++) p += tp[y] - tv[y]; return p; };
  if (hn1 * hh + tn[1] * th !== 28000) bad.push("laundry: the machines are not exactly full"); const now = pr(1, hn1, tn[1]);
  say(id, [pr(0, hn0, tn[0]) / 1e5, now / 1e5, (pr(0, hn1, tn[0]) - pr(0, hn0, tn[0])) / 1e5, (pr(1, hn1 + 2, tn[1]) - now) / (2 * hh), (pr(1, hn1, tn[1] + 5) - now) / (5 * th), (pr(1, hn0, tn[0]) - now) / 1e5]); }
{ const id = "case-glasses", v = (s: string) => row(id, s), people = v("People")[0], pairs = (people / 100) * v("Need glasses")[0] / v("Buy a new pair every")[0], all = pairs * v("Average price")[0], ch = (all / 100) * v("Sales that go to chains")[0], sh = v("Share of the sales"), left = v("Left from each rupee")[0] / 100, rent = v("Rent and salaries")[0], open = v("Cost to open")[0];
  const run = (k: number, s: number) => { const y = ((ch * s) / 100) * left - k * rent; let paid = 0, t = 0; while (paid < k * open) { paid += y / 1000; t += 1 / 1000; } return [y / 1e5, t]; }; const a = run(4, sh[0]), b = run(2, sh[1]); let e = 0; while (((ch * e) / 100) * left < 4 * rent) e += 0.001;
  say(id, [all / 1e7, ch / 1e7, ...a, ...b, e]); }
{ const id = "case-lab", arr = fences(id)[0].series[0].values, sign = row(id, "Doctor checks")[0], an = row(id, "Analyse")[0], normal = nums(/(\d+)% of reports are normal/.exec(by[id].statement)![0])[0];
  // Minute by minute, one queue in front of the slowest step.
  const sim = (cap: number) => { let q = 0, m = 0, w = 0; for (let t = 0; t < 300 * 60; t++) { q = Math.max(0, q + arr[Math.floor(t / 3600)] / 3600 - cap / 3600); if (q > m) { m = q; w = q / cap; } } return [m, w]; }; const s0 = sim(Math.min(sign, an, row(id, "Spin")[0])); let docs = 0; for (let r = 0; docs < sign; r++) { if (r % 10 >= normal / 10) docs++; if (docs === sign) { docs = r + 1; break; } }
  const s1 = sim(an); say(id, [Math.round(s0[0]), s0[1], sim(Math.min(sign, 2 * an))[1], docs, s1[1]]); }
{ const id = "case-scooter-loans", g = ["Salaried, score", "Salaried, below", "Self-employed, score", "Self-employed, below"].map((s) => row(id, s).filter((x) => x !== 700)); const m = nums(/earns ₹[\d,]+ after all costs\. A loan that defaults loses ₹[\d,]+/.exec(by[id].statement)![0]), [gain, loss] = m, call = nums(/cost ₹\d+ per loan/.exec(by[id].statement)![0])[0], [from, to] = nums(/defaults from .*?%\./.exec(by[id].statement)![0]);
  const profit = (ids: number[], k = 1) => ids.reduce((a, i) => { const b = (g[i][0] * g[i][1] * k) / 100; return a + (g[i][0] - b) * gain - b * loss; }, 0); let e = 0; while ((100 - e) * gain > e * loss) e += 0.01; const subsets = Array.from({ length: 16 }, (_, x) => [0, 1, 2, 3].filter((i) => (x >> i) & 1)), best = subsets.sort((a, b) => profit(b) - profit(a))[0]; if (best.join() !== "0,1,2") bad.push("loans: another rule is best");
  say(id, [e, profit([0, 1]) / 1e5, profit([0, 2]) / 1e5, profit(best) / 1e5, profit(best, 1.5) / 1e5, (((100 - to) * gain - to * loss) - ((100 - from) * gain - from * loss)) / 100 - call]); }
{ const id = "case-cycles", [r, t] = fences(id), z = ["Metro stations", "Campuses", "Lakes and parks", "Business parks"].map((s) => row(id, s)), wk = (i: number) => { let x = 0; for (let d = 0; d < 7; d++) x += r.series[d < 5 ? 0 : 1].values[i]; return x; };
  const zone = (i: number, cyc: number, total: number) => total * z[i][1] - cyc * 7 * z[i][2]; const add = 25, more = (i: number) => { const n0 = z[i][0], all = n0 * wk(i); return (zone(i, n0 * (1 + add / 100), all * (1 + t.series[0].values[i] / 100)) - zone(i, n0, all)) / ((n0 * add) / 100); };
  const x = [0, 1, 2, 3].map(more); if (x.filter((v) => v > 0).length !== 1) bad.push("cycles: more than one zone gains"); say(id, [zone(0, 1, wk(0)), zone(3, 1, wk(3)), x[0], x[1], 9000 / x[1] / 52, x[1] - x[3], (z[1][0] * 0.25 * (x[1] - x[3]) * 52) / 1e5]); }
for (const c of WRITTEN_CASES) {
  for (const [w, text] of [...c.sections.map((s) => [s.id, s.model]), ...(c.samples ?? []).filter((s) => s.label !== "Weak").map((s) => [s.label, s.text])]) for (const [src, got, want] of chains(text)) { sums++; if (!near(got, want)) bad.push(`${c.id} ${w}: ${src} gives ${got}`); }
  if (c.samples!.find((s) => s.label === "Strong")!.got.length !== c.rubric.length) bad.push(`${c.id}: the strong answer misses points`);
}
for (const m of MUTANTS) if (!chains(m).some(([, a, b]) => !near(a, b))) bad.push(`the checker misses ${m}`);
console.log(`${WRITTEN_CASES.length} written cases: ${compared} answers recomputed from the exhibits, ${sums} written calculations recomputed`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log("written cases OK");

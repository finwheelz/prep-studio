// Proves every quiz item and writes src/data/verified.json ("<hash> <level> <date>" per item).
//   C computed        Python or a content spec derives the answer from the question's data
//   E executed        the code in the question is run
//   X exhausted       a solver enumerates every case
//   D double-solved   two blind AI solvers matched the key and an adversary could not defend another option
//                     (src/data/reviews.json, tied to the exact text they saw)
// An item with no proof is quarantined: the site does not show it. docs/QUARANTINE.md lists them with reasons.
//
//   npx tsx scripts/verify-items.mts           prove everything and rewrite the two files
//   npx tsx scripts/verify-items.mts --check   prove everything; fail if a committed file differs (CI)
// Python checks run in Pyodide (the site's own runtime), in two processes at once.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ALL_QUIZ as QUIZ, topicById } from "../src/data/syllabus";
import { CONCEPT_ITEMS } from "../src/lib/concept-items";
import { GEN_VERIFIERS } from "../src/data/gen";
import { itemHash, questionHash, type Level } from "../src/lib/verified";
import type { QuizItem } from "../src/lib/types";
import { proveBank } from "./bank-core.mts";

const ALL_QUIZ = [...QUIZ, ...CONCEPT_ITEMS];
const LANES = 2, OUT = "src/data/verified.json", QUAR = "docs/QUARANTINE.md", REV = "src/data/reviews.json";
/** A check that only repeats a constant proves nothing. */
const isLiteral = (py: string) => /^\s*answer\s*=\s*-?[\d.]+\s*$/.test(py);
const pyItems = ALL_QUIZ.filter((q) => q.check && "py" in q.check && !isLiteral(q.check.py));
const accepts = (q: QuizItem, got: number, answer = q.answer) => (q.options ? got === answer : Math.abs(got - answer) <= (q.tol ? q.tol / 2 : 1e-9));

if (process.argv.includes("--lane")) { await lane(Number(process.argv[process.argv.indexOf("--lane") + 1])); process.exit(0); }

/** Runs its share of the Python checks and prints one JSON line of results. */
async function lane(n: number) {
  const { loadPyodide } = await import("pyodide");
  const dir = resolve("public/pyodide") + "/";
  if (!existsSync(dir + "pyodide-lock.json")) throw new Error("public/pyodide missing: run node scripts/copy-pyodide.mjs");
  const py = await loadPyodide({ indexURL: dir, stdout: () => {}, stderr: () => {} });
  const loaded = new Set<string>(); const res: Record<string, number | string> = {};
  for (const q of pyItems.filter((_, i) => i % LANES === n)) {
    const c = q.check as { py: string; packages?: string[] };
    try {
      const need = (c.packages ?? []).filter((p) => !loaded.has(p));
      if (need.length) {
        // Seaborn is not in the Pyodide distribution: load its vendored wheel after its dependencies.
        const plain = need.filter((p) => p !== "seaborn");
        if (need.includes("seaborn")) plain.push("numpy", "pandas", "matplotlib", "scipy");
        await py.loadPackage(plain, { messageCallback: () => {} });
        if (need.includes("seaborn")) await py.loadPackage(dir + "seaborn-0.13.2-py3-none-any.whl", { messageCallback: () => {} });
        need.forEach((p) => loaded.add(p));
      }
      const ns = py.globals.get("dict")();
      py.runPython(c.py, { globals: ns });
      const got = ns.get("answer"); ns.destroy();
      res[q.id] = typeof got === "number" && Number.isFinite(got) ? got : `did not assign a number to answer (got ${got})`;
    } catch (e) { res[q.id] = String(e).split("\n").slice(-2).join(" "); }
  }
  process.stdout.write("\n@@" + JSON.stringify(res) + "\n");
}
const runLane = (n: number) => new Promise<Record<string, number | string>>((ok, no) => {
  const p = spawn(process.execPath, ["--import", "tsx", "scripts/verify-items.mts", "--lane", String(n)], { stdio: ["ignore", "pipe", "inherit"] });
  let s = ""; p.stdout.on("data", (d) => (s += d)); p.on("error", no);
  p.on("exit", (code) => { const l = s.split("\n").find((x) => x.startsWith("@@")); if (code || !l) no(new Error(`lane ${n} stopped with code ${code}: ${s.slice(-400)}`)); else ok(JSON.parse(l.slice(2))); });
});

const CHECK = process.argv.includes("--check");
const lanes = Promise.all(Array.from({ length: LANES }, (_, i) => runLane(i)));
const bank = proveBank(); const bankById = new Map(bank.out.map((o) => [o.id, o]));
const got = Object.assign({}, ...(await lanes)) as Record<string, number | string>;
type Review = { q: string; a: string | number; b: string | number; adv: string; date: string };
const reviews: Record<string, Review> = existsSync(REV) ? JSON.parse(readFileSync(REV, "utf8")) : {};
const level: Record<string, Level> = {}; const why: Record<string, string> = {};
let failed = bank.errors.length, mutants = bank.mutants, caught = bank.caught;
bank.errors.forEach((e) => console.log("FAIL", e));
const fail = (q: QuizItem, w: string) => { failed++; why[q.id] = w; console.log("FAIL", q.id, w); };
const others = (q: QuizItem) => (q.options ? q.options.map((_, i) => i).filter((i) => i !== q.answer) : [q.answer + 2 * (q.tol || 1), q.answer - 2 * (q.tol || 1)]);
const mutate = (q: QuizItem, passes: (answer: number) => boolean) => { for (const a of others(q)) { mutants++; if (!passes(a)) caught++; else fail(q, `a wrong key (${a}) also passes the check`); } };

for (const q of ALL_QUIZ) {
  const c = q.check;
  if (c && "gen" in c) {
    const v = GEN_VERIFIERS[c.gen]; const r = v ? v(q) : { ok: false, why: `unknown generator ${c.gen}` };
    if (!r.ok) fail(q, r.why ?? "generator check failed"); else { level[q.id] = "X"; mutate(q, (answer) => v({ ...q, answer }).ok); }
  } else if (c && "bank" in c) {
    const o = bankById.get(q.id);
    if (!o || itemHash(o) !== itemHash(q)) fail(q, "bank.json differs from content/: run npx tsx scripts/build-bank.mts"); else level[q.id] = q.topic === "py-trace" || q.topic.startsWith("sql-") ? "E" : "C";
  } else if (c && "py" in c && !isLiteral(c.py)) {
    const g = got[q.id];
    if (typeof g !== "number") fail(q, g ?? "no result"); else if (!accepts(q, g)) fail(q, `computed ${g}, stored ${q.answer} ± ${q.tol ?? 0}`);
    else { level[q.id] = ["python", "dsa"].includes(topicById(q.topic)?.track ?? "") ? "E" : "C"; mutate(q, (a) => accepts(q, g, a)); }
  } else {
    const r = reviews[q.id];
    const same = (x: string | number, a = q.answer) => (q.options ? x === q.options[a] : typeof x === "number" && Math.abs(x - a) <= (q.tol ?? 0) + 1e-9);
    if (!r) why[q.id] = "not reviewed yet"; else if (r.q !== questionHash(q)) why[q.id] = "changed since it was reviewed";
    else if (!same(r.a) || !same(r.b)) fail(q, `a blind solver disagrees with the key (${r.a} / ${r.b})`); else if (r.adv !== "held") why[q.id] = `adversary: ${r.adv}`;
    else { level[q.id] = "D"; mutate(q, (a) => same(r.a, a) && same(r.b, a)); }
  }
}

const norm = (s: string) => s.split("\r\n").join("\n").trim(); const read = (f: string) => (existsSync(f) ? readFileSync(f, "utf8") : "");
const old = JSON.parse(read(OUT) || "{}") as Record<string, string>; const today = new Date().toISOString().slice(0, 10);
const rows: Record<string, string> = {}; const byId = new Map(ALL_QUIZ.map((q) => [q.id, q]));
for (const id of Object.keys(level).sort()) { const k = `${itemHash(byId.get(id)!)} ${level[id]}`; const o = old[id] ?? ""; rows[id] = o.startsWith(k + " ") ? o : `${k} ${today}`; }
const count = (l: Level) => Object.values(level).filter((x) => x === l).length;
const held = ALL_QUIZ.filter((q) => !level[q.id]);
const quar = `# Quarantined questions\n\nWritten by scripts/verify-items.mts. These are in the source but not on the site, because nothing proves their answer yet.\n\n${held.length ? "| Question | Topic | Reason |\n|---|---|---|\n" + held.map((q) => `| ${q.id} | ${q.topic} | ${(why[q.id] ?? "no proof").replace(/\|/g, "/")} |`).join("\n") : "None."}\n`;
const text = JSON.stringify(rows, null, 1) + "\n";
console.log(`${ALL_QUIZ.length} items: ${count("C")} computed, ${count("E")} executed, ${count("X")} exhausted, ${count("D")} double-solved, ${held.length} quarantined; ${failed} failed; ${caught}/${mutants} corrupted keys caught`);
if (CHECK) { for (const [f, t] of [[OUT, text], [QUAR, quar]]) if (norm(read(f)) !== norm(t)) { console.log(`${f} is out of date: run npx tsx scripts/verify-items.mts`); failed++; } }
else { writeFileSync(OUT, text); writeFileSync(QUAR, quar); }
process.exit(failed ? 1 : 0);

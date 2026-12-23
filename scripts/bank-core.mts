// Proves every question written in content/*.mts. Used by build-bank.mts (writes the bank) and
// verify-items.mts (records the proof). See content/lib.mts for the list of checks.
import { readdirSync } from "node:fs";
import { ENTRIES, F, Fr, num, type Claims, type Spec } from "../content/lib.mts";
import { HOMES } from "./syllabus/source.mts";
import { hashStr } from "../src/lib/utils";

for (const f of readdirSync("content").filter((x) => x.endsWith(".mts") && x !== "lib.mts").sort()) await import(`../content/${f}`);

export type Out = { id: string; topic: string; arch: string; d: 1 | 2 | 3; secs: number; prompt: string; options?: string[]; answer: number; tol?: number; explain: string; fast?: string; trap?: string; formula?: string; why?: (string | null)[]; keepOrder?: boolean; stim?: { id: string; title: string; body: string } };
const err: string[] = [];
const levels = new Map<string, string>();
for (const h of HOMES) for (const a of h.arche) { const m = /^([^:]+): .* @([123]+)$/.exec(a)!; levels.set(m[1], m[2]); }

/** Every number in `p` must be readable in the text, in one of the ways a number is normally printed. */
function inText(text: string, v: number) {
  const forms = new Set([String(v), num(v, 6), v.toLocaleString("en-IN", { minimumFractionDigits: 2 }), v.toFixed(1), v.toFixed(2)]);
  return [...forms].some((f) => new RegExp(`(?<![\\d.,])${f.replace(/[.]/g, "\\.")}(?![\\d]|[.,]\\d)`).test(text)) || (Number.isInteger(v) && v >= 0 && v <= 12 && new RegExp(`\\b${["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][v]}\\b`, "i").test(text));
}
const leaves = (x: unknown): number[] => (typeof x === "number" ? [x] : Array.isArray(x) ? x.flatMap(leaves) : x && typeof x === "object" && !(x instanceof Fr) ? Object.values(x).flatMap(leaves) : []);
const same = (a: Fr | string, b: Fr | string | number, tol?: number) => (typeof a === "string" || typeof b === "string" ? a === b : typeof b === "number" ? Math.abs(a.v - b) <= (tol ?? 0) : a.cmp(b) === 0);

function calc(s: Spec<Record<string, unknown>>): { out: Out; verify: (answer: number) => boolean } {
  const show = (v: Fr | string) => (typeof v === "string" ? v : (s.show ?? num)(v));
  const prompt = s.prompt(s.p); const right = s.right(s.p); const alt = s.alt(s.p); const wrong = s.wrong(s.p);
  if (typeof alt === "number" && s.altTol === undefined) err.push(`${s.id}: the second method returns a float but altTol is not set`);
  if (!same(right, alt, s.altTol)) err.push(`${s.id}: right ${show(right)} but the second method gives ${typeof alt === "number" ? alt : show(alt)}`);
  const text = (prompt + "\n" + (s.stim?.body ?? "")).replace(/```chart[\s\S]*?```/g, (m) => m.replace(/,/g, ", "));
  for (const [k, v] of Object.entries(s.p)) if (!s.hidden?.[k]) for (const n of leaves(v)) if (!inText(text, n)) err.push(`${s.id}: parameter ${k} = ${n} is not in the text`);
  if (!s.typed && wrong.length !== 3) err.push(`${s.id}: ${wrong.length} wrong options, need 3`);
  wrong.forEach(([w, why], i) => {
    if (same(right, w)) err.push(`${s.id}: wrong option ${i + 1} equals the answer (${show(w)})`);
    if (show(w) === show(right)) err.push(`${s.id}: wrong option ${i + 1} looks the same as the answer (${show(w)})`);
    if (why.length < 12) err.push(`${s.id}: wrong option ${i + 1} has no diagnosis`);
    if (typeof w !== "string" && s.typed && typeof right !== "string" && Math.abs(w.v - right.v) <= s.typed.tol) err.push(`${s.id}: a known mistake falls inside the accepted range`);
  });
  const shown = [show(right), ...wrong.map(([w]) => show(w))];
  if (!s.typed && new Set(shown).size !== shown.length) err.push(`${s.id}: repeated option in ${shown.join(" | ")}`);
  const base = common(s, prompt, s.explain(s.p));
  if (s.typed) { if (typeof right === "string") throw new Error(`${s.id}: typed answer must be a number`); return { out: { ...base, answer: right.v, tol: s.typed.tol }, verify: (a) => Math.abs(a - right.v) <= s.typed!.tol / 2 + 1e-9 && same(right, alt, s.altTol) }; }
  const { options, why, answer } = place(s.id, shown, [null, ...wrong.map(([, w]) => w)]);
  // The key is accepted only if the option it points at prints the value the second method produced.
  return { out: { ...base, options, answer, why }, verify: (a) => options[a] === (typeof alt === "number" ? (s.show ?? num)(F(Number(alt.toFixed(6)))) : show(alt)) };
}
function claims(s: Claims): { out: Out; verify: (answer: number) => boolean } {
  const truth = s.options.map((_, i) => s.holds(i));
  if (!truth[0]) err.push(`${s.id}: the right option fails its own test`);
  truth.forEach((t, i) => { if (i && t) err.push(`${s.id}: option ${i + 1} also holds: ${s.options[i][0]}`); if (i && !s.options[i][1]) err.push(`${s.id}: option ${i + 1} has no diagnosis`); });
  if (s.options.length < 4 || new Set(s.options.map((o) => o[0])).size !== s.options.length) err.push(`${s.id}: needs four different options`);
  const fixed = s.order && s.options.map((_, i) => i).sort((a, b) => s.order![a] - s.order![b]);
  const { options, why, answer } = fixed ? { options: fixed.map((i) => s.options[i][0]), why: fixed.map((i) => s.options[i][1]), answer: fixed.indexOf(0) } : place(s.id, s.options.map((o) => o[0]), s.options.map((o) => o[1]));
  return { out: { ...common(s, s.prompt, s.explain), options, answer, why, ...(fixed ? { keepOrder: true } : {}) }, verify: (a) => s.holds(s.options.findIndex((o) => o[0] === options[a])) };
}
/** Fixed, balanced position for the right option (the site shuffles or sorts again when it shows them). */
function place(id: string, shown: string[], why: (string | null)[]) {
  const at = hashStr(id) % shown.length; const order = shown.map((_, i) => i).slice(1); order.splice(at, 0, 0);
  return { options: order.map((i) => shown[i]), why: order.map((i) => why[i]), answer: at };
}
const common = (s: Spec<Record<string, unknown>> | Claims, prompt: string, explain: string) => ({ id: s.id, topic: s.topic, arch: s.arch, d: s.d, secs: s.secs, prompt, explain, ...(s.fast ? { fast: s.fast } : {}), ...(s.trap ? { trap: s.trap } : {}), ...(s.formula ? { formula: s.formula } : {}), ...(s.stim ? { stim: s.stim } : {}) });

/** Runs every check. `errors` is empty only when every item is proven and every corrupted key was caught. */
export function proveBank(only = "") {
  const out: Out[] = []; const seen = new Set<string>(); let mutants = 0, caught = 0;
  for (const e of ENTRIES) {
    if (only && !e.s.id.startsWith(only)) continue;
    try {
      if (seen.has(e.s.id)) err.push(`duplicate id ${e.s.id}`); seen.add(e.s.id);
      const lv = levels.get(e.s.arch); if (!lv) err.push(`${e.s.id}: unknown archetype ${e.s.arch}`); else if (!lv.includes(String(e.s.d))) err.push(`${e.s.id}: archetype ${e.s.arch} has no level ${e.s.d}`);
      const r = e.kind === "calc" ? calc(e.s) : claims(e.s);
      if (!r.verify(r.out.answer)) err.push(`${e.s.id}: the stored key does not verify`);
      // Mutation test: every other key must be rejected.
      for (const k of r.out.options ? r.out.options.map((_, i) => i).filter((i) => i !== r.out.answer) : [r.out.answer + (r.out.tol || 1) * 2, r.out.answer - (r.out.tol || 1) * 2, -r.out.answer - 1]) { mutants++; if (!r.verify(k)) caught++; else err.push(`${e.s.id}: a wrong key (${k}) passes the check`); }
      const all = [r.out.prompt, r.out.explain, r.out.fast, r.out.trap, r.out.stim?.body, ...(r.out.options ?? []), ...(r.out.why ?? [])].filter(Boolean).join("\n");
      if (/undefined|NaN|\[object|Infinity/.test(all)) err.push(`${e.s.id}: broken text`);
      if (/—|–/.test(all)) err.push(`${e.s.id}: dash used as punctuation`);
      out.push(r.out);
    } catch (x) { err.push(`${e.s.id}: ${String(x)}`); }
  }
  return { out, errors: err, mutants, caught };
}

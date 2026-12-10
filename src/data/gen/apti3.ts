/**
 * Aptitude batch 3 (Dec 2026): the topics CAT, GMAT Focus and placement OAs test that the bank
 * did not cover yet, built the same way as batches 1–6 with two additions:
 *
 * - every MCQ carries `why`: for each wrong option, the exact mistake that produces it, so a wrong
 *   pick is diagnosed ("you averaged the speeds") instead of only marked wrong;
 * - every template names the `formula` it rests on.
 *
 * Answers are computed in TypeScript and recomputed in Python by a different route (brute force,
 * enumeration, simulation-free exact search) so a wrong formula here cannot verify itself.
 */
import type { Rng } from "./quant";

export { int, pick, gcd } from "./quant";

export interface Gen3 {
  id: string;
  topic: string;
  d: 1 | 2 | 3;
  secs: number;
  prompt: string;
  answer: number;
  tol?: number;
  options?: string[];
  why?: (string | null)[];
  explain: string;
  fast: string;
  trap: string;
  formula?: string;
  keepOrder?: boolean;
  py: string;
}

export type Made3 = Pick<Gen3, "prompt" | "answer" | "explain" | "py"> & Partial<Pick<Gen3, "tol" | "options" | "why" | "formula" | "keepOrder">>;

export interface Tpl3 {
  key: string;
  d: 1 | 2 | 3;
  secs: number;
  fast: string;
  trap: string;
  formula?: string;
  make: (r: Rng) => Made3 | null;
}

function mulberry32(seed: number): Rng {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Items for one topic: `per` items from each template, ids `p3-<code>-<key>-<k>`. */
export function build3(topic: string, code: string, seed: number, tpls: Tpl3[], per = 3): Gen3[] {
  const r = mulberry32(seed);
  const out: Gen3[] = [];
  for (const t of tpls) {
    const seen = new Set<string>();
    for (let k = 1; k <= per; k++) {
      let m: Made3 | null = null;
      for (let tries = 0; tries < 800 && !m; tries++) {
        const c = t.make(r);
        if (c && !seen.has(c.prompt)) m = c;
      }
      if (!m) throw new Error(`generator ${code}-${t.key} could not make item ${k}`);
      seen.add(m.prompt);
      out.push({ id: `p3-${code}-${t.key}-${k}`, topic, d: t.d, secs: t.secs, fast: t.fast, trap: t.trap, ...(t.formula && !m.formula ? { formula: t.formula } : {}), ...m });
    }
  }
  return out;
}

export const isInt = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
export const r2 = (x: number) => Math.round(x * 100) / 100;
/** Plain number for prompts and options: integers as is, otherwise up to 2 decimals. */
export const fmt = (x: number) => (isInt(x) ? String(Math.round(x)) : String(r2(x)));
export const lcm = (a: number, b: number) => (a / gcdN(a, b)) * b;
const gcdN = (a: number, b: number): number => (b ? gcdN(b, a % b) : Math.abs(a));

function shuffle<T>(a: T[], r: Rng): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/**
 * Numeric MCQ. `wrong` pairs a wrong value with the mistake that produces it. Returns null (so the
 * template retries) if any two options would show the same text. `pick(expr)` is the Python tail
 * that maps a recomputed value `expr` to the option index.
 */
export function mcqN(r: Rng, correct: number, wrong: [number, string][], show: (x: number) => string = fmt) {
  const all: [number, string | null][] = [[correct, null], ...wrong];
  const texts = all.map(([v]) => show(v));
  if (new Set(texts).size !== texts.length || all.some(([v]) => !Number.isFinite(v))) return null;
  const order = shuffle(all.map((_, i) => i), r);
  const options = order.map((i) => texts[i]);
  const why = order.map((i) => all[i][1]);
  const vals = order.map((i) => all[i][0]);
  const answer = order.indexOf(0);
  const pick = (expr: string) => `v = ${expr}\nOPTS = [${vals.map((v) => String(v)).join(", ")}]\nanswer = min(range(len(OPTS)), key=lambda i: abs(OPTS[i] - v))\nassert abs(OPTS[answer] - v) < 1e-6, (v, OPTS)`;
  return { options, why, answer, pick };
}

/** Text MCQ: Python must compute the correct option's text into `v`. */
export function mcqS(r: Rng, correct: string, wrong: [string, string][]) {
  const all: [string, string | null][] = [[correct, null], ...wrong];
  if (new Set(all.map(([s]) => s)).size !== all.length) return null;
  const order = shuffle(all.map((_, i) => i), r);
  const options = order.map((i) => all[i][0]);
  const why = order.map((i) => all[i][1]);
  const answer = order.indexOf(0);
  const pick = (expr: string) => `v = ${expr}\nOPTS = ${JSON.stringify(options)}\nanswer = OPTS.index(v)`;
  return { options, why, answer, pick };
}

/** Fractions as a/b in lowest terms. */
export function frac(n: number, d: number) {
  const g = gcdN(n, d);
  const a = n / g, b = d / g;
  return b === 1 ? String(a) : `${a}/${b}`;
}

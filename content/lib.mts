/**
 * Authoring kit for computed questions. One spec holds the numbers (`p`); the text, the key, the wrong
 * options and the second solution all read them, so the text and the answer cannot drift apart.
 *
 *   right  the key, exact
 *   alt    the same quantity by a different method (enumeration, day-by-day simulation, ...)
 *   wrong  three options, each produced by a named, realistic mistake
 *
 * scripts/build-bank.mts runs every check below and writes src/data/bank.json. It fails on:
 *   right != alt; two options equal in value or as shown; a number in `p` missing from the text;
 *   an unknown topic or archetype; a level the archetype does not list; a duplicate id.
 */
export class Fr {
  readonly n: bigint; readonly d: bigint;
  constructor(n: bigint, d: bigint) { if (d === 0n) throw new Error("zero denominator"); if (d < 0n) { n = -n; d = -d; } let a = n < 0n ? -n : n, b = d; while (b) [a, b] = [b, a % b]; this.n = n / (a || 1n); this.d = d / (a || 1n); }
  add(o: Num) { const x = F(o); return new Fr(this.n * x.d + x.n * this.d, this.d * x.d); }
  sub(o: Num) { const x = F(o); return new Fr(this.n * x.d - x.n * this.d, this.d * x.d); }
  mul(o: Num) { const x = F(o); return new Fr(this.n * x.n, this.d * x.d); }
  div(o: Num) { const x = F(o); return new Fr(this.n * x.d, this.d * x.n); }
  pow(k: number) { let r = F(1); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
  cmp(o: Num) { const x = this.sub(o).n; return x < 0n ? -1 : x > 0n ? 1 : 0; }
  neg() { return new Fr(-this.n, this.d); }
  abs() { return this.n < 0n ? this.neg() : this; }
  ceil() { const q = this.n / this.d; return F(Number(this.n > 0n && this.n % this.d !== 0n ? q + 1n : q)); }
  get v() { return Number(this.n) / Number(this.d); }
}
export type Num = Fr | number;
/** Exact fraction from an integer or a short decimal such as 0.35. */
export function F(x: Num, d?: number): Fr {
  if (x instanceof Fr) return x;
  if (d !== undefined) return F(x).div(d);
  const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(x));
  if (!m) throw new Error(`not an exact number: ${x}`);
  return new Fr(BigInt(m[1] + m[2] + (m[3] ?? "")), 10n ** BigInt((m[3] ?? "").length));
}
export const max = (...a: Num[]) => a.map((x) => F(x)).reduce((m, x) => (x.cmp(m) > 0 ? x : m));
export const min = (...a: Num[]) => a.map((x) => F(x)).reduce((m, x) => (x.cmp(m) < 0 ? x : m));
export const sum = (a: Num[]) => a.reduce<Fr>((s, x) => s.add(x), F(0));
export const range = (a: number, b: number, s = 1) => Array.from({ length: Math.max(0, Math.floor((b - a) / s) + 1) }, (_, i) => a + i * s);

/** Number with Indian grouping and at most `dp` decimals; trailing zeros dropped, true minus sign. */
export function num(x: Num, dp = 2): string { const v = F(x).v; const s = Math.abs(v).toLocaleString("en-IN", { maximumFractionDigits: dp }); return (v < 0 && s !== "0" ? "−" : "") + s; }
export const rs = (x: Num, dp = 2) => { const v = F(x); return (v.cmp(0) < 0 ? "−" : "") + "₹" + num(v.abs(), dp); };
export const pc = (x: Num, dp = 2) => num(x, dp) + "%";
export const signed = (f: (x: Num) => string) => (x: Num) => (F(x).cmp(0) > 0 ? "+" : "") + f(x);

type V = Fr | string;
export interface Stim { id: string; title: string; body: string }
interface Base { id: string; topic: string; arch: string; d: 1 | 2 | 3; secs: number; fast?: string; trap?: string; formula?: string; stim?: Stim }
export interface Spec<P> extends Base {
  p: P;
  prompt: (p: P) => string;
  right: (p: P) => V;
  alt: (p: P) => V | number;
  /** Tolerance for `alt` when the second method is numeric rather than exact. */
  altTol?: number;
  wrong: (p: P) => [V, string][];
  show?: (x: Num) => string;
  explain: (p: P) => string;
  /** Numbers in `p` that are deliberately not in the text, with the reason. */
  hidden?: Partial<Record<keyof P, string>>;
  /** Typed answer instead of options; `wrong` then only documents the likely mistakes. */
  typed?: { tol: number };
}
/** For options that are statements: `holds` decides each option by testing it, never by looking at the key. */
export interface Claims extends Base {
  prompt: string;
  /** Right option first. */
  options: [string, string | null][];
  holds: (i: number) => boolean;
  /** Place of each option, for sets with a standard order (data sufficiency). */
  order?: number[];
  explain: string;
}
export type Entry = { kind: "calc"; s: Spec<Record<string, unknown>> } | { kind: "claims"; s: Claims };
export const ENTRIES: Entry[] = [];
export function calc<P extends Record<string, unknown>>(s: Spec<P>) { ENTRIES.push({ kind: "calc", s: s as unknown as Spec<Record<string, unknown>> }); }
export function claims(s: Claims) { ENTRIES.push({ kind: "claims", s }); }
/** Small seeded generator, so checks that sample are repeatable. */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

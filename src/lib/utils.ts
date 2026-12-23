import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** Local-time YYYY-MM-DD. All streak and daily logic uses the user's local day. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function fmtClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Small deterministic PRNG so "random" things are stable for a given seed. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffled<T>(arr: T[], seed: number): T[] {
  const r = mulberry32(seed);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Order in which to show options: fixed when asked, ascending when they are all numbers (as real tests do), shuffled otherwise. */
export function optionOrder(options: string[], seed: number, keep = false): number[] {
  const idx = options.map((_, k) => k);
  if (keep) return idx;
  const num = options.map((o) => (/^[₹$\s]*[-−]?[\d,]*\.?\d+\s*(%|[a-zA-Z²³°/ ]{0,18})$/.test(o.trim()) ? parseFloat(o.replace(/[₹$,\s]/g, "").replace(/−/g, "-")) : NaN));
  const unit = new Set(options.map((o) => o.replace(/[-−\d.,\s]/g, "")));
  if (num.every(Number.isFinite) && unit.size === 1) return idx.sort((a, b) => num[a] - num[b]);
  return shuffled(idx, seed);
}

export const fmtInt = (n: number) => Math.round(n).toLocaleString("en-IN");
export const pct = (n: number, d = 0) => `${(n * 100).toFixed(d)}%`;

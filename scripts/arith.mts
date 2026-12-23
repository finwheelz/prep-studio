/** Finds written calculations such as "8 × 12 × 6 = 576" or "144 + 63 = ₹207 lakh" in a text and recomputes them. */
const UNIT: Record<string, number> = { lakh: 1e5, crore: 1e7, "%": 0.01, points: 0.01 };
const NUM = "[−]?₹?(?:\\d[\\d,]*(?:\\.\\d+)?)(?:/\\d+)?(?:\\s?(?:lakh|crore|%))?";
const val = (s: string) => { const m = /([−]?)₹?([\d,]+(?:\.\d+)?)(?:\/(\d+))?\s?(lakh|crore|%)?/.exec(s)!; return (m[1] ? -1 : 1) * (Number(m[2].replace(/,/g, "")) / (m[3] ? Number(m[3]) : 1)) * (m[4] ? UNIT[m[4]] : 1); };
export const near = (a: number, b: number, tol = 0.02) => Math.abs(a - b) <= tol * Math.abs(b);
/** [source, recomputed, written]. Words between a number and a sign are ignored. */
export function chains(raw: string): [string, number, number][] {
  const text = raw.replace(/\*\*/g, ""), w = "(?:\\s(?:[a-zA-Z²³]+)){0,4}", re = new RegExp(`(${NUM}${w}(?:\\s[×÷+−]\\s${NUM}${w})+)\\s=\\s\\+?(${NUM})`, "g"); const out: [string, number, number][] = [];
  for (const m of text.matchAll(re)) {
    const parts = m[1].split(/\s([×÷+−])\s/); let v = 0, term = val(parts[0]), sign = 1;
    for (let i = 1; i < parts.length; i += 2) { const x = val(parts[i + 1]); if (parts[i] === "×") term *= x; else if (parts[i] === "÷") term /= x; else { v += sign * term; term = x; sign = parts[i] === "+" ? 1 : -1; } }
    v += sign * term;
    // "16 ÷ 12 = 1.33 crore": the unit stands only on the result, so the plain numbers must match.
    const unit = /(lakh|crore)$/.exec(m[2]); out.push([m[0], unit && !/lakh|crore/.test(m[1]) && Math.abs(v) < 1e5 ? v * UNIT[unit[1]] : v, val(m[2])]);
  }
  return out;
}
export const MUTANTS = ["4 × 60 cups = 250", "4 × 60 cups + 8 × 20 cups = 450", "16 ÷ 12 = 1.45 crore", "33.5 crore × 2.2% = 84 lakh", "10.2 − 3.5 = ₹7.6 lakh", "144 + 63 = **₹217 lakh**"];

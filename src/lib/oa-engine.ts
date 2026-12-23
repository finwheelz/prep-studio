/**
 * Test-room rules with no React in them, so they can be unit-tested (scripts/test-oa.mts).
 * All time comes from the wall clock: a throttled tab, a sleeping laptop or a refresh never gives extra time.
 */
export interface OaSession {
  v: 1;
  setId: string;
  seed: number;
  /** Ids in the order shown. A saved session whose ids no longer match the paper is dropped. */
  ids: string[];
  /** When each section opened (ms). An unsectioned paper has one entry. */
  opened: number[];
  cur: number;
  ans: Record<string, string | number>;
  code: Record<string, string>;
  flags: string[];
  blur: number;
  /** Milliseconds spent on each question. */
  spent: Record<string, number>;
  /** When the current question was opened (ms). */
  since: number;
}

export const SESSION_KEY = "prep-studio/oa-session/v1";

/** Section lengths in ms; an unsectioned paper is one section. */
export const lengths = (minutes: number, sections?: { minutes: number }[]) => (sections ?? [{ minutes }]).map((s) => s.minutes * 60_000);

/** Section the clock is in now. If the clock ran past one or more sections, they closed at their own deadlines. */
export function clockAt(opened: number[], len: number[], now: number): { opened: number[]; sec: number; leftMs: number; over: boolean } {
  const o = [...opened];
  let k = o.length - 1;
  while (now >= o[k] + len[k]) {
    if (k + 1 >= len.length) return { opened: o, sec: k, leftMs: 0, over: true };
    o.push(o[k] + len[k]);
    k++;
  }
  return { opened: o, sec: k, leftMs: o[k] + len[k] - now, over: false };
}

/** Seconds used per section. `end` is when the paper was submitted. */
export function usedPerSection(opened: number[], len: number[], end: number): number[] {
  return opened.map((t, k) => Math.max(0, Math.round((Math.min(k + 1 < opened.length ? opened[k + 1] : end, t + len[k]) - t) / 1000)));
}

/** Add the time since the current question was opened. Time after the deadline does not count. */
export function addSpent(s: OaSession, id: string, now: number, deadline: number): Record<string, number> {
  const ms = Math.max(0, Math.min(now, deadline) - s.since);
  return { ...s.spent, [id]: (s.spent[id] ?? 0) + ms };
}

/** "1,250", "₹ 40", "12.5%", "3/4" and a Unicode minus are all read as numbers. NaN when it is not a number. */
export function parseNumber(v: string | number): number {
  const t = String(v).replace(/[,₹%\s]/g, "").replace(/−/g, "-");
  const f = /^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(t);
  if (f) return Number(f[2]) === 0 ? NaN : Number(f[1]) / Number(f[2]);
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
}

export function gradeItem(it: { options?: string[]; answer: number; tol?: number }, v: string | number | undefined): boolean {
  if (v === undefined || v === "") return false;
  if (it.options) return Number(v) === it.answer;
  const n = parseNumber(v);
  return Number.isFinite(n) && Math.abs(n - it.answer) <= (it.tol ?? 0) + 1e-9;
}

/** Net marks: a wrong typed-in answer costs nothing. */
export function netMarks(rows: { mcq: boolean; blank: boolean; ok: boolean }[], m: { right: number; wrong: number }) {
  const attempted = rows.filter((r) => !r.blank).length;
  const right = rows.filter((r) => r.ok).length;
  const wrongMcq = rows.filter((r) => !r.blank && !r.ok && r.mcq).length;
  return { net: right * m.right - wrongMcq * m.wrong, max: rows.length * m.right, attempted, blank: rows.length - attempted, wrongMcq, accuracy: attempted ? Math.round((right / attempted) * 100) : 0 };
}

export type Pace = "ok" | "slow" | "rushed" | "blank" | "wrong";
/** What the time says about an answer. `bench` is the target in seconds. */
export function paceOf(ok: boolean, blank: boolean, secs: number, bench: number): Pace {
  if (blank) return "blank";
  if (ok) return secs > bench * 1.5 ? "slow" : "ok";
  return secs < bench * 0.4 ? "rushed" : "wrong";
}

/** A saved session is usable only for the same paper with the same questions. */
export function readSession(raw: string | null, setId: string): OaSession | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as OaSession;
    const ok = s && s.v === 1 && s.setId === setId && Array.isArray(s.ids) && Array.isArray(s.opened) && s.opened.length > 0 && s.opened.every(Number.isFinite) && Array.isArray(s.flags) && !!s.ans && !!s.code && !!s.spent;
    return ok ? s : null;
  } catch {
    return null;
  }
}

/**
 * Apti: the adaptive layer over the aptitude bank.
 *
 * - A rating per section that moves like chess Elo: every rated answer nudges it toward the
 *   item's own rating, up when you beat a hard item, down when an easy one beats you.
 * - A daily set of 10: seven at your level (about 75% expected), two items you missed before
 *   that are due again, and one stretch.
 * - A mastery level per topic, which goes rusty if you leave a strong topic alone.
 * - A reason for every miss (concept, careless, misread, trap, time) and a fix plan from them.
 *
 * Pure functions only; the store keeps the state and the quiz runner calls these.
 */
import type { AptiSection, AptiState, ErrorEntry, ErrorTag, QuizItem, QuizStat, RepeatState, Topic } from "./types";
import { mulberry32 } from "./utils";

export const SECTIONS: { id: AptiSection; label: string; blurb: string }[] = [
  { id: "quant", label: "Quant", blurb: "Arithmetic, algebra, number systems, geometry, modern maths" },
  { id: "reasoning", label: "Logical reasoning", blurb: "Series, coding, relations, syllogisms, arrangements, critical reasoning" },
  { id: "dilr", label: "DI and LR sets", blurb: "Charts, tables, caselets, CAT-style sets, GMAT Data Insights" },
];

const QUANT_MODULES = new Set([
  "Quantitative", "Arithmetic", "Number systems", "Algebra", "Geometry and mensuration", "Permutations and combinations",
  "Clocks and calendars", "Modern maths", "Speed maths",
]);
const REASONING_MODULES = new Set(["Logical reasoning", "Puzzles", "Critical reasoning"]);
const DILR_MODULES = new Set(["Data interpretation", "LR sets", "Data insights"]);

/**
 * The first-generation aptitude topics (Nov 2026) that the verified rebuild replaced topic by topic.
 * They stay on the Learn page but are left out of the rating, the daily set and the mastery map,
 * so the map shows each skill once.
 */
const SUPERSEDED = new Set(["q-numbers", "q-percent", "q-profit", "q-ratio", "q-average", "q-tsd", "q-work", "q-pnc", "q-probability", "q-algebra", "lr-series", "lr-arrangement", "lr-deduction", "di-basics"]);

/** The rating section a topic belongs to, or null (verbal, superseded topics, every non-aptitude track). */
export function sectionOf(t: Pick<Topic, "id" | "track" | "module"> | undefined): AptiSection | null {
  if (!t || t.track !== "aptitude" || SUPERSEDED.has(t.id)) return null;
  if (QUANT_MODULES.has(t.module)) return "quant";
  if (REASONING_MODULES.has(t.module)) return "reasoning";
  if (DILR_MODULES.has(t.module)) return "dilr";
  return null;
}

export const START_RATING = 1200;
/** Item ratings by difficulty. Starting estimates by difficulty label; not measured from real candidates. */
export const ITEM_RATING = [0, 1000, 1250, 1500] as const;
export const itemRating = (q: Pick<QuizItem, "d">) => ITEM_RATING[q.d];
export const DEFAULT_SECS = [0, 60, 90, 150] as const;
export const benchmark = (q: Pick<QuizItem, "secs" | "d">) => q.secs ?? DEFAULT_SECS[q.d];

/** Probability of answering an item correctly at a given rating. */
export const expected = (rating: number, item: number) => 1 / (1 + Math.pow(10, (item - rating) / 400));

/**
 * New rating after one answer. The first 10 answers in a section move it fast (placement), the
 * next 30 at a moderate pace, after that slowly. A correct answer that took more than twice the
 * benchmark counts as 0.75 of a win: right, but not yet test-ready.
 */
export function rate(state: AptiState, s: AptiSection, item: number, ok: boolean, secs: number, bench: number): AptiState {
  const r = state.rating[s] ?? START_RATING;
  const n = state.n[s] ?? 0;
  const k = n < 10 ? 48 : n < 40 ? 28 : 16;
  const score = ok ? (secs > 2 * bench ? 0.75 : 1) : 0;
  const next = Math.round(r + k * (score - expected(r, item)));
  return {
    ...state,
    rating: { ...state.rating, [s]: next },
    n: { ...state.n, [s]: n + 1 },
    hist: [{ at: Date.now(), s, r: next }, ...(state.hist ?? [])].slice(0, 1500),
  };
}

/** Rating bands. The rating is a practice estimate with no response data behind it, so bands name the level of question, never a percentile. */
export function band(r: number) {
  if (r < 1100) return "Building basics";
  if (r < 1250) return "Easy questions mostly right";
  if (r < 1400) return "Medium questions mostly right";
  if (r < 1550) return "Ready for more hard questions";
  return "Hard questions mostly right";
}

// ───────────────────────── Mastery ─────────────────────────

export type Mastery = "new" | "learning" | "familiar" | "proficient" | "mastered" | "rusty";
export const MASTERY_LABEL: Record<Mastery, string> = {
  new: "Not started", learning: "Learning", familiar: "Familiar", proficient: "Proficient", mastered: "Mastered", rusty: "Rusty",
};
const RUSTY_DAYS = 21;

/** Mastery of one topic from its items' history. */
export function mastery(items: QuizItem[], quiz: Record<string, QuizStat>, now = Date.now()) {
  let attempts = 0, right = 0, distinct = 0, hardRight = 0, last = 0;
  for (const q of items) {
    const s = quiz[q.id];
    if (!s) continue;
    attempts += s.right + s.wrong;
    right += s.right;
    if (s.right > 0) distinct++;
    if (s.right > 0 && q.d === 3) hardRight++;
    last = Math.max(last, s.last);
  }
  const acc = attempts ? right / attempts : 0;
  const hasHard = items.some((q) => q.d === 3);
  let level: Mastery = "new";
  if (attempts > 0) {
    level = "learning";
    if (attempts >= 4 && acc >= 0.5) level = "familiar";
    if (acc >= 0.75 && distinct >= Math.min(6, items.length)) level = "proficient";
    if (acc >= 0.85 && distinct >= Math.min(10, items.length) && (!hasHard || hardRight > 0)) level = "mastered";
    if ((level === "proficient" || level === "mastered") && now - last > RUSTY_DAYS * 864e5) level = "rusty";
  }
  return { level, attempts, acc, distinct, total: items.length, last };
}

// ───────────────────────── Daily set ─────────────────────────

export interface DailyPick { q: QuizItem; why: "level" | "redeem" | "stretch" }

/**
 * Ten questions for today: two repeats that are due (or past misses), one stretch, and seven at
 * your level spread across sections and topics, weakest section first. Deterministic for a given
 * day and history, so reopening the page shows the same set.
 */
export function dailySet(opts: {
  items: QuizItem[];
  topicSection: (topicId: string) => AptiSection | null;
  apti: AptiState;
  quiz: Record<string, QuizStat>;
  repeats: Record<string, RepeatState>;
  errors: ErrorEntry[];
  today: string;
  seed: number;
  size?: number;
}): DailyPick[] {
  const { items, topicSection, apti, quiz, repeats, errors, today, seed } = opts;
  const size = opts.size ?? 10;
  const rnd = mulberry32(seed);
  const pool = items.filter((q) => topicSection(q.topic));
  const recentRight = (q: QuizItem) => quiz[q.id]?.ok && Date.now() - quiz[q.id].last < 7 * 864e5;
  const used = new Set<string>();
  const out: DailyPick[] = [];
  const take = (q: QuizItem | undefined, why: DailyPick["why"]) => {
    if (q && !used.has(q.id)) { used.add(q.id); out.push({ q, why }); }
  };

  // 1. Two redemptions: due repeats first, then the most recent misses not yet beaten.
  const due = pool.filter((q) => repeats[q.id] && repeats[q.id].due <= today).sort((a, b) => repeats[a.id].due.localeCompare(repeats[b.id].due));
  const missed = [...new Set(errors.map((e) => e.item))].map((id) => pool.find((q) => q.id === id)).filter((q): q is QuizItem => !!q && !quiz[q.id]?.ok);
  for (const q of [...due, ...missed]) { if (out.length >= 2) break; take(q, "redeem"); }

  // 2. Section order: lowest rating first, so the weakest section gets the extra slot.
  const secs = (["quant", "reasoning", "dilr"] as AptiSection[]).sort((a, b) => (apti.rating[a] ?? START_RATING) - (apti.rating[b] ?? START_RATING));
  const fit = (q: QuizItem, lo: number, hi: number) => {
    const p = expected(apti.rating[topicSection(q.topic)!] ?? START_RATING, itemRating(q));
    return p >= lo && p <= hi;
  };
  const fresh = (q: QuizItem) => !used.has(q.id) && !recentRight(q);
  const pickFrom = (cands: QuizItem[]) => {
    if (!cands.length) return undefined;
    // Untried items first, then the rest; a little randomness so the set is not always the same.
    const untried = cands.filter((q) => !quiz[q.id]);
    const src = untried.length ? untried : cands;
    return src[Math.floor(rnd() * src.length)];
  };

  // 3. One stretch item: expected 35–60%, in the weakest section.
  take(pickFrom(pool.filter((q) => topicSection(q.topic) === secs[0] && fresh(q) && fit(q, 0.3, 0.6))) ?? pickFrom(pool.filter((q) => q.d === 3 && fresh(q))), "stretch");

  // 4. Fill at level (expected 65–88%), round-robin over sections and never two from one topic in a row.
  const topicsUsed = new Map<string, number>();
  let guard = 0;
  while (out.length < size && guard++ < 200) {
    const s = secs[out.length % secs.length];
    const cands = pool.filter((q) => topicSection(q.topic) === s && fresh(q) && (topicsUsed.get(q.topic) ?? 0) < 2);
    const q = pickFrom(cands.filter((x) => fit(x, 0.65, 0.88))) ?? pickFrom(cands.filter((x) => fit(x, 0.5, 0.95))) ?? pickFrom(cands);
    if (!q) continue;
    topicsUsed.set(q.topic, (topicsUsed.get(q.topic) ?? 0) + 1);
    take(q, "level");
  }
  // Interleave: shuffle so redemptions and the stretch are not always first.
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** Placement: eight questions, mixed sections and difficulty (2 easy, 4 medium, 2 hard). */
export function placementSet(items: QuizItem[], topicSection: (topicId: string) => AptiSection | null, seed: number): QuizItem[] {
  const rnd = mulberry32(seed);
  const plan: [AptiSection, 1 | 2 | 3][] = [["quant", 1], ["reasoning", 2], ["quant", 2], ["dilr", 2], ["reasoning", 1], ["quant", 3], ["dilr", 2], ["reasoning", 3]];
  const used = new Set<string>();
  const out: QuizItem[] = [];
  for (const [s, d] of plan) {
    const c = items.filter((q) => topicSection(q.topic) === s && q.d === d && !used.has(q.id) && !used.has(`t:${q.topic}`));
    const q = c[Math.floor(rnd() * c.length)];
    if (q) { used.add(q.id); used.add(`t:${q.topic}`); out.push(q); }
  }
  return out;
}

// ───────────────────────── Why you miss ─────────────────────────

export const TAGS: { id: ErrorTag; label: string; fix: string }[] = [
  { id: "concept", label: "Concept gap", fix: "Reread the topic notes and the formula, then redo the worked examples before more questions." },
  { id: "careless", label: "Careless slip", fix: "Write one line per step and re-check the last operation; slips cluster in sign errors and unit conversions." },
  { id: "misread", label: "Misread the question", fix: "Underline what is asked (the ratio of A to B, not B to A; the remaining part, not the part done) before solving." },
  { id: "trap", label: "Fell for a trap", fix: "Read each trap note: the wrong option you picked was built from that exact mistake. Say the trap aloud before answering similar items." },
  { id: "time", label: "Ran out of time", fix: "Learn the fastest method shown with each answer, and practise these topics in timed mode until you are inside the benchmark." },
];

/** Best guess at why an answer was wrong, before the learner corrects it. */
export function inferTag(q: QuizItem, given: number | string | undefined, secs: number, timeout: boolean): ErrorTag {
  if (timeout || secs > 2 * benchmark(q)) return "time";
  if (q.options && given !== undefined && q.why?.[Number(given)]) return "trap";
  if (secs < 0.25 * benchmark(q)) return "careless";
  return "concept";
}

/** Counts by tag over recent errors (60 days). */
export function tagCounts(errors: ErrorEntry[], now = Date.now()) {
  const c: Record<ErrorTag, number> = { concept: 0, careless: 0, misread: 0, trap: 0, time: 0 };
  for (const e of errors) if (now - e.at < 60 * 864e5 && e.tag) c[e.tag]++;
  return c;
}

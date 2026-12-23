import type { OaItem, OaSet, QuizItem } from "@/lib/types";
import { QUIZ, TOPICS } from "./syllabus";
import { shuffled } from "@/lib/utils";
import { benchmark } from "@/lib/apti";

/**
 * Timed papers. Every question comes from the proven bank: nothing is written here.
 * Sets stay whole, a paper avoids two questions of one kind, and papers prefer questions that no earlier paper used.
 * scripts/check-papers.mts checks the counts, repeats and time pressure of every paper.
 */

/** Questions that belong together: a shared text or chart, or one arrangement with several questions. */
export const setKey = (q: { id: string; stim?: { id: string } }) => q.stim?.id ?? /^(p\d-[a-z]+-[A-Z]\d+)-q\d+$/.exec(q.id)?.[1];
/** Same template with other numbers: p2-pie-amount-1 and p2-pie-amount-2. */
export const kindOf = (q: { id: string }) => setKey(q) ?? q.id.replace(/-\d+$/, "");

type Mix = [easy: number, medium: number, hard: number];
interface Part { title: string; n: number; topics: string[]; mix?: Mix; minutes?: number; cutoff?: number; sets?: boolean; typed?: boolean }
interface Paper { id: string; group: OaSet["group"]; title: string; mirrors: string; minutes?: number; codingIds?: string[]; marking?: OaSet["marking"]; parts: Part[] }

const TITLE = new Map(TOPICS.map((t) => [t.id, t.title]));
const UNITS = new Map<string, QuizItem[][]>();
{
  const groups = new Map<string, QuizItem[]>();
  for (const q of QUIZ) {
    const k = `${q.topic}|${setKey(q) ?? q.id}`;
    const g = groups.get(k);
    if (g) g.push(q);
    else { const n = [q]; groups.set(k, n); UNITS.set(q.topic, [...(UNITS.get(q.topic) ?? []), n]); }
  }
}
const used = new Map<string, number>();

function draw(part: Part, sec: number, seed: number, inPaper: Set<string>, kinds: Set<string>, family: Set<string>): OaItem[] {
  const mix = part.mix ?? [0.25, 0.5, 0.25];
  const room = [0, Math.round(part.n * mix[0]), Math.round(part.n * mix[1]), 0];
  room[3] = part.n - room[1] - room[2];
  const pool = new Map(part.topics.map((t, i) => [t, shuffled(UNITS.get(t) ?? [], seed + i).filter((u) => (!part.sets || u.length > 1) && (!part.typed || u.every((q) => !q.options)))]));
  const order = shuffled([...pool.keys()], seed);
  const out: QuizItem[] = [];
  for (let before = -1; out.length < part.n && out.length !== before; ) {
    before = out.length;
    for (const t of order) {
      const units = pool.get(t)!;
      const cost = (u: QuizItem[]) => 100 * Math.max(...u.map((q) => used.get(q.id) ?? 0)) + (kinds.has(kindOf(u[0])) ? 50 : 0) + (room[u[0].d] > 0 ? 0 : 10);
      let best: QuizItem[] | undefined;
      for (const u of units) if (u.length <= part.n - out.length && !inPaper.has(u[0].id) && !family.has(u[0].id) && (!best || cost(u) < cost(best))) best = u;
      if (!best) continue;
      for (const q of best) { out.push(q); inPaper.add(q.id); room[q.d]--; used.set(q.id, (used.get(q.id) ?? 0) + 1); }
      kinds.add(kindOf(best[0]));
    }
  }
  const items = out.map<OaItem>((q) => ({
    id: q.id, topic: TITLE.get(q.topic)!, prompt: q.prompt, options: q.options, answer: q.answer, tol: q.tol, explain: q.explain, secs: benchmark(q), sec,
    ...(q.keepOrder ? { keepOrder: true } : {}), ...(q.stim ? { stim: q.stim } : {}), ...(setKey(q) ? { set: setKey(q) } : {}),
  }));
  // Sets don't always add up to the planned number: single chart questions fill the gap.
  return part.sets && items.length < part.n ? [...items, ...draw({ ...part, n: part.n - items.length, sets: false, topics: DI_ONE }, sec, seed + 3, inPaper, kinds, family)] : items;
}

/** Questions each paper should have; the check script compares this with what was drawn. */
export const PLANNED: Record<string, number> = {};
let seed = 1000;
const families = new Map<string, Set<string>>();
function build(p: Paper): OaSet {
  const inPaper = new Set<string>(), kinds = new Set<string>();
  seed += 100;
  const key = p.id.replace(/-\d+$/, ""), family = families.get(key) ?? new Set<string>();
  const items = p.parts.flatMap((part, i) => draw(part, i, seed + 7 * i, inPaper, kinds, family));
  families.set(key, new Set([...family, ...inPaper]));
  PLANNED[p.id] = p.parts.reduce((a, x) => a + x.n, 0);
  const timed = p.parts.every((x) => x.minutes);
  return {
    id: p.id, group: p.group, title: p.title, mirrors: p.mirrors, minutes: timed ? p.parts.reduce((a, x) => a + x.minutes!, 0) : p.minutes!, tracks: [], codingIds: p.codingIds ?? [], items,
    ...(timed ? { sections: p.parts.map((x) => ({ title: x.title, minutes: x.minutes!, cutoffPct: x.cutoff ?? 50 })) } : {}),
    ...(p.marking ? { marking: p.marking } : {}),
  };
}
/** The same paper several times with different questions. The first keeps the plain id. */
const series = (n: number, p: (k: number) => Paper) => Array.from({ length: n }, (_, k) => { const x = p(k); return { ...x, id: k ? `${x.id}-${k + 1}` : x.id, title: `${x.title} ${k + 1}` }; });

const CAT_QA = ["a2-percentages", "a2-profit-loss", "a2-interest", "a2-ratio-partnership", "a2-mixtures", "a2-averages", "a2-time-work", "a2-speed-distance", "q3-races-circular", "a2-linear-equations", "a2-quadratics", "a2-inequalities-modulus", "a2-progressions", "a2-logs-indices-surds", "q3-functions", "q3-polynomials", "q3-maxmin", "q3-series", "a2-divisibility-hcf-lcm", "a2-remainders", "q3-integer-solutions", "q3-base-systems", "a2-triangles", "a2-circles-polygons", "q3-quadrilaterals", "a2-mensuration", "a2-coordinate-geometry", "a2-pnc-selections", "a2-pnc-arrangements", "q3-sets"];
const GMAT_Q = ["q3-number-properties", "a2-divisibility-hcf-lcm", "a2-remainders", "a2-percentages", "a2-ratio-partnership", "a2-mixtures", "a2-averages", "a2-time-work", "a2-speed-distance", "a2-interest", "q3-statistics", "q3-sets", "a2-pnc-selections", "q3-probability-ev", "a2-linear-equations", "a2-quadratics", "a2-inequalities-modulus", "q3-functions", "a2-logs-indices-surds"];
const OA_QUANT = ["a2-percentages", "a2-profit-loss", "a2-interest", "a2-ratio-partnership", "a2-averages", "a2-time-work", "a2-speed-distance", "a2-divisibility-hcf-lcm", "a2-pnc-selections", "q3-approximation"];
const OA_LR = ["lr2-series", "lr2-coding-decoding", "lr2-blood-relations", "lr2-directions", "lr2-syllogisms", "lr2-analogy-odd-one-out", "lr-arr-linear-circular", "lr2-ordering-ranking", "lr3-input-output", "lr3-coded-inequalities"];
const ELITMUS_Q = ["a2-divisibility-hcf-lcm", "a2-remainders", "a2-factorials", "a2-speed-distance", "a2-pnc-selections", "a2-pnc-arrangements", "q3-probability-ev", "a2-logs-indices-surds", "a2-quadratics", "a2-triangles", "q3-integer-solutions"];
const ELITMUS_PS = ["lr3-cryptarithm", "lr-arr-linear-circular", "lr2-data-sufficiency", "di-tables", "di-logic-grids", "lr2-series"];
const GMAT_DI = ["gd-ds", "gd-two-part", "gd-table", "gd-graphics", "gd-msr"];
const QUANT = [...OA_QUANT, "a2-mixtures", "a2-linear-equations", "a2-progressions", "q3-races-circular", "a2-pnc-arrangements", "q3-sets"];
const PROB = ["pr-basics", "pr-conditional", "pr-bayes", "pr-expectation", "pr-classics", "q3-probability-ev"];
const LOGIC = [...OA_LR, "lr3-puzzles-floor-box", "lr3-cubes-dice", "lr2-data-sufficiency", "dl-truth-liar", "dl-selection"];
const DI_ONE = ["di-pie", "di-caselets", "di-venn", "di-bar-line", "di-basics", "gd-graphics"];
const LOGIC_SETS = ["di-logic-grids", "di-scheduling", "di-tournaments", "lr-arr-linear-circular"];
const DI_SETS = ["di-trend", "di-share", "di-break", "di-tables", "di-mixed"];
const ARGUE = ["va-infer", "va-argue", "lr3-statement-conclusion", "lr2-statement-assumption"];
const BUSINESS = ["bz-funnel", "bz-capex", "bz-price", "bz-unit"];
const SQL = ["sql-basics", "sql-aggregation", "sql-joins", "sql-subqueries", "sql-window", "sql-dates", "sql-case-pivot", "sql-setops-strings", "sql-dbms"];
const PY = ["py-core", "py-collections", "py-numpy", "py-pandas", "pd-groupby", "pd-merge", "pd-select", "pd-clean"];
const SHEETS = ["excel-formulas", "excel-pivots", "bi-dax"];
const STATS = ["stats-descriptive", "stats-inference", "st-which-test", "st-testing", "st-confidence-intervals", "st-ab-testing", "st-power", "stats-regression"];
const ML = ["ml-foundations", "ml-linear", "ml-classifiers", "ml-trees", "ml-unsupervised", "ml-metrics", "ml-features", "ml-bias-variance", "ml-regularisation", "ml-ensembles", "cml-cv-leakage", "cml-imbalance", "cml-roc-pr", "cml-boosting"];
const DEEP = ["dl-basics", "dl-architectures", "nlp-llm", "rag-agents", "ml-optimisers", "ml-transformers", "ml-embeddings-rag"];
const SK = ["sk-pipelines-leakage", "sk-api", "sk-preprocess", "sk-linear", "sk-trees", "sk-cv", "sk-metrics", "sk-unsup"];
const CODE_READ = ["py-trace", "py-cs", "cp-objects", "cp-lists", "cp-dicts", "cp-functions", "cp-iter", "py-dsa"];
const FINANCE = ["pm-finance", "bz-fin"];

const CAT_MARKS = { right: 3, wrong: 1, note: "+3 right, −1 for a wrong option. A wrong typed answer costs nothing" };
const EASY: Mix = [0.4, 0.5, 0.1], HARD: Mix = [0, 0.45, 0.55];

const PAPERS: Paper[] = [
  // ── Aptitude ──
  { id: "oa-checkpoint", group: "Aptitude", title: "15-minute checkpoint", mirrors: "12 mixed questions, to see where you stand", minutes: 15,
    parts: [{ title: "Quant", n: 5, topics: OA_QUANT }, { title: "Reasoning", n: 4, topics: OA_LR }, { title: "Charts", n: 3, topics: DI_ONE }] },
  ...series(3, () => ({ id: "oa-speed", group: "Aptitude", title: "Fast paper: a question a minute", mirrors: "Many short questions under one clock. Skip quickly", minutes: 30,
    parts: [{ title: "Quant", n: 13, topics: QUANT, mix: EASY }, { title: "Reasoning", n: 11, topics: LOGIC, mix: EASY }, { title: "Charts and data", n: 6, topics: DI_ONE, mix: EASY }] })),
  ...series(3, () => ({ id: "oa-hard", group: "Aptitude", title: "Hard paper: quant and sets", mirrors: "10 quant questions and 10 from logic and data sets", minutes: 40,
    parts: [{ title: "Quant", n: 7, topics: CAT_QA, mix: HARD }, { title: "Probability", n: 3, topics: PROB, mix: HARD }, { title: "Logic set", n: 4, topics: LOGIC_SETS, sets: true }, { title: "Data sets", n: 6, topics: DI_SETS, sets: true }] })),
  { id: "oa-aptitude-full", group: "Aptitude", title: "Full aptitude paper", mirrors: "Quant, reasoning, charts and verbal under one clock", minutes: 45,
    parts: [{ title: "Quant", n: 13, topics: QUANT }, { title: "Probability", n: 3, topics: PROB }, { title: "Reasoning", n: 10, topics: LOGIC }, { title: "Charts and data", n: 6, topics: DI_ONE }, { title: "Verbal", n: 8, topics: ["va-gram", "va-infer", "va-argue", "verbal"] }] },
  { id: "oa-aptitude-sectional", group: "Aptitude", title: "Sectional aptitude paper", mirrors: "Each section has its own clock and cut-off, and locks when it ends. The cut-offs are practice values",
    parts: [{ title: "Quantitative", n: 15, topics: QUANT, minutes: 20, cutoff: 60 }, { title: "Logical reasoning", n: 9, topics: LOGIC, minutes: 12, cutoff: 60 }, { title: "Data interpretation", n: 6, topics: DI_SETS, sets: true, minutes: 10 }] },
  { id: "oa-figures", group: "Aptitude", title: "Figures, checking and series", mirrors: "The quick visual tasks of psychometric tests", minutes: 15,
    parts: [{ title: "Figures", n: 9, topics: ["lr-figures"] }, { title: "Checking", n: 4, topics: ["lr-check"] }, { title: "Series and codes", n: 7, topics: ["lr2-series", "lr2-coding-decoding", "lr3-input-output", "lr2-analogy-odd-one-out"] }] },
  { id: "oa-mental-math", group: "Aptitude", title: "Speed maths", mirrors: "40 sums in 4 minutes without a calculator", minutes: 4,
    marking: { right: 1, wrong: 1, note: "+1 right, −1 wrong" }, parts: [{ title: "Speed maths", n: 40, topics: ["q3-mental-math"], mix: [0.5, 0.4, 0.1] }] },

  // ── Business ──
  ...series(3, () => ({ id: "oa-consulting", group: "Business", title: "Critical thinking, charts and business", mirrors: "Consulting and analytics screens. Afterwards, do one guesstimate from Practise in 30 minutes", minutes: 45,
    marking: { right: 4, wrong: 1, note: "+4 right, −1 for a wrong option (practice values)" },
    parts: [{ title: "Critical thinking", n: 10, topics: ARGUE }, { title: "Charts", n: 9, topics: DI_SETS, sets: true }, { title: "Business problems", n: 6, topics: BUSINESS }] })),
  { id: "oa-product", group: "Business", title: "Product and business reasoning", mirrors: "Metrics, experiments, cases, unit economics and estimates", minutes: 40,
    parts: [{ title: "Product", n: 14, topics: ["pm-sense", "pm-metrics", "pm-ab", "pm-rca", "pm-cases"] }, { title: "Business", n: 8, topics: [...BUSINESS, "pg-guess"] }] },
  ...series(2, (k) => ({ id: "oa-bank", group: "Business", title: "Banking and finance", mirrors: "Finance questions, charts and logic, then an easy coding question", minutes: 50, codingIds: [["pb-second-largest"], ["ps-word-count"]][k],
    parts: [{ title: "Finance", n: 10, topics: FINANCE }, { title: "Charts and data", n: 6, topics: DI_SETS, sets: true }, { title: "Reasoning", n: 8, topics: LOGIC }] })),

  // ── Data and ML ──
  ...series(2, (k) => ({ id: "oa-analyst", group: "Data and ML", title: "Analyst paper: aptitude, SQL and Python", mirrors: "20 aptitude and probability questions, then 3 SQL problems and 1 Python problem", minutes: 90,
    codingIds: [["sql-never-ordered", "sql-top3-per-dept", "sd-signup-to-first", "pw-moving-avg"], ["sj-none-delivered", "sw-first-order", "sc-category-share", "ps-top-chars"]][k],
    parts: [{ title: "Aptitude", n: 14, topics: [...QUANT, "di-caselets", "di-venn"] }, { title: "Probability", n: 6, topics: PROB }] })),
  ...series(2, (k) => ({ id: "oa-technical-analyst", group: "Data and ML", title: "SQL, Python, Excel and statistics", mirrors: "Short technical questions, then 2 SQL queries to write", minutes: 60, codingIds: [["sa-having-3", "sw-running-total"], ["sa-conditional", "sq-latest-order"]][k],
    parts: [{ title: "SQL", n: 9, topics: SQL }, { title: "Python and pandas", n: 7, topics: PY }, { title: "Excel and BI", n: 4, topics: SHEETS }, { title: "Statistics", n: 6, topics: STATS }] })),
  ...series(3, () => ({ id: "oa-ds-concepts", group: "Data and ML", title: "Machine learning and statistics", mirrors: "Concepts and short calculations for data science roles", minutes: 30,
    parts: [{ title: "Machine learning", n: 13, topics: ML }, { title: "Deep learning and LLMs", n: 5, topics: DEEP }, { title: "Statistics", n: 7, topics: STATS }] })),
  { id: "oa-ml-maths", group: "Data and ML", title: "Machine learning sums", mirrors: "Calculations only: splits, updates, metrics, Bayes and forecasts", minutes: 25,
    parts: [{ title: "Sums", n: 15, topics: ["ml-trees", "ml-metrics", "ml-linear", "ml-optimisers", "ml-losses", "ml-cnn", "ml-seq-attention", "ml-timeseries", "ml-backprop", "pr-bayes", "cml-class-metrics", "cml-ts-baselines", "ml-regularisation", "ml-unsupervised"], typed: true }] },
  ...series(2, (k) => ({ id: "oa-ml-code", group: "Data and ML", title: "scikit-learn and pandas coding", mirrors: "6 short questions, then 3 problems to code from a blank file", minutes: 60, codingIds: [["pd-top-per-group", "sk-rates", "sk-column-prep"], ["pd-latest-per-user", "sk-stratified-split", "sk-grid-tune"]][k],
    parts: [{ title: "scikit-learn", n: 6, topics: SK }] })),

  // ── Coding and verbal ──
  ...series(2, (k) => ({ id: "oa-coding", group: "Coding and verbal", title: "Coding paper", mirrors: "10 questions on reading code and basics, then 2 problems", minutes: 45, codingIds: [["dsa-pivot", "dsa-k-distinct"], ["dsa-can-attend", "dsa-coin-change"]][k],
    parts: [{ title: "Reading code", n: 10, topics: CODE_READ }] })),
  { id: "oa-pseudocode", group: "Coding and verbal", title: "What does this code print?", mirrors: "20 output and pseudocode questions, about a minute each", minutes: 20, parts: [{ title: "Reading code", n: 20, topics: CODE_READ }] },
  ...series(2, () => ({ id: "oa-verbal", group: "Coding and verbal", title: "Verbal paper", mirrors: "Two passages, grammar, arguments and paragraph questions", minutes: 35,
    parts: [{ title: "Reading", n: 9, topics: ["va-rc"], sets: true }, { title: "Grammar", n: 8, topics: ["va-gram"] }, { title: "Arguments and paragraphs", n: 7, topics: ["va-argue", "va-infer", "va-para"] }] })),

  // ── Exams ──
  ...series(2, () => ({ id: "oa-cat-qa", group: "Exams", title: "CAT quant section", mirrors: "22 questions in 40 minutes, with CAT marking", minutes: 40, marking: CAT_MARKS, parts: [{ title: "Quantitative ability", n: 22, topics: CAT_QA, mix: HARD }] })),
  ...series(2, () => ({ id: "oa-cat-dilr", group: "Exams", title: "CAT data and logic section", mirrors: "22 questions in 40 minutes, with CAT marking. CAT uses 5 sets; this has 6 shorter ones", minutes: 40, marking: CAT_MARKS,
    parts: [{ title: "Logic sets", n: 16, topics: LOGIC_SETS, sets: true }, { title: "Data sets", n: 6, topics: DI_SETS, sets: true }] })),
  ...series(2, () => ({ id: "oa-gmat-quant", group: "Exams", title: "GMAT quant section", mirrors: "21 questions in 45 minutes without a calculator", minutes: 45, parts: [{ title: "Quantitative reasoning", n: 21, topics: GMAT_Q, mix: HARD }] })),
  ...series(2, () => ({ id: "oa-gmat-di", group: "Exams", title: "GMAT data insights section", mirrors: "20 questions in 45 minutes, in the five data insights types", minutes: 45, parts: [{ title: "Data insights", n: 20, topics: GMAT_DI, mix: [0.2, 0.5, 0.3] }] })),
  { id: "oa-elitmus", group: "Exams", title: "eLitmus-style paper", mirrors: "Quant and problem solving, 20 questions each. The verbal section is left out", minutes: 80,
    marking: { right: 10, wrong: 5, note: "+10 right, −5 wrong. The −5 is a practice value: eLitmus does not publish its penalty" },
    parts: [{ title: "Quantitative", n: 20, topics: ELITMUS_Q, mix: [0.1, 0.5, 0.4] }, { title: "Problem solving", n: 20, topics: ELITMUS_PS, mix: [0.1, 0.5, 0.4] }] },
  { id: "oa-amcat", group: "Exams", title: "AMCAT-style paper", mirrors: "16 quant questions in 20 minutes, then 12 logical in 15. The English section is left out",
    parts: [{ title: "Quantitative", n: 16, topics: OA_QUANT, minutes: 20, cutoff: 60 }, { title: "Logical", n: 12, topics: OA_LR, minutes: 15, cutoff: 60 }] },
  { id: "oa-tcs-nqt", group: "Exams", title: "TCS NQT-style paper", mirrors: "Numerical, then reasoning, in locked sections. Counts and times come from prep sites",
    parts: [{ title: "Numerical ability", n: 20, topics: [...OA_QUANT, "di-tables", "di-bar-line"], mix: EASY, minutes: 25, cutoff: 60 }, { title: "Reasoning", n: 20, topics: OA_LR, mix: EASY, minutes: 25, cutoff: 60 }] },
];

/** Cut-offs and any marking called "practice" are ours, not a company's. */
export const OA_SETS: OaSet[] = PAPERS.map(build).filter((p) => p.items.length > 0);
export const OA_GROUPS: OaSet["group"][] = ["Aptitude", "Business", "Data and ML", "Coding and verbal", "Exams"];

export const oaSetById = (id: string) => OA_SETS.find((s) => s.id === id);

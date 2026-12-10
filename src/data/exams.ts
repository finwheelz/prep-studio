/**
 * Test patterns: the exams and online assessments the aptitude bank prepares for.
 * Sources: prep-site and candidate reports gathered in Dec 2026 (see each exam's `sources`).
 * Patterns change between drives; every page says how sure we are.
 */
import type { QuizItem, QuizStat } from "@/lib/types";
import { QUIZ, TOPICS } from "./syllabus";
import { shuffled } from "@/lib/utils";

export interface ExamSection {
  name: string;
  questions: string;
  minutes: string;
  marking: string;
}

export interface Exam {
  id: string;
  name: string;
  kind: "MBA exam" | "Test vendor" | "Recruiter";
  /** One line: who sits it and why it matters for the target roles. */
  summary: string;
  sections: ExamSection[];
  /** Facts that change strategy: adaptivity, going back, calculator, cutoffs. */
  rules: string[];
  /** How to play it. */
  strategy: string[];
  /** Topic ids this test leans on, with a weight (3 = core, 2 = regular, 1 = occasional). */
  focus: [string, 1 | 2 | 3][];
  confidence: "Official" | "Medium" | "Low";
  sources: { label: string; url: string }[];
  /** OA set ids in src/data/oa.ts that mirror this test. */
  mocks?: string[];
}

export const EXAMS: Exam[] = [
  {
    id: "cat",
    name: "CAT (IIMs)",
    kind: "MBA exam",
    summary: "The gate to the IIMs. Three 40-minute sections; QA and DILR are the two this bank covers in full.",
    sections: [
      { name: "Verbal Ability and Reading Comprehension", questions: "24", minutes: "40", marking: "+3 / −1 (MCQ), 0 for TITA" },
      { name: "Data Interpretation and Logical Reasoning", questions: "22 in 5 sets (two of 5, three of 4)", minutes: "40", marking: "+3 / −1 (MCQ), 0 for TITA" },
      { name: "Quantitative Ability", questions: "22", minutes: "40", marking: "+3 / −1 (MCQ), 0 for TITA" },
    ],
    rules: [
      "Sections are locked to their own 40 minutes and run in a fixed order: VARC, DILR, QA.",
      "TITA (type in the answer) questions carry no negative mark, so always attempt them. Recent QA papers have had about 14 MCQ and 8 TITA; DILR about half and half.",
      "An on-screen calculator is allowed.",
      "Scores are normalised across slots; percentiles depend on the slot.",
    ],
    strategy: [
      "QA: arithmetic and algebra make up most of the paper. Attempt the arithmetic first, then algebra, then geometry and number systems.",
      "DILR: spend the first 4–5 minutes scanning every set; pick the two or three with the cleanest setup and solve them fully. A set solved fully is worth more than four half-sets.",
      "Never guess an MCQ blind at +3/−1: guess only after eliminating two options.",
    ],
    focus: [
      ["a2-percentages", 3], ["a2-profit-loss", 2], ["a2-interest", 2], ["a2-ratio-partnership", 3], ["a2-mixtures", 2], ["a2-averages", 2],
      ["a2-time-work", 3], ["a2-speed-distance", 3], ["q3-races-circular", 2], ["a2-linear-equations", 2], ["a2-quadratics", 3], ["a2-inequalities-modulus", 3],
      ["a2-progressions", 3], ["a2-logs-indices-surds", 3], ["q3-functions", 2], ["q3-polynomials", 2], ["q3-maxmin", 2], ["q3-series", 2],
      ["a2-divisibility-hcf-lcm", 2], ["a2-remainders", 2], ["a2-factorials", 1], ["q3-base-systems", 1], ["q3-integer-solutions", 2],
      ["a2-triangles", 3], ["a2-circles-polygons", 2], ["q3-quadrilaterals", 2], ["a2-coordinate-geometry", 1], ["a2-mensuration", 2], ["q3-trigonometry", 1],
      ["a2-pnc-arrangements", 2], ["a2-pnc-selections", 2], ["q3-sets", 2],
      ["di-tables", 2], ["di-bar-line", 2], ["di-pie", 1], ["di-mixed", 2], ["di-caselets", 2], ["di-logic-grids", 3], ["di-scheduling", 2], ["di-tournaments", 3],
      ["di-venn", 2], ["dl-routes-networks", 2], ["dl-distribution", 3], ["dl-selection", 2], ["dl-truth-liar", 1], ["dl-maxmin", 3], ["lr3-cubes-dice", 1],
    ],
    confidence: "Medium",
    sources: [
      { label: "CAT official site (iimcat.ac.in)", url: "https://iimcat.ac.in" },
      { label: "2IIM CAT past papers with solutions", url: "https://www.2iim.com/cat-questions/" },
      { label: "Cracku CAT previous papers", url: "https://cracku.in/cat-previous-papers" },
    ],
    mocks: ["oa-cat-qa", "oa-cat-dilr"],
  },
  {
    id: "gmat",
    name: "GMAT Focus Edition",
    kind: "MBA exam",
    summary: "The global MBA test since 2024. Quant is arithmetic and algebra only; Data Insights adds Data Sufficiency and four chart and table formats.",
    sections: [
      { name: "Quantitative Reasoning", questions: "21 problem solving", minutes: "45", marking: "Adaptive, 60–90" },
      { name: "Verbal Reasoning", questions: "23", minutes: "45", marking: "Adaptive, 60–90" },
      { name: "Data Insights", questions: "20", minutes: "45", marking: "Adaptive, 60–90; no partial credit on multi-part items" },
    ],
    rules: [
      "Total 205–805 (always ends in 5); the three sections count equally. 655 ≈ 90th percentile, 705 ≈ 98th.",
      "Quant has no calculator and no geometry. Data Insights has an on-screen calculator.",
      "Sections can be taken in any order. Review and Edit lets you bookmark and change up to 3 answers per section.",
      "Unanswered questions cost more than wrong ones: finish every section.",
    ],
    strategy: [
      "Quant: number properties, rates and ratios, statistics and counting, and algebra cover the whole section. Learn the traps (negatives, non-integers, zero).",
      "Data Sufficiency: decide sufficiency, not the value. Test statement 1 alone, then 2 alone, then together (AD/BCE).",
      "Two-Part and Table Analysis are all-or-nothing: check both parts before moving on.",
    ],
    focus: [
      ["q3-number-properties", 3], ["a2-divisibility-hcf-lcm", 2], ["a2-remainders", 2], ["a2-logs-indices-surds", 2], ["a2-percentages", 3], ["a2-profit-loss", 2],
      ["a2-interest", 2], ["a2-ratio-partnership", 3], ["a2-mixtures", 2], ["a2-averages", 2], ["a2-time-work", 2], ["a2-speed-distance", 2],
      ["q3-statistics", 3], ["q3-sets", 2], ["a2-pnc-selections", 2], ["a2-pnc-arrangements", 2], ["q3-probability-ev", 2], ["q3-series", 1],
      ["a2-linear-equations", 3], ["a2-quadratics", 2], ["a2-inequalities-modulus", 3], ["q3-functions", 2],
      ["gd-ds", 3], ["gd-two-part", 2], ["gd-table", 2], ["gd-graphics", 2], ["gd-msr", 2],
    ],
    confidence: "Official",
    sources: [
      { label: "mba.com: GMAT Focus Edition exam structure", url: "https://www.mba.com/exams/gmat-exam/about/exam-structure" },
      { label: "mba.com: Data Insights section", url: "https://www.mba.com/exams/gmat-exam/about/exam-structure/data-insights" },
      { label: "GMAT Club question bank and error log", url: "https://gmatclub.com" },
    ],
    mocks: ["oa-gmat-quant", "oa-gmat-di"],
  },
  {
    id: "elitmus",
    name: "eLitmus pH test",
    kind: "Test vendor",
    summary: "Three 20-question sections in 120 minutes, scored against two years of takers. Its quant is multi-step and close to easy CAT.",
    sections: [
      { name: "Quantitative ability", questions: "20", minutes: "Shared 120", marking: "10 each; penalty once wrong answers pass 25% of attempts (disputed)" },
      { name: "Problem solving (LR and DI)", questions: "20", minutes: "Shared 120", marking: "Same" },
      { name: "Verbal", questions: "20", minutes: "Shared 120", marking: "Same" },
    ],
    rules: [
      "No per-section time limit: time can be moved between sections.",
      "Negative marking is reported two ways: a penalty only when wrong answers exceed a quarter of your attempts in a section (FACE Prep, Aug 2026), or −10 per wrong answer (2024 pages). Plan for the stricter rule.",
      "Percentiles are per section, against everyone who took the test in the previous two years.",
    ],
    strategy: [
      "Accuracy beats attempts: 10–12 sure answers in a section score well. Skip anything you cannot finish.",
      "Cryptarithmetic and arrangements dominate problem solving; practise them to speed.",
    ],
    focus: [
      ["a2-divisibility-hcf-lcm", 2], ["a2-remainders", 3], ["a2-factorials", 2], ["a2-percentages", 2], ["a2-speed-distance", 3], ["a2-pnc-selections", 3],
      ["a2-pnc-arrangements", 3], ["q3-probability-ev", 3], ["a2-triangles", 2], ["a2-logs-indices-surds", 2], ["a2-quadratics", 2],
      ["lr-arr-linear-circular", 3], ["lr2-data-sufficiency", 3], ["lr3-cryptarithm", 3], ["di-tables", 2], ["lr2-series", 2],
    ],
    confidence: "Medium",
    sources: [
      { label: "FACE Prep: eLitmus pH test 2026", url: "https://faceprep.in/article/elitmus-ph-test-2026-dates-syllabus-and-percentile/" },
      { label: "eLitmus help: pH test", url: "https://adda.elitmus.com/c/help/ph-test/16" },
    ],
    mocks: ["oa-elitmus"],
  },
  {
    id: "amcat",
    name: "AMCAT",
    kind: "Test vendor",
    summary: "Adaptive quant, logical and English sections; the next question depends on the last answer, and you cannot go back.",
    sections: [
      { name: "Quantitative ability", questions: "≈16", minutes: "≈16–18", marking: "Adaptive" },
      { name: "Logical ability", questions: "≈14", minutes: "≈16", marking: "Adaptive" },
      { name: "English comprehension", questions: "≈18", minutes: "≈16", marking: "Adaptive" },
    ],
    rules: ["Adaptive: early answers set the difficulty path.", "No going back to an earlier question.", "Counts and timings vary by source; treat them as approximate."],
    strategy: ["Protect the first five questions: accuracy early lifts the whole section.", "Budget about a minute a question and move on when stuck."],
    focus: [["a2-percentages", 3], ["a2-profit-loss", 3], ["a2-averages", 2], ["a2-ratio-partnership", 2], ["a2-time-work", 2], ["a2-speed-distance", 2], ["a2-divisibility-hcf-lcm", 2], ["a2-pnc-selections", 1], ["lr2-series", 3], ["lr2-coding-decoding", 3], ["lr2-blood-relations", 2], ["lr2-directions", 2], ["lr2-syllogisms", 2], ["lr2-analogy-odd-one-out", 2]],
    confidence: "Low",
    sources: [{ label: "FACE Prep: AMCAT 2026 guide", url: "https://faceprep.in/article/amcat-test-2026-complete-guide-pattern-and-scoring/" }],
    mocks: ["oa-amcat"],
  },
  {
    id: "tcs-nqt",
    name: "TCS iON NQT",
    kind: "Test vendor",
    summary: "Foundation (verbal, reasoning, numerical) then Advanced (CS MCQs and coding). No negative marking; sections lock once submitted.",
    sections: [
      { name: "Foundation: numerical ability", questions: "≈20", minutes: "≈25–30", marking: "No negative" },
      { name: "Foundation: reasoning", questions: "≈20", minutes: "≈25", marking: "No negative" },
      { name: "Foundation: verbal", questions: "≈25", minutes: "≈20", marking: "No negative" },
      { name: "Advanced: CS MCQ and coding", questions: "≈15 MCQ + 2–3 coding", minutes: "≈115", marking: "No negative" },
    ],
    rules: ["Sections run in a fixed order and cannot be revisited.", "An on-screen calculator is available in the numerical section only.", "Foundation decides Ninja; Advanced decides Digital and Prime."],
    strategy: ["No negative marking: answer every question, guessing the last ones.", "Use the calculator only for the arithmetic you cannot do in your head; it is slow."],
    focus: [["a2-percentages", 3], ["a2-averages", 3], ["a2-profit-loss", 2], ["a2-ratio-partnership", 2], ["a2-time-work", 2], ["a2-speed-distance", 2], ["q3-approximation", 2], ["di-tables", 2], ["di-bar-line", 2], ["lr2-series", 3], ["lr2-coding-decoding", 3], ["lr-arr-linear-circular", 2], ["lr2-blood-relations", 1], ["lr2-directions", 1], ["lr2-syllogisms", 1]],
    confidence: "Medium",
    sources: [{ label: "NewLeaf: TCS NQT 2026 pattern", url: "https://www.newleafins.org/placement-prep/tcs-nqt/pattern" }],
    mocks: ["oa-tcs-nqt"],
  },
  {
    id: "shl",
    name: "SHL Verify G+",
    kind: "Test vendor",
    summary: "Numerical, deductive and inductive reasoning in 36 minutes; the interactive version is adaptive and you build answers on screen.",
    sections: [{ name: "Mixed: numerical, deductive, inductive", questions: "≈24 (interactive) or up to 30", minutes: "36", marking: "Not disclosed" }],
    rules: ["Questions from the three areas are mixed.", "The interactive version adapts to you."],
    strategy: ["Numerical items are table and chart reading with percentages and ratios; read units and bases carefully.", "Deductive items are rule-following; draw the constraints."],
    focus: [["di-tables", 3], ["di-bar-line", 3], ["di-pie", 2], ["di-mixed", 2], ["a2-percentages", 3], ["a2-ratio-partnership", 2], ["di-logic-grids", 2], ["lr2-series", 2], ["lr2-syllogisms", 2]],
    confidence: "Medium",
    sources: [{ label: "SHL Verify G+ factsheet", url: "https://www.shl.com/assets/documents/rebranded-assets/product-factsheet-verify-g-plus.pdf" }],
  },
  {
    id: "mettl",
    name: "Mercer Mettl",
    kind: "Test vendor",
    summary: "Each employer configures the sections; a common 2026 setup is quant, logical and verbal with separate timers.",
    sections: [
      { name: "Quantitative", questions: "≈15", minutes: "≈20", marking: "Usually none" },
      { name: "Logical reasoning", questions: "≈30", minutes: "≈30", marking: "Usually none" },
      { name: "Verbal", questions: "≈30", minutes: "≈30", marking: "Usually none" },
    ],
    rules: ["Per-section timers.", "Ask the recruiter for the configuration: it varies widely."],
    strategy: ["Practise the general fresher syllabus; abstract reasoning may appear."],
    focus: [["a2-percentages", 2], ["a2-profit-loss", 2], ["a2-time-work", 2], ["a2-speed-distance", 2], ["lr2-series", 3], ["lr2-coding-decoding", 2], ["lr2-blood-relations", 2], ["lr2-directions", 2], ["lr2-syllogisms", 2], ["lr-arr-linear-circular", 2], ["di-tables", 2]],
    confidence: "Low",
    sources: [{ label: "psychometric-success: Mettl tests", url: "https://psychometric-success.com/aptitude-tests/test-types/mettl-test" }],
  },
  {
    id: "goldman",
    name: "Goldman Sachs aptitude (HackerRank)",
    kind: "Recruiter",
    summary: "The hardest mainstream aptitude OA: 66 questions in 90 minutes at +5/−2, with a reported cutoff near 75%.",
    sections: [
      { name: "Numerical calculation (probability, P&C)", questions: "8", minutes: "Shared 90", marking: "+5 / −2" },
      { name: "Numerical reasoning (maths puzzles)", questions: "12", minutes: "Shared 90", marking: "+5 / −2" },
      { name: "Logical reasoning", questions: "12", minutes: "Shared 90", marking: "+5 / −2" },
      { name: "Abstract and diagrammatic", questions: "24", minutes: "Shared 90", marking: "+5 / −2" },
      { name: "Verbal (RC)", questions: "10", minutes: "Shared 90", marking: "+5 / −2" },
    ],
    rules: ["+5/−2 means a blind guess on a 4-option item loses on average; guess only after eliminating at least one option."],
    strategy: ["Probability and P&C carry the numerical sections: drill expected value and conditional probability.", "Figure series is not covered here; practise it separately."],
    focus: [["q3-probability-ev", 3], ["a2-pnc-selections", 3], ["a2-pnc-arrangements", 2], ["a2-pnc-circular", 1], ["q3-mental-math", 2], ["lr2-series", 2], ["lr-arr-linear-circular", 2], ["lr2-data-sufficiency", 2], ["di-logic-grids", 2]],
    confidence: "Medium",
    sources: [{ label: "GfG: Goldman Sachs 2025 aptitude test", url: "https://www.geeksforgeeks.org/competitive-exam-experiences/goldman-sachs-engineering-campus-hiring-program-aptitude-test/" }],
  },
  {
    id: "zs",
    name: "ZS Associates",
    kind: "Recruiter",
    summary: "Quant, LR, DI and verbal; one version is described as CAT-style. The analytics firm whose test is closest to CAT.",
    sections: [{ name: "Quant, verbal, LR, DI", questions: "≈60 (or 50)", minutes: "≈75 (or 45)", marking: "Not reported" }],
    rules: ["Two patterns are reported; prepare for the CAT-style 50 in 45."],
    strategy: ["DI caselets and percentages carry the paper.", "Speed on percentage change and ratios is the edge."],
    focus: [["di-tables", 3], ["di-caselets", 3], ["di-mixed", 2], ["a2-percentages", 3], ["a2-ratio-partnership", 2], ["a2-averages", 2], ["a2-mixtures", 2], ["lr-arr-linear-circular", 2], ["di-logic-grids", 2], ["lr2-data-sufficiency", 2], ["q3-statistics", 1]],
    confidence: "Low",
    sources: [{ label: "PrepInsta: ZS quants", url: "https://prepinsta.com/zs-associates-quants-questions/" }],
  },
  {
    id: "deloitte",
    name: "Deloitte (HirePro)",
    kind: "Recruiter",
    summary: "75 questions in 95 minutes: 25 quant, 25 verbal, 25 logical, no negative marking.",
    sections: [
      { name: "Quantitative", questions: "25", minutes: "Shared 95", marking: "No negative" },
      { name: "Verbal", questions: "25", minutes: "Shared 95", marking: "No negative" },
      { name: "Logical reasoning", questions: "25", minutes: "Shared 95", marking: "No negative" },
    ],
    rules: ["No negative marking: attempt everything."],
    strategy: ["About 75 seconds a question: arithmetic must be automatic."],
    focus: [["a2-percentages", 3], ["a2-profit-loss", 3], ["a2-interest", 2], ["a2-ratio-partnership", 2], ["a2-averages", 2], ["a2-time-work", 2], ["a2-speed-distance", 2], ["lr2-series", 2], ["lr2-coding-decoding", 2], ["lr2-blood-relations", 2], ["lr2-directions", 2], ["lr2-syllogisms", 2], ["lr-arr-linear-circular", 2], ["lr3-statement-conclusion", 2]],
    confidence: "Medium",
    sources: [{ label: "FACE Prep: Deloitte aptitude 2026", url: "https://faceprep.in/article/deloitte-aptitude-test-2026-pattern-and-syllabus/" }],
  },
  {
    id: "quant-firms",
    name: "Trading firms: Optiver, IMC, Da Vinci, Graviton",
    kind: "Recruiter",
    summary: "Speed arithmetic (Optiver's 80 questions in 8 minutes) and probability puzzles. A different skill from CAT: seconds per item.",
    sections: [
      { name: "Optiver mental maths", questions: "80", minutes: "8", marking: "+1 / −1, no calculator" },
      { name: "IMC numerical", questions: "≈20", minutes: "≈10", marking: "Not reported" },
      { name: "Graviton / Jane Street style", questions: "Probability, EV, combinatorics puzzles", minutes: "Varies", marking: "Varies" },
    ],
    rules: ["All candidate-reported; formats change between years."],
    strategy: ["Mental maths is trainable: 10 minutes a day on the speed drill for three weeks moves the score more than anything else.", "For probability, always ask: equally likely outcomes? independent? what is the sample space?"],
    focus: [["q3-mental-math", 3], ["q3-approximation", 2], ["q3-probability-ev", 3], ["a2-pnc-selections", 2], ["a2-pnc-arrangements", 2], ["lr2-series", 2]],
    confidence: "Low",
    sources: [{ label: "quantvault: Optiver 80 in 8", url: "https://quantvault.org/optiver-80-in-8.html" }, { label: "quantvault: IMC assessment", url: "https://quantvault.org/imc-online-assessment.html" }],
    mocks: ["oa-mental-math"],
  },
  {
    id: "founders-office",
    name: "Founder's office and fintech product roles",
    kind: "Recruiter",
    summary: "No aptitude MCQ test was found for Cred, Razorpay, Zomato or Swiggy-style founder's office roles; they screen with guesstimates, cases and take-homes. Numeracy shows up inside those.",
    sections: [{ name: "Case or guesstimate round, then a take-home", questions: "—", minutes: "Live 30–45; take-home 6–8 h", marking: "Judgement" }],
    rules: ["Expect live arithmetic inside a case: percentages, unit economics, growth rates."],
    strategy: ["Keep DI speed and percentage change sharp; the Product track's guesstimates and cases carry the rest."],
    focus: [["a2-percentages", 3], ["a2-ratio-partnership", 2], ["di-tables", 2], ["di-caselets", 3], ["q3-approximation", 2], ["q3-statistics", 1]],
    confidence: "Low",
    sources: [{ label: "Founder's office hiring guide", url: "https://www.autointerviewai.com/founders-office" }],
  },
];

export const examById = (id: string) => EXAMS.find((e) => e.id === id);

/** The exam's focus topics that exist in the bank, heaviest first. */
export const examTopics = (e: Exam) => e.focus.filter(([t]) => TOPICS.some((x) => x.id === t)).sort((a, b) => b[1] - a[1]);

/**
 * A practice set weighted by the exam's focus: core topics get three times the draws of
 * occasional ones; within a topic, unseen and previously wrong items come first.
 */
export function examPool(id: string, quiz: Record<string, QuizStat>, seed: number, n: number): QuizItem[] {
  const e = examById(id);
  if (!e) return [];
  const focus = examTopics(e);
  const bag: string[] = shuffled(focus.flatMap(([t, w]) => Array(w).fill(t) as string[]), seed);
  const rank = (q: QuizItem) => (quiz[q.id] ? (quiz[q.id].ok ? 2 : 0) : 1);
  const byTopic = new Map(focus.map(([t]) => [t, shuffled(QUIZ.filter((q) => q.topic === t), seed + t.length).sort((a, b) => rank(a) - rank(b))]));
  const out: QuizItem[] = [];
  let k = 0;
  while (out.length < n && k < bag.length * 6) {
    const list = byTopic.get(bag[k % bag.length]);
    const q = list?.shift();
    if (q) out.push(q);
    k++;
  }
  return shuffled(out, seed + 1);
}

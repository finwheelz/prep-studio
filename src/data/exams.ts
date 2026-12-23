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
      { name: "Verbal Ability and Reading Comprehension", questions: "24 (2026: 3 cloze questions, no odd sentence out)", minutes: "40", marking: "+3 / −1 (MCQ), 0 for TITA" },
      { name: "Data Interpretation and Logical Reasoning", questions: "22 in 5 sets (two of 5, three of 4)", minutes: "40", marking: "+3 / −1 (MCQ), 0 for TITA" },
      { name: "Quantitative Ability", questions: "22", minutes: "40", marking: "+3 / −1 (MCQ), 0 for TITA" },
    ],
    rules: [
      "Sections are locked to their own 40 minutes and run in a fixed order: VARC, DILR, QA.",
      "TITA (type in the answer) questions carry no negative mark, so always attempt them. CAT 2026 had about 23 to 25 typed answers over the three sections.",
      "There is a basic on-screen calculator, used with the mouse only.",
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
    mocks: ["oa-cat-qa", "oa-cat-qa-2", "oa-cat-dilr", "oa-cat-dilr-2"],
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
    mocks: ["oa-gmat-quant", "oa-gmat-quant-2", "oa-gmat-di", "oa-gmat-di-2"],
  },
  {
    id: "elitmus",
    name: "eLitmus pH test",
    kind: "Test vendor",
    summary: "Three 20-question sections in 120 minutes, scored against two years of takers. Its quant is multi-step and close to easy CAT.",
    sections: [
      { name: "Quantitative ability", questions: "20", minutes: "Shared, about 120", marking: "10 each; penalty not published" },
      { name: "Problem solving (LR and DI)", questions: "20", minutes: "Shared, about 120", marking: "Same" },
      { name: "Verbal", questions: "20", minutes: "Shared, about 120", marking: "Same" },
    ],
    rules: [
      "No per-section time limit: time can be moved between sections.",
      "eLitmus says that its negative marking is handicap based, but not how much it takes away. A 2016 post by eLitmus says that it starts when more than a quarter of your attempts are wrong.",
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
      { label: "eLitmus: pH test for test takers", url: "https://www.elitmus.com/ph_test/test_takers" },
      { label: "eLitmus, 2016: negative marking", url: "https://adda.elitmus.com/t/is-there-any-negative-marking/177" },
    ],
    mocks: ["oa-elitmus"],
  },
  {
    id: "amcat",
    name: "AMCAT",
    kind: "Test vendor",
    summary: "English, quant and logical sections that most employers use, plus modules that the employer picks.",
    sections: [
      { name: "English comprehension", questions: "18", minutes: "18", marking: "Not published" },
      { name: "Quantitative ability", questions: "16 (technical) or 14", minutes: "20", marking: "Not published" },
      { name: "Logical ability", questions: "12", minutes: "15", marking: "Not published" },
    ],
    rules: ["Counts and times are from AMCAT's own syllabus page, which has no date.", "Candidates report that you can't go back and that wrong answers cost nothing. AMCAT's page doesn't say so."],
    strategy: ["You have about 75 seconds for each question. Move on when you are stuck.", "Read each question to the end before you answer: you may not be able to come back."],
    focus: [["a2-percentages", 3], ["a2-profit-loss", 3], ["a2-averages", 2], ["a2-ratio-partnership", 2], ["a2-time-work", 2], ["a2-speed-distance", 2], ["a2-divisibility-hcf-lcm", 2], ["a2-pnc-selections", 1], ["lr2-series", 3], ["lr2-coding-decoding", 3], ["lr2-blood-relations", 2], ["lr2-directions", 2], ["lr2-syllogisms", 2], ["lr2-analogy-odd-one-out", 2]],
    confidence: "Official",
    sources: [{ label: "AMCAT syllabus", url: "https://www.myamcat.com/amcat-syllabus" }],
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
    confidence: "Low",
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
    summary: "A platform and not one test. The employer chooses the sections, the times and the marking.",
    sections: [{ name: "Set by the employer", questions: "Varies", minutes: "Varies", marking: "Set by the employer" }],
    rules: ["Negative marking, the calculator and going back are settings of the employer. Read the instructions screen before you start."],
    strategy: ["Prepare the general syllabus: quant, reasoning, charts and verbal. Figure questions can appear."],
    focus: [["a2-percentages", 2], ["a2-profit-loss", 2], ["a2-time-work", 2], ["a2-speed-distance", 2], ["lr2-series", 3], ["lr2-coding-decoding", 2], ["lr2-blood-relations", 2], ["lr2-directions", 2], ["lr2-syllogisms", 2], ["lr-arr-linear-circular", 2], ["di-tables", 2]],
    confidence: "Official",
    sources: [{ label: "Mercer Mettl: assessment settings", url: "https://support.mettl.com/portal/en/kb/articles/managing-assessment-settings-21-3-2023" }],
  },
  {
    id: "goldman",
    name: "Goldman Sachs engineering test (2022-23)",
    kind: "Recruiter",
    summary: "The last official page for this test: 70 questions in 90 minutes, +5 for right and −2 for wrong. We could not confirm that it is still used.",
    sections: [
      { name: "Seven sections with one clock", questions: "70", minutes: "90", marking: "+5 / −2" },
      { name: "Of these, abstract and diagrammatic", questions: "24 (12 + 12)", minutes: "Shared", marking: "+5 / −2" },
    ],
    rules: ["On a question with 4 options, a blind guess loses a little on average: ¼ × 5 − ¾ × 2 = −0.25. Cross out one option and it gains: ⅓ × 5 − ⅔ × 2 = +0.33.", "The 2026 guide describes a coding test and, for quant roles, maths."],
    strategy: ["A third of the paper is figures. Practise figure series and matrices.", "Probability and counting carry the number sections."],
    focus: [["lr-figures", 3], ["q3-probability-ev", 3], ["a2-pnc-selections", 3], ["a2-pnc-arrangements", 2], ["a2-pnc-circular", 1], ["q3-mental-math", 2], ["lr2-series", 2], ["lr-arr-linear-circular", 2], ["lr2-data-sufficiency", 2], ["di-logic-grids", 2]],
    confidence: "Medium",
    sources: [
      { label: "HackerRank: the 2022-23 test page", url: "https://www.hackerrank.com/test/c4pttlplr4c" },
      { label: "Goldman Sachs: guide to HackerRank, 2026", url: "https://www.goldmansachs.com/careers/blog/guide-to-hackerrank" },
    ],
  },
  {
    id: "zs",
    name: "ZS Associates",
    kind: "Recruiter",
    summary: "ZS names four areas: reasoning, quantitative, qualitative and data. It does not publish the number of questions or the time.",
    sections: [{ name: "One report, Aug 2023: six timed blocks", questions: "59", minutes: "52", marking: "No negative marking reported" }],
    rules: ["The count and time come from a single report. Your invitation is the better source."],
    strategy: ["That is less than a minute a question: practise charts, percentages and short reasoning at speed.", "Keep one long chart set a day for depth."],
    focus: [["di-tables", 3], ["di-caselets", 3], ["di-mixed", 2], ["a2-percentages", 3], ["a2-ratio-partnership", 2], ["a2-averages", 2], ["a2-mixtures", 2], ["lr-arr-linear-circular", 2], ["di-logic-grids", 2], ["lr2-data-sufficiency", 2], ["q3-statistics", 1]],
    confidence: "Low",
    sources: [
      { label: "ZS: interview process", url: "https://www.zs.com/careers/interview-process" },
      { label: "GfG: a 2023 report", url: "https://www.geeksforgeeks.org/?p=1117449" },
    ],
  },
  {
    id: "deloitte",
    name: "Deloitte",
    kind: "Recruiter",
    summary: "Tests vary by business area. One 2022 campus report describes 75 questions in 95 minutes on AMCAT.",
    sections: [{ name: "One report, 2022: quant, verbal and logical", questions: "75", minutes: "95", marking: "Not known" }],
    rules: ["Deloitte says that the test depends on the business area. Read the instructions for negative marking."],
    strategy: ["About 75 seconds a question: arithmetic must be automatic."],
    focus: [["a2-percentages", 3], ["a2-profit-loss", 3], ["a2-interest", 2], ["a2-ratio-partnership", 2], ["a2-averages", 2], ["a2-time-work", 2], ["a2-speed-distance", 2], ["lr2-series", 2], ["lr2-coding-decoding", 2], ["lr2-blood-relations", 2], ["lr2-directions", 2], ["lr2-syllogisms", 2], ["lr-arr-linear-circular", 2], ["lr3-statement-conclusion", 2]],
    confidence: "Low",
    sources: [
      { label: "Deloitte: students", url: "https://www.deloitte.com/ui/en/careers/join-deloitte/students.html" },
      { label: "GfG: a 2022 report", url: "https://www.geeksforgeeks.org/?p=900723" },
    ],
  },
  {
    id: "quant-firms",
    name: "Trading firms: Optiver, IMC, Da Vinci, Graviton",
    kind: "Recruiter",
    summary: "Speed arithmetic and probability puzzles, at seconds a question. Optiver used 80 sums in 8 minutes on Indian campuses in 2024; we could not confirm that it still does.",
    sections: [
      { name: "Optiver speed maths (2024)", questions: "80", minutes: "8", marking: "Not confirmed" },
      { name: "Other firms: probability, expected value, counting", questions: "Varies", minutes: "Varies", marking: "Varies" },
    ],
    rules: ["All candidate-reported; formats change between years."],
    strategy: ["Mental maths is trainable: 10 minutes a day on the speed drill for three weeks is the simplest way to raise the score.", "For probability, always ask: equally likely outcomes? independent? what is the sample space?"],
    focus: [["q3-mental-math", 3], ["q3-approximation", 2], ["q3-probability-ev", 3], ["a2-pnc-selections", 2], ["a2-pnc-arrangements", 2], ["lr2-series", 2]],
    confidence: "Low",
    sources: [{ label: "IIT Kanpur placement office: Optiver, 2024", url: "https://spo.iitk.ac.in/insights/2024-intern-aniruddh-pramod-optiverquant-role" }],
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

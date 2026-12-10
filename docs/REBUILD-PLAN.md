# Content rebuild plan

Target: every concept below built and verified by **Jan 10, 2027**; your final review Jan 10–13; fixes before Jan 27.
Focus: Python (P1), aptitude (P2), probability and statistics (P3), ML/DL theory (P4).
SQL, Product and Consulting stay on the site exactly as they are; no new content goes into them (you prepare those on your own).

## Rules

- **Nothing is dropped.** No concepts are cut to fund others, and there is no "drop what isn't started" date. If a batch runs late, the buffer (Jan 3–10) absorbs it.
- Each concept gets 2–3 resources (video first where a good one exists), an explanation, about 4 worked examples, practice, 3–5 interview questions with model answers and a rubric, and revision cards.
- Practice per concept: P1 3–5 coding problems; P2 12–20 items (logic sets: about 6 sets of 4 questions); P3 10–15 numeric items; P4 numeric items computed with numpy/autograd plus rubric questions.
- Every item that can be computed carries a `check`, and CI recomputes it (`scripts/verify-items.mts --check`). Only those items lose the [UNVERIFIED] tag.
- You review a 10% sample of each batch.

## Concept map (134 concepts)

**P1 Python (50).** Core 9 · DSA 12 · numpy 5 · pandas 8 · plotting 3 (matplotlib OO API, choosing a chart, seaborn) · scikit-learn 8 · PyTorch 4 · TF/Keras 1.

**P2 Aptitude, LR, DILR (43).** Arithmetic 8 · number systems 3 · algebra 5 · P&C 3 · geometry and mensuration 4 · clocks and calendars 1 · logical reasoning 10 (series, coding-decoding, analogy and odd-one-out, blood relations, directions, syllogisms, linear and circular arrangements, ordering and ranking, data sufficiency, statement and assumption) · DILR 9.

**P3 Probability and statistics (29).** Probability 12 · statistics 17, including the "which test" decision tree linked from every test.

**P4 ML and DL theory (12).** Bias-variance and learning curves · regularisation · losses and MLE · optimisers (SGD, momentum, RMSProp, Adam) · backprop · initialisation and normalisation · bagging and boosting · evaluation and calibration · CNNs · sequence models and attention · transformers and LLMs (tokenisation, positional encoding and RoPE, KV cache, pretraining vs fine-tuning, LoRA) · embeddings and RAG. Pairs with Stanford CME 295 lectures 1–5.

## Schedule

| Batch | Dates | Content | Concepts |
|---|---|---|---|
| Pilot | done Nov 19 | P1 Pipelines + leakage · P2 arrangements · P3 two-sample + paired t | 5 |
| B1 | done Nov 19 | P2 arithmetic, clocks and calendars, number systems | 12 |
| B2 | done Nov 19 | P1 core Python · P2 P&C | 12 |
| B3 | done Nov 20 | P1 DSA | 12 |
| B4 | done Nov 21 | P2 algebra, geometry · LR series, coding-decoding, analogy | 12 |
| B5 | done Nov 21 | P2 rest of LR · DILR charts and caselets | 11 |
| B6 | done Nov 21 | P2 DILR logic sets · P3 probability (first 8) | 12 |
| B7 | done Nov 21 | P3 probability (last 4) · statistics (8) | 12 |
| B8 | done Nov 21 | P3 rest of statistics and the decision tree · P4 (first 5) | 12 |
| B9 | done Nov 22 | P4 (last 7) · P1 numpy | 12 |
| B10 | done Nov 22 | P1 pandas, plotting | 11 |
| B11 | done Nov 23 | P1 rest of scikit-learn (7), PyTorch (4), Keras (1) | 12 |
| Buffer | Jan 3–10 | Late batches, fixes from your sample reviews | — |

This is about 12 concepts every 4 days, roughly 10% more per batch than the earlier plan, because nothing was cut.
P4 runs before the pandas and scikit-learn batches so ML theory is not the last thing built.

## Open

- Re-attach the BITS Placement Chronicles and confirm the academic year (the README says AY 2025-26). Until then, sources read "Practice", not "Reported".

## Batch 12 (Dec 10 2026): Aptitude for OAs, CAT and GMAT

Requested to clear campus OAs and prepare CAT and GMAT Focus Quant and DILR together. Topic map from the research report `Desktop/portfolio no ai slop/reports/Aptitude OA CAT GMAT syllabus.md` (CAT QA and DILR 2017–2025 frequency, GMAT Focus outline, vendor and recruiter patterns).

- **31 new topics, 418 items** (406 verified in Python, 12 hand-written critical-reasoning items):
  - Quant: number properties, base systems, integer solutions, functions, polynomials, maxima and minima, special series, races and circular tracks, quadrilaterals, trigonometry, set theory, statistics, probability and expected value, mental maths, approximation.
  - Reasoning: input–output, coded inequalities, floor and box puzzles, cubes and dice, cryptarithmetic, statements and conclusions.
  - CAT LR sets: routes and networks, distributions, selections, truth-tellers and liars, max–min.
  - GMAT Data Insights: Data Sufficiency (fixed A–E order, answers balanced), Two-Part, Table Analysis, Graphics Interpretation, Multi-Source.
- **Per-option diagnosis.** New MCQs carry `why` (the mistake behind each wrong option) and `formula`.
- **Apti layer** (`/apti`, `src/lib/apti.ts`): Elo-style rating per section (quant, reasoning, DI/LR), an 8-question placement, a daily 10 (7 at ~75% expected, 2 redemptions, 1 stretch), repeats at 1/3/7/21 days with redemption, a mastery map with rusty decay, miss tagging (concept, careless, misread, trap, time) with a fix plan.
- **Test patterns** (`src/data/exams.ts`, `/apti/exams/[id]`): CAT, GMAT Focus, eLitmus, AMCAT, TCS NQT, SHL, Mettl, Goldman Sachs, ZS, Deloitte, trading firms, founder's office. Each has a weighted topic focus, readiness and a "drill this pattern" set.
- **Pattern mocks** (`PATTERN_SETS` in `src/data/oa.ts`): CAT QA and DILR sectionals (+3/−1, TITA free), GMAT Quant and DI, eLitmus-style, AMCAT-style, TCS NQT-style, a 15-minute checkpoint and a mental-maths sprint. Negative marking is shown as net marks in the review.
- The first-generation aptitude topics (q-*, lr-series, lr-arrangement, lr-deduction, di-basics) stay on Learn but are left out of the rating and the mastery map.

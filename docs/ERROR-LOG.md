# Error log

Every wrong or broken item found, its cause, and the rule added. Phase 1 only records; Phase 2 fixes or quarantines.

## Cause 1: the question depends on another question (cannot be solved alone)
Quizzes shuffle, so "Same table", "that split", "the module's orders table" point at nothing. About 120 of 3,713 items (pattern search, false positives removed by eye); 9 of 200 in the random sample of verified items. The pandas ones can be answered only with the lesson's table open; in drills and mocks they cannot.
Sample hits: m-kl-3, m-anv-3, m-bay-2, m-jnt-4, py2-pdap-2, py2-pds-3, ai-pg-3, ai-gd-2, llm-bench-2; unverified: pm-ab-q7, ml-unsupervised-q6.
**Rule:** an item carries everything needed to answer it, or belongs to a set whose stimulus is always shown.

## Cause 2: the check only states the answer
85 items, `answer = 1` and similar. All 85 keys agreed with a blind solver, but nothing was ever proved.
**Rule:** a check must compute. A literal is rejected by the verifier.

## Cause 3: a convention or a given is missing, so two answers are defensible
cml-rg-3 (lasso objective with or without 1/2), dl-opt-3 (momentum form), dl-dif-4 (guidance formula), ai-mem-1 (is step 1's text in the base), llm-sl-3 (N and D not given), p2-st-multi-bh-2 (p-value exactly on the threshold), p2-ml-bv-var-3 (rounding tie), dl-init-4 (other layers' weights).
**Rule:** state the formula or convention; no boundary values; no rounding ties.

## Cause 4: units not stated, so a right answer is marked wrong
ai-dr-3 (4.2% entered as 4.2, key 0.042), cml-cm-2 (0.98 or 98%).
**Rule:** the stem names the unit and the number of decimals.

## Cause 5: degenerate generated item
p2-series-rec-1 (constant series 2, 2, 2). Cosmetic: "y = 2x + 0" in p2-coord-intersect-1.
**Rule:** generators reject trivial parameters.

## Site defects
- OA room and its review print the prompt as plain text: tables, charts and formatting are unreadable (`src/app/drill/oa/[id]/OaRoom.tsx`, `{q.item.prompt}`). Up to 17 of 22 questions in the CAT DILR mock.
- Mock timer counts ticks, not wall-clock time; a refresh discards the attempt.
- Mock answers are stored with 0 seconds and no miss reason, and do not move the rating.
- 38 questions written directly in `src/data/oa.ts` and 36 checks in concept problems never pass through verification and carry no label.

## Wrong statements about real tests
Listed in `docs/EXAM-RESEARCH.md`: ZS, Deloitte, AMCAT, Goldman Sachs, Optiver.
**Rule:** a format claim carries a source, a date and an evidence grade.

## Research error caught on spot check
A research agent wrote that the Aug 2023 ZS report hints at negative marking. The page says there was none. Corrected before use.
**Rule:** open the source of every fact a simulator depends on.

## Found while building (2026-12-23)
Blind rounds 2 to 9 and the case reviews. Wrong or ambiguous questions were fixed and solved again by new solvers.

**Wording that allows a second answer**
- "LEFT JOIN X to Y" can be read both ways. **Rule:** write joins as SQL.
- "Cold start" means different things in recommenders and in serverless hosting. **Rule:** name the subject area for a term with two meanings.
- A concept check that needed the answer of the check before it. **Rule:** every question stands alone.
- An option was the same procedure as the key in other words. **Rule:** compare each wrong option with the key by what it does.
- A "false" option that published work supports (tree importance is biased). **Rule:** check wrong options against the literature too.
- An error-spotting sentence that could be repaired in two places. **Rule:** one repairable part.

**Keys that depend on something unstated**
- Library defaults and SQL dialects. **Rule:** name the dialect or version and say "with default settings"; don't rest a key on behaviour that changes between versions.
- Lasso and ridge objectives, WoE sign, momentum form. **Rule:** state the convention and the units.
- Tolerance rejected an answer worked out from rounded values. **Rule:** the tolerance accepts them.

**Signals that give the answer away**
- The right option was the longest. **Rule:** `giveaway` check on every new batch; add a short, believable reason to each wrong option.
- Joke options. **Rule:** each wrong option comes from a named mistake.

**Explanations**
- Tips that don't fit the question: a warning about "not" clues in a set without one. **Rule:** a tip for a family is chosen from the clues that are present.
- An explanation stated a fact that the question doesn't give. **Rule:** use only the text of the question.
- "Only one arrangement fits; it gives Goa." **Rule:** show how to get there.

**Cases, guesstimates, projects**
- A chart and the sentence beside it disagreed; percent was written for percentage points; the unit changed halfway. **Rule:** read each sentence against its chart; keep one unit; name the denominator.
- A second route reused the first route's inputs, so agreement proved nothing. **Rule:** the check route has its own inputs.
- One input was changed and what depends on it was not. **Rule:** move everything that depends on it.
- A plan was tested against zero profit and not against the present plan or the board's rule. **Rule:** test the exact policy that is recommended, against the simplest rule, on the same data.
- An experiment result without its power or significance. **Rule:** state both.
- p99 times of services were added. **Rule:** percentiles don't add.
- A source link was dead. **Rule:** open every link before citing it.

**Dates and data**
- An SQL test table overflowed an integer. **Rule:** cast before multiplying in generated data.
- Two variants shared one text. **Rule:** `scripts/stats.mts` rejects two questions with the same text and options.

## Review rounds 10 to 12 (2026-12-23)

183 new or changed questions, 0 wrong keys. The reviewers still found 10 faults, all fixed:

- **Copied scenario (1):** a BigQuery question used nearly the same table and columns as an example in Google's documentation. Rule: after reading a source for facts, choose a scenario from another field.
- **"Enough" instead of "smallest" (1):** three options were true. Rule: ask for the smallest or largest value when bigger values also work.
- **Mistake doesn't give the option (5):** the note named a slip that leads to another number. Rule: redo the named slip by hand and compare.
- **Weak shortcut or explanation (3):** a test value that left two options open, a division by "the price rise", orders split without repeat orders. Rule: run the shortcut on all four options.
- **Unclear words (wording only):** "whole numbers" for integers, left and right for people who face south, a rate without its region.

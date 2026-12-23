# State

**Phase:** 2 and 3, building locally (2026-12-23). The owner's last input (OA notes PDF) arrived on 2026-12-23, so building started. Released on 2026-12-23.
**Direction from the owner:** skills first, not companies; online tests only (interviews are the owner's own job); quality and coverage over quantity; a Projects section with finished projects.

## Last checks (2026-12-23, all exit 0 unless noted)
- verify-items: 4,267 items, 2,756 computed, 541 executed, 24 exhausted, 946 double-solved, 0 quarantined, 0 failed, 10,208/10,208 corrupted keys caught.
- Computed bank (`content/*.mts`): 387 items, 251 archetypes, 367 archetype-level cells, 1,167/1,167 corrupted keys caught.
- Coverage: 430 question types and 783 type-level cells. 24 types have no quiz question: they are written code, speaking and writing, written cases and interview topics, which live on other pages or are out of scope. 6 more levels are empty.
- check-papers: 43 timed papers, 943 different questions, 39 used in more than one paper. test-oa: 10 tests. Worked logic solutions: 177. Guesstimates: 6. Written cases: 5 (31 answers, 48 written calculations).
- verify-py: 185 problems, 741 tests. verify-sql: all solutions and starters ran. typecheck, stats: pass.
- Browser, dev server: test room, papers, written cases, figures, guesstimates: 0 problems.
- Static build under `/prep-studio`: 1,667 pages, about 1.9 MB of JavaScript on most pages. Test room, papers, cases and all 11 projects with their downloads: 0 problems in the browser. On this laptop set `CIRCLE_NODE_TOTAL=3` for the build; without it, Next.js starts up to 19 helpers and memory runs out.

## Next, in order
1. The owner sits one timed paper and gives feedback. Turn it into rules before writing more.
2. Two syllabus files stay on the laptop only (git-excluded): `docs/MECE-MASTER-SYLLABUS.md` and `scripts/syllabus/blueprints.mts`. `scripts/syllabus/build.mts` therefore runs only there.
3. Released to GitHub Pages on 2026-12-23 at the owner's request.
4. More depth where campus papers ask most: DI sets with charts, DILR sets, reading comprehension.
5. Clean-up: merge the duplicate v1 aptitude topics, fix the empty Triad before hydration.
6. Final audit: at least 200 random published items, solved blind by fresh solvers.
7. `docs/RUNBOOK.md`: how to run, add, verify, deploy, roll back and fix, without AI help.

**Branch:** `expansion/phase-0-1`. **Rollback tag:** `release-2026-12-10-pre-expansion` (local, not pushed).
**Hard dates:** content finished by 2027-01-10; Claude access ends 2027-01-27.

## Baseline before the expansion, unchanged code, run 2026-12-23 (all exit 0)
| Check | Result |
|---|---|
| typecheck | pass |
| stats | integrity OK: 619 topics, 3,713 quiz items, 256 problems, 1,144 cards |
| verify:items | 3,005 have a check and pass; 708 have no check |
| verify-py | 185 problems, 741 tests, all pass |
| verify-sql | all solutions and starters run (this proves they run, not that they are right) |
| static build | 1,565 pages; about 1.6-1.7 MB of JavaScript on most pages because every page carries the whole bank |

| Track | Topics | Items | Verified | Unverified | Easy / medium / hard |
|---|---|---|---|---|---|
| foundations | 69 | 344 | 180 | 164 | 134 / 183 / 27 |
| aptitude | 90 | 1125 | 922 | 203 | 256 / 673 / 196 |
| analyst | 33 | 402 | 338 | 64 | 90 / 245 / 67 |
| ml | 25 | 321 | 144 | 177 | 50 / 207 / 64 |
| product | 8 | 100 | 0 | 100 | 8 / 75 / 17 |
| cml | 30 | 123 | 123 | 0 | 48 / 63 / 12 |
| llm | 38 | 127 | 127 | 0 | 53 / 66 / 8 |
| dl | 45 | 145 | 145 | 0 | 83 / 57 / 5 |
| aieng | 49 | 144 | 144 | 0 | 68 / 68 / 8 |
| python | 79 | 310 | 310 | 0 | 168 / 141 / 1 |
| dsa | 59 | 196 | 196 | 0 | 86 / 106 / 4 |
| maths | 65 | 299 | 299 | 0 | 98 / 184 / 17 |
| sysdesign | 29 | 77 | 77 | 0 | 39 / 30 / 8 |

## Audit result
- Blind solve of 200 random verified items: 0 wrong keys, 9 that cannot be answered as shown (4.5%).
- 85 "verified" items have a check that only states the answer. No Python check reads the displayed question, so text and check can drift apart.
- All 708 unverified items are unverified for one reason: no check was ever written.
- Details and causes: `docs/ERROR-LOG.md`. Exam formats: `docs/EXAM-RESEARCH.md`.

## Known problems, not fixed yet
See the site defects in `docs/ERROR-LOG.md` and the wrong format claims in `docs/EXAM-RESEARCH.md`.

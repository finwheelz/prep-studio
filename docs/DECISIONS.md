# Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-23 | Tag `release-2026-12-10-pre-expansion` = 7669f3a is the rollback point; work happens on `expansion/phase-0-1` | Phase 0 |
| 2026-12-23 | No third-party PDF, resume, or copied question in the repo; notes taken from PDFs stay in git-excluded files | The repo is public |
| 2026-12-23 | The syllabus is generated from `scripts/syllabus/source.mts`; overlap and gap checks fail the script | A MECE claim should be testable |
| 2026-12-23 | Target = archetype x difficulty cells | Section 1.5: no round-number targets |
| 2026-12-23 | Items whose check only states the answer are counted as unproven | Section 2.3 |
| 2026-12-23 | The live site is tested in a clean browser profile, never in the owner's | Practice answers would pollute saved progress |
| 2026-12-23 | Owner's direction at STOP A: organise by skill, not by company. Goal is full OA readiness for campus placements in little time; interviews are the owner's own job. Coverage and quality beat quantity. Technical tracks stay and get improved | Owner |
| 2026-12-23 | The owner's private campus records guide coverage and priorities. They stay out of the repo | Owner; the repo is public |
| 2026-12-23 | No source labels and no company profiles (rounds, CGPA cut-offs) on the site. Private preparation material is never described in the repo | Owner |
| 2026-12-23 | Study tiers 1 to 5 set the order of work: on most papers, common on analyst and data papers, on some papers or in the college training programme, CAT/GMAT only, interviews only | The owner's direction and five semesters of campus records, which stay on the owner's laptop |
| 2026-12-23 | Timed papers are built by type of paper (fast, hard, sectional, analyst, machine learning, coding, finance, critical thinking, verbal, exams) and never by company | Owner: "don't focus on company so much". Papers draw only proven questions; `scripts/check-papers.mts` checks them |
| 2026-12-23 | Four proof levels: computed, executed, all cases checked, double-solved. A question without a current proof is not shown | Section 2.2. Double-solved is described to the learner as a review by AI |
| 2026-12-23 | New computed questions live in `content/*.mts` and share their numbers with the check | Text and check can't drift apart |
| 2026-12-23 | Concept checks in practice problems pass through the same proof as quiz questions | They were never checked before |
| 2026-12-23 | In 257 older questions the wrong options were rewritten | The right answer was the longest one in 78% of the ML questions, so length gave it away. Now 2% |
| 2026-12-23 | Figure questions are drawn from a small token language and checked against a library of simple rules | The check shows that no other rule in the library leads to another option |
| 2026-12-23 | Worked solutions of logic questions are derived from their clues by listing cases (`scripts/walks`) | The old text only said that one arrangement fits |
| 2026-12-23 | Excel questions are checked in Excel itself (`scripts/excel-check.ps1`, results in `content/excel-results.json`) | No other program behaves exactly like Excel |
| 2026-12-23 | Guesstimates and written cases are marked by the learner against a rubric; their arithmetic is computed | Section 2.2, RUBRIC |
| 2026-12-23 | The speaking page keeps recordings in the browser tab only | No server, no upload |

// Writes the logic questions with their structured clues, for build.py.   npx tsx scripts/walks/dump.mts <out.json>
import { writeFileSync } from "node:fs";
import { ALL_QUIZ } from "../../src/data/syllabus";
import { ARR_SETS } from "../../src/data/gen/arrangements";
const want = /^(p2-(arr|grid|sched|tour|syl|ds|order-compare)|p3-(floors|dist|select-count|truth|ds|routes-(short|closed)|crypt|ineq))-/;
writeFileSync(process.argv[2], JSON.stringify({ items: ALL_QUIZ.filter((q) => want.test(q.id)).map((q) => ({ id: q.id, prompt: q.prompt, options: q.options, answer: q.answer, explain: q.explain, py: (q.check as { py?: string } | undefined)?.py })), arr: ARR_SETS }));

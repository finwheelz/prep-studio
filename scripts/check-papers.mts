// Checks every timed paper: proven questions only, planned counts, whole sets, no repeats, fair time.   npx tsx scripts/check-papers.mts
import { OA_SETS, PLANNED, kindOf, setKey } from "../src/data/oa";
import { QUIZ } from "../src/data/syllabus";
import { problemById } from "../src/data/problems";

const bank = new Map(QUIZ.map((q) => [q.id, q]));
const size = new Map<string, number>();
for (const q of QUIZ) { const k = setKey(q); if (k) size.set(`${q.topic}|${k}`, (size.get(`${q.topic}|${k}`) ?? 0) + 1); }
/** Minutes allowed for one coding problem when judging time pressure. */
const CODE_MIN: Record<string, number> = { Easy: 8, Medium: 15, Hard: 25 };
const bad: string[] = [], family = new Map<string, Map<string, string>>(), all = new Map<string, number>();

for (const p of OA_SETS) {
  const say = (m: string) => bad.push(`${p.id}: ${m}`);
  const ids = p.items.map((x) => x.id);
  if (ids.length !== PLANNED[p.id]) say(`${ids.length} questions, planned ${PLANNED[p.id]}`);
  if (new Set(ids).size !== ids.length) say("a question appears twice");
  for (const it of p.items) {
    const q = bank.get(it.id);
    if (!q) { say(`${it.id} is not a proven question`); continue; }
    if (q.prompt !== it.prompt || q.answer !== it.answer || JSON.stringify(q.options) !== JSON.stringify(it.options)) say(`${it.id} differs from the bank`);
    const k = setKey(q);
    if (k && p.items.filter((x) => x.set === k && bank.get(x.id)?.topic === q.topic).length !== size.get(`${q.topic}|${k}`)) say(`set ${k} is not whole`);
    all.set(it.id, (all.get(it.id) ?? 0) + 1);
  }
  const fam = p.id.replace(/-\d+$/, "");
  const seen = family.get(fam) ?? new Map<string, string>();
  for (const id of ids) { if (seen.has(id)) say(`${id} is also in ${seen.get(id)}`); seen.set(id, p.id); }
  family.set(fam, seen);
  if (p.sections && p.sections.reduce((a, s) => a + s.minutes, 0) !== p.minutes) say("section minutes do not add up");
  if (p.sections && p.items.some((x) => (x.sec ?? 0) >= p.sections!.length)) say("a question has no section");
  let code = 0;
  for (const id of p.codingIds) { const c = problemById(id); if (!c) say(`no coding problem ${id}`); else code += CODE_MIN[c.difficulty] ?? 15; }
  const need = p.items.reduce((a, x) => a + (x.secs ?? 60), 0) / 60 + code;
  const load = need / p.minutes;
  if (p.id !== "oa-mental-math" && (load < (p.group === "Exams" ? 0.5 : 0.6) || load > 1.4)) say(`target times fill ${Math.round(load * 100)}% of the clock`);
  const kinds = new Map<string, number>();
  for (const x of p.items) if (!x.set) kinds.set(kindOf(x), (kinds.get(kindOf(x)) ?? 0) + 1);
  const twins = [...kinds.values()].reduce((a, n) => a + n - 1, 0);
  console.log(`${p.id.padEnd(24)} ${String(ids.length).padStart(3)} q ${String(p.codingIds.length).padStart(2)} code ${String(p.minutes).padStart(3)} min  load ${Math.round(load * 100)}%  same-kind ${twins}  sets ${new Set(p.items.filter((x) => x.set).map((x) => x.set)).size}  d ${[1, 2, 3].map((d) => p.items.filter((x) => bank.get(x.id)?.d === d).length).join("/")}`);
}
console.log(`${OA_SETS.length} papers, ${all.size} different questions, ${[...all.values()].filter((n) => n > 1).length} used in more than one paper`);
if (bad.length) { console.log(bad.join("\n")); process.exitCode = 1; } else console.log("papers OK");

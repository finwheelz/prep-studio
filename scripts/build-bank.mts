// Builds src/data/bank.json from content/*.mts and proves every item on the way.
//   npx tsx scripts/build-bank.mts            check everything and write the bank
//   npx tsx scripts/build-bank.mts --check    check everything; fail if the committed bank is stale (CI)
//   npx tsx scripts/build-bank.mts --only bz- check one prefix without writing (add --print to read it)
// Nothing is written when a single item fails.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { proveBank } from "./bank-core.mts";

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : "";
const { out, errors, mutants, caught } = proveBank(only);
// Same archetype and level twice is a variant, not a new kind of question.
const cells = new Set(out.map((o) => `${o.arch}@${o.d}`));
console.log(`${out.length} items, ${new Set(out.map((o) => o.arch)).size} archetypes, ${cells.size} archetype-level cells; ${caught}/${mutants} corrupted keys caught`);
if (process.argv.includes("--print")) for (const o of out) console.log(`\n${o.id} [${o.d}] ${o.prompt}\n  ${o.options?.map((x, i) => (i === o.answer ? `*${x}*` : x)).join(" | ") ?? o.answer}\n  ${o.explain}`);
if (errors.length) { console.log(errors.join("\n")); console.log(`${errors.length} problems`); process.exit(1); }
if (!only) {
  const text = JSON.stringify(out, null, 1) + "\n"; const OUT = "src/data/bank.json";
  if (process.argv.includes("--check")) { if (!existsSync(OUT) || readFileSync(OUT, "utf8").split("\r\n").join("\n") !== text) { console.log(`${OUT} is stale: run npx tsx scripts/build-bank.mts`); process.exit(1); } }
  else writeFileSync(OUT, text);
}
console.log("bank OK");

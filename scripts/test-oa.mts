// Unit tests for the test-room rules: clocks, scoring, saved sessions.   npx tsx scripts/test-oa.mts
import assert from "node:assert/strict";
import { optionOrder } from "../src/lib/utils";
import { addSpent, clockAt, gradeItem, lengths, netMarks, paceOf, parseNumber, readSession, usedPerSection, type OaSession } from "../src/lib/oa-engine";

const M = 60_000;
let n = 0;
const t = (name: string, f: () => void) => { try { f(); n++; } catch (e) { console.log("FAIL", name, String(e)); process.exitCode = 1; } };

t("one clock", () => {
  const len = lengths(40);
  assert.deepEqual(clockAt([0], len, 10 * M), { opened: [0], sec: 0, leftMs: 30 * M, over: false });
  assert.equal(clockAt([0], len, 40 * M).over, true);
  assert.equal(clockAt([0], len, 40 * M - 1).over, false);
});
t("sections roll on while the laptop sleeps", () => {
  const len = lengths(0, [{ minutes: 20 }, { minutes: 12 }, { minutes: 8 }]);
  assert.deepEqual(clockAt([0], len, 25 * M), { opened: [0, 20 * M], sec: 1, leftMs: 7 * M, over: false });
  assert.deepEqual(clockAt([0], len, 33 * M), { opened: [0, 20 * M, 32 * M], sec: 2, leftMs: 7 * M, over: false });
  assert.equal(clockAt([0], len, 90 * M).over, true);
  // Closing section 1 early starts section 2 at that moment, so no time is lost or gained.
  assert.equal(clockAt([0, 5 * M], len, 6 * M).leftMs, 11 * M);
});
t("time used", () => {
  const len = lengths(0, [{ minutes: 20 }, { minutes: 12 }]);
  assert.deepEqual(usedPerSection([0, 5 * M], len, 9 * M), [300, 240]);
  assert.deepEqual(usedPerSection([0, 20 * M], len, 500 * M), [1200, 720]);
});
t("time on a question stops at the deadline", () => {
  const s = { spent: { a: 1000 }, since: 5000 } as unknown as OaSession;
  assert.deepEqual(addSpent(s, "a", 9000, 7000), { a: 3000 });
  assert.deepEqual(addSpent(s, "b", 9000, 99000), { a: 1000, b: 4000 });
  assert.deepEqual(addSpent(s, "a", 4000, 99000), { a: 1000 });
});
t("typed numbers", () => {
  for (const [s, v] of [["1,250", 1250], ["₹ 40", 40], ["12.5%", 12.5], ["3/4", 0.75], ["−4", -4], ["-4.0", -4], [".5", 0.5], ["7", 7]] as const) assert.equal(parseNumber(s), v, s);
  for (const s of ["", "abc", "12abc", "1/0", "4 or 5", "--3", "1.2.3", "1e3"]) assert.ok(Number.isNaN(parseNumber(s)), s);
});
t("grading", () => {
  assert.equal(gradeItem({ answer: 16.7, tol: 0.1 }, "16.67"), true);
  assert.equal(gradeItem({ answer: 16.7, tol: 0.1 }, "16.5"), false);
  assert.equal(gradeItem({ answer: 12 }, "12abc"), false);
  assert.equal(gradeItem({ options: ["a", "b"], answer: 0 }, 0), true); // option 0 is an answer, not a blank
  assert.equal(gradeItem({ options: ["a", "b"], answer: 0 }, undefined), false);
  assert.equal(gradeItem({ answer: 0 }, ""), false);
});
t("negative marking", () => {
  const rows = [{ mcq: true, blank: false, ok: true }, { mcq: true, blank: false, ok: false }, { mcq: false, blank: false, ok: false }, { mcq: true, blank: true, ok: false }];
  assert.deepEqual(netMarks(rows, { right: 3, wrong: 1 }), { net: 2, max: 12, attempted: 3, blank: 1, wrongMcq: 1, accuracy: 33 });
  assert.equal(netMarks([], { right: 3, wrong: 1 }).accuracy, 0);
});
t("pace", () => {
  assert.equal(paceOf(true, false, 100, 60), "slow");
  assert.equal(paceOf(true, false, 80, 60), "ok");
  assert.equal(paceOf(false, false, 10, 60), "rushed");
  assert.equal(paceOf(false, false, 50, 60), "wrong");
  assert.equal(paceOf(false, true, 0, 60), "blank");
});
t("saved session", () => {
  const s: OaSession = { v: 1, setId: "x", seed: 1, ids: ["a"], opened: [1], cur: 0, ans: { a: 0 }, code: {}, flags: [], blur: 0, spent: {}, since: 1 };
  assert.deepEqual(readSession(JSON.stringify(s), "x"), s);
  assert.equal(readSession(JSON.stringify(s), "y"), null);
  assert.equal(readSession("{broken", "x"), null);
  assert.equal(readSession(null, "x"), null);
  assert.equal(readSession(JSON.stringify({ ...s, opened: [] }), "x"), null);
});
t("option order", () => {
  assert.deepEqual(optionOrder(["3", "0", "12", "4"], 5), [1, 0, 3, 2]);
  assert.deepEqual(optionOrder(["₹1,200", "₹900", "₹2,000"], 5), [1, 0, 2]);
  assert.deepEqual(optionOrder(["12.5%", "−4%", "3%"], 5), [1, 2, 0]);
  assert.deepEqual(optionOrder(["b", "a", "c"], 5, true), [0, 1, 2]);
  assert.deepEqual([...optionOrder(["b", "a", "c"], 5)].sort(), [0, 1, 2]);
  assert.deepEqual([...optionOrder(["2 hours", "90 minutes", "3 hours"], 9)].sort(), [0, 1, 2]); // mixed units are not sorted by number
});
console.log(`${n} test-room tests passed`);

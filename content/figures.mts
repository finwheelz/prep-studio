/**
 * Non-verbal reasoning. Every question is a set of cells with attributes. `fits` tries a library of rules on the
 * cells that are given and collects what each fitting rule predicts for the missing one. A question passes only if
 * exactly one option is predicted, so no simpler or different rule of the library supports a wrong option.
 */
import { claims } from "./lib.mts";
const TOPIC = "lr-figures";
type Val = number | string; type Attr = { v: Val[]; mod?: number; set?: boolean };
const fence = (cells: string[], cols = cells.length) => "```fig\n" + JSON.stringify({ cols, cells }) + "\n```";
const asSet = (x: Val) => new Set(String(x).split(" ").filter(Boolean)), str = (s: Iterable<string>) => [...s].sort().join(" ");
const SETS: Record<string, (a: Set<string>, b: Set<string>) => string> = {
  union: (a, b) => str(new Set([...a, ...b])), common: (a, b) => str([...a].filter((x) => b.has(x))), once: (a, b) => str([...a].filter((x) => !b.has(x)).concat([...b].filter((x) => !a.has(x)))),
  "first without second": (a, b) => str([...a].filter((x) => !b.has(x))), "second without first": (a, b) => str([...b].filter((x) => !a.has(x))), first: (a) => str(a), second: (_, b) => str(b),
};
/** 3 x 3 matrix, last cell missing: rules along rows and along columns, and along the reading order. */
function matrix(a: Attr): Map<string, string> {
  const out = new Map<string, string>(), m = a.mod, w = (x: number) => (m ? ((x % m) + m) % m : x), v = a.v.map((x) => (a.set ? str(asSet(x)) : x));
  for (const dir of ["row", "column"]) {
    const L = [0, 1, 2].map((i) => [0, 1, 2].map((j) => v[dir === "row" ? 3 * i + j : 3 * j + i])); const [p, q, r] = L;
    const add = (name: string, ok: boolean, x: Val) => { if (ok) out.set(`${dir}: ${name}`, String(x)); };
    add("constant", p.every((x) => x === p[0]) && q.every((x) => x === q[0]) && r[0] === r[1], r[0]);
    const S = [...p].sort().join("|"); const left = p.filter((x) => x !== r[0] && x !== r[1]);
    add("each once", new Set(p).size === 3 && [...q].sort().join("|") === S && r[0] !== r[1] && left.length === 1, left[0] ?? "");
    if (a.set) for (const [n, f] of Object.entries(SETS)) add(n, [p, q].every((l) => f(asSet(l[0]), asSet(l[1])) === l[2]), f(asSet(r[0]), asSet(r[1])));
    else if (typeof v[0] === "number") {
      const P = p as number[], Q = q as number[], R = r as number[]; const k = w(P[1] - P[0]);
      add(`step ${k}`, [w(P[2] - P[1]), w(Q[1] - Q[0]), w(Q[2] - Q[1]), w(R[1] - R[0])].every((x) => x === k), w(R[1] + k));
      add("sum", w(P[0] + P[1]) === P[2] && w(Q[0] + Q[1]) === Q[2], w(R[0] + R[1])); add("difference", w(P[0] - P[1]) === P[2] && w(Q[0] - Q[1]) === Q[2], w(R[0] - R[1]));
      add("gap", Math.abs(P[0] - P[1]) === P[2] && Math.abs(Q[0] - Q[1]) === Q[2], Math.abs(R[0] - R[1])); add("product", P[0] * P[1] === P[2] && Q[0] * Q[1] === Q[2], R[0] * R[1]);
    }
  }
  if (typeof v[0] === "number") { const n = v.slice(0, 8) as number[], k = w(n[1] - n[0]); if (n.every((x, i) => !i || w(x - n[i - 1]) === k)) out.set("reading order", String(w(n[7] + k))); }
  return out;
}
/** A row of figures, the next one missing. */
function series(a: Attr): Map<string, string> {
  const out = new Map<string, string>(), m = a.mod, w = (x: number) => (m ? ((x % m) + m) % m : x), v = a.v as number[], n = v.length;
  const D = v.slice(1).map((x, i) => w(x - v[i])); if (D.every((x) => x === D[0])) out.set("same step", String(w(v[n - 1] + D[0])));
  const E = D.slice(1).map((x, i) => w(x - D[i])); if (E.length > 1 && E.every((x) => x === E[0])) out.set("growing step", String(w(v[n - 1] + D[D.length - 1] + E[0])));
  if (D.length > 2 && D.every((x, i) => i < 2 || x === D[i - 2])) out.set("two steps in turn", String(w(v[n - 1] + D[D.length - 2])));
  for (const c of [2, 3]) if (n > c && v.every((x, i) => i < c || x === v[i - c])) out.set(`repeats after ${c}`, String(v[n - c]));
  if (n > 4) { const s = [0, 1].map((i) => v.filter((_, j) => j % 2 === i)); const t = s[n % 2]; const k = w(t[1] - t[0]); if (s.every((q) => q.every((x, i) => i < 2 || w(x - q[i - 1]) === w(q[1] - q[0]))) && t.length > 2) out.set("two series", String(w(t[t.length - 1] + k))); }
  return out;
}
interface Q { id: string; arch: string; d: 1 | 2 | 3; secs: number; kind: "matrix" | "series"; attrs: Record<string, Attr>; draw: (a: Record<string, Val>) => string; right: Record<string, Val>; wrong: [Record<string, Val>, string][]; explain: string; fast?: string; trap?: string }
function fig(q: Q) {
  const n = Object.values(q.attrs)[0].v.length, keys = Object.keys(q.attrs); const cell = (i: number) => q.draw(Object.fromEntries(keys.map((k) => [k, q.attrs[k].v[i]])));
  const pred = Object.fromEntries(keys.map((k) => { const p = (q.kind === "matrix" ? matrix : series)(q.attrs[k]); if (!p.size) throw new Error(`${k}: no rule fits`); return [k, new Set(p.values())]; }));
  const opts = [q.right, ...q.wrong.map((w) => ({ ...q.right, ...w[0] }))]; const val = (k: string, x: Val) => (q.attrs[k].set ? str(asSet(x)) : String(x));
  claims({ id: q.id, topic: TOPIC, arch: q.arch, d: q.d, secs: q.secs, prompt: `${q.kind === "matrix" ? "Which figure belongs in the empty place?" : "Which figure comes next?"}\n\n${fence([...Array.from({ length: n }, (_, i) => cell(i)), "?"], q.kind === "matrix" ? 3 : n + 1)}`,
    options: opts.map((o, i) => [fence([q.draw(o as Record<string, Val>)]), i ? q.wrong[i - 1][1] : null]), holds: (i) => keys.every((k) => pred[k].has(val(k, opts[i][k]))), explain: q.explain, ...(q.fast ? { fast: q.fast } : {}), ...(q.trap ? { trap: q.trap } : {}) });
}
fig({ id: "nv-rot-1", arch: "nv-rotate", d: 1, secs: 35, kind: "series", attrs: { r: { v: [0, 45, 90, 135], mod: 360 } }, draw: (a) => `arr:${a.r}`, right: { r: 180 },
  wrong: [[{ r: 225 }, "This is two steps on."], [{ r: 90 }, "This figure was already there. The arrow doesn't turn back."], [{ r: 0 }, "This is the first figure again. A full turn takes eight steps."]], explain: "The arrow turns 45° clockwise each time: up, up right, right, down right, down." });
fig({ id: "nv-rot-2", arch: "nv-rotate", d: 2, secs: 60, kind: "series", attrs: { p: { v: [0, 3, 6, 1], mod: 8 }, r: { v: [0, 270, 180, 90], mod: 360 } }, draw: (a) => `tri:${a.r} cir::1@${a.p}`, right: { p: 4, r: 0 },
  wrong: [[{ p: 2 }, "The dot moves three places each time and not one."], [{ r: 180 }, "The triangle turns 90° each time: after pointing right it points up."], [{ p: 2, r: 180 }, "Both parts are one rule short: check the dot and the triangle one after the other."]], explain: "The dot moves three places clockwise around the edge, from the top middle to the bottom right corner. The triangle turns 90° anticlockwise each time, so it points up again.", fast: "Follow one part through all figures and cross out options. Then follow the other part." });
fig({ id: "nv-rot-3", arch: "nv-rotate", d: 2, secs: 60, kind: "series", attrs: { r: { v: [0, 45, 135, 270], mod: 360 } }, draw: (a) => `arr:${a.r}`, right: { r: 90 },
  wrong: [[{ r: 45 }, "You turned it by 135° again. The turn grows each time."], [{ r: 0 }, "You turned it by 90°. The turns so far are 45°, 90° and 135°."], [{ r: 315 }, "You turned it by 45°, as in the first step."]], explain: "The turns grow: 45°, 90°, 135°, and next 180°. The arrow points left, so after half a turn it points right." });
fig({ id: "nv-ovl-1", arch: "nv-overlay", d: 2, secs: 55, kind: "matrix", attrs: { s: { set: true, v: ["h0 v0", "v0 h2", "h0 v0 h2", "d1 h1", "h1 v2", "d1 h1 v2", "v1 h0", "h0 d2"] } }, draw: (a) => String(a.s), right: { s: "v1 h0 d2" },
  wrong: [[{ s: "v1 d2" }, "You dropped the line that both figures have. In the first row, the shared line on the left stays."], [{ s: "h0" }, "You kept only the shared line."], [{ s: "v1 h0 d1" }, "The diagonal goes from bottom left to top right in the second figure."]], explain: "Lay the first two figures of a row on top of each other. All lines stay, also those that both have." });
fig({ id: "nv-xor-1", arch: "nv-xor", d: 2, secs: 60, kind: "matrix", attrs: { s: { set: true, v: ["h0 v1", "v1 h2", "h0 h2", "d1 v0 h1", "h1 v2", "d1 v0 v2", "h0 d2 v1", "d2 h2"] } }, draw: (a) => String(a.s), right: { s: "h0 v1 h2" },
  wrong: [[{ s: "h0 v1 h2 d2" }, "You kept the diagonal, which both figures have. In the rows above, shared lines disappear."], [{ s: "d2" }, "You kept only the shared line."], [{ s: "h0 v1" }, "You only took away. The line at the bottom is new in the second figure and must stay."]], explain: "The third figure has the lines that appear in exactly one of the first two. Shared lines cancel.", trap: "Overlay and cancel look alike until two figures share a line. Look for a shared line first." });
const grid = (s: string) => s.split("").map((b, i) => (b === "1" ? `c${i}` : "")).filter(Boolean).join(" "), ungrid = (x: Val) => "g" + Array.from({ length: 9 }, (_, i) => (asSet(x).has(`c${i}`) ? "1" : "0")).join("");
fig({ id: "nv-xor-2", arch: "nv-xor", d: 3, secs: 90, kind: "matrix", attrs: { s: { set: true, v: ["110010001", "010011100", "100001101", "001110100", "101010010", "100100110", "011001010", "110001001"].map(grid) } }, draw: (a) => ungrid(a.s), right: { s: grid("101000011") },
  wrong: [[{ s: grid("111001011") }, "You laid them on top of each other. Squares that are black in both turn white."], [{ s: grid("010001000") }, "You kept only the squares that are black in both."], [{ s: grid("101001011") }, "One square is wrong: the middle one on the right is black in both, so it turns white."]], explain: "A square is black in the third figure if it is black in exactly one of the first two.", fast: "Check one square that is black in both figures. This tells overlay from cancel at once. Then two squares are enough to pick the option: the top middle and the middle right." });
fig({ id: "nv-cnt-1", arch: "nv-count", d: 1, secs: 30, kind: "series", attrs: { n: { v: [3, 4, 5, 6] } }, draw: (a) => `n${a.n}`, right: { n: 7 }, wrong: [[{ n: 8 }, "Count the sides: this one has eight. One was skipped."], [{ n: 6 }, "This is the last figure again."], [{ n: 5 }, "The number of sides goes up and not down."]], explain: "The number of sides goes up by one: 3, 4, 5, 6, 7." });
fig({ id: "nv-cnt-2", arch: "nv-count", d: 2, secs: 50, kind: "matrix", attrs: { n: { v: [1, 2, 3, 2, 3, 5, 4, 2] } }, draw: (a) => `k${a.n}`, right: { n: 6 }, wrong: [[{ n: 8 }, "You multiplied. In the first row, 1 × 2 isn't 3."], [{ n: 2 }, "You subtracted. The third figure has more dots than the others."], [{ n: 7 }, "You followed the last column, 3 and 5, and added two. The first two columns don't have a fixed step."]], explain: "In each row, the dots of the first two figures add up to the third: 1 + 2 = 3, 2 + 3 = 5, 4 + 2 = 6." });
const L3 = <T,>(a: T, b: T, c: T): T[] => [a, b, c, b, c, a, c, a], R3 = <T,>(a: T, b: T, c: T): T[] => [a, b, c, c, a, b, b, c];
fig({ id: "nv-two-1", arch: "nv-two-rule", d: 3, secs: 75, kind: "matrix", attrs: { s: { v: L3("sq", "cir", "tri") }, f: { v: R3(0, 1, 2) } }, draw: (a) => `${a.s}::${a.f}`, right: { s: "cir", f: 0 },
  wrong: [[{ f: 1 }, "The shape is right. But the last row already has a black figure, and an empty one is missing."], [{ s: "sq" }, "The filling is right. But the last row already has a square, and a circle is missing."], [{ s: "tri", f: 2 }, "The last row already has a triangle and a grey figure."]], explain: "Each row has a square, a circle and a triangle, and each row has one empty, one black and one grey figure. In the last row the circle and the empty filling are missing.", fast: "Ask what is missing in the row: first for the shape, then for the filling." });
fig({ id: "nv-two-2", arch: "nv-two-rule", d: 3, secs: 80, kind: "matrix", attrs: { r: { v: [0, 90, 180, 45, 135, 225, 90, 180], mod: 360 }, n: { v: [0, 2, 4, 1, 3, 5, 2, 4], mod: 8 } }, draw: (a) => `arr:${a.r} sq::1@${a.n}`, right: { r: 270, n: 6 },
  wrong: [[{ n: 5 }, "The arrow is right. The black square moves two places along the row and not one."], [{ r: 225 }, "The square is right. The arrow turns 90° along the row and not 45°."], [{ r: 225, n: 5 }, "This is the last figure of the row above."]], explain: "Along a row the arrow turns 90° clockwise and the black square moves two places clockwise around the edge. The arrow then points left, and the square is in the bottom left corner. Down a column the steps are half as large and lead to the same figure." });
fig({ id: "nv-two-3", arch: "nv-two-rule", d: 3, secs: 90, kind: "matrix", attrs: { o: { v: L3("sq", "cir", "dia") }, s: { set: true, v: ["h1", "h1 v1", "v1", "d1 d2", "d2", "d1", "h1 d1", "d1 v1"] } }, draw: (a) => `${a.o} ${a.s}`, right: { o: "cir", s: "h1 v1" },
  wrong: [[{ s: "h1 v1 d1" }, "The outer shape is right. But a line that both figures have disappears."], [{ o: "sq" }, "The lines are right. But the last row already has a square."], [{ o: "dia", s: "d1" }, "The last row already has a diamond, and the shared diagonal disappears."]], explain: "Outside: each row has a square, a circle and a diamond, so the circle is missing. Inside: lines that both figures have disappear, and the others stay: the line across and the line down.", trap: "Two rules, one for the outside and one for the inside. An option that follows only one of them is always offered." });

// ───────── Attention to detail ─────────
const CK = "lr-check"; const tbl = (h: string[], r: string[][]) => `| ${h.join(" | ")} |\n|${h.map(() => "---").join("|")}|\n${r.map((x) => `| ${x.join(" | ")} |`).join("\n")}`;
const A1 = ["KA05-MX-4417", "TN22-BQ-9081", "MH14-DR-3365", "GJ01-WE-7720"], B1 = ["KA05-MX-4417", "TN22-BQ-9801", "MH14-DR-3365", "GJ01-WE-7720"];
claims({ id: "lr-chk-mat-1", topic: CK, arch: "chk-match", d: 1, secs: 25, prompt: `A list was copied by hand. In which row does the copy differ from the original?\n\n${tbl(["Row", "Original", "Copy"], A1.map((a, i) => [String(i + 1), a, B1[i]]))}`, options: [["Row 2", null], ["Row 1", "Both say KA05-MX-4417."], ["Row 3", "Both say MH14-DR-3365. The double 3 is right."], ["Row 4", "Both say GJ01-WE-7720."]], holds: (i) => { const r = [2, 1, 3, 4][i] - 1; return A1[r] !== B1[r]; }, explain: "Row 2: 9081 became 9801. Two digits changed places.", fast: "Compare from right to left in blocks of two or three. Swapped digits hide in the middle." });
const orig = "Nandini Kulkarni, 14/B Rosewood Lane, Pune 411038, 98230 45716", copies = [orig, orig.replace("411038", "411083"), orig.replace("Kulkarni", "Kulkami"), orig.replace("45716", "45176")];
claims({ id: "lr-chk-mat-2", topic: CK, arch: "chk-match", d: 2, secs: 45, prompt: `Which line is exactly the same as this one?\n\n**${orig}**`, options: [[copies[0], null], [copies[1], "The post code is wrong: 411083 in place of 411038."], [copies[2], "The name is wrong: \"rn\" became \"m\", which looks almost the same."], [copies[3], "The telephone number is wrong: 45176 in place of 45716."]], holds: (i) => copies[i] === orig, explain: "Compare one part at a time across all four lines: names, house number, post code, telephone. Each wrong line has one mistake.", trap: "\"rn\" and \"m\", \"O\" and \"0\", \"l\" and \"1\" look alike." });
const inv = [["A-207", "12", "₹85", "₹1,020"], ["A-211", "15", "₹64", "₹960"], ["A-218", "18", "₹45", "₹810"], ["A-224", "14", "₹75", "₹1,150"]], n0 = (s: string) => Number(s.replace(/[₹,]/g, ""));
claims({ id: "lr-chk-rul-1", topic: CK, arch: "chk-rule", d: 1, secs: 45, prompt: `In every line, the amount must be quantity × price. Which line breaks the rule?\n\n${tbl(["Item", "Quantity", "Price", "Amount"], inv)}`, options: [["A-224", null], ["A-207", "12 × 85 = 1,020 is right."], ["A-211", "15 × 64 = 960 is right."], ["A-218", "18 × 45 = 810 is right."]], holds: (i) => { const r = inv.find((x) => x[0] === ["A-224", "A-207", "A-211", "A-218"][i])!; return n0(r[1]) * n0(r[2]) !== n0(r[3]); }, explain: "14 × 75 = 1,050 and not 1,150.", fast: "Check last digits and size first. Here all last digits fit, so work out 14 × 75 = 700 + 350." });
const valid = (c: string) => { const m = /^([A-Z]{2})(\d{4})([A-Z])$/.exec(c); return !!m && !/[IO]/.test(m[1] + m[3]) && [...m[2]].reduce((a, x) => a + Number(x), 0) % 2 === 0 && m[3] !== m[1][0]; };
const good = "PL6284N";
claims({ id: "lr-chk-rul-2", topic: CK, arch: "chk-rule", d: 2, secs: 75, prompt: "A store code is valid if all of these hold:\n\n1. Two capital letters, four digits, one capital letter.\n2. The letters I and O are not used.\n3. The sum of the four digits is even.\n4. The last letter differs from the first letter.\n\nWhich code is valid?", options: [[good, null], ["TK3518R", "3 + 5 + 1 + 8 = 17 is odd: rule 3."], ["MB2741M", "The last letter is the same as the first: rule 4."], ["HO7225K", "It uses the letter O: rule 2."]], holds: (i) => valid([good, "TK3518R", "MB2741M", "HO7225K"][i]), explain: "PL6284N: the form is right, there is no I or O, 6 + 2 + 8 + 4 = 20 is even, and N differs from P.", fast: "Use the quick rules first: look for I and O and compare first and last letters. Add digits only for what is left." });

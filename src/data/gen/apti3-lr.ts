/**
 * Batch 3, logical reasoning: input–output machines, coded inequalities, floor puzzles,
 * cubes and dice, cryptarithmetic. Every puzzle is checked for a unique answer by brute force,
 * in TypeScript when it is generated and again in Python.
 */
import { build3, int, mcqN, mcqS, pick, type Gen3, type Tpl3 } from "./apti3";
import type { Rng } from "./quant";

export const LR_TOPICS = {
  io: "lr3-input-output",
  ineq: "lr3-coded-inequalities",
  floors: "lr3-puzzles-floor-box",
  cubes: "lr3-cubes-dice",
  crypt: "lr3-cryptarithm",
} as const;
const T = LR_TOPICS;

function shuffle<A>(a: A[], r: Rng): A[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
function perms<A>(a: A[]): A[][] {
  if (a.length <= 1) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}

// ───────────────────────── Input–output ─────────────────────────
/** Machine: at each step the smallest remaining number moves to the front of the unsorted part. */
function machine(xs: number[], desc: boolean) {
  const steps: number[][] = [];
  const a = [...xs];
  for (let i = 0; i < a.length - 1; i++) {
    let k = i;
    for (let j = i + 1; j < a.length; j++) if (desc ? a[j] > a[k] : a[j] < a[k]) k = j;
    if (k === i) { if (steps.length && a.slice(i).every((v, t, s) => t === 0 || (desc ? s[t - 1] >= v : s[t - 1] <= v))) break; continue; }
    const [v] = a.splice(k, 1);
    a.splice(i, 0, v);
    steps.push([...a]);
  }
  return steps;
}
const IO: Tpl3[] = [
  {
    key: "step", d: 2, secs: 90,
    fast: "Find the rule from the first two steps (which element moves, and where), then apply it once per step without rewriting the whole line.",
    trap: "Swapping elements instead of shifting them: the moved number is inserted, and everything it passes slides one place right.",
    formula: "Each step: take the smallest (or largest) remaining number and insert it at the left of the unsorted part",
    make: (r) => {
      const n = 6, desc = r() < 0.5;
      const xs = shuffle(Array.from({ length: 40 }, (_, i) => 11 + i * 2), r).slice(0, n);
      const steps = machine(xs, desc);
      if (steps.length < 4) return null;
      const k = int(r, 3, Math.min(5, steps.length));
      const correct = steps[k - 1].join(" ");
      const ws: [string, string][] = [];
      if (steps[k - 2]) ws.push([steps[k - 2].join(" "), `That is step ${k - 1}: one step short.`]);
      if (steps[k]) ws.push([steps[k].join(" "), `That is step ${k + 1}: one step too far.`]);
      // swap variant
      const sw = [...xs]; for (let i = 0; i < k; i++) { let m = i; for (let j = i + 1; j < n; j++) if (desc ? sw[j] > sw[m] : sw[j] < sw[m]) m = j; [sw[i], sw[m]] = [sw[m], sw[i]]; }
      ws.push([sw.join(" "), "You swapped the moved number with the one in its place; the machine inserts it and shifts the rest right."]);
      const rev = [...steps[k - 1]].reverse().join(" ");
      ws.push([rev, "Reversed order: the moved numbers collect at the left."]);
      const m = mcqS(r, correct, ws.filter(([s]) => s !== correct).slice(0, 3));
      if (!m || m.options.length < 4) return null;
      return {
        prompt: `A machine rearranges a line of numbers one step at a time.\n\nInput: ${xs.join(" ")}\n\nStep 1: ${steps[0].join(" ")}\n\nStep 2: ${steps[1].join(" ")}\n\nFollowing the same rule, what is step ${k}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Rule: at each step the ${desc ? "largest" : "smallest"} number not yet placed moves to the left end of the unplaced part, and the numbers it passes shift right. Step ${k}: ${correct}.`,
        py: `a = ${JSON.stringify(xs)}\nsteps = []\nfor i in range(len(a) - 1):\n    k = ${desc ? "max" : "min"}(range(i, len(a)), key=lambda j: a[j])\n    if k != i:\n        a.insert(i, a.pop(k))\n        steps.append(' '.join(map(str, a)))\n${m.pick(`steps[${k - 1}]`)}`,
      };
    },
  },
  {
    key: "count", d: 2, secs: 90,
    fast: "Count only the steps where something moves: a number already in its final place costs no step.",
    trap: "Counting one step per number, including the ones that never move.",
    make: (r) => {
      const n = 7, desc = r() < 0.5;
      const xs = shuffle(Array.from({ length: 50 }, (_, i) => 12 + i * 3), r).slice(0, n);
      const steps = machine(xs, desc);
      if (steps.length < 3 || steps.length > 6) return null;
      return {
        prompt: `A machine takes a line of numbers and, at each step, moves the ${desc ? "largest" : "smallest"} number not yet in place to the left end of the unplaced part (the others shift right). Steps where nothing needs to move are skipped.\n\nInput: ${xs.join(" ")}\n\nHow many steps until the line is fully ${desc ? "descending" : "ascending"}?`,
        answer: steps.length, tol: 0,
        explain: `The steps are: ${steps.map((s, i) => `(${i + 1}) ${s.join(" ")}`).join("; ")}. That is ${steps.length} steps.`,
        py: `a = ${JSON.stringify(xs)}\nc = 0\nfor i in range(len(a) - 1):\n    k = ${desc ? "max" : "min"}(range(i, len(a)), key=lambda j: a[j])\n    if k != i:\n        a.insert(i, a.pop(k))\n        c += 1\nanswer = c`,
      };
    },
  },
];

// ───────────────────────── Coded inequalities ─────────────────────────
type Rel = ">" | "≥" | "=" | "<" | "≤";
const INEQ: Tpl3[] = [
  {
    key: "chain", d: 2, secs: 60,
    fast: "Follow the chain between the two letters: if every sign on the way points the same way, the conclusion follows; a single opposite sign breaks it. ≥ and = keep the direction, but a strict > needs at least one > on the path.",
    trap: "Concluding A > D across a chain that has opposite signs (A > B < C), or reading ≥ as >.",
    formula: "Same-direction chain ⇒ definite relation; mixed directions ⇒ no conclusion",
    make: (r) => {
      const L = shuffle(["P", "Q", "R", "S", "T", "U", "V", "W"], r).slice(0, 5);
      const rels: Rel[] = Array.from({ length: 4 }, () => pick(r, [">", "≥", "=", "<", "≤", ">", "<"] as Rel[]));
      const stmt = L.map((l, i) => (i < 4 ? `${l} ${rels[i]} ` : l)).join("");
      // all integer assignments 0..3 consistent with the chain
      const ok = (v: number[]) => rels.every((s, i) => s === ">" ? v[i] > v[i + 1] : s === "≥" ? v[i] >= v[i + 1] : s === "=" ? v[i] === v[i + 1] : s === "<" ? v[i] < v[i + 1] : v[i] <= v[i + 1]);
      const V: number[][] = [];
      for (let x = 0; x < 4 ** 5; x++) { const v = [0, 1, 2, 3, 4].map((i) => Math.floor(x / 4 ** i) % 4); if (ok(v)) V.push(v); }
      const concl: [string, (v: number[]) => boolean][] = [];
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== j) for (const s of [">", "≥", "<", "≤"] as Rel[]) concl.push([`${L[i]} ${s} ${L[j]}`, (v) => (s === ">" ? v[i] > v[j] : s === "≥" ? v[i] >= v[j] : s === "<" ? v[i] < v[j] : v[i] <= v[j])]);
      const yes = concl.filter(([, f]) => V.every(f) && V.length > 0);
      const no = concl.filter(([, f]) => !V.every(f) && V.some(f));
      // prefer non-adjacent conclusions
      const far = (s: string) => Math.abs(L.indexOf(s[0]) - L.indexOf(s[s.length - 1])) >= 2;
      const yF = yes.filter(([s]) => far(s)), nF = no.filter(([s]) => far(s));
      if (!yF.length || nF.length < 3) return null;
      const c = pick(r, yF);
      const ws: typeof nF = [];
      while (ws.length < 3) { const w = pick(r, nF); if (!ws.includes(w)) ws.push(w); }
      const m = mcqS(r, c[0], ws.map(([s]) => [s, `Does not follow: some values that satisfy ${stmt} make "${s}" false (look for a sign pointing the other way, or a ≥/= that allows equality).`]));
      if (!m) return null;
      return {
        prompt: `Statement: ${stmt}\n\nWhich conclusion definitely follows?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Walk from ${c[0][0]} to ${c[0][c[0].length - 1]} along the chain: the signs on that stretch all point the same way, and ${c[0].includes(">") || c[0].includes("<") ? "at least one is strict" : "equality is allowed"}, so ${c[0]} holds. Each other option meets a sign pointing the opposite way or a ≥ that allows equality.`,
        py: `from itertools import product\nimport operator as o\nL = ${JSON.stringify(L)}\nR = ${JSON.stringify(rels)}\nop = {'>': o.gt, '≥': o.ge, '=': o.eq, '<': o.lt, '≤': o.le}\nV = [v for v in product(range(4), repeat=5) if all(op[R[i]](v[i], v[i + 1]) for i in range(4))]\ndef holds(s):\n    a, r_, b = s.split(' ')\n    return all(op[r_](v[L.index(a)], v[L.index(b)]) for v in V)\nok = [s for s in ${JSON.stringify(m.options)} if holds(s)]\nassert len(ok) == 1\n${m.pick("ok[0]")}`,
      };
    },
  },
];

// ───────────────────────── Floor puzzles ─────────────────────────
const NAMES = ["Anil", "Bela", "Chirag", "Divya", "Esha", "Farhan", "Gita", "Hari"];
type Clue = { text: string; f: (p: number[]) => boolean; py: string };
function floorClues(sol: number[], names: string[], r: Rng): Clue[] {
  // sol[i] = floor of person i (1..n), floor 1 is the bottom
  const n = sol.length, out: Clue[] = [];
  const P = (i: number) => names[i];
  for (let tries = 0; tries < 60; tries++) {
    const i = int(r, 0, n - 1), j = (i + int(r, 1, n - 1)) % n;
    const kind = int(r, 0, 5);
    const d = sol[i] - sol[j];
    if (kind === 0 && d === 1) out.push({ text: `${P(i)} lives on the floor immediately above ${P(j)}.`, f: (p) => p[i] - p[j] === 1, py: `p[${i}] - p[${j}] == 1` });
    else if (kind === 1 && d > 0) out.push({ text: `${P(i)} lives on some floor above ${P(j)}.`, f: (p) => p[i] > p[j], py: `p[${i}] > p[${j}]` });
    else if (kind === 2 && Math.abs(d) >= 2) out.push({ text: `Exactly ${Math.abs(d) - 1} ${Math.abs(d) - 1 === 1 ? "person lives" : "people live"} between ${P(i)} and ${P(j)}.`, f: (p) => Math.abs(p[i] - p[j]) === Math.abs(d), py: `abs(p[${i}] - p[${j}]) == ${Math.abs(d)}` });
    else if (kind === 3) out.push({ text: `${P(i)} lives on an ${sol[i] % 2 ? "odd" : "even"}-numbered floor.`, f: (p) => p[i] % 2 === sol[i] % 2, py: `p[${i}] % 2 == ${sol[i] % 2}` });
    else if (kind === 4 && (sol[i] === 1 || sol[i] === n)) out.push({ text: `${P(i)} lives on the ${sol[i] === 1 ? "lowest" : "top"} floor.`, f: (p) => p[i] === sol[i], py: `p[${i}] == ${sol[i]}` });
    else if (kind === 5 && Math.abs(d) !== 1) out.push({ text: `${P(i)} and ${P(j)} do not live on adjacent floors.`, f: (p) => Math.abs(p[i] - p[j]) !== 1, py: `abs(p[${i}] - p[${j}]) != 1` });
  }
  return out;
}
const FLOORS: Tpl3[] = [
  {
    key: "floor", d: 2, secs: 150,
    fast: "Start from the absolute clues (top floor, odd floor), then the 'immediately above' pairs, which act as fixed blocks. Draw the building and try the cases only where a block can slide.",
    trap: "Reading 'above' as 'immediately above'.",
    formula: "Fix certain positions first; treat 'immediately above' as a two-floor block",
    make: (r) => {
      const n = int(r, 5, 6);
      const names = shuffle(NAMES, r).slice(0, n);
      const sol = shuffle(Array.from({ length: n }, (_, i) => i + 1), r);
      const pool = floorClues(sol, names, r);
      const all = perms(Array.from({ length: n }, (_, i) => i + 1));
      const used: Clue[] = [];
      let cand = all;
      for (const c of pool) {
        if (cand.length === 1) break;
        const next = cand.filter(c.f);
        if (next.length < cand.length && next.length > 0) { used.push(c); cand = next; }
      }
      if (cand.length !== 1 || used.length < 4 || used.length > 7) return null;
      const askFloor = int(r, 1, n);
      const who = sol.indexOf(askFloor);
      const ws = names.filter((_, i) => i !== who);
      const m = mcqS(r, names[who], shuffle(ws, r).slice(0, 3).map((w) => [w, `${w} is on floor ${sol[names.indexOf(w)]}: check the clue that places ${w} again.`]));
      if (!m) return null;
      return {
        prompt: `${names.slice(0, -1).join(", ")} and ${names[n - 1]} live in a ${n}-storey building, one per floor (floor 1 is the lowest).\n\n${used.map((c, i) => `${i + 1}. ${c.text}`).join("\n")}\n\nWho lives on floor ${askFloor}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `The clues allow exactly one arrangement, from floor ${n} down to 1: ${[...Array(n)].map((_, f) => names[sol.indexOf(n - f)]).join(", ")}. Floor ${askFloor}: ${names[who]}.`,
        py: `from itertools import permutations\nN = ${JSON.stringify(names)}\nsols = [p for p in permutations(range(1, ${n + 1})) if ${used.map((c) => c.py).join(" and ")}]\nassert len(sols) == 1\np = sols[0]\n${m.pick(`N[p.index(${askFloor})]`)}`,
      };
    },
  },
];

// ───────────────────────── Cubes and dice ─────────────────────────
// Die faces: U, D, F, B, L, R. A rotation is a permutation of face slots.
const ROT_X = [2, 3, 1, 0, 4, 5]; // U←F, D←B, F←D, B←U
const ROT_Y = [0, 1, 5, 4, 2, 3]; // F←R, B←L, L←F, R←B
function allRotations(): number[][] {
  const seen = new Map<string, number[]>();
  const queue = [[0, 1, 2, 3, 4, 5]];
  while (queue.length) {
    const p = queue.shift()!;
    const k = p.join();
    if (seen.has(k)) continue;
    seen.set(k, p);
    for (const g of [ROT_X, ROT_Y]) queue.push(g.map((i) => p[i]));
  }
  return [...seen.values()];
}
const ROTS = allRotations();
const CUBES: Tpl3[] = [
  {
    key: "painted", d: 2, secs: 60,
    fast: "Cut a painted n×n×n cube: 3 faces painted = 8 corners; 2 faces = 12(n − 2) edge cubes; 1 face = 6(n − 2)²; none = (n − 2)³.",
    trap: "Using n instead of n − 2: the corner cubes are not part of the edge or face counts.",
    formula: "8, 12(n−2), 6(n−2)², (n−2)³",
    make: (r) => {
      const n = int(r, 3, 8), k = int(r, 0, 3);
      const ans = [Math.max(0, n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8][k];
      const wrong: [number, string][] = k === 0 ? [[(n - 1) ** 3, "Peel one layer from each side: n − 2, not n − 1."], [n ** 3 - 6 * n * n, "Subtracting six faces double-counts edges."], [6 * (n - 2) ** 2, "That is the count with exactly one painted face."]]
        : k === 1 ? [[6 * n * n, "That counts every small face on the surface, including edges and corners."], [6 * (n - 1) ** 2, "Each face keeps an (n − 2) × (n − 2) centre, not (n − 1)."], [12 * (n - 2), "That is the count with exactly two painted faces."]]
        : k === 2 ? [[12 * n, "Each edge loses its two corner cubes: n − 2 per edge."], [12 * (n - 1), "n − 2 cubes per edge, not n − 1."], [8, "8 is the count with three painted faces."]]
        : [[12, "12 is the number of edges; corners have three painted faces."], [6, "A cube has 8 corners, not 6."], [4 * (n - 2), "Corners do not depend on n."]];
      const m = mcqN(r, ans, wrong);
      if (!m) return null;
      return {
        prompt: `A cube painted on all faces is cut into ${n ** 3} identical small cubes (${n} × ${n} × ${n}). How many small cubes have ${["no", "exactly one", "exactly two", "exactly three"][k]} painted face${k === 1 ? "" : "s"}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `${["Inner core: (n − 2)³", "Face centres: 6(n − 2)²", "Edges without corners: 12(n − 2)", "Corners: 8"][k]} with n = ${n} gives ${ans}.`,
        py: `n = ${n}\nc = 0\nfor x in range(n):\n    for y in range(n):\n        for z in range(n):\n            painted = sum(t in (0, n - 1) for t in (x, y, z))\n            c += painted == ${k}\n${m.pick("c")}`,
      };
    },
  },
  {
    key: "dice", d: 3, secs: 120,
    fast: "In two views of the same die, the two numbers shown alongside the common number are its four neighbours; whatever is never seen next to a number is opposite it.",
    trap: "Assuming opposite faces sum to 7: these dice are numbered arbitrarily.",
    formula: "Opposite of x = the one number that never appears next to x",
    make: (r) => {
      const die = shuffle([1, 2, 3, 4, 5, 6], r); // die[slot] = number in slot U, D, F, B, L, R
      const views = Array.from({ length: 3 }, () => pick(r, ROTS)).map((p) => p.map((i) => die[i]));
      const shown = views.map((v) => [v[0], v[2], v[5]]); // top, front, right
      // brute: every labelling consistent with all views (up to rotation), what is opposite target?
      const target = pick(r, [1, 2, 3, 4, 5, 6]);
      const labs = perms([1, 2, 3, 4, 5, 6]);
      const fits = labs.filter((lab) => shown.every((s) => ROTS.some((p) => { const v = p.map((i) => lab[i]); return v[0] === s[0] && v[2] === s[1] && v[5] === s[2]; })));
      const opp = (lab: number[]) => lab[[1, 0, 3, 2, 5, 4][lab.indexOf(target)]];
      const answers = new Set(fits.map(opp));
      if (answers.size !== 1) return null;
      const ans = [...answers][0];
      if (new Set(shown.map((s) => s.join())).size < 2) return null;
      const seven = 7 - target;
      const others = [1, 2, 3, 4, 5, 6].filter((x) => x !== target && x !== ans);
      const ws: [number, string][] = [];
      if (seven !== ans && seven !== target) ws.push([seven, "That assumes opposite faces add to 7; this die is numbered arbitrarily."]);
      for (const o of shuffle(others, r)) if (ws.length < 3 && !ws.some(([v]) => v === o)) ws.push([o, `${o} appears next to ${target} in one of the views, so it cannot be opposite.`]);
      const m = mcqN(r, ans, ws.slice(0, 3));
      if (!m) return null;
      return {
        prompt: `Three views of the same die (top, front, right):\n\n${shown.map((s, i) => `View ${i + 1}: top ${s[0]}, front ${s[1]}, right ${s[2]}`).join("\n")}\n\nWhich number is opposite ${target}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Collect every number seen next to ${target}: ${[...new Set(shown.filter((s) => s.includes(target)).flat().filter((x) => x !== target))].join(", ") || "(see the shared views)"}. Combining the views leaves only one face that can be opposite ${target}: ${ans}.`,
        py: `from itertools import permutations\nX, Y = [2, 3, 1, 0, 4, 5], [0, 1, 5, 4, 2, 3]\nrots, q = {}, [tuple(range(6))]\nwhile q:\n    p = q.pop()\n    if p in rots: continue\n    rots[p] = 1\n    for g in (X, Y): q.append(tuple(p[i] for i in g))\nS = ${JSON.stringify(shown)}\nfits = [lab for lab in permutations(range(1, 7)) if all(any((lab[p[0]], lab[p[2]], lab[p[5]]) == tuple(s) for p in rots) for s in S)]\nopp = {lab[[1, 0, 3, 2, 5, 4][lab.index(${target})]] for lab in fits}\nassert len(opp) == 1\n${m.pick("opp.pop()")}`,
      };
    },
  },
];

// ───────────────────────── Cryptarithmetic ─────────────────────────
function solveCrypt(w1: string, w2: string, w3: string) {
  const letters = [...new Set((w1 + w2 + w3).split(""))];
  if (letters.length > 6) return [];
  const lead = new Set([w1[0], w2[0], w3[0]]);
  const sols: Record<string, number>[] = [];
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const rec = (i: number, used: Set<number>, asg: Record<string, number>) => {
    if (i === letters.length) {
      const v = (w: string) => w.split("").reduce((a, c) => a * 10 + asg[c], 0);
      if (v(w1) + v(w2) === v(w3)) sols.push({ ...asg });
      return;
    }
    for (const d of digits) {
      if (used.has(d) || (d === 0 && lead.has(letters[i]))) continue;
      used.add(d); asg[letters[i]] = d; rec(i + 1, used, asg); used.delete(d);
    }
  };
  rec(0, new Set(), {});
  return sols;
}
const CRYPT: Tpl3[] = [
  {
    key: "add", d: 3, secs: 150,
    fast: "Start at the leftmost column of the sum: a carry into a new digit forces it to be 1. Then work right to left with carries 0 or 1.",
    trap: "Forgetting the carry from the column to the right.",
    formula: "Column sum = digit + 10 × carry-out; carries are 0 or 1 for two addends",
    make: (r) => {
      const len = pick(r, [2, 3]);
      const a = int(r, 10 ** (len - 1), 10 ** len - 1), b = int(r, 10 ** (len - 1), 10 ** len - 1), s = a + b;
      const digs = [...new Set(`${a}${b}${s}`.split(""))];
      if (digs.length > 6 || digs.length < 4) return null;
      const pool = shuffle("ABCDEGHKMNPRST".split(""), r);
      const map = Object.fromEntries(digs.map((d, i) => [d, pool[i]]));
      const enc = (x: number) => String(x).split("").map((d) => map[d]).join("");
      const w1 = enc(a), w2 = enc(b), w3 = enc(s);
      const sols = solveCrypt(w1, w2, w3);
      const askL = pick(r, Object.values(map).filter((L) => !(w3.length > w1.length && L === w3[0])));
      const vals = new Set(sols.map((x) => x[askL]));
      if (sols.length === 0 || vals.size !== 1) return null;
      const ans = [...vals][0];
      const m = mcqN(r, ans, [[(ans + 1) % 10, "Off by one: a carry was missed in some column."], [(ans + 9) % 10, "Off by one the other way: a carry was added where there is none."], [(ans + 5) % 10, "This value fails the units column: check it again."]]);
      if (!m) return null;
      return {
        prompt: `Each letter stands for a different digit, and no number starts with 0:\n\n${w1} + ${w2} = ${w3}\n\nWhat is ${askL}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `One consistent assignment is ${w1} = ${a}, ${w2} = ${b}, ${w3} = ${s}${sols.length > 1 ? " (other assignments exist, but every one of them gives the same value for " + askL + ")" : ", and it is the only one"}. So ${askL} = ${ans}.`,
        py: `from itertools import permutations\nw1, w2, w3 = ${JSON.stringify(w1)}, ${JSON.stringify(w2)}, ${JSON.stringify(w3)}\nL = sorted(set(w1 + w2 + w3))\nvals = set()\nfor p in permutations(range(10), len(L)):\n    d = dict(zip(L, p))\n    if 0 in (d[w1[0]], d[w2[0]], d[w3[0]]): continue\n    v = lambda w: int(''.join(str(d[c]) for c in w))\n    if v(w1) + v(w2) == v(w3): vals.add(d[${JSON.stringify(askL)}])\nassert len(vals) == 1\n${m.pick("vals.pop()")}`,
      };
    },
  },
];

export const LR_ITEMS: Gen3[] = [
  ...build3(T.io, "io", 3301, IO, 6),
  ...build3(T.ineq, "ineq", 3302, INEQ, 12),
  ...build3(T.floors, "floors", 3303, FLOORS, 12),
  ...build3(T.cubes, "cubes", 3304, CUBES, 6),
  ...build3(T.crypt, "crypt", 3305, CRYPT, 12),
];

/**
 * Batch 3, DI and LR sets (CAT DILR) and GMAT Focus Data Insights.
 * CAT-style sets: routes and networks, distributions, selections and committees, truth-tellers and
 * liars, max–min reasoning. GMAT: Data Sufficiency, Two-Part Analysis, Table Analysis, Graphics
 * Interpretation, Multi-Source Reasoning. Every answer, including "sufficient or not", is decided
 * by brute force over the allowed values, in TypeScript and again in Python.
 */
import { build3, fmt, int, isInt, mcqN, mcqS, pick, r2, type Gen3, type Tpl3 } from "./apti3";
import type { Rng } from "./quant";

export const DI_TOPICS = {
  routes: "dl-routes-networks",
  dist: "dl-distribution",
  select: "dl-selection",
  truth: "dl-truth-liar",
  maxmin: "dl-maxmin",
  ds: "gd-ds",
  two: "gd-two-part",
  table: "gd-table",
  graph: "gd-graphics",
  msr: "gd-msr",
} as const;
const T = DI_TOPICS;

function shuffle<A>(a: A[], r: Rng): A[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
function perms<A>(a: A[]): A[][] {
  if (a.length <= 1) return [a];
  return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}
function combos<A>(a: A[], k: number): A[][] {
  if (k === 0) return [[]];
  if (a.length < k) return [];
  const [h, ...t] = a;
  return [...combos(t, k - 1).map((c) => [h, ...c]), ...combos(t, k)];
}

// ───────────────────────── Routes and networks ─────────────────────────
const CITIES = ["A", "B", "C", "D", "E", "F", "G"];
function randGraph(r: Rng, n: number) {
  const edges: [number, number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < (j === i + 1 ? 0.9 : 0.35)) edges.push([i, j, int(r, 2, 12)]);
  return edges;
}
function shortest(n: number, edges: [number, number, number][], s: number, t: number, skip = -1) {
  const dist = Array(n).fill(Infinity), cnt = Array(n).fill(0);
  dist[s] = 0; cnt[s] = 1;
  const done = new Set<number>();
  while (done.size < n) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done.has(i) && (u < 0 || dist[i] < dist[u])) u = i;
    if (dist[u] === Infinity) break;
    done.add(u);
    edges.forEach(([a, b, w], k) => {
      if (k === skip) return;
      for (const [x, y] of [[a, b], [b, a]]) if (x === u) {
        if (dist[u] + w < dist[y]) { dist[y] = dist[u] + w; cnt[y] = cnt[u]; } else if (dist[u] + w === dist[y]) cnt[y] += cnt[u];
      }
    });
  }
  return { d: dist[t], c: cnt[t] };
}
const pyPaths = (n: number, edges: [number, number, number][]) => `E = ${JSON.stringify(edges)}\nN = ${n}\nadj = {i: [] for i in range(N)}\nfor k, (a, b, w) in enumerate(E):\n    adj[a].append((b, w, k)); adj[b].append((a, w, k))\ndef paths(u, t, seen, cost, skip):\n    if u == t:\n        yield cost; return\n    for v, w, k in adj[u]:\n        if v not in seen and k != skip:\n            yield from paths(v, t, seen | {v}, cost + w, skip)\n`;
const ROUTES: Tpl3[] = [
  {
    key: "short", d: 2, secs: 120,
    fast: "Label each town with its cheapest known cost from the start, always expanding the cheapest unexpanded town (Dijkstra). In a CAT set, the table of road costs is usually small enough to list routes by hand.",
    trap: "Taking the route with the fewest roads instead of the lowest total cost.",
    formula: "cost(v) = min over roads (u, v) of cost(u) + w(u, v)",
    make: (r) => {
      const n = 6, edges = randGraph(r, n);
      const { d } = shortest(n, edges, 0, n - 1);
      if (!isFinite(d) || edges.length < 7) return null;
      const direct = edges.find(([a, b]) => a === 0 && b === n - 1);
      const fewest = (() => { let best = Infinity; const dfs = (u: number, seen: Set<number>, hops: number, cost: number) => { if (u === n - 1) { best = Math.min(best, hops * 1000 + cost); return; } for (const [a, b, w] of edges) for (const [x, y] of [[a, b], [b, a]]) if (x === u && !seen.has(y)) dfs(y, new Set([...seen, y]), hops + 1, cost + w); }; dfs(0, new Set([0]), 0, 0); return best % 1000; })();
      const wr: [number, string][] = [];
      if (fewest !== d) wr.push([fewest, "That is the route with the fewest roads, not the cheapest."]);
      if (direct && direct[2] !== d) wr.push([direct[2], "The direct road is not the cheapest route."]);
      wr.push([d + 2, "A longer route: re-check the cheapest way into the second-to-last town."], [d + 5, "You took a locally cheap first road that leads to expensive ones later."], [d + 1, "Close, but one toll was misread: add the roads of your route again."]);
      const uniq = wr.filter(([v], i) => v !== d && wr.findIndex(([u]) => u === v) === i);
      const m = mcqN(r, d, uniq.slice(0, 3));
      if (!m) return null;
      return {
        prompt: `Two-way roads and their tolls (₹):\n\n${edges.map(([a, b, w]) => `${CITIES[a]}–${CITIES[b]}: ${w}`).join("\n")}\n\nWhat is the least total toll from ${CITIES[0]} to ${CITIES[n - 1]}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Expanding the cheapest town each time, the cheapest cost to reach ${CITIES[n - 1]} is ₹${d}.`,
        py: `${pyPaths(n, edges)}${m.pick(`min(paths(0, ${n - 1}, {0}, 0, -1))`)}`,
      };
    },
  },
  {
    key: "count", d: 2, secs: 90,
    fast: "Count paths in a grid by adding: the number of ways into a point is the sum of the ways into the points that lead to it.",
    trap: "Multiplying instead of adding at a junction.",
    formula: "Lattice paths right/up on an a × b grid: C(a + b, a); blocked points get 0",
    make: (r) => {
      const a = int(r, 3, 5), b = int(r, 3, 5), bx = int(r, 1, a - 1), by = int(r, 1, b - 1);
      const ways = Array.from({ length: a + 1 }, () => Array(b + 1).fill(0));
      for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) {
        if (x === bx && y === by) { ways[x][y] = 0; continue; }
        if (x === 0 && y === 0) { ways[x][y] = 1; continue; }
        ways[x][y] = (x ? ways[x - 1][y] : 0) + (y ? ways[x][y - 1] : 0);
      }
      const ans = ways[a][b];
      const C = (n: number, k: number) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return Math.round(c); };
      const all = C(a + b, a), through = C(bx + by, bx) * C(a - bx + b - by, a - bx);
      const m = mcqN(r, ans, [[all, "That ignores the closed junction."], [through, "That counts the routes through the closed junction, the ones to remove."], [all - through + 1, "Off by one after subtracting."]]);
      if (!m) return null;
      return {
        prompt: `Streets form a grid. A courier goes from the junction at (0, 0) to (${a}, ${b}), moving only east (+1 in x) or north (+1 in y). The junction at (${bx}, ${by}) is closed. How many routes are possible?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `All routes C(${a + b}, ${a}) = ${all}; routes through (${bx}, ${by}) = C(${bx + by}, ${bx}) × C(${a - bx + b - by}, ${a - bx}) = ${through}. ${all} − ${through} = ${ans}.`,
        py: `from itertools import product\nc = 0\nfor moves in product('EN', repeat=${a + b}):\n    if moves.count('E') != ${a}: continue\n    x = y = 0\n    ok = True\n    for mv in moves:\n        if mv == 'E': x += 1\n        else: y += 1\n        if (x, y) == (${bx}, ${by}): ok = False; break\n    c += ok\n${m.pick("c")}`,
      };
    },
  },
  {
    key: "closed", d: 3, secs: 150,
    fast: "Remove the closed road and recompute only from the towns whose best route used it.",
    trap: "Assuming the second-cheapest route avoids the closed road.",
    make: (r) => {
      const n = 6, edges = randGraph(r, n);
      const base = shortest(n, edges, 0, n - 1);
      if (!isFinite(base.d) || base.c !== 1 || edges.length < 8) return null;
      // close a road that lies on the unique shortest path
      const onPath = edges.map((_, k) => k).filter((k) => shortest(n, edges, 0, n - 1, k).d > base.d);
      if (!onPath.length) return null;
      const k = pick(r, onPath);
      const after = shortest(n, edges, 0, n - 1, k).d;
      if (!isFinite(after)) return null;
      const [a, b] = edges[k];
      const m = mcqN(r, after, [[base.d, "That is the cost before the closure; the old best route used this road."], [after + 3, "Not the cheapest detour: list the routes that avoid the closed road."], [base.d + edges[k][2], "Adding the closed road's toll has no meaning."]]);
      if (!m) return null;
      return {
        prompt: `Two-way roads and their tolls (₹):\n\n${edges.map(([x, y, w]) => `${CITIES[x]}–${CITIES[y]}: ${w}`).join("\n")}\n\nThe road ${CITIES[a]}–${CITIES[b]} is closed for repairs. What is now the least toll from ${CITIES[0]} to ${CITIES[n - 1]}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Before the closure the best cost was ₹${base.d}, and that route used ${CITIES[a]}–${CITIES[b]}. Without it, the best route costs ₹${after}.`,
        py: `${pyPaths(n, edges)}${m.pick(`min(paths(0, ${n - 1}, {0}, 0, ${k}))`)}`,
      };
    },
  },
];

// ───────────────────────── Distributions ─────────────────────────
const KIDS = ["Ravi", "Sana", "Tanvi", "Uday", "Vikram", "Wasim"];
const DIST: Tpl3[] = [
  {
    key: "alloc", d: 2, secs: 150,
    fast: "Write the values to allocate in a row and the people in a column. Fix the exact clues first, then the sum clues (they narrow pairs fast), then the comparisons.",
    trap: "Treating 'more than' as 'one more than'.",
    formula: "Each value used once; test the cases the clues leave open",
    make: (r) => {
      const n = 5, vals = shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], r).slice(0, n).sort((a, b) => a - b);
      const sol = shuffle(vals, r);
      const names = KIDS.slice(0, n);
      type C = { t: string; f: (p: number[]) => boolean; py: string };
      const pool: C[] = [];
      for (let t = 0; t < 50; t++) {
        const i = int(r, 0, n - 1), j = (i + int(r, 1, n - 1)) % n, k = int(r, 0, 4);
        if (k === 0 && sol[i] > sol[j]) pool.push({ t: `${names[i]} got more than ${names[j]}.`, f: (p) => p[i] > p[j], py: `p[${i}] > p[${j}]` });
        if (k === 1) pool.push({ t: `${names[i]} and ${names[j]} together got ${sol[i] + sol[j]}.`, f: (p) => p[i] + p[j] === sol[i] + sol[j], py: `p[${i}] + p[${j}] == ${sol[i] + sol[j]}` });
        if (k === 2) pool.push({ t: `${names[i]} got an ${sol[i] % 2 ? "odd" : "even"} number.`, f: (p) => p[i] % 2 === sol[i] % 2, py: `p[${i}] % 2 == ${sol[i] % 2}` });
        if (k === 3 && sol[i] - sol[j] >= 2) pool.push({ t: `${names[i]} got at least two more than ${names[j]}.`, f: (p) => p[i] - p[j] >= 2, py: `p[${i}] - p[${j}] >= 2` });
        if (k === 4 && (sol[i] === vals[0] || sol[i] === vals[n - 1])) pool.push({ t: `${names[i]} got the ${sol[i] === vals[0] ? "fewest" : "most"}.`, f: (p) => p[i] === sol[i], py: `p[${i}] == ${sol[i]}` });
      }
      let cand = perms(vals);
      const used: C[] = [];
      for (const c of pool) { if (cand.length === 1) break; const nx = cand.filter(c.f); if (nx.length && nx.length < cand.length) { used.push(c); cand = nx; } }
      if (cand.length !== 1 || used.length < 3 || used.length > 6) return null;
      const who = int(r, 0, n - 1);
      const ws = vals.filter((v) => v !== sol[who]).slice(0, 3).map((v): [number, string] => [v, `${v} went to ${names[sol.indexOf(v)]}: recheck the clue that pins ${names[sol.indexOf(v)]}.`]);
      const m = mcqN(r, sol[who], ws);
      if (!m) return null;
      return {
        prompt: `${names.join(", ")} shared chocolates: they received ${vals.join(", ")} in some order, each a different number.\n\n${used.map((c, i) => `${i + 1}. ${c.t}`).join("\n")}\n\nHow many did ${names[who]} get?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Only one allocation satisfies every clue: ${names.map((x, i) => `${x} ${sol[i]}`).join(", ")}.`,
        py: `from itertools import permutations\nS = [p for p in permutations(${JSON.stringify(vals)}) if ${used.map((c) => c.py).join(" and ")}]\nassert len(S) == 1\n${m.pick(`S[0][${who}]`)}`,
      };
    },
  },
];

// ───────────────────────── Selections and committees ─────────────────────────
const SELECT: Tpl3[] = [
  {
    key: "count", d: 2, secs: 120,
    fast: "Split on the conditional people: count the committees with them and without them separately, then add.",
    trap: "Reading 'A only if B' as 'if B then A'. 'A only if B' means A cannot be in without B.",
    formula: "Cases on each 'if' clause; complementary counting for 'not both'",
    make: (r) => {
      const P = shuffle(["A", "B", "C", "D", "E", "F", "G"], r);
      const k = int(r, 3, 4);
      const rules: { t: string; f: (s: Set<string>) => boolean; py: string }[] = [
        { t: `${P[0]} and ${P[1]} cannot both be selected.`, f: (s) => !(s.has(P[0]) && s.has(P[1])), py: `not ('${P[0]}' in s and '${P[1]}' in s)` },
        { t: `${P[2]} is selected only if ${P[3]} is selected.`, f: (s) => !s.has(P[2]) || s.has(P[3]), py: `('${P[2]}' not in s or '${P[3]}' in s)` },
        { t: `If ${P[4]} is selected, ${P[5]} must be selected too.`, f: (s) => !s.has(P[4]) || s.has(P[5]), py: `('${P[4]}' not in s or '${P[5]}' in s)` },
      ];
      const use = rules.slice(0, int(r, 2, 3));
      const all = combos(P.slice().sort(), k);
      const ans = all.filter((c) => use.every((u) => u.f(new Set(c)))).length;
      const plain = all.length;
      const ignore2 = all.filter((c) => use.filter((_, i) => i !== 1).every((u) => u.f(new Set(c)))).length;
      const flip = all.filter((c) => { const s = new Set(c); return use.every((u, i) => (i === 1 ? s.has(P[2]) === s.has(P[3]) : u.f(s))); }).length;
      const m = mcqN(r, ans, [[plain, "That ignores the conditions."], [flip, `You read "${P[2]} only if ${P[3]}" as "${P[2]} and ${P[3]} go together". ${P[3]} may be selected without ${P[2]}.`], [ignore2 === ans ? ans + 2 : ignore2, "One condition was left out."]]);
      if (!m) return null;
      return {
        prompt: `A team of ${k} is to be chosen from ${P.slice().sort().join(", ")}.\n\n${use.map((u, i) => `${i + 1}. ${u.t}`).join("\n")}\n\nHow many different teams are possible?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Of the C(7, ${k}) = ${plain} teams, ${ans} satisfy every condition. Split into cases on ${P[2]} and ${P[4]}, and subtract the teams with both ${P[0]} and ${P[1]}.`,
        py: `from itertools import combinations\n${m.pick(`sum(1 for c in combinations('ABCDEFG', ${k}) for s in [set(c)] if ${use.map((u) => u.py).join(" and ")})`)}`,
      };
    },
  },
  {
    key: "must", d: 3, secs: 120,
    fast: "Try to build a valid team without each option; the one you cannot leave out must be in.",
    trap: "Choosing someone who is in one valid team rather than in every valid team.",
    make: (r) => {
      const P = ["A", "B", "C", "D", "E", "F"];
      const k = int(r, 3, 4);
      const rules: { t: string; f: (s: Set<string>) => boolean; py: string }[] = [];
      for (let t = 0; t < 3; t++) {
        const [x, y] = shuffle(P, r);
        const kind = int(r, 0, 2);
        if (kind === 0) rules.push({ t: `${x} and ${y} cannot both be selected.`, f: (s) => !(s.has(x) && s.has(y)), py: `not ('${x}' in s and '${y}' in s)` });
        else if (kind === 1) rules.push({ t: `${x} is selected only if ${y} is selected.`, f: (s) => !s.has(x) || s.has(y), py: `('${x}' not in s or '${y}' in s)` });
        else rules.push({ t: `At least one of ${x} and ${y} is selected.`, f: (s) => s.has(x) || s.has(y), py: `('${x}' in s or '${y}' in s)` });
      }
      const valid = combos(P, k).filter((c) => rules.every((u) => u.f(new Set(c))));
      if (valid.length < 2) return null;
      const must = P.filter((p) => valid.every((c) => c.includes(p)));
      const sometimes = P.filter((p) => !must.includes(p) && valid.some((c) => c.includes(p)));
      if (must.length !== 1 || sometimes.length < 3) return null;
      const m = mcqS(r, must[0], shuffle(sometimes, r).slice(0, 3).map((p) => [p, `${p} can be left out: ${valid.find((c) => !c.includes(p))!.join(", ")} is a valid team without ${p}.`]));
      if (!m) return null;
      return {
        prompt: `A team of ${k} is chosen from ${P.join(", ")}.\n\n${rules.map((u, i) => `${i + 1}. ${u.t}`).join("\n")}\n\nWho must be in every valid team?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `The valid teams are ${valid.map((c) => c.join("")).join(", ")}. ${must[0]} is in all of them.`,
        py: `from itertools import combinations\nV = [set(c) for c in combinations('ABCDEF', ${k}) for s in [set(c)] if ${rules.map((u) => u.py).join(" and ")}]\nmust = [p for p in 'ABCDEF' if all(p in t for t in V)]\nassert len(must) == 1\n${m.pick("must[0]")}`,
      };
    },
  },
];

// ───────────────────────── Truth-tellers and liars ─────────────────────────
const TRUTH: Tpl3[] = [
  {
    key: "who", d: 3, secs: 150,
    fast: "Assume one person is truthful, follow the consequences, and drop the assumption the moment it contradicts itself. With n people there are only 2ⁿ cases.",
    trap: "Treating a liar's statement as meaningless: its negation is true.",
    formula: "Truth-teller: statement true. Liar: statement false.",
    make: (r) => {
      const names = ["Amit", "Bina", "Chetan", "Deepa"];
      const n = 4;
      const truth = Array.from({ length: n }, () => r() < 0.5);
      // statement kinds about others
      type S = { t: string; f: (v: boolean[]) => boolean; py: string };
      const mk = (i: number): S => {
        const j = (i + int(r, 1, n - 1)) % n, k = int(r, 0, 3);
        if (k === 0) return { t: `"${names[j]} is a liar."`, f: (v) => !v[j], py: `not v[${j}]` };
        if (k === 1) return { t: `"${names[j]} tells the truth."`, f: (v) => v[j], py: `v[${j}]` };
        if (k === 2) { const c = v2(truth); return { t: `"Exactly ${c} of us tell the truth."`, f: (v) => v.filter(Boolean).length === c, py: `sum(v) == ${c}` }; }
        const l = (j + 1) % n === i ? (j + 2) % n : (j + 1) % n;
        return { t: `"${names[j]} and ${names[l]} are both liars."`, f: (v) => !v[j] && !v[l], py: `(not v[${j}] and not v[${l}])` };
      };
      const v2 = (t: boolean[]) => { const c = t.filter(Boolean).length; return r() < 0.5 ? c : (c + 1) % (n + 1); };
      const stm = Array.from({ length: n }, (_, i) => mk(i));
      const worlds: boolean[][] = [];
      for (let x = 0; x < 2 ** n; x++) { const v = Array.from({ length: n }, (_, i) => !!((x >> i) & 1)); if (stm.every((s, i) => s.f(v) === v[i])) worlds.push(v); }
      if (worlds.length !== 1) return null;
      const w = worlds[0];
      const liars = names.filter((_, i) => !w[i]);
      const ans = liars.length;
      const m = mcqN(r, ans, [[n - ans, "That is the number of truth-tellers."], [(ans + 1) % (n + 1), "Check the case once more: one assumption leads to a contradiction."], [(ans + 2) % (n + 1), "Re-test each person: a liar's statement must be false."]]);
      if (!m) return null;
      return {
        prompt: `Each of four people is either a truth-teller (always true) or a liar (always false).\n\n${names.map((x, i) => `${x}: ${stm[i].t}`).join("\n")}\n\nHow many of them are liars?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Of the 16 possible truth/lie patterns, only one is consistent: ${names.map((x, i) => `${x} ${w[i] ? "truth" : "liar"}`).join(", ")}. Liars: ${ans}.`,
        py: `from itertools import product\nW = [v for v in product([False, True], repeat=4) if all(eval(e, {'v': v}) == v[i] for i, e in enumerate(${JSON.stringify(stm.map((s) => s.py))}))]\nassert len(W) == 1\n${m.pick("4 - sum(W[0])")}`,
      };
    },
  },
];

// ───────────────────────── Max–min reasoning ─────────────────────────
const MAXMIN: Tpl3[] = [
  {
    key: "largest", d: 2, secs: 75,
    fast: "To make one number as large as possible, make the others as small as the rules allow (1, 2, 3, … if distinct positive), then give the rest to the largest.",
    trap: "Forgetting that the numbers must be distinct, and setting the others all to 1.",
    formula: "max largest = total − (1 + 2 + … + (n − 1))",
    make: (r) => {
      const n = int(r, 4, 7), avg = int(r, 8, 30), S = n * avg;
      const ans = S - ((n - 1) * n) / 2;
      const m = mcqN(r, ans, [[S - (n - 1), "That sets the others to 1 each; they must be distinct."], [S - ((n - 2) * (n - 1)) / 2, "You started the small numbers at 0; they must be positive."], [avg * 2, "Twice the average is not a bound here."]]);
      if (!m) return null;
      return {
        prompt: `${n} distinct positive integers have an average of ${avg}. What is the largest possible value of the biggest one?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Total ${n} × ${avg} = ${S}. The others are at least 1, 2, …, ${n - 1}, summing to ${((n - 1) * n) / 2}. Largest = ${S} − ${((n - 1) * n) / 2} = ${ans}.`,
        py: `S, n = ${S}, ${n}\ndef ok(L):\n    lo = sum(range(1, n))          # smallest possible sum of the others\n    hi = sum(range(L - n + 1, L))  # largest possible sum of n-1 distinct values below L\n    return L > n - 1 and lo <= S - L <= hi\n${m.pick("max(L for L in range(1, S + 1) if ok(L))")}`,
      };
    },
  },
  {
    key: "smallest", d: 3, secs: 120,
    fast: "To make the smallest as large as possible, push all numbers as close together as allowed: consecutive integers around the average.",
    trap: "Setting all numbers equal when they must be distinct.",
    formula: "Distinct: best case x, x+1, …, x+n−1 with sum ≤ total",
    make: (r) => {
      const n = int(r, 4, 7), S = int(r, 40, 160);
      const x = Math.floor((S - (n * (n - 1)) / 2) / n);
      if (x < 1) return null;
      const m = mcqN(r, x, [[Math.floor(S / n), "That makes the numbers equal; distinct numbers must spread out."], [x + 1, "Too large: x + 1, x + 2, … already exceed the total."], [x - 1, "Not the largest possible: x, x + 1, … still fits."]]);
      if (!m) return null;
      return {
        prompt: `${n} distinct positive integers add up to ${S}. What is the largest possible value of the smallest one?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `With smallest x, the sum is at least x + (x + 1) + … + (x + ${n - 1}) = ${n}x + ${(n * (n - 1)) / 2} ≤ ${S}, so x ≤ ${fmt((S - (n * (n - 1)) / 2) / n)}: x = ${x}. The extra can go to the largest number.`,
        py: `S, n = ${S}, ${n}\n${m.pick("max(x for x in range(1, S) if sum(range(x, x + n)) <= S)")}`,
      };
    },
  },
  {
    key: "atleast", d: 2, secs: 90,
    fast: "Pigeonhole for 'at least': the worst case spreads items as evenly as possible; the answer is ⌈items / boxes⌉.",
    trap: "Dividing and rounding down.",
    formula: "Some box has at least ⌈N / k⌉ items",
    make: (r) => {
      const k = int(r, 4, 12), N = int(r, 30, 150);
      if (N % k === 0) return null;
      const ans = Math.ceil(N / k);
      const m = mcqN(r, ans, [[Math.floor(N / k), "Rounding down: with that many in each box, some items are left over."], [N - k + 1, "That would put one item in every other box: possible but not guaranteed by the worst case."], [ans + 1, "Too high: the even spread achieves exactly ⌈N/k⌉ at most."]]);
      if (!m) return null;
      return {
        prompt: `${N} students are split among ${k} sections. What is the smallest number that the most crowded section is guaranteed to have?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Spread as evenly as possible: ${N} = ${k} × ${Math.floor(N / k)} + ${N % k}, so some section has at least ${ans}.`,
        py: `from itertools import product\n# the most-crowded size is minimised by the most even split\nbest = min(max(sizes) for sizes in [[${N} // ${k} + (1 if i < ${N} % ${k} else 0) for i in range(${k})]])\nassert best * ${k} >= ${N} and (best - 1) * ${k} < ${N}\n${m.pick("best")}`,
      };
    },
  },
  {
    key: "median", d: 3, secs: 150,
    fast: "Fix the median, make every number below it as small as possible and every number above it (except the target) as small as allowed, then give the rest to the largest.",
    trap: "Letting numbers above the median be smaller than the median.",
    formula: "Sorted a₁ < … < aₙ: fix a_mid, minimise everything else",
    make: (r) => {
      const n = pick(r, [5, 7]), med = int(r, 10, 30), avg = med + int(r, 2, 15), S = n * avg;
      const h = (n - 1) / 2;
      const below = (h * (h + 1)) / 2;
      const above = Array.from({ length: h - 1 }, (_, i) => med + 1 + i).reduce((a, b) => a + b, 0);
      const ans = S - below - med - above;
      if (ans <= med + h - 1) return null;
      const m = mcqN(r, ans, [[S - below - med - (h - 1) * med, "The numbers above the median must be bigger than it, and distinct."], [S - med * n + med, "You set every other number equal to the median."], [ans - h, "Below the median you can go as low as 1, 2, …"]]);
      if (!m) return null;
      return {
        prompt: `${n} distinct positive integers have mean ${avg} and median ${med}. What is the largest possible value of the largest number?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Total ${S}. Below the median: 1 to ${h} (sum ${below}). Median ${med}. Above it, apart from the largest: ${Array.from({ length: h - 1 }, (_, i) => med + 1 + i).join(", ")} (sum ${above}). Largest = ${S} − ${below} − ${med} − ${above} = ${ans}.`,
        py: `from itertools import combinations\nS, n, med = ${S}, ${n}, ${med}\nh = (n - 1) // 2\nbest = 0\nfor lo in combinations(range(1, med), h):\n    for hi in combinations(range(med + 1, med + 6), h - 1):\n        L = S - sum(lo) - med - sum(hi)\n        if L > max(hi + (med,)):\n            best = max(best, L)\n${m.pick("best")}`,
      };
    },
  },
];

// ───────────────────────── GMAT: Data Sufficiency ─────────────────────────
const DS_CHOICES = [
  "Statement (1) alone is sufficient, but statement (2) alone is not.",
  "Statement (2) alone is sufficient, but statement (1) alone is not.",
  "Both statements together are sufficient, but neither alone is.",
  "Each statement alone is sufficient.",
  "Statements (1) and (2) together are not sufficient.",
];
type DsStmt = { t: string; f: (x: number, y: number) => boolean; py: string };
function dsStatement(r: Rng, X: number, Y: number): DsStmt {
  const k = int(r, 0, 9), a = int(r, 1, 4), b = int(r, 1, 4);
  switch (k) {
    case 0: return { t: `x + y = ${X + Y}`, f: (x, y) => x + y === X + Y, py: `x + y == ${X + Y}` };
    case 1: return { t: `x − y = ${X - Y}`, f: (x, y) => x - y === X - Y, py: `x - y == ${X - Y}` };
    case 2: return { t: `${a === 1 ? "" : a}x + ${b === 1 ? "" : b}y = ${a * X + b * Y}`, f: (x, y) => a * x + b * y === a * X + b * Y, py: `${a}*x + ${b}*y == ${a * X + b * Y}` };
    case 3: return { t: `xy = ${X * Y}`, f: (x, y) => x * y === X * Y, py: `x*y == ${X * Y}` };
    case 4: return { t: `x² = ${X * X}`, f: (x) => x * x === X * X, py: `x*x == ${X * X}` };
    case 5: return { t: `x is ${X % 2 ? "odd" : "even"}`, f: (x) => Math.abs(x % 2) === Math.abs(X % 2), py: `x % 2 == ${Math.abs(X % 2)}` };
    case 6: { const c = X - int(r, 1, 3); return { t: `x > ${c}`, f: (x) => x > c, py: `x > ${c}` }; }
    case 7: return { t: `y = ${Y}`, f: (_x, y) => y === Y, py: `y == ${Y}` };
    case 8: { const d = pick(r, [2, 3, 5].filter((v) => X % v === 0)) ?? 1; if (d === 1) return { t: `y = ${Y}`, f: (_x, y) => y === Y, py: `y == ${Y}` }; return { t: `x is a multiple of ${d}`, f: (x) => x % d === 0, py: `x % ${d} == 0` }; }
    default: return { t: `x + 2y = ${X + 2 * Y}`, f: (x, y) => x + 2 * y === X + 2 * Y, py: `x + 2*y == ${X + 2 * Y}` };
  }
}
/** Cycles the target answer A–E so the DS set is balanced, as on the real test. Advances only when an item is kept. */
let dsWant = 0;
const DS: Tpl3[] = [
  {
    key: "value", d: 2, secs: 120,
    fast: "AD/BCE: test statement (1) alone (sufficient → A or D; not → B, C or E), then statement (2) alone, then together only if neither works alone. Sufficiency means exactly one value, not finding it.",
    trap: "Picking C when one statement alone already pins the value, or forgetting negative and repeated cases (x² = 9 gives ±3).",
    formula: "Sufficient ⇔ every allowed case gives the same answer",
    make: (r) => {
      const want = dsWant % 5;
      const X = int(r, -6, 9), Y = int(r, -6, 9);
      const s1 = dsStatement(r, X, Y), s2 = dsStatement(r, X, Y);
      if (s1.t === s2.t) return null;
      const ask = pick(r, ["x", "x + y", "xy"] as const);
      const val = (x: number, y: number) => (ask === "x" ? x : ask === "x + y" ? x + y : x * y);
      const D: [number, number][] = [];
      for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) D.push([x, y]);
      const suff = (f: (x: number, y: number) => boolean) => new Set(D.filter(([x, y]) => f(x, y)).map(([x, y]) => val(x, y))).size === 1;
      const a1 = suff(s1.f), a2 = suff(s2.f), both = suff((x, y) => s1.f(x, y) && s2.f(x, y));
      const idx = a1 && a2 ? 3 : a1 ? 0 : a2 ? 1 : both ? 2 : 4;
      if (idx !== want) return null;
      const counts = [0, 0, 0, 0, 0];
      void counts;
      const whyFor = (k: number): string => {
        if (k === 0) return a1 ? "Statement (2) also fixes the value on its own." : "Statement (1) alone leaves more than one value: try two cases that satisfy it.";
        if (k === 1) return a2 ? "Statement (1) also fixes the value on its own." : "Statement (2) alone leaves more than one value.";
        if (k === 2) return a1 || a2 ? "C is only for when neither statement works alone; one of them already does." : "Even together they leave more than one value.";
        if (k === 3) return "One of the statements leaves more than one value on its own.";
        return both ? "Together they do pin the value." : "";
      };
      const m = mcqS(r, DS_CHOICES[idx], DS_CHOICES.map((c, k) => [c, whyFor(k)] as [string, string]).filter(([c]) => c !== DS_CHOICES[idx]));
      if (!m) return null;
      // keep A–E in the fixed GMAT order
      const options = DS_CHOICES;
      const why = DS_CHOICES.map((c, k) => (k === idx ? null : whyFor(k)));
      dsWant++;
      return {
        prompt: `x and y are integers from −12 to 12 inclusive. What is the value of ${ask}?\n\n(1) ${s1.t}\n\n(2) ${s2.t}`,
        options, why, answer: idx, keepOrder: true,
        explain: `(1) alone: ${a1 ? "one value of " + ask : "several values of " + ask}. (2) alone: ${a2 ? "one value" : "several values"}. ${idx === 2 || idx === 4 ? `Together: ${both ? "one value" : "still several"}.` : ""} Answer: ${"ABCDE"[idx]}.`,
        py: `D = [(x, y) for x in range(-12, 13) for y in range(-12, 13)]\nval = lambda x, y: ${ask === "x" ? "x" : ask === "x + y" ? "x + y" : "x*y"}\nsuff = lambda f: len({val(x, y) for x, y in D if f(x, y)}) == 1\na1 = suff(lambda x, y: ${s1.py})\na2 = suff(lambda x, y: ${s2.py})\nb = suff(lambda x, y: (${s1.py}) and (${s2.py}))\nanswer = 3 if a1 and a2 else 0 if a1 else 1 if a2 else 2 if b else 4`,
      };
    },
  },
  {
    key: "yesno", d: 3, secs: 120,
    fast: "For a yes/no question, sufficient means a definite answer: always yes or always no. A definite 'no' is sufficient.",
    trap: "Treating a definite 'no' as insufficient.",
    formula: "Yes/no DS: sufficient ⇔ the answer is the same in every allowed case",
    make: (r) => {
      const want = dsWant % 5;
      const X = int(r, -6, 9), Y = int(r, -6, 9);
      const s1 = dsStatement(r, X, Y), s2 = dsStatement(r, X, Y);
      if (s1.t === s2.t) return null;
      const c = int(r, -2, 4);
      const q = (x: number, y: number) => x + y > c;
      const D: [number, number][] = [];
      for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) D.push([x, y]);
      const suff = (f: (x: number, y: number) => boolean) => new Set(D.filter(([x, y]) => f(x, y)).map(([x, y]) => q(x, y))).size === 1;
      const a1 = suff(s1.f), a2 = suff(s2.f), both = suff((x, y) => s1.f(x, y) && s2.f(x, y));
      const idx = a1 && a2 ? 3 : a1 ? 0 : a2 ? 1 : both ? 2 : 4;
      if (idx !== want) return null;
      const definiteNo = (f: (x: number, y: number) => boolean) => D.filter(([x, y]) => f(x, y)).every(([x, y]) => !q(x, y));
      const why = DS_CHOICES.map((_, k) => {
        if (k === idx) return null;
        if (k === 4 && (a1 || a2 || both)) return (a1 && definiteNo(s1.f)) || (a2 && definiteNo(s2.f)) ? "A definite 'no' answers the question: that is sufficient." : "The statements do settle the question.";
        if (k === 2 && (a1 || a2)) return "One statement already settles it alone.";
        if (k === 3) return "One statement leaves both a yes case and a no case.";
        return "Test two cases that satisfy the statement: one gives yes, the other no.";
      });
      dsWant++;
      return {
        prompt: `x and y are integers from −12 to 12 inclusive. Is x + y > ${c}?\n\n(1) ${s1.t}\n\n(2) ${s2.t}`,
        options: DS_CHOICES, why, answer: idx, keepOrder: true,
        explain: `(1) alone: ${a1 ? "always the same answer" : "yes in some cases, no in others"}. (2) alone: ${a2 ? "always the same answer" : "mixed"}. ${idx >= 2 ? `Together: ${both ? "settled" : "still mixed"}.` : ""} Answer: ${"ABCDE"[idx]}.`,
        py: `D = [(x, y) for x in range(-12, 13) for y in range(-12, 13)]\nq = lambda x, y: x + y > ${c}\nsuff = lambda f: len({q(x, y) for x, y in D if f(x, y)}) == 1\na1 = suff(lambda x, y: ${s1.py})\na2 = suff(lambda x, y: ${s2.py})\nb = suff(lambda x, y: (${s1.py}) and (${s2.py}))\nanswer = 3 if a1 and a2 else 0 if a1 else 1 if a2 else 2 if b else 4`,
      };
    },
  },
];

// ───────────────────────── GMAT: Two-Part Analysis ─────────────────────────
const TWO: Tpl3[] = [
  {
    key: "pair", d: 2, secs: 120,
    fast: "Two-part answers are linked: solve for one, then use it to find the other, and check the pair against both conditions.",
    trap: "Choosing a pair that satisfies one condition only.",
    formula: "Solve the two conditions together, then test the pair in both",
    make: (r) => {
      const p = int(r, 4, 20) * 5, q = int(r, 20, 90);
      const rev = p * q, cost = int(r, 2, p / 5) * 5, profit = (p - cost) * q;
      const correct = `Price ₹${p}, units ${q}`;
      const ws: [string, string][] = [
        [`Price ₹${p}, units ${q + 10}`, `Revenue would be ₹${p * (q + 10)}, not ₹${rev}.`],
        [`Price ₹${p + 5}, units ${q}`, `Revenue would be ₹${(p + 5) * q}.`],
        [`Price ₹${cost}, units ${q}`, "That uses the cost as the price."],
      ];
      const m = mcqS(r, correct, ws);
      if (!m) return null;
      return {
        prompt: `A product costs ₹${cost} a unit to make. Last month it brought in revenue of ₹${rev.toLocaleString("en-IN")} and a profit of ₹${profit.toLocaleString("en-IN")} (revenue minus making cost). Select the price and the number of units sold that fit both figures.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Profit = units × (price − ${cost}) and revenue = units × price. Subtracting: units × ${cost} = ${rev - profit}, so units = ${q}, and price = ${rev}/${q} = ₹${p}.`,
        py: `S = [(p, q) for p in range(1, 400) for q in range(1, 400) if p*q == ${rev} and (p - ${cost})*q == ${profit}]\nassert len(S) == 1\n${m.pick(`f"Price ₹{S[0][0]}, units {S[0][1]}"`)}`,
      };
    },
  },
  {
    key: "rates", d: 3, secs: 150,
    fast: "Write both conditions as equations in the two unknowns, solve the 2 × 2 system, then match the option pair.",
    trap: "Adding rates of machines working on different jobs.",
    make: (r) => {
      const a = pick(r, [3, 4, 5, 6, 8, 10, 12]), b = pick(r, [6, 8, 9, 12, 15, 18, 20, 24]);
      if (a === b) return null;
      const together = (a * b) / (a + b);
      if (!isInt(together * 10)) return null;
      const correct = `A ${a} h, B ${b} h`;
      const ws: [string, string][] = [
        [`A ${b} h, B ${a} h`, "Swapped: check the condition that says which machine is faster."],
        [`A ${a} h, B ${a + b} h`, `Together they would take ${fmt(r2((a * (a + b)) / (2 * a + b)))} h.`],
        [`A ${a * 2} h, B ${b} h`, `Together they would take ${fmt(r2((2 * a * b) / (2 * a + b)))} h.`],
      ];
      const m = mcqS(r, correct, ws);
      if (!m) return null;
      return {
        prompt: `Machine A alone fills an order ${b > a ? `${b - a} hours faster` : `${a - b} hours slower`} than machine B alone. Together they fill it in ${fmt(r2(together))} hours. Select the time A alone takes and the time B alone takes.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `1/A + 1/B = 1/${fmt(r2(together))} with B − A = ${b - a}. Trying A = ${a}: 1/${a} + 1/${b} = ${a + b}/${a * b}, which inverts to ${fmt(r2(together))}. So A ${a} h, B ${b} h.`,
        py: `from fractions import Fraction as F\nS = [(x, x + ${b - a}) for x in range(1, 100) if x + ${b - a} > 0 and abs(float(1 / (F(1, x) + F(1, x + ${b - a}))) - ${together}) < 1e-9]\nassert len(S) == 1\n${m.pick(`f"A {S[0][0]} h, B {S[0][1]} h"`)}`,
      };
    },
  },
];

// ───────────────────────── GMAT: Table Analysis ─────────────────────────
const REGIONS = ["North", "South", "East", "West", "Central", "Coastal"];
const TABLE: Tpl3[] = [
  {
    key: "tf", d: 2, secs: 150,
    fast: "Sort mentally by the column the statement is about; compute only what each statement needs, one statement at a time.",
    trap: "Comparing totals when the statement is about rates or shares.",
    formula: "Share = part / whole; growth = (new − old)/old",
    make: (r) => {
      const rows = REGIONS.map((name) => { const old = int(r, 20, 90) * 10, nw = old + int(r, -15, 40) * 10, staff = int(r, 4, 20); return { name, old, nw, staff }; });
      const tot = rows.reduce((a, x) => a + x.nw, 0);
      const st: { t: string; v: boolean; py: string }[] = [];
      const top = [...rows].sort((a, b) => b.nw - a.nw)[0];
      const fastest = [...rows].sort((a, b) => (b.nw - b.old) / b.old - (a.nw - a.old) / a.old)[0];
      const perStaff = [...rows].sort((a, b) => b.nw / b.staff - a.nw / a.staff)[0];
      const cand = pick(r, rows);
      st.push({ t: `${fastest.name} had the highest percentage growth in sales.`, v: true, py: `max(R, key=lambda x: (x[2] - x[1]) / x[1])[0] == '${fastest.name}'` });
      const wrongFast = rows.find((x) => x.name !== fastest.name && x.nw - x.old === Math.max(...rows.map((y) => y.nw - y.old)));
      if (wrongFast) st[0] = { t: `${wrongFast.name} had the highest percentage growth in sales.`, v: false, py: `max(R, key=lambda x: (x[2] - x[1]) / x[1])[0] == '${wrongFast.name}'` };
      const share = (cand.nw / tot) * 100;
      const sh = Math.round(share);
      st.push({ t: `${cand.name} accounted for more than ${sh}% of this year's total sales.`, v: share > sh, py: `[x[2] for x in R if x[0] == '${cand.name}'][0] / sum(x[2] for x in R) * 100 > ${sh}` });
      st.push({ t: `The region with the highest sales this year also had the highest sales per staff member.`, v: top.name === perStaff.name, py: `max(R, key=lambda x: x[2])[0] == max(R, key=lambda x: x[2] / x[3])[0]` });
      const truth = st.map((s) => s.v);
      const label = (v: boolean[]) => { const t = v.map((x, i) => (x ? ["I", "II", "III"][i] : "")).filter(Boolean); return t.length ? `${t.join(" and ")} only`.replace("I and II and III only", "I, II and III") : "None of them"; };
      const correct = label(truth);
      const alts = [[!truth[0], truth[1], truth[2]], [truth[0], !truth[1], truth[2]], [truth[0], truth[1], !truth[2]]].map((v, i): [string, string] => [label(v), `Statement ${["I", "II", "III"][i]} is ${truth[i] ? "true" : "false"}: recompute it.`]);
      const m = mcqS(r, correct, alts);
      if (!m) return null;
      return {
        prompt: `| Region | Sales last year (₹ L) | Sales this year (₹ L) | Staff |\n|---|---|---|---|\n${rows.map((x) => `| ${x.name} | ${x.old} | ${x.nw} | ${x.staff} |`).join("\n")}\n\nWhich statements are true?\n\nI. ${st[0].t}\n\nII. ${st[1].t}\n\nIII. ${st[2].t}`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `I is ${truth[0] ? "true" : "false"} (growth is (this − last)/last; ${fastest.name} leads at ${fmt(r2(((fastest.nw - fastest.old) / fastest.old) * 100))}%). II is ${truth[1] ? "true" : "false"} (${cand.name} is ${fmt(r2(share))}% of ${tot}). III is ${truth[2] ? "true" : "false"} (top sales: ${top.name}; top per staff: ${perStaff.name}).`,
        py: `R = ${JSON.stringify(rows.map((x) => [x.name, x.old, x.nw, x.staff]))}\nt = [${st.map((s) => s.py).join(", ")}]\nnames = [n for n, v in zip(['I', 'II', 'III'], t) if v]\nlab = ' and '.join(names) + ' only' if names else 'None of them'\nlab = lab.replace('I and II and III only', 'I, II and III')\n${m.pick("lab")}`,
      };
    },
  },
];

// ───────────────────────── GMAT: Graphics Interpretation ─────────────────────────
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
const bar = (v: number, max: number) => "█".repeat(Math.max(1, Math.round((v / max) * 24)));
const GRAPH: Tpl3[] = [
  {
    key: "growth", d: 2, secs: 90,
    fast: "Read the two bars, then compute (new − old)/old. Estimate first to pick between close options.",
    trap: "Dividing by the new value instead of the old one.",
    formula: "Percentage change = (new − old) / old × 100",
    make: (r) => {
      const vals = YEARS.map(() => int(r, 30, 120) * 5);
      const i = int(r, 0, 4), j = int(r, i + 1, 5);
      const g = ((vals[j] - vals[i]) / vals[i]) * 100;
      const gw = ((vals[j] - vals[i]) / vals[j]) * 100;
      const max = Math.max(...vals);
      const m = mcqN(r, Math.round(g), [[Math.round(gw), "You divided by the later value; percentage change is relative to the earlier one."], [Math.round(vals[j] - vals[i]), "That is the change in units, not in percent."], [Math.round(((vals[j] - vals[i]) / vals[i]) * 100 / (j - i)), "That is the average yearly change, not the total change."]], (x) => `${x}%`);
      if (!m) return null;
      return {
        prompt: `Annual orders (thousands):\n\n${YEARS.map((y, k) => `${y} ${bar(vals[k], max)} ${vals[k]}`).join("\n")}\n\nFrom ${YEARS[i]} to ${YEARS[j]}, orders changed by approximately ___.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `(${vals[j]} − ${vals[i]}) / ${vals[i]} × 100 ≈ ${Math.round(g)}%.`,
        py: `v = ${JSON.stringify(vals)}\n${m.pick(`round((v[${j}] - v[${i}]) / v[${i}] * 100)`)}`,
      };
    },
  },
  {
    key: "share", d: 2, secs: 90,
    fast: "A share is part over whole: add up the whole first, then divide.",
    trap: "Dividing by the largest category instead of the total.",
    formula: "Share = part / total × 100",
    make: (r) => {
      const cats = ["Rent", "Salaries", "Marketing", "Logistics", "Other"];
      const vals = cats.map(() => int(r, 4, 40) * 5);
      const tot = vals.reduce((a, b) => a + b, 0);
      const k = int(r, 0, 4);
      const ans = Math.round((vals[k] / tot) * 100);
      const max = Math.max(...vals);
      const m = mcqN(r, ans, [[Math.round((vals[k] / max) * 100), "You divided by the biggest category, not the total."], [Math.round((vals[k] / (tot - vals[k])) * 100), "You divided by the rest of the costs instead of the whole."], [ans + 10, "Re-add the total."]], (x) => `${x}%`);
      if (!m) return null;
      return {
        prompt: `Monthly costs (₹ thousand):\n\n${cats.map((c, i) => `${c.padEnd(10, " ")} ${bar(vals[i], max)} ${vals[i]}`).join("\n")}\n\n${cats[k]} is approximately ___ of total monthly costs.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Total ${tot}; ${vals[k]}/${tot} ≈ ${ans}%.`,
        py: `v = ${JSON.stringify(vals)}\n${m.pick(`round(v[${k}] / sum(v) * 100)`)}`,
      };
    },
  },
];

// ───────────────────────── GMAT: Multi-Source Reasoning ─────────────────────────
const MSR: Tpl3[] = [
  {
    key: "policy", d: 3, secs: 180,
    fast: "Read the question first, then pull only the rule and the rows it needs from each tab.",
    trap: "Applying the discount before the minimum-order check, or to the wrong tier.",
    formula: "Apply the tab-1 rule to the tab-2 data in the order the rule states",
    make: (r) => {
      const t1 = int(r, 5, 10) * 1000, t2 = t1 * 2, d1 = pick(r, [5, 8, 10]), d2 = d1 + pick(r, [5, 7]);
      const ship = pick(r, [150, 200, 250]), free = t1;
      const orders = Array.from({ length: 4 }, (_, i) => ({ id: `#${101 + i}`, qty: int(r, 2, 30), price: int(r, 2, 12) * 50 }));
      const o = pick(r, orders);
      const gross = o.qty * o.price;
      const disc = gross >= t2 ? d2 : gross >= t1 ? d1 : 0;
      const net = gross * (1 - disc / 100) + (gross >= free ? 0 : ship);
      if (!isInt(net)) return null;
      const noShipRule = gross * (1 - disc / 100);
      const wrongTier = gross * (1 - (disc === d2 ? d1 : disc === d1 ? d2 : d1) / 100) + (gross >= free ? 0 : ship);
      const m = mcqN(r, net, [[noShipRule === net ? net + ship : noShipRule, noShipRule === net ? "Shipping is free on this order; do not add it." : "Shipping is charged below the free-shipping threshold."], [wrongTier, "Wrong discount tier for this order value."], [gross, "No discount or shipping applied."]], (x) => `₹${x.toLocaleString("en-IN")}`);
      if (!m) return null;
      return {
        prompt: `**Tab 1: Email from the sales head.** "From this month, orders of ₹${t1.toLocaleString("en-IN")} or more (before discount) get ${d1}% off, and orders of ₹${t2.toLocaleString("en-IN")} or more get ${d2}% off instead. Shipping is ₹${ship}, free on orders of ₹${free.toLocaleString("en-IN")} or more before discount."\n\n**Tab 2: Orders.**\n\n| Order | Units | Price per unit (₹) |\n|---|---|---|\n${orders.map((x) => `| ${x.id} | ${x.qty} | ${x.price} |`).join("\n")}\n\nWhat does the customer pay for order ${o.id}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Order value ${o.qty} × ${o.price} = ₹${gross}. Discount ${disc}% → ₹${fmt(gross * (1 - disc / 100))}. Shipping ${gross >= free ? "free" : `₹${ship}`}. Total ₹${fmt(net)}.`,
        py: `g = ${o.qty} * ${o.price}\nd = ${d2} if g >= ${t2} else ${d1} if g >= ${t1} else 0\nnet = g * (100 - d) / 100 + (0 if g >= ${free} else ${ship})\n${m.pick("net")}`,
      };
    },
  },
];

export const DI3_ITEMS: Gen3[] = [
  ...build3(T.routes, "routes", 3401, ROUTES, 4),
  ...build3(T.dist, "dist", 3402, DIST, 12),
  ...build3(T.select, "select", 3403, SELECT, 6),
  ...build3(T.truth, "truth", 3404, TRUTH, 12),
  ...build3(T.maxmin, "dlmax", 3405, MAXMIN),
  ...build3(T.ds, "ds", 3406, DS, 8),
  ...build3(T.two, "two", 3407, TWO, 6),
  ...build3(T.table, "table", 3408, TABLE, 12),
  ...build3(T.graph, "graph", 3409, GRAPH, 6),
  ...build3(T.msr, "msr", 3410, MSR, 12),
];

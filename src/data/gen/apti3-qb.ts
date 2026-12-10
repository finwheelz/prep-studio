/**
 * Batch 3, quant part B: quadrilaterals and polygons, trigonometry, set theory, statistics,
 * probability and expected value, mental maths, approximation.
 */
import { build3, fmt, frac, gcd, int, isInt, mcqN, mcqS, pick, r2, type Gen3, type Tpl3 } from "./apti3";

export const QB_TOPICS = {
  quad: "q3-quadrilaterals",
  trig: "q3-trigonometry",
  sets: "q3-sets",
  stats: "q3-statistics",
  prob: "q3-probability-ev",
  mental: "q3-mental-math",
  approx: "q3-approximation",
} as const;
const T = QB_TOPICS;
const neg = (x: number) => (x < 0 ? `−${fmt(-x)}` : fmt(x));

// ───────────────────────── Quadrilaterals and polygons ─────────────────────────
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [12, 16, 20], [20, 21, 29]];
const QUAD: Tpl3[] = [
  {
    key: "rhombus", d: 1, secs: 60,
    fast: "A rhombus's diagonals bisect each other at right angles: half-diagonals and a side form a right triangle.",
    trap: "Using the full diagonals as the legs, which doubles the side.",
    formula: "side² = (d₁/2)² + (d₂/2)²; area = d₁d₂/2",
    make: (r) => {
      const [a, b, c] = pick(r, TRIPLES), k = pick(r, [1, 2]);
      const d1 = 2 * a * k, d2 = 2 * b * k, side = c * k, askArea = r() < 0.4;
      if (askArea) {
        const ans = (d1 * d2) / 2;
        const m = mcqN(r, ans, [[d1 * d2, "The rhombus is half the rectangle on its diagonals: divide by 2."], [4 * side, "That is the perimeter."], [side * side, "side² is the area only for a square."]]);
        if (!m) return null;
        return { prompt: `A rhombus has diagonals ${d1} cm and ${d2} cm. What is its area (cm²)?`, options: m.options, why: m.why, answer: m.answer, explain: `Area = d₁d₂/2 = ${d1} × ${d2} / 2 = ${ans} cm².`, formula: "Area of a rhombus = d₁d₂/2", py: `pts = [(${d1 / 2}, 0), (0, ${d2 / 2}), (${-d1 / 2}, 0), (0, ${-d2 / 2})]\nA = abs(sum(pts[i][0]*pts[(i+1)%4][1] - pts[(i+1)%4][0]*pts[i][1] for i in range(4))) / 2\n${m.pick("A")}` };
      }
      const m = mcqN(r, side, [[Math.round(Math.hypot(d1, d2)), "You used the full diagonals; the right triangle has the half-diagonals as legs."], [(d1 + d2) / 2, "Averaging the diagonals has no geometric meaning here."], [a * k + b * k, "Sides of a right triangle do not add like that: use Pythagoras."]]);
      if (!m) return null;
      return { prompt: `The diagonals of a rhombus are ${d1} cm and ${d2} cm. What is the length of a side (cm)?`, options: m.options, why: m.why, answer: m.answer, explain: `Half-diagonals ${d1 / 2} and ${d2 / 2} meet at a right angle: side = √(${d1 / 2}² + ${d2 / 2}²) = ${side}.`, py: `import math\n${m.pick(`math.dist((${d1 / 2}, 0), (0, ${d2 / 2}))`)}` };
    },
  },
  {
    key: "trapezium", d: 2, secs: 90,
    fast: "Drop perpendiculars from the shorter base: each overhang is (b − a)/2 in an isosceles trapezium, then Pythagoras gives the height.",
    trap: "Using the slant side as the height.",
    formula: "Area = ½(a + b)h; overhang = (b − a)/2 when the legs are equal",
    make: (r) => {
      const [x, h, c] = pick(r, TRIPLES), a = int(r, 4, 20), b = a + 2 * x;
      const ans = ((a + b) * h) / 2, slant = ((a + b) * c) / 2;
      const m = mcqN(r, ans, [[slant, "You used the slant side as the height."], [(a + b) * h, "You forgot the ½ in ½(a + b)h."], [b * h, "Only the longer base: the formula averages the two bases."]]);
      if (!m) return null;
      return {
        prompt: `An isosceles trapezium has parallel sides ${a} cm and ${b} cm, and each non-parallel side is ${c} cm. Find its area (cm²).`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Overhang (${b} − ${a})/2 = ${x}; height √(${c}² − ${x}²) = ${h}. Area = ½(${a} + ${b}) × ${h} = ${ans}.`,
        py: `import math\nh = math.sqrt(${c}**2 - ((${b} - ${a}) / 2)**2)\npts = [(0, 0), (${b}, 0), (${b} - ${x}, h), (${x}, h)]\nA = abs(sum(pts[i][0]*pts[(i+1)%4][1] - pts[(i+1)%4][0]*pts[i][1] for i in range(4))) / 2\n${m.pick("A")}`,
      };
    },
  },
  {
    key: "polygon", d: 2, secs: 60,
    fast: "Exterior angle = 180° − interior; sides n = 360°/exterior. Diagonals n(n − 3)/2.",
    trap: "Using n(n − 1)/2, which counts the sides as diagonals too.",
    formula: "Exterior angle = 360°/n; diagonals = n(n − 3)/2",
    make: (r) => {
      const n = pick(r, [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
      const interior = 180 - 360 / n, ans = (n * (n - 3)) / 2;
      const m = mcqN(r, ans, [[(n * (n - 1)) / 2, "n(n − 1)/2 counts every pair of vertices, including the n sides."], [n * (n - 3), "Each diagonal joins two vertices, so divide by 2."], [n - 3, "That is the number of diagonals from one vertex."]]);
      if (!m) return null;
      return {
        prompt: `Each interior angle of a regular polygon is ${fmt(interior)}°. How many diagonals does it have?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Exterior angle 180 − ${fmt(interior)} = ${fmt(360 / n)}°, so n = 360/${fmt(360 / n)} = ${n}. Diagonals = ${n}(${n} − 3)/2 = ${ans}.`,
        py: `from itertools import combinations\nfrom fractions import Fraction as F\nn = next(k for k in range(3, 400) if 180 - F(360, k) == F(${Math.round(interior * 1000)}, 1000))\nd = sum(1 for i, j in combinations(range(n), 2) if (j - i) % n not in (1, n - 1))\n${m.pick("d")}`,
      };
    },
  },
  {
    key: "parallelogram", d: 3, secs: 120,
    fast: "In a parallelogram the squares of the diagonals add to twice the sum of the squares of the sides.",
    trap: "Treating the diagonals as equal, which is true only for a rectangle.",
    formula: "d₁² + d₂² = 2(a² + b²)",
    make: (r) => {
      const a = int(r, 5, 15), b = int(r, 5, 15), d1 = int(r, Math.abs(a - b) + 2, a + b - 2);
      const d2sq = 2 * (a * a + b * b) - d1 * d1;
      const d2 = Math.sqrt(d2sq);
      if (!isInt(d2) || d2 <= Math.abs(a - b) || d2 >= a + b || d2 === d1) return null;
      return {
        prompt: `A parallelogram has sides ${a} cm and ${b} cm, and one diagonal is ${d1} cm. Find the other diagonal (cm).`,
        answer: d2, tol: 0,
        explain: `d₂² = 2(${a}² + ${b}²) − ${d1}² = ${2 * (a * a + b * b)} − ${d1 * d1} = ${d2sq}, so d₂ = ${d2}.`,
        py: `import math\n# place A=(0,0), B=(a,0); D at angle t with |AD| = b; find t from |BD| = d1, then measure AC\na, b, d1 = ${a}, ${b}, ${d1}\nct = (a*a + b*b - d1*d1) / (2*a*b)\nst = math.sqrt(1 - ct*ct)\nD = (b*ct, b*st)\nC = (a + D[0], D[1])\nanswer = round(math.hypot(*C), 6)`,
      };
    },
  },
];

// ───────────────────────── Trigonometry ─────────────────────────
const TRIG: Tpl3[] = [
  {
    key: "height", d: 1, secs: 60,
    fast: "tan(angle of elevation) = height / horizontal distance. tan 30° = 1/√3, tan 45° = 1, tan 60° = √3 ≈ 1.732.",
    trap: "Using sin instead of tan, i.e. dividing by the line of sight instead of the ground distance.",
    formula: "h = d · tan θ",
    make: (r) => {
      const th = pick(r, [30, 45, 60]), d = pick(r, [10, 20, 30, 40, 50, 60, 75, 100]);
      const h = d * Math.tan((th * Math.PI) / 180);
      const sinv = d * Math.sin((th * Math.PI) / 180);
      const m = mcqN(r, r2(h), [[r2(sinv), "That is d · sin θ: the ground distance is the adjacent side, so use tan."], [r2(d / Math.tan((th * Math.PI) / 180)), "You divided by tan θ instead of multiplying."], [r2(h) + d, "Height is not added to the distance."]]);
      if (!m) return null;
      return {
        prompt: `From a point ${d} m from the foot of a tower, the angle of elevation of its top is ${th}°. How tall is the tower (m)? (√3 ≈ 1.732; nearest 0.01)`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `h = ${d} × tan ${th}° = ${fmt(r2(h))} m.`,
        py: `import math\n${m.pick(`round(${d} * math.tan(math.radians(${th})), 2)`)}`,
      };
    },
  },
  {
    key: "twoangles", d: 3, secs: 150,
    fast: "Write the unknown distance x twice: h = x tan β = (x + d) tan α. Eliminate x: h = d·tan α·tan β/(tan β − tan α).",
    trap: "Treating d as the distance from the foot of the tower for the first angle.",
    formula: "h = d tan α tan β / (tan β − tan α)",
    make: (r) => {
      const d = pick(r, [20, 30, 40, 50, 60, 80, 100]);
      const [al, be] = pick(r, [[30, 60], [30, 45], [45, 60]]);
      const ta = Math.tan((al * Math.PI) / 180), tb = Math.tan((be * Math.PI) / 180);
      const h = (d * ta * tb) / (tb - ta);
      return {
        prompt: `Walking ${d} m straight towards a tower, the angle of elevation of its top rises from ${al}° to ${be}°. How tall is the tower (m)? (nearest 0.01)`,
        answer: r2(h), tol: 0.02,
        explain: `Let x be the final distance. h = x tan ${be}° and h = (x + ${d}) tan ${al}°. Solving: h = ${d} tan ${al}° tan ${be}° / (tan ${be}° − tan ${al}°) = ${fmt(r2(h))} m.`,
        py: `import math\nta, tb = math.tan(math.radians(${al})), math.tan(math.radians(${be}))\n# bisection on x so that x*tb == (x + d)*ta\nlo, hi = 0.0, 1e6\nfor _ in range(200):\n    x = (lo + hi) / 2\n    if x*tb < (x + ${d})*ta: lo = x\n    else: hi = x\nanswer = round(x * tb, 2)`,
      };
    },
  },
  {
    key: "ratios", d: 2, secs: 75,
    fast: "Draw the right triangle from the given ratio, find the third side with Pythagoras, then read every other ratio off it.",
    trap: "Inverting a ratio: sec = hypotenuse/adjacent, not adjacent/hypotenuse.",
    formula: "sec θ + tan θ = (hyp + opp)/adj",
    make: (r) => {
      const [a, b, c] = pick(r, TRIPLES.slice(0, 4));
      // sin θ = a/c, cos θ = b/c
      const which = pick(r, ["sec+tan", "cosec+cot"] as const);
      const ans = which === "sec+tan" ? frac(c + a, b) : frac(c + b, a);
      const wrong1 = which === "sec+tan" ? frac(b + a, c) : frac(a + b, c);
      const wrong2 = which === "sec+tan" ? frac(c - a, b) : frac(c - b, a);
      const wrong3 = which === "sec+tan" ? frac(c + b, a) : frac(c + a, b);
      const m = mcqS(r, ans, [[wrong1, "You used cos θ + sin θ: sec and tan are reciprocals and ratios with the adjacent side below."], [wrong2, "Sign: sec θ + tan θ adds the two, the minus version is its reciprocal."], [wrong3, "You swapped opposite and adjacent."]]);
      if (!m) return null;
      return {
        prompt: `sin θ = ${a}/${c}, with θ acute. Find ${which === "sec+tan" ? "sec θ + tan θ" : "cosec θ + cot θ"}.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Opposite ${a}, hypotenuse ${c}, adjacent √(${c}² − ${a}²) = ${b}. ${which === "sec+tan" ? `sec θ + tan θ = ${c}/${b} + ${a}/${b}` : `cosec θ + cot θ = ${c}/${a} + ${b}/${a}`} = ${ans}.`,
        py: `from fractions import Fraction as F\nimport math\nopp, hyp = ${a}, ${c}\nadj = math.isqrt(hyp*hyp - opp*opp)\ns = ${which === "sec+tan" ? "F(hyp, adj) + F(opp, adj)" : "F(hyp, opp) + F(adj, opp)"}\n${m.pick('f"{s.numerator}/{s.denominator}" if s.denominator != 1 else str(s.numerator)')}`,
      };
    },
  },
  {
    key: "identity", d: 2, secs: 60,
    fast: "Square the given sum: (t + 1/t)² = t² + 1/t² + 2, because t · 1/t = 1.",
    trap: "Squaring term by term and forgetting the cross term 2.",
    formula: "tan θ · cot θ = 1 ⇒ tan²θ + cot²θ = (tan θ + cot θ)² − 2",
    make: (r) => {
      const k = int(r, 3, 9), ans = k * k - 2;
      const m = mcqN(r, ans, [[k * k, "You squared without subtracting the cross term 2·tan θ·cot θ = 2."], [k * k + 2, "Sign: (t + 1/t)² = t² + 1/t² + 2, so subtract 2."], [2 * k, "Doubling is not squaring."]]);
      if (!m) return null;
      return {
        prompt: `tan θ + cot θ = ${k}. Find tan²θ + cot²θ.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `(tan θ + cot θ)² = tan²θ + cot²θ + 2, so tan²θ + cot²θ = ${k}² − 2 = ${ans}.`,
        py: `import math\nt = (${k} + math.sqrt(${k}**2 - 4)) / 2\n${m.pick("round(t*t + 1/(t*t), 9)")}`,
      };
    },
  },
];

// ───────────────────────── Set theory and Venn counting ─────────────────────────
const SETS: Tpl3[] = [
  {
    key: "two", d: 1, secs: 45,
    fast: "Both = A + B − (total − neither).",
    trap: "Forgetting to remove the 'neither' group before applying the formula.",
    formula: "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)",
    make: (r) => {
      const N = pick(r, [50, 60, 80, 100, 120, 150, 200]), both = int(r, 5, N / 4), a = both + int(r, 5, N / 3), b = both + int(r, 5, N / 3);
      const neither = N - (a + b - both);
      if (neither < 1) return null;
      const m = mcqN(r, both, [[a + b - N, "You skipped the people who like neither; subtract them from the total first."], [N - neither, "That is the union, not the overlap."], [a + b - both - neither, "Mixed up union and intersection."]]);
      if (!m) return null;
      return {
        prompt: `In a group of ${N}, ${a} play cricket, ${b} play football and ${neither} play neither. How many play both?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `At least one: ${N} − ${neither} = ${N - neither}. Both = ${a} + ${b} − ${N - neither} = ${both}.`,
        py: `A = set(range(0, ${a}))\nB = set(range(${a - both}, ${a - both + b}))\nassert ${N} - len(A | B) == ${neither}\n${m.pick("len(A & B)")}`,
      };
    },
  },
  {
    key: "three", d: 2, secs: 90,
    fast: "Inclusion–exclusion: add singles, subtract pairs, add back the triple.",
    trap: "Subtracting the triple overlap instead of adding it back.",
    formula: "n(A∪B∪C) = ΣA − Σ(A∩B) + n(A∩B∩C)",
    make: (r) => {
      const abc = int(r, 2, 8), ab = abc + int(r, 2, 8), bc = abc + int(r, 2, 8), ca = abc + int(r, 2, 8);
      const a = ab + ca - abc + int(r, 5, 20), b = ab + bc - abc + int(r, 5, 20), c = bc + ca - abc + int(r, 5, 20);
      const ans = a + b + c - ab - bc - ca + abc;
      const m = mcqN(r, ans, [[a + b + c - ab - bc - ca - abc, "The triple region is removed three times by the pairs; add it back, do not subtract it."], [a + b + c - ab - bc - ca, "You forgot to add the triple overlap back."], [a + b + c, "Overlaps were counted more than once."]]);
      if (!m) return null;
      return {
        prompt: `In a survey, ${a} read A, ${b} read B and ${c} read C. ${ab} read A and B, ${bc} read B and C, ${ca} read C and A, and ${abc} read all three. How many read at least one?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `${a} + ${b} + ${c} − ${ab} − ${bc} − ${ca} + ${abc} = ${ans}.`,
        py: `# build explicit regions and count the union\nabc, ab, bc, ca = ${abc}, ${ab - abc}, ${bc - abc}, ${ca - abc}\na_only, b_only, c_only = ${a} - ab - ca - abc, ${b} - ab - bc - abc, ${c} - bc - ca - abc\nregions = [a_only, b_only, c_only, ab, bc, ca, abc]\nassert min(regions) >= 0\n${m.pick("sum(regions)")}`,
      };
    },
  },
  {
    key: "minmax", d: 2, secs: 60,
    fast: "Minimum overlap = A + B − 100% (if positive); maximum overlap = the smaller of A and B.",
    trap: "Giving the maximum when asked for the minimum, or multiplying the percentages as if independent.",
    formula: "max(0, a + b − 100) ≤ both ≤ min(a, b)",
    make: (r) => {
      const a = int(r, 55, 90), b = int(r, 55, 90), askMin = r() < 0.6;
      const ans = askMin ? a + b - 100 : Math.min(a, b);
      const other = askMin ? Math.min(a, b) : a + b - 100;
      const m = mcqN(r, ans, [[other, askMin ? "That is the maximum overlap." : "That is the minimum overlap."], [r2((a * b) / 100), "Multiplying assumes the two are independent, which nothing says."], [Math.abs(a - b), "The difference has no meaning for overlap."]]);
      if (!m) return null;
      return {
        prompt: `${a}% of a class like tea and ${b}% like coffee. What is the ${askMin ? "least" : "greatest"} possible percentage who like both?`,
        options: m.options.map((o) => `${o}%`), why: m.why, answer: m.answer,
        explain: askMin ? `Squeeze both groups into 100%: the overlap is at least ${a} + ${b} − 100 = ${ans}%.` : `The overlap cannot exceed the smaller group: ${ans}%.`,
        py: `vals = [x for x in range(0, 101) if x <= ${a} and x <= ${b} and ${a} + ${b} - x <= 100]\n${m.pick(askMin ? "min(vals)" : "max(vals)")}`,
      };
    },
  },
  {
    key: "exactly", d: 3, secs: 120,
    fast: "Exactly two = Σ(pairs) − 3·(all three). Exactly one = Σ(singles) − 2Σ(pairs) + 3·(all three).",
    trap: "Taking Σ(pairs) as 'exactly two': each pair figure also contains the people in all three.",
    formula: "Exactly two = Σ n(A∩B) − 3 n(A∩B∩C)",
    make: (r) => {
      const abc = int(r, 2, 6), ab = abc + int(r, 2, 9), bc = abc + int(r, 2, 9), ca = abc + int(r, 2, 9);
      const ans = ab + bc + ca - 3 * abc;
      const m = mcqN(r, ans, [[ab + bc + ca, "Each pair count includes the all-three group; remove it three times."], [ab + bc + ca - abc, "Subtract the triple once for each of the three pairs."], [ab + bc + ca - 2 * abc, "Three pairs each contain the triple: subtract 3×, not 2×."]]);
      if (!m) return null;
      return {
        prompt: `${ab} students take both Maths and Physics, ${bc} take both Physics and Chemistry, ${ca} take both Chemistry and Maths, and ${abc} take all three. How many take exactly two of the three?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Each pairwise figure includes the ${abc} who take all three. Exactly two = (${ab} − ${abc}) + (${bc} − ${abc}) + (${ca} − ${abc}) = ${ans}.`,
        py: `people = []\npeople += [{'M','P','C'}] * ${abc}\npeople += [{'M','P'}] * ${ab - abc} + [{'P','C'}] * ${bc - abc} + [{'C','M'}] * ${ca - abc}\nassert sum(1 for p in people if {'M','P'} <= p) == ${ab}\n${m.pick("sum(1 for p in people if len(p) == 2)")}`,
      };
    },
  },
];

// ───────────────────────── Statistics ─────────────────────────
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const STATS: Tpl3[] = [
  {
    key: "addvalue", d: 1, secs: 45,
    fast: "New mean = (old total + new value)/(n + 1); work with totals, not means.",
    trap: "Averaging the old mean with the new value, which gives the new value the weight of the whole group.",
    formula: "mean = total / count",
    make: (r) => {
      const n = int(r, 4, 9), mean = int(r, 20, 60), x = int(r, 5, 99);
      const ans = (n * mean + x) / (n + 1);
      if (!isInt(ans * 100)) return null;
      const m = mcqN(r, r2(ans), [[r2((mean + x) / 2), "Averaging the old mean with the new value weights one number like the whole group."], [r2((n * mean + x) / n), "Divide by the new count, n + 1."], [r2(mean + x / (n + 1)), "Add the new value to the total, not to the mean."]]);
      if (!m) return null;
      return {
        prompt: `The mean of ${n} numbers is ${mean}. The number ${x} is added. What is the new mean?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Total ${n} × ${mean} = ${n * mean}; new total ${n * mean + x} over ${n + 1} numbers = ${fmt(r2(ans))}.`,
        py: `xs = [${mean}] * ${n} + [${x}]\n${m.pick("round(sum(xs) / len(xs), 2)")}`,
      };
    },
  },
  {
    key: "sd", d: 2, secs: 45,
    fast: "Adding a constant shifts every value and the mean together, so spread is unchanged; multiplying by k multiplies the SD by |k|.",
    trap: "Thinking adding a constant raises the SD.",
    formula: "SD(X + c) = SD(X); SD(kX) = |k|·SD(X)",
    make: (r) => {
      const s = int(r, 2, 12), op = pick(r, ["add", "mul", "both", "neg"] as const), c = int(r, 2, 9), k = int(r, 2, 5);
      const ans = op === "add" ? s : op === "mul" ? k * s : op === "both" ? k * s : s;
      const q = op === "add" ? `${c} is added to every value` : op === "mul" ? `every value is multiplied by ${k}` : op === "both" ? `every value is multiplied by ${k} and then ${c} is added` : "every value is multiplied by −1";
      const wrongs: [number, string][] = op === "add" ? [[s + c, "Adding a constant moves the data, not its spread."], [s * c, "Only multiplication scales the SD."], [s + c * c, "Variance, not SD, would square a scale factor, and adding does nothing to either."]]
        : op === "neg" ? [[-s, "SD is never negative: it scales by |k| = 1."], [s + 1, "Multiplying by −1 flips the data; the spread is the same."], [2 * s, "Reflection does not double spread."]]
        : [[k * k * s, "k² scales the variance; the SD scales by |k|."], [s, "Multiplying every value does change the spread."], [op === "both" ? k * s + c : s + k, op === "both" ? "The added constant does not change the SD." : "Multiplying scales the spread; it does not add to it."]];
      const m = mcqN(r, ans, wrongs);
      if (!m) return null;
      return {
        prompt: `A data set has standard deviation ${s}. If ${q}, what is the new standard deviation?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: op === "add" ? `Shifting every value by ${c} leaves every distance from the mean unchanged: SD stays ${s}.` : op === "neg" ? `Reflection keeps every distance from the mean: SD stays ${s}.` : `Multiplying by ${k} stretches every distance from the mean by ${k}: SD = ${k * s}${op === "both" ? `; adding ${c} afterwards changes nothing` : ""}.`,
        py: `import statistics as st\nbase = [-1, 1]\nxs = [${s} * v for v in base]\nassert st.pstdev(xs) == ${s}\nys = [${op === "add" ? `x + ${c}` : op === "mul" ? `${k} * x` : op === "both" ? `${k} * x + ${c}` : "-x"} for x in xs]\n${m.pick("st.pstdev(ys)")}`,
      };
    },
  },
  {
    key: "medmean", d: 1, secs: 60,
    fast: "Sort first. The median is the middle value (or the average of the two middle values); the mean is the total over the count.",
    trap: "Taking the middle of the unsorted list.",
    formula: "Median: middle of the sorted list",
    make: (r) => {
      const n = pick(r, [6, 7, 8, 9]);
      const xs = Array.from({ length: n }, () => int(r, 1, 40));
      const mean = xs.reduce((a, b) => a + b, 0) / n, med = median(xs);
      const ans = mean - med;
      if (!isInt(ans * 4)) return null;
      return {
        prompt: `For the data ${xs.join(", ")}, find mean − median.`,
        answer: r2(ans), tol: 0.01,
        explain: `Sorted: ${[...xs].sort((a, b) => a - b).join(", ")}. Median ${fmt(med)}; mean ${xs.reduce((a, b) => a + b, 0)}/${n} = ${fmt(r2(mean))}. Difference ${fmt(r2(ans))}.`,
        py: `import statistics as st\nxs = ${JSON.stringify(xs)}\nanswer = round(st.mean(xs) - st.median(xs), 2)`,
      };
    },
  },
  {
    key: "weighted", d: 2, secs: 60,
    fast: "Combined mean = (n₁m₁ + n₂m₂)/(n₁ + n₂). It sits closer to the bigger group's mean.",
    trap: "Averaging the two averages, which ignores group sizes.",
    formula: "Weighted mean = Σnᵢmᵢ / Σnᵢ",
    make: (r) => {
      const n1 = int(r, 10, 60), n2 = int(r, 10, 60), m1 = int(r, 40, 90), m2 = int(r, 40, 90);
      if (n1 === n2 || m1 === m2) return null;
      const ans = (n1 * m1 + n2 * m2) / (n1 + n2);
      if (!isInt(ans * 100)) return null;
      const m = mcqN(r, r2(ans), [[r2((m1 + m2) / 2), "Averaging the averages ignores that the sections have different sizes."], [r2((n1 * m2 + n2 * m1) / (n1 + n2)), "You paired each mean with the other section's size."], [r2((n1 * m1 + n2 * m2) / Math.max(n1, n2)), "Divide by the total number of students."]]);
      if (!m) return null;
      return {
        prompt: `Section A has ${n1} students averaging ${m1}; section B has ${n2} students averaging ${m2}. What is the average of all ${n1 + n2} students?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `(${n1} × ${m1} + ${n2} × ${m2}) / ${n1 + n2} = ${n1 * m1 + n2 * m2}/${n1 + n2} = ${fmt(r2(ans))}.`,
        py: `xs = [${m1}] * ${n1} + [${m2}] * ${n2}\n${m.pick("round(sum(xs) / len(xs), 2)")}`,
      };
    },
  },
];

// ───────────────────────── Probability and expected value ─────────────────────────
const PROB: Tpl3[] = [
  {
    key: "ev", d: 1, secs: 60,
    fast: "Expected value = Σ (payoff × probability). For a fair die every face has weight 1/6.",
    trap: "Forgetting the cost to play, or the outcomes that pay nothing.",
    formula: "E[X] = Σ xᵢ pᵢ",
    make: (r) => {
      const pay = int(r, 2, 9), cost = int(r, 5, 25), even = r() < 0.5;
      // win pay × face if the face is even (or odd)
      const faces = even ? [2, 4, 6] : [1, 3, 5];
      const ans = (pay * faces.reduce((a, b) => a + b, 0)) / 6 - cost;
      if (!isInt(ans * 100)) return null;
      const m = mcqN(r, r2(ans), [[r2((pay * faces.reduce((a, b) => a + b, 0)) / 3 - cost), "You divided by 3 (the winning faces) instead of 6 (all faces)."], [r2((pay * faces.reduce((a, b) => a + b, 0)) / 6), "You left out the ₹" + cost + " fee."], [r2(pay * 3.5 - cost), "That pays on every face; only the " + (even ? "even" : "odd") + " faces pay."]]);
      if (!m) return null;
      return {
        prompt: `You pay ₹${cost} to roll a fair die. If it shows an ${even ? "even" : "odd"} number you win ₹${pay} times that number; otherwise nothing. What is your expected gain (₹)?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Expected winnings = ${pay} × (${faces.join(" + ")})/6 = ${fmt(r2((pay * faces.reduce((a, b) => a + b, 0)) / 6))}; minus ₹${cost}: ${fmt(r2(ans))}.`,
        py: `from fractions import Fraction as F\nE = sum(F(1, 6) * (${pay} * f if f % 2 == ${even ? 0 : 1} else 0) for f in range(1, 7)) - ${cost}\n${m.pick("round(float(E), 2)")}`,
      };
    },
  },
  {
    key: "cond", d: 2, secs: 90,
    fast: "Conditioning shrinks the sample space: list only the outcomes where the condition holds, then count.",
    trap: "Using all 36 outcomes as the denominator after being told something happened.",
    formula: "P(A | B) = P(A ∩ B) / P(B)",
    make: (r) => {
      const k = int(r, 7, 11);
      let B = 0, AB = 0;
      for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i === 6 || j === 6) { B++; if (i + j >= k) AB++; }
      let A = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j >= k) A++;
      const ans = frac(AB, B);
      const m = mcqS(r, ans, [[frac(AB, 36), "That is P(A and B): after conditioning the denominator is the 11 outcomes with a 6."], [frac(A, 36), "That ignores the condition altogether."], [frac(AB, 12), "There are 11 outcomes with at least one 6, not 12: (6, 6) is counted once."]]);
      if (!m) return null;
      return {
        prompt: `Two fair dice are rolled and at least one shows a 6. What is the probability that the sum is at least ${k}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Outcomes with a 6: 11. Of these, ${AB} have sum ≥ ${k}. P = ${ans}.`,
        py: `from fractions import Fraction as F\nO = [(i, j) for i in range(1, 7) for j in range(1, 7) if 6 in (i, j)]\np = F(sum(1 for i, j in O if i + j >= ${k}), len(O))\n${m.pick('f"{p.numerator}/{p.denominator}" if p.denominator != 1 else str(p.numerator)')}`,
      };
    },
  },
  {
    key: "bayes", d: 3, secs: 120,
    fast: "Imagine 10,000 people: count true positives and false positives, then take true / all positives.",
    trap: "Answering the test's sensitivity: P(positive | disease) is not P(disease | positive).",
    formula: "P(D | +) = P(+|D)P(D) / [P(+|D)P(D) + P(+|not D)P(not D)]",
    make: (r) => {
      const prev = pick(r, [1, 2, 5, 10]), sens = pick(r, [90, 95, 98, 99]), fp = pick(r, [2, 5, 10]);
      const tp = (prev / 100) * (sens / 100), fpos = (1 - prev / 100) * (fp / 100);
      const ans = Math.round((tp / (tp + fpos)) * 1000) / 10;
      const m = mcqN(r, ans, [[sens, "That is P(positive | disease), the sensitivity. The question asks the reverse."], [Math.round((1 - fp / 100) * 1000) / 10, "That is the specificity."], [Math.round((prev / 100) * (sens / 100) * 1000) / 10, "That is P(disease and positive), not conditioned on testing positive."]], (x) => `${x}%`);
      if (!m) return null;
      return {
        prompt: `A disease affects ${prev}% of people. A test detects it ${sens}% of the time when present and gives a false positive ${fp}% of the time when absent. A person tests positive. What is the probability they have the disease? (nearest 0.1%)`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Per 10,000: ${prev * 100} sick, ${fmt((prev * 100 * sens) / 100)} test positive; ${10000 - prev * 100} healthy, ${fmt(((10000 - prev * 100) * fp) / 100)} false positives. P = ${fmt((prev * 100 * sens) / 100)} / ${fmt((prev * 100 * sens) / 100 + ((10000 - prev * 100) * fp) / 100)} ≈ ${ans}%.`,
        py: `N = 1000000\nsick = N * ${prev} // 100\ntp = sick * ${sens} // 100\nfp = (N - sick) * ${fp} // 100\n${m.pick("round(100 * tp / (tp + fp), 1)")}`,
      };
    },
  },
  {
    key: "waiting", d: 2, secs: 60,
    fast: "If each try succeeds with probability p, the expected number of tries until the first success is 1/p.",
    trap: "Answering (1 − p)/p, the expected number of failures before the success.",
    formula: "Geometric: E[tries] = 1/p",
    make: (r) => {
      const red = int(r, 1, 5), other = int(r, 1, 9);
      const n = red + other, ans = n / red;
      if (!isInt(ans * 100)) return null;
      const m = mcqN(r, r2(ans), [[r2(other / red), "That counts the failures before the first red; add the red draw itself."], [r2(n / 2), "Halfway through the bag is not the waiting time with replacement."], [r2(red / n), "That is the probability p, not 1/p."]]);
      if (!m) return null;
      return {
        prompt: `A bag has ${red} red and ${other} blue balls. You draw one, note it, and put it back, until you draw red. What is the expected number of draws?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `p = ${red}/${n}. Expected draws = 1/p = ${n}/${red} = ${fmt(r2(ans))}.`,
        py: `p = ${red} / ${n}\nE = sum(k * p * (1 - p)**(k - 1) for k in range(1, 5000))\n${m.pick("round(E, 2)")}`,
      };
    },
  },
  {
    key: "atleast", d: 1, secs: 60,
    fast: "P(at least one) = 1 − P(none). Multiply the 'none' probabilities for independent tries.",
    trap: "Adding the single-try probabilities, which can exceed 1.",
    formula: "P(≥ 1) = 1 − (1 − p)ⁿ",
    make: (r) => {
      const n = int(r, 2, 5);
      const ans = Math.round((1 - (5 / 6) ** n) * 10000) / 100;
      const m = mcqN(r, ans, [[Math.round((n / 6) * 10000) / 100, "Adding 1/6 n times double-counts rolls with more than one six."], [Math.round((5 / 6) ** n * 10000) / 100, "That is P(no six)."], [Math.round((1 / 6) ** n * 10000) / 100, "That is P(every roll is a six)."]], (x) => `${x}%`);
      if (!m) return null;
      return {
        prompt: `A fair die is rolled ${n} times. What is the probability of at least one six? (nearest 0.01%)`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `1 − (5/6)^${n} = ${ans}%.`,
        py: `from itertools import product\nhits = sum(1 for o in product(range(1, 7), repeat=${n}) if 6 in o)\n${m.pick(`round(100 * hits / 6**${n}, 2)`)}`,
      };
    },
  },
];

// ───────────────────────── Mental maths (speed) ─────────────────────────
const MENTAL: Tpl3[] = [
  {
    key: "mul2", d: 1, secs: 15,
    fast: "Split one number: 47 × 36 = 47 × 30 + 47 × 6, or use (a + b)(a − b) when the numbers straddle a round number.",
    trap: "Dropping the carry from the tens product.",
    formula: "a × b = a × (tens of b) + a × (units of b)",
    make: (r) => { const a = int(r, 12, 99), b = int(r, 12, 99); return { prompt: `${a} × ${b}`, answer: a * b, tol: 0, explain: `${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10} = ${a * Math.floor(b / 10) * 10} + ${a * (b % 10)} = ${a * b}.`, py: `answer = sum(${a} for _ in range(${b}))` }; },
  },
  {
    key: "pct", d: 1, secs: 15,
    fast: "x% of y = y% of x: 16% of 25 = 25% of 16 = 4. Otherwise build from 10%, 5% and 1%.",
    trap: "Shifting the decimal point the wrong way.",
    formula: "x% of y = xy/100",
    make: (r) => { const x = pick(r, [5, 12, 15, 16, 20, 25, 30, 35, 40, 45, 60, 75]), y = int(r, 4, 60) * 20; const ans = (x * y) / 100; return { prompt: `${x}% of ${y}`, answer: ans, tol: 0, explain: `${x} × ${y} / 100 = ${fmt(ans)}.`, py: `from fractions import Fraction as F\nanswer = float(F(${x}, 100) * ${y})` }; },
  },
  {
    key: "frac", d: 1, secs: 12,
    fast: "Know the eighths, sixths and twelfths as percentages: 1/8 = 12.5%, 1/6 = 16.67%, 1/12 = 8.33%.",
    trap: "Confusing 1/6 (16.67%) with 1/7 (14.29%).",
    formula: "a/b × 100%",
    make: (r) => { const b = pick(r, [8, 16, 20, 25, 40]), a = int(r, 1, b - 1); if (gcd(a, b) !== 1) return null; const ans = (a / b) * 100; return { prompt: `${a}/${b} as a percentage`, answer: r2(ans), tol: 0.01, explain: `${a}/${b} = ${fmt(r2(ans))}%.`, py: `from fractions import Fraction as F\nanswer = round(float(F(${a}, ${b}) * 100), 2)` }; },
  },
  {
    key: "sq", d: 2, secs: 15,
    fast: "Square near a round number: (50 + d)² = 2500 + 100d + d²; numbers ending in 5: n5² = n(n+1) followed by 25.",
    trap: "Forgetting the d² term.",
    formula: "(a ± d)² = a² ± 2ad + d²",
    make: (r) => { const n = pick(r, [int(r, 41, 59), int(r, 1, 19) * 10 + 5, int(r, 91, 109)]); return { prompt: `${n}²`, answer: n * n, tol: 0, explain: n % 10 === 5 ? `${Math.floor(n / 10)} × ${Math.floor(n / 10) + 1} = ${Math.floor(n / 10) * (Math.floor(n / 10) + 1)}, then 25: ${n * n}.` : `(${n > 75 ? 100 : 50} ${n >= (n > 75 ? 100 : 50) ? "+" : "−"} ${Math.abs(n - (n > 75 ? 100 : 50))})² = ${n * n}.`, py: `answer = sum(${n} for _ in range(${n}))` }; },
  },
  {
    key: "div", d: 1, secs: 15,
    fast: "Divide in chunks you know: 4,368 ÷ 12 = (3,600 + 720 + 48) ÷ 12 = 300 + 60 + 4.",
    trap: "Losing a zero in the quotient.",
    formula: "Split the dividend into easy multiples of the divisor",
    make: (r) => { const d = pick(r, [4, 6, 7, 8, 9, 12, 15, 16, 25]), q = int(r, 12, 480); return { prompt: `${(d * q).toLocaleString("en-IN")} ÷ ${d}`, answer: q, tol: 0, explain: `${d} × ${q} = ${d * q}.`, py: `n, c = ${d * q}, 0\nwhile n > 0:\n    n -= ${d}\n    c += 1\nanswer = c` }; },
  },
];

// ───────────────────────── Approximation and simplification ─────────────────────────
const APPROX: Tpl3[] = [
  {
    key: "bodmas", d: 1, secs: 45,
    fast: "Brackets, then powers, then × and ÷ left to right, then + and − left to right.",
    trap: "Adding before multiplying, or doing ÷ and × right to left.",
    formula: "BODMAS",
    make: (r) => {
      const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 6), d = int(r, 1, 20), e = int(r, 2, 5);
      const ans = a + b * c - (d * e) / e + c * c;
      const leftToRight = ((a + b) * c - d) * e / e + c * c;
      const m = mcqN(r, ans, [[leftToRight, "You worked left to right, adding before multiplying."], [a + b * c - d + c * 2, "c² was taken as 2c."], [(a + b) * (c - d) + c * c, "You inserted brackets that are not there."]]);
      if (!m) return null;
      return {
        prompt: `Simplify: ${a} + ${b} × ${c} − ${d * e} ÷ ${e} + ${c}²`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Powers: ${c}² = ${c * c}. Then × and ÷: ${b} × ${c} = ${b * c}, ${d * e} ÷ ${e} = ${d}. Then left to right: ${a} + ${b * c} − ${d} + ${c * c} = ${ans}.`,
        py: `${m.pick(`${a} + ${b} * ${c} - ${d * e} / ${e} + ${c}**2`)}`,
      };
    },
  },
  {
    key: "nearest", d: 1, secs: 40,
    fast: "Round every number to the nearest easy value first, compute, then pick the closest option.",
    trap: "Rounding the multiplier and multiplicand in the same direction by a lot, which compounds the error.",
    formula: "Round, compute, compare",
    make: (r) => {
      const a = int(r, 21, 89) + pick(r, [-0.02, 0.03, 0.04, -0.03]), b = int(r, 11, 49) + pick(r, [0.02, -0.04, 0.03]), c = int(r, 100, 900) + pick(r, [0.1, -0.2, 0.3]);
      const exact = a * b + c;
      const near = Math.round(a) * Math.round(b) + Math.round(c);
      const opts = [near, near + pick(r, [40, 60, 80]), near - pick(r, [40, 60, 80]), near + pick(r, [150, 200, 250])];
      const m = mcqN(r, near, [[opts[1], "Too high: re-round each factor."], [opts[2], "Too low: re-round each factor."], [opts[3], "Far off: the product was misplaced by a few tens."]]);
      if (!m) return null;
      return {
        prompt: `Approximately: ${a.toFixed(2)} × ${b.toFixed(2)} + ${c.toFixed(1)} ≈ ?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `≈ ${Math.round(a)} × ${Math.round(b)} + ${Math.round(c)} = ${near} (exact ${fmt(r2(exact))}).`,
        py: `x = ${a} * ${b} + ${c}\nOPTS = [${m.options.join(", ")}]\nanswer = min(range(4), key=lambda i: abs(OPTS[i] - x))`,
      };
    },
  },
  {
    key: "sqrt", d: 1, secs: 30,
    fast: "Bracket between perfect squares, then interpolate: √n ≈ a + (n − a²)/(2a).",
    trap: "Taking the lower square root without checking which square is closer.",
    formula: "√(a² + k) ≈ a + k/(2a)",
    make: (r) => {
      const n = int(r, 50, 2500);
      if (isInt(Math.sqrt(n))) return null;
      const ans = Math.round(Math.sqrt(n));
      return {
        prompt: `√${n} to the nearest whole number`,
        answer: ans, tol: 0,
        explain: `${Math.floor(Math.sqrt(n))}² = ${Math.floor(Math.sqrt(n)) ** 2} and ${Math.ceil(Math.sqrt(n))}² = ${Math.ceil(Math.sqrt(n)) ** 2}; √${n} ≈ ${Math.sqrt(n).toFixed(2)}, so ${ans}.`,
        py: `answer = min(range(0, 60), key=lambda k: abs(k - ${n}**0.5))`,
      };
    },
  },
  {
    key: "growth", d: 2, secs: 45,
    fast: "(1 + r)ⁿ ≈ 1 + nr + n(n−1)r²/2 for small r. Or the rule of 72: doubling time ≈ 72/r%.",
    trap: "Using simple growth 1 + nr, which undershoots.",
    formula: "(1 + r)ⁿ = 1 + nr + C(n,2)r² + …",
    make: (r) => {
      const p = pick(r, [3, 4, 5, 6, 8, 10, 12]), n = int(r, 2, 4);
      const ans = r2((1 + p / 100) ** n * 100) ;
      return {
        prompt: `₹100 grows at ${p}% a year, compounded yearly. Value after ${n} years (₹, 2 decimals)?`,
        answer: ans, tol: 0.01,
        explain: `100 × ${(1 + p / 100).toFixed(2)}^${n} = ${ans}. Check with the expansion: 100(1 + ${n} × ${p / 100} + ${(n * (n - 1)) / 2} × ${((p / 100) ** 2).toFixed(4)} + …).`,
        py: `v = 100.0\nfor _ in range(${n}):\n    v += v * ${p} / 100\nanswer = round(v, 2)`,
      };
    },
  },
];

export const QB_ITEMS: Gen3[] = [
  ...build3(T.quad, "quad", 3201, QUAD),
  ...build3(T.trig, "trig", 3202, TRIG),
  ...build3(T.sets, "sets", 3203, SETS),
  ...build3(T.stats, "stats", 3204, STATS),
  ...build3(T.prob, "prob", 3205, PROB),
  ...build3(T.mental, "mental", 3206, MENTAL, 9),
  ...build3(T.approx, "approx", 3207, APPROX),
];

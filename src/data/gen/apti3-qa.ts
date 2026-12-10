/**
 * Batch 3, quant part A: number properties (GMAT), base systems, integer solutions, functions,
 * polynomials, maxima and minima, special series, races and circular tracks.
 */
import { build3, fmt, frac, gcd, int, isInt, lcm, mcqN, mcqS, pick, type Gen3, type Tpl3 } from "./apti3";

export const QA_TOPICS = {
  props: "q3-number-properties",
  base: "q3-base-systems",
  intsol: "q3-integer-solutions",
  func: "q3-functions",
  poly: "q3-polynomials",
  maxmin: "q3-maxmin",
  series: "q3-series",
  races: "q3-races-circular",
} as const;
const T = QA_TOPICS;

// ───────────────────────── Number properties ─────────────────────────
const EXPRS: [string, string, (a: number, b: number) => number][] = [
  ["a + b", "a + b", (a, b) => a + b],
  ["ab", "a*b", (a, b) => a * b],
  ["a² + b", "a**2 + b", (a, b) => a * a + b],
  ["ab + a", "a*b + a", (a, b) => a * b + a],
  ["2a + b", "2*a + b", (a, b) => 2 * a + b],
  ["a + 3b", "a + 3*b", (a, b) => a + 3 * b],
  ["(a + 1)b", "(a + 1)*b", (a, b) => (a + 1) * b],
  ["a²b + 1", "a**2*b + 1", (a, b) => a * a * b + 1],
  ["a² + b²", "a**2 + b**2", (a, b) => a * a + b * b],
  ["3a + 5b", "3*a + 5*b", (a, b) => 3 * a + 5 * b],
];
const PROPS: Tpl3[] = [
  {
    key: "parity", d: 1, secs: 45,
    fast: "Plug in the smallest numbers with the right parity (odd = 1, even = 2) and test every option.",
    trap: "Testing one option, finding it odd once, and stopping: 'must be odd' needs it odd for every allowed a and b.",
    formula: "odd ± odd = even, odd ± even = odd, even × anything = even, odd × odd = odd",
    make: (r) => {
      const aOdd = r() < 0.5, bOdd = r() < 0.5;
      const A = aOdd ? [1, 3, 5, 7] : [2, 4, 6, 8], B = bOdd ? [1, 3, 5, 7] : [2, 4, 6, 8];
      const always = (f: (a: number, b: number) => number) => A.every((a) => B.every((b) => f(a, b) % 2 !== 0));
      const yes = EXPRS.filter(([, , f]) => always(f));
      const no = EXPRS.filter(([, , f]) => !always(f));
      if (!yes.length || no.length < 3) return null;
      const c = pick(r, yes);
      const ws: typeof no = [];
      while (ws.length < 3) { const w = pick(r, no); if (!ws.includes(w)) ws.push(w); }
      const counter = (f: (a: number, b: number) => number) => { for (const a of A) for (const b of B) if (f(a, b) % 2 === 0) return `a = ${a}, b = ${b} gives ${f(a, b)}, which is even.`; return ""; };
      const m = mcqS(r, c[0], ws.map((w) => [w[0], `Not always odd: ${counter(w[2])}`]));
      if (!m) return null;
      const pa = aOdd ? "odd" : "even", pb = bOdd ? "odd" : "even";
      return {
        prompt: `a is ${pa} and b is ${pb}. Which expression must be odd?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Take a = ${A[0]}, b = ${B[0]} and then a second pair. ${c[0]} is odd for every ${pa} a and ${pb} b; each other option is even for some pair.`,
        py: `A = ${JSON.stringify(A)}\nB = ${JSON.stringify(B)}\nE = ${JSON.stringify(Object.fromEntries([c, ...ws].map((e) => [e[0], e[1]])))}\nok = [k for k, ex in E.items() if all(eval(ex, {'a': a, 'b': b}) % 2 == 1 for a in A for b in B)]\nassert len(ok) == 1\n${m.pick("ok[0]")}`,
      };
    },
  },
  {
    key: "primes", d: 1, secs: 60,
    fast: "Check divisibility only by primes up to √n; strike multiples of 2, 3, 5, 7 first.",
    trap: "Counting 1 as prime, or missing primes like 91 = 7 × 13 that look prime.",
    formula: "n is prime if no prime p ≤ √n divides it",
    make: (r) => {
      const lo = int(r, 2, 15) * 10, hi = lo + int(r, 3, 6) * 10;
      const isP = (n: number) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every((p) => n % p !== 0);
      const ps = Array.from({ length: hi - lo - 1 }, (_, i) => lo + 1 + i).filter(isP);
      return {
        prompt: `How many prime numbers lie strictly between ${lo} and ${hi}?`,
        answer: ps.length, tol: 0,
        explain: `They are ${ps.join(", ")}: ${ps.length} primes.`,
        py: `answer = sum(1 for n in range(${lo + 1}, ${hi}) if n > 1 and all(n % p for p in range(2, n)))`,
      };
    },
  },
  {
    key: "consec", d: 2, secs: 60,
    fast: "Among k consecutive integers there is one multiple of every number up to k, so their product is a multiple of k!.",
    trap: "Answering k (one multiple of k) instead of k!, which also uses the multiples of 2, 3, … hidden in the same run.",
    formula: "The product of k consecutive integers is divisible by k!",
    make: (r) => {
      const k = int(r, 3, 5);
      const f = [1, 1, 2, 6, 24, 120][k];
      const m = mcqN(r, f, [[k, `That only counts the one multiple of ${k}; the run also holds multiples of every smaller number.`], [2 * f, `${2 * f} fails: ${Array.from({ length: k }, (_, i) => i + 1).join(" × ")} = ${f} itself is a product of ${k} consecutive integers.`], [[1, 1, 2, 6, 24][k - 1], `${[1, 1, 2, 6, 24][k - 1]} = (${k} − 1)! divides it, but ${f} does too, and the question asks for the largest.`]]);
      if (!m) return null;
      return {
        prompt: `What is the largest integer that always divides the product of any ${k} consecutive positive integers?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `The run 1 × 2 × … × ${k} = ${f} shows nothing larger always works, and ${k}! = ${f} divides every such product (it is ${k}! times a binomial coefficient).`,
        py: `from math import gcd, prod\ng = 0\nfor s in range(1, 200):\n    g = gcd(g, prod(range(s, s + ${k})))\n${m.pick("g")}`,
      };
    },
  },
  {
    key: "remop", d: 1, secs: 40,
    fast: "Replace n by its remainder: remainders add and multiply like the numbers themselves.",
    trap: "Applying the operation to the divisor, or forgetting to reduce the final result modulo the divisor.",
    formula: "(a·n + b) mod m = (a·(n mod m) + b) mod m",
    make: (r) => {
      const m = pick(r, [7, 9, 11, 13]), q = int(r, 1, m - 1), a = int(r, 2, 9), b = int(r, 1, 12);
      const ans = (a * q + b) % m;
      return {
        prompt: `When n is divided by ${m} the remainder is ${q}. What is the remainder when ${a}n + ${b} is divided by ${m}?`,
        answer: ans, tol: 0,
        explain: `${a} × ${q} + ${b} = ${a * q + b}, and ${a * q + b} mod ${m} = ${ans}.`,
        py: `answer = (${a} * (${m} * 17 + ${q}) + ${b}) % ${m}`,
      };
    },
  },
  {
    key: "signs", d: 2, secs: 60,
    fast: "Turn each condition into sign facts (xy < 0: opposite signs), then try one sign assignment for every case.",
    trap: "Assuming a variable is positive because it is written first.",
    formula: "product > 0 ⇔ same sign; product < 0 ⇔ opposite signs",
    make: (r) => {
      const cases: [string, string, (x: number, y: number, z: number) => boolean][] = [
        ["xy < 0 and yz > 0", "x*y < 0 and y*z > 0", (x, y, z) => x * y < 0 && y * z > 0],
        ["xy > 0 and yz < 0", "x*y > 0 and y*z < 0", (x, y, z) => x * y > 0 && y * z < 0],
        ["xz < 0 and z < 0", "x*z < 0 and z < 0", (x, y, z) => x * z < 0 && z < 0 && y !== 0],
      ];
      const [label, pyc, cond] = pick(r, cases);
      const opts: [string, string, (x: number, y: number, z: number) => number][] = [
        ["xz", "x*z", (x, _y, z) => x * z], ["xy", "x*y", (x, y) => x * y], ["yz", "y*z", (_x, y, z) => y * z],
        ["x²y", "x**2*y", (x, y) => x * x * y], ["xyz²", "x*y*z**2", (x, y, z) => x * y * z * z], ["y²z", "y**2*z", (_x, y, z) => y * y * z], ["x/z", "x/z", (x, _y, z) => x / z],
      ];
      const S = [-2, -1, 1, 2];
      const pts = S.flatMap((x) => S.flatMap((y) => S.map((z) => [x, y, z]))).filter(([x, y, z]) => cond(x, y, z));
      const neg = opts.filter((o) => pts.every(([x, y, z]) => o[2](x, y, z) < 0));
      const notNeg = opts.filter((o) => !pts.every(([x, y, z]) => o[2](x, y, z) < 0));
      if (neg.length < 1 || notNeg.length < 3) return null;
      const c = pick(r, neg);
      const ws: typeof notNeg = [];
      while (ws.length < 3) { const w = pick(r, notNeg); if (!ws.includes(w)) ws.push(w); }
      const ce = (f: (x: number, y: number, z: number) => number) => { const p = pts.find(([x, y, z]) => f(x, y, z) >= 0)!; return `x = ${p[0]}, y = ${p[1]}, z = ${p[2]} fits the conditions and makes it ${fmt(f(p[0], p[1], p[2]))}.`; };
      const m = mcqS(r, c[0], ws.map((w) => [w[0], `Not always negative: ${ce(w[2])}`]));
      if (!m) return null;
      return {
        prompt: `x, y and z are non-zero numbers with ${label}. Which must be negative?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `List the sign patterns allowed by ${label} and check each option on all of them; only ${c[0]} is negative in every case.`,
        py: `S = [-2, -1, 1, 2]\nP = [(x, y, z) for x in S for y in S for z in S if ${pyc}]\nE = ${JSON.stringify(Object.fromEntries([c, ...ws].map((e) => [e[0], e[1]])))}\nok = [k for k, ex in E.items() if all(eval(ex, {'x': x, 'y': y, 'z': z}) < 0 for x, y, z in P)]\nassert len(ok) == 1\n${m.pick("ok[0]")}`,
      };
    },
  },
];

// ───────────────────────── Base systems ─────────────────────────
const toBase = (n: number, b: number) => { let s = ""; do { s = "0123456789ABCDEF"[n % b] + s; n = Math.floor(n / b); } while (n > 0); return s; };
const BASE: Tpl3[] = [
  {
    key: "todec", d: 1, secs: 45,
    fast: "Horner's rule: start from the left digit, multiply by the base, add the next digit.",
    trap: "Reading the digits right to left with the wrong powers, e.g. treating the last digit as b².",
    formula: "(dₖ…d₁d₀)_b = Σ dᵢ · bⁱ",
    make: (r) => {
      const b = pick(r, [2, 3, 5, 6, 7, 8]), n = int(r, b * b, b * b * b * b - 1);
      const s = toBase(n, b);
      return {
        prompt: `Convert (${s}) in base ${b} to base 10.`,
        answer: n, tol: 0,
        explain: `Horner: ${[...s].reduce((acc, d, i) => (i === 0 ? d : `(${acc}) × ${b} + ${d}`), "")} = ${n}.`,
        py: `answer = int("${s}", ${b})`,
      };
    },
  },
  {
    key: "fromdec", d: 1, secs: 60,
    fast: "Divide by the base repeatedly and read the remainders from the last one to the first.",
    trap: "Writing the remainders in the order they were found, which reverses the number.",
    formula: "Repeated division: remainders, read bottom-up, are the digits",
    make: (r) => {
      const b = pick(r, [2, 3, 4, 5, 6, 7, 8, 9]), n = int(r, 20, 400);
      const s = toBase(n, b), rev = [...s].reverse().join("");
      if (rev === s || s.length < 3) return null;
      const plus1 = toBase(n + 1, b), minus = toBase(n - b, b);
      const m = mcqS(r, s, [[rev, "You read the remainders top-down; the first remainder is the units digit."], [plus1, `That is ${n + 1}: a slip in the last division.`], [minus, `That is ${n - b}: one quotient step went wrong.`]]);
      if (!m) return null;
      return {
        prompt: `Write ${n} in base ${b}.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Dividing ${n} by ${b} repeatedly gives remainders that, read from the last to the first, spell ${s}. Check: int("${s}", ${b}) = ${n}.`,
        py: `n, b, d = ${n}, ${b}, ""\nwhile n:\n    d = str(n % b) + d\n    n //= b\n${m.pick("d")}`,
      };
    },
  },
  {
    key: "zeros", d: 3, secs: 120,
    fast: "Write the base as a product of primes; count each prime's power in n! (Legendre) and divide by its exponent in the base; the smallest quotient wins.",
    trap: "Counting only the largest prime of the base: in base 12 = 2² · 3, the 2s may run out first only after halving.",
    formula: "Zeros of n! in base b = minᵖ ⌊vₚ(n!) / vₚ(b)⌋, with vₚ(n!) = Σ ⌊n/pᵏ⌋",
    make: (r) => {
      const b = pick(r, [6, 12, 15, 18, 20, 24, 45]), n = int(r, 15, 60);
      const fac: [number, number][] = [];
      let x = b;
      for (const p of [2, 3, 5]) { let e = 0; while (x % p === 0) { x /= p; e++; } if (e) fac.push([p, e]); }
      const vp = (p: number) => { let s = 0, q = p; while (q <= n) { s += Math.floor(n / q); q *= p; } return s; };
      const ans = Math.min(...fac.map(([p, e]) => Math.floor(vp(p) / e)));
      return {
        prompt: `How many zeros does ${n}! end with when written in base ${b}?`,
        answer: ans, tol: 0,
        explain: `${b} = ${fac.map(([p, e]) => (e > 1 ? `${p}^${e}` : `${p}`)).join(" × ")}. ${fac.map(([p, e]) => `v${p}(${n}!) = ${vp(p)}, giving ${vp(p)}${e > 1 ? ` / ${e} → ${Math.floor(vp(p) / e)}` : ""}`).join("; ")}. The smallest is ${ans}.`,
        py: `from math import factorial\nn, b, z = factorial(${n}), ${b}, 0\nwhile n % b == 0:\n    n //= b\n    z += 1\nanswer = z`,
      };
    },
  },
  {
    key: "add", d: 2, secs: 75,
    fast: "Add column by column; whenever a column reaches the base, write the excess and carry 1.",
    trap: "Carrying at 10 instead of at the base.",
    formula: "Carry when a column sum ≥ b",
    make: (r) => {
      const b = pick(r, [5, 6, 7, 8]), x = int(r, b * b, b * b * b - 1), y = int(r, b * b, b * b * b - 1);
      const s = toBase(x + y, b), sx = toBase(x, b), sy = toBase(y, b);
      const dec = String(parseInt(sx, 10) + parseInt(sy, 10));
      const m = mcqS(r, s, [[dec, `You added ${sx} + ${sy} as if they were base-10 numbers, carrying at 10.`], [toBase(x + y + 1, b), "A carry was added twice."], [toBase(x + y - b, b), "A carry was dropped."]]);
      if (!m) return null;
      return {
        prompt: `In base ${b}: ${sx} + ${sy} = ?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `In base 10 that is ${x} + ${y} = ${x + y}, which is ${s} in base ${b}. Column by column, carry whenever a column reaches ${b}.`,
        py: `t, b, d = int("${sx}", ${b}) + int("${sy}", ${b}), ${b}, ""\nwhile t:\n    d = str(t % b) + d\n    t //= b\n${m.pick("d")}`,
      };
    },
  },
];

// ───────────────────────── Integer solutions ─────────────────────────
const nCr = (n: number, k: number) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return Math.round(c); };
const INTSOL: Tpl3[] = [
  {
    key: "linear", d: 2, secs: 90,
    fast: "Find one solution, then step: x moves by b/g and y by a/g in opposite directions (g = gcd(a, b)). Count the steps that keep both positive.",
    trap: "Counting solutions where x or y is 0 when the question says positive.",
    formula: "ax + by = c: if (x₀, y₀) works, so does (x₀ + kb/g, y₀ − ka/g)",
    make: (r) => {
      const a = int(r, 2, 9), b = int(r, 2, 11), c = int(r, 40, 160);
      if (gcd(a, b) !== 1 || a === b) return null;
      let n = 0;
      for (let x = 1; a * x < c; x++) if ((c - a * x) % b === 0 && c - a * x > 0) n++;
      if (n < 2) return null;
      return {
        prompt: `How many pairs of positive integers (x, y) satisfy ${a}x + ${b}y = ${c}?`,
        answer: n, tol: 0,
        explain: `Find the smallest positive x that makes ${c} − ${a}x divisible by ${b}, then raise x by ${b} each time (y drops by ${a}) until y would reach 0. That gives ${n} pairs.`,
        py: `answer = sum(1 for x in range(1, ${c}) for y in range(1, ${c}) if ${a}*x + ${b}*y == ${c})`,
      };
    },
  },
  {
    key: "stars", d: 2, secs: 60,
    fast: "Stars and bars: n identical items into k groups gives C(n + k − 1, k − 1) if groups may be empty, C(n − 1, k − 1) if every group gets at least one.",
    trap: "Using C(n − 1, k − 1) when zero is allowed, or the other way round.",
    formula: "x₁ + … + xₖ = n: non-negative C(n+k−1, k−1); positive C(n−1, k−1)",
    make: (r) => {
      const n = int(r, 6, 15), pos = r() < 0.5;
      const ans = pos ? nCr(n - 1, 2) : nCr(n + 2, 2);
      const other = pos ? nCr(n + 2, 2) : nCr(n - 1, 2);
      const m = mcqN(r, ans, [[other, pos ? "That counts solutions with zeros allowed; here each variable is at least 1." : "That forces every variable to be at least 1; zeros are allowed here."], [nCr(n, 2), "C(n, k − 1) is neither formula: the bars add k − 1 to n before choosing."], [nCr(n + 2, 3), "Choose k − 1 = 2 bar positions, not 3."]]);
      if (!m) return null;
      return {
        prompt: `How many solutions does x + y + z = ${n} have in ${pos ? "positive" : "non-negative"} integers?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: pos ? `Give each variable 1 first, leaving ${n - 3} to split freely: C(${n - 3} + 2, 2) = C(${n - 1}, 2) = ${ans}.` : `Place ${n} stars and 2 bars in a row: C(${n} + 2, 2) = ${ans}.`,
        py: `${m.pick(`sum(1 for x in range(${pos ? 1 : 0}, ${n + 1}) for y in range(${pos ? 1 : 0}, ${n + 1}) if ${n} - x - y >= ${pos ? 1 : 0})`)}`,
      };
    },
  },
  {
    key: "xy", d: 2, secs: 75,
    fast: "Ordered pairs with xy = N are the divisors of N: count them from the prime factorisation, (a+1)(b+1)….",
    trap: "Counting unordered pairs, or forgetting the pair (N, 1).",
    formula: "N = p^a q^b … has (a+1)(b+1)… divisors",
    make: (r) => {
      const N = pick(r, [36, 48, 60, 72, 84, 90, 96, 100, 120, 144, 180, 200, 210, 240]);
      let d = 0; for (let i = 1; i <= N; i++) if (N % i === 0) d++;
      const isSq = isInt(Math.sqrt(N));
      const half = isSq ? (d + 1) / 2 : d / 2;
      const m = mcqN(r, d, [[half, "That counts unordered pairs; (x, y) and (y, x) are different ordered pairs."], [d - 1, "You left out one divisor, often 1 or N itself."], [2 * d, "Each divisor x fixes y = N/x, so pairs equal divisors, not twice them."]]);
      if (!m) return null;
      return {
        prompt: `How many ordered pairs of positive integers (x, y) satisfy xy = ${N}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Each divisor x of ${N} gives exactly one y. ${N} has ${d} divisors, so ${d} ordered pairs.`,
        py: `${m.pick(`sum(1 for x in range(1, ${N + 1}) if ${N} % x == 0)`)}`,
      };
    },
  },
  {
    key: "recip", d: 3, secs: 150,
    fast: "1/x + 1/y = 1/n becomes (x − n)(y − n) = n²: the number of ordered pairs is the number of divisors of n².",
    trap: "Counting the divisors of n instead of n².",
    formula: "1/x + 1/y = 1/n ⇔ (x − n)(y − n) = n²",
    make: (r) => {
      const n = pick(r, [4, 6, 8, 9, 10, 12, 15]);
      let d = 0; for (let i = 1; i <= n * n; i++) if ((n * n) % i === 0) d++;
      let dn = 0; for (let i = 1; i <= n; i++) if (n % i === 0) dn++;
      const m = mcqN(r, d, [[dn, `You counted the divisors of ${n}; the identity needs the divisors of ${n}² = ${n * n}.`], [(d + 1) / 2, "That counts unordered pairs."], [d - 1, "One divisor is missing: x = y = 2n is a solution too."]]);
      if (!m) return null;
      return {
        prompt: `How many ordered pairs of positive integers (x, y) satisfy 1/x + 1/y = 1/${n}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Multiply out: xy = ${n}(x + y), so (x − ${n})(y − ${n}) = ${n * n}. Both factors must be positive divisors of ${n * n}, which has ${d} divisors.`,
        py: `from fractions import Fraction as F\n${m.pick(`sum(1 for x in range(${n + 1}, ${n + n * n + 1}) if (F(1, ${n}) - F(1, x)) > 0 and (F(1, ${n}) - F(1, x)).numerator == 1)`)}`,
      };
    },
  },
];

// ───────────────────────── Functions ─────────────────────────
/** Proper minus sign for display. */
const neg = (x: number) => (x < 0 ? `−${fmt(-x)}` : fmt(x));
/** "ax + b" with clean signs and no 1 coefficient. */
const lin = (a: number, b: number, v = "x") => `${a === 1 ? "" : a === -1 ? "−" : neg(a)}${v}${b === 0 ? "" : b < 0 ? ` − ${-b}` : ` + ${b}`}`;
const FUNC: Tpl3[] = [
  {
    key: "compose", d: 1, secs: 60,
    fast: "Work from the inside out: evaluate g first, then feed the number to f.",
    trap: "Computing g(f(x)) instead of f(g(x)): composition is not commutative.",
    formula: "(f ∘ g)(x) = f(g(x))",
    make: (r) => {
      const a = int(r, 2, 5), b = int(r, -6, 6), c = int(r, -4, 5), x = int(r, -3, 4);
      if (b === 0) return null;
      const f = (t: number) => a * t + b, g = (t: number) => t * t + c;
      const ans = f(g(x)), rev = g(f(x));
      const m = mcqN(r, ans, [[rev, `That is g(f(${x})): you applied f first.`], [f(x) + g(x), "Composition is not addition."], [f(x) * g(x), "Composition is not multiplication."]]);
      if (!m) return null;
      return {
        prompt: `f(x) = ${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} and g(x) = x² ${c < 0 ? "−" : "+"} ${Math.abs(c)}. Find f(g(${x})).`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `g(${x}) = ${x * x + c}; f(${x * x + c}) = ${a} × ${x * x + c} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${ans}.`,
        py: `f = lambda t: ${a}*t + ${b}\ng = lambda t: t*t + ${c}\n${m.pick(`f(g(${x}))`)}`,
      };
    },
  },
  {
    key: "inverse", d: 2, secs: 90,
    fast: "Do not find f⁻¹ in general: f⁻¹(k) is the y with f(y) = k, so solve f(y) = k directly.",
    trap: "Computing 1/f(k), which is the reciprocal, not the inverse.",
    formula: "f⁻¹(k) = y ⇔ f(y) = k",
    make: (r) => {
      const a = int(r, 1, 6), b = int(r, -8, 8), c = int(r, 1, 3), d = int(r, -6, 6), y = int(r, -5, 8);
      if (a * d - b * c === 0 || c * y + d === 0) return null;
      const k = (a * y + b) / (c * y + d);
      if (!isInt(k)) return null;
      const fk = c * k + d === 0 ? NaN : (a * k + b) / (c * k + d);
      const m = mcqN(r, y, [[fk, `That is f(${k}), not f⁻¹(${k}).`], [-y, "Sign slip when moving terms across."], [y + 1, "Off by one: substitute back to check f(y) = k."]]);
      if (!m) return null;
      return {
        prompt: `f(x) = (${lin(a, b)}) / (${lin(c, d)}). Find f⁻¹(${neg(k)}).`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Solve (${lin(a, b, "y")}) / (${lin(c, d, "y")}) = ${neg(k)}: cross-multiply, ${lin(a, b, "y")} = ${neg(k)}(${lin(c, d, "y")}), collect the y terms: y = (${neg(k * d)} − ${neg(b)}) / (${neg(a)} − ${neg(k * c)}) = ${neg(y)}. Check: f(${neg(y)}) = ${neg(k)}.`,
        py: `from fractions import Fraction as F\nf = lambda t: F(${a}*t + ${b}, ${c}*t + ${d}) if ${c}*t + ${d} != 0 else None\nsol = [t for t in range(-50, 51) if f(t) == ${k}]\nassert len(sol) == 1\n${m.pick("sol[0]")}`,
      };
    },
  },
  {
    key: "floor", d: 3, secs: 120,
    fast: "Group by the value of ⌊√k⌋: it equals m for k from m² to (m+1)² − 1, which is 2m + 1 numbers.",
    trap: "Summing √k instead of its integer part, or miscounting the last partial group.",
    formula: "⌊√k⌋ = m for m² ≤ k < (m+1)²: a block of 2m + 1 terms",
    make: (r) => {
      const N = int(r, 20, 80);
      let s = 0; for (let k = 1; k <= N; k++) s += Math.floor(Math.sqrt(k));
      return {
        prompt: `Find ⌊√1⌋ + ⌊√2⌋ + ⌊√3⌋ + … + ⌊√${N}⌋, where ⌊x⌋ is the greatest integer not exceeding x.`,
        answer: s, tol: 0,
        explain: `Blocks: m = 1 for k = 1–3 (3 terms), m = 2 for k = 4–8 (5 terms), m = 3 for k = 9–15 (7 terms), and so on up to k = ${N}, the last block cut short. The total is ${s}.`,
        py: `from math import isqrt\nanswer = sum(isqrt(k) for k in range(1, ${N + 1}))`,
      };
    },
  },
  {
    key: "funceq", d: 3, secs: 150,
    fast: "Substitute x → 1 − x to get a second equation in f(x) and f(1 − x), then solve the 2 × 2 system.",
    trap: "Plugging x = c straight in, which leaves f(1 − c) unknown.",
    formula: "f(x) + k·f(1 − x) = g(x): pair it with f(1 − x) + k·f(x) = g(1 − x)",
    make: (r) => {
      const a = int(r, 1, 9), b = int(r, -9, 9), c = int(r, -4, 6);
      // f(x) + 2f(1 − x) = ax + b
      const fc = (2 * (a * (1 - c) + b) - (a * c + b)) / 3;
      if (!isInt(fc)) return null;
      const naive = a * c + b;
      const m = mcqN(r, fc, [[naive, `That treats f(${c}) as the whole right side, ignoring 2f(${1 - c}).`], [naive / 3, "You divided by 3 without forming the second equation."], [fc + 1, "Arithmetic slip in the elimination."]]);
      if (!m) return null;
      return {
        prompt: `f(x) + 2f(1 − x) = ${a}x ${b < 0 ? "−" : "+"} ${Math.abs(b)} for every real x. Find f(${c}).`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `At x = ${c}: f(${c}) + 2f(${1 - c}) = ${a * c + b}. At x = ${1 - c}: f(${1 - c}) + 2f(${c}) = ${a * (1 - c) + b}. Doubling the second and subtracting the first: 3f(${c}) = ${2 * (a * (1 - c) + b) - (a * c + b)}, so f(${c}) = ${fc}.`,
        py: `from fractions import Fraction as F\n# unknowns u = f(c), v = f(1 - c):  u + 2v = p,  v + 2u = q\np, q = F(${a * c + b}), F(${a * (1 - c) + b})\nu = (2*q - p) / 3\nv = (p - u) / 2\nassert v + 2*u == q\n${m.pick("u")}`,
      };
    },
  },
];

// ───────────────────────── Polynomials ─────────────────────────
const polyStr = (cs: number[]) => {
  const deg = cs.length - 1;
  return cs.map((c, i) => [c, deg - i] as const).filter(([c]) => c !== 0).map(([c, p], k) => {
    const s = c < 0 ? (k ? " − " : "−") : k ? " + " : "";
    const m = Math.abs(c);
    const coef = m === 1 && p > 0 ? "" : String(m);
    return s + coef + (p > 1 ? `x^${p}` : p === 1 ? "x" : "");
  }).join("").replace(/x\^(\d)/g, (_, d) => "x" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);
};
const evalP = (cs: number[], x: number) => cs.reduce((a, c) => a * x + c, 0);
const POLY: Tpl3[] = [
  {
    key: "rem", d: 1, secs: 45,
    fast: "Remainder theorem: the remainder on dividing by (x − a) is p(a). No long division.",
    trap: "Substituting x = −a for the divisor (x − a), i.e. getting the sign of a wrong.",
    formula: "p(x) ÷ (x − a) leaves remainder p(a)",
    make: (r) => {
      const cs = [int(r, 1, 3), int(r, -5, 5), int(r, -6, 6), int(r, -9, 9)], a = int(r, -3, 3);
      if (a === 0) return null;
      const ans = evalP(cs, a), wrong = evalP(cs, -a);
      const m = mcqN(r, ans, [[wrong, `That is p(${-a}): for x ${a > 0 ? "−" : "+"} ${Math.abs(a)} substitute x = ${a}.`], [cs[3], "The constant term is the remainder only for division by x."], [ans + cs[0], "Slip in evaluating the cube term."]]);
      if (!m) return null;
      return {
        prompt: `What is the remainder when ${polyStr(cs)} is divided by x ${a > 0 ? "−" : "+"} ${Math.abs(a)}?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `p(${a}) = ${ans}.`,
        py: `cs, a = ${JSON.stringify(cs)}, ${a}\n# synthetic division: the last carried value is the remainder\nacc = 0\nfor c in cs:\n    acc = acc * a + c\n${m.pick("acc")}`,
      };
    },
  },
  {
    key: "factor", d: 2, secs: 75,
    fast: "If (x − a) is a factor then p(a) = 0: substitute and solve the linear equation for k.",
    trap: "Setting p(−a) = 0.",
    formula: "(x − a) | p(x) ⇔ p(a) = 0",
    make: (r) => {
      const a = pick(r, [-2, -1, 1, 2, 3]), b = int(r, -6, 6), c = int(r, -12, 12), k = int(r, -6, 6);
      // p = x³ + kx² + bx + c with p(a) = 0  ⇒ c fixed by k
      const cc = -(a ** 3 + k * a * a + b * a);
      if (Math.abs(cc) > 40 || cc === 0) return null;
      void c;
      return {
        prompt: `x ${a > 0 ? "−" : "+"} ${Math.abs(a)} is a factor of x³ + kx² ${b < 0 ? "−" : "+"} ${Math.abs(b)}x ${cc < 0 ? "−" : "+"} ${Math.abs(cc)}. Find k.`,
        answer: k, tol: 0,
        explain: `Set p(${a}) = 0: ${a ** 3} + ${a * a}k ${b * a < 0 ? "−" : "+"} ${Math.abs(b * a)} ${cc < 0 ? "−" : "+"} ${Math.abs(cc)} = 0, so k = ${k}.`,
        py: `sol = [k for k in range(-50, 51) if (${a})**3 + k*(${a})**2 + ${b}*(${a}) + ${cc} == 0]\nassert len(sol) == 1\nanswer = sol[0]`,
      };
    },
  },
  {
    key: "vieta", d: 2, secs: 90,
    fast: "Sum of squares of roots = (sum)² − 2(sum of pairwise products), read straight from the coefficients.",
    trap: "Using +2 instead of −2, or taking the sign of the x² coefficient as the sum of roots.",
    formula: "x³ − px² + qx − r: Σα = p, Σαβ = q, αβγ = r, Σα² = p² − 2q",
    make: (r) => {
      const a = int(r, -4, 5), b = int(r, -4, 5), c = int(r, -4, 5);
      const p = a + b + c, q = a * b + b * c + c * a, rr = a * b * c;
      const ans = p * p - 2 * q;
      const m = mcqN(r, ans, [[p * p + 2 * q, "Sign: (α + β + γ)² = Σα² + 2Σαβ, so subtract 2q."], [p * p - q, "You subtracted q once instead of twice."], [-p * p - 2 * q, "The sum of roots is +p for x³ − px²…; you used −p."]]);
      if (!m) return null;
      return {
        prompt: `α, β, γ are the roots of ${polyStr([1, -p, q, -rr])} = 0. Find α² + β² + γ².`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Σα = ${p}, Σαβ = ${q}. α² + β² + γ² = ${p}² − 2(${q}) = ${ans}.`,
        py: `# find the integer roots of x^3 - ${p}x^2 + ${q}x - ${rr} by search, then square them\nimport itertools\nrs = [t for t in itertools.combinations_with_replacement(range(-10, 11), 3) if sum(t) == ${p} and t[0]*t[1] + t[1]*t[2] + t[0]*t[2] == ${q} and t[0]*t[1]*t[2] == ${rr}]\n${m.pick("sum(x*x for x in rs[0])")}`,
      };
    },
  },
  {
    key: "quadrem", d: 3, secs: 150,
    fast: "The remainder on dividing by (x − a)(x − b) is linear, Ax + B; fix A and B from p(a) and p(b).",
    trap: "Assuming the remainder is a constant, as it is for a linear divisor.",
    formula: "p(x) = (x − a)(x − b)Q(x) + Ax + B, with Aa + B = p(a), Ab + B = p(b)",
    make: (r) => {
      const cs = [1, int(r, -3, 3), int(r, -5, 5), int(r, -6, 6), int(r, -9, 9)], a = int(r, -2, 1), b = a + int(r, 1, 3);
      const pa = evalP(cs, a), pb = evalP(cs, b);
      const A = (pb - pa) / (b - a), B = pa - A * a;
      if (!isInt(A) || !isInt(B)) return null;
      return {
        prompt: `When ${polyStr(cs)} is divided by (x ${a > 0 ? "−" : "+"} ${Math.abs(a)})(x ${b > 0 ? "−" : "+"} ${Math.abs(b)}), the remainder is Ax + B. Find A + B.`.replace("(x + 0)", "x").replace("(x − 0)", "x"),
        answer: A + B, tol: 0,
        explain: `p(${a}) = ${pa} and p(${b}) = ${pb}. A = (${pb} − ${pa}) / (${b} − ${a}) = ${A}; B = ${pa} − ${A} × ${a} = ${B}. A + B = ${A + B}.`,
        py: `p = ${JSON.stringify(cs)}\nd = [1, ${-(a + b)}, ${a * b}]\nr = p[:]\nfor i in range(len(p) - 2):\n    q = r[i]\n    for j in range(3):\n        r[i + j] -= q * d[j]\nA, B = r[-2], r[-1]\nanswer = A + B`,
      };
    },
  },
];

// ───────────────────────── Maxima and minima ─────────────────────────
const MAXMIN: Tpl3[] = [
  {
    key: "amgm", d: 2, secs: 75,
    fast: "AM ≥ GM: for a fixed product P, ax + b·P/x is smallest when the two terms are equal, and the minimum is 2√(abP).",
    trap: "Setting x = y without the coefficients, or forgetting the factor 2.",
    formula: "u + v ≥ 2√(uv), equality when u = v",
    make: (r) => {
      const a = pick(r, [1, 2, 3, 4, 9]), b = pick(r, [1, 2, 3, 4, 9]), P = pick(r, [4, 9, 16, 25, 36, 49, 64, 100]);
      const s = Math.sqrt(a * b * P);
      if (!isInt(s)) return null;
      const ans = 2 * s;
      const m = mcqN(r, ans, [[s, "You dropped the 2 in u + v ≥ 2√(uv)."], [a + b * P, "That is the value at x = 1, not the minimum."], [2 * Math.sqrt(P) * (a + b) / 2, "You set x = y, ignoring the different coefficients."]]);
      if (!m) return null;
      return {
        prompt: `x and y are positive and xy = ${P}. Find the minimum value of ${a === 1 ? "" : a}x + ${b === 1 ? "" : b}y.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `${a}x + ${b}y ≥ 2√(${a}x · ${b}y) = 2√(${a * b} × ${P}) = ${ans}, with equality when ${a}x = ${b}y.`,
        py: `best = min(${a}*x/1000 + ${b}*${P}/(x/1000) for x in range(1, 200000))\n${m.pick("round(best, 2)")}`,
      };
    },
  },
  {
    key: "revenue", d: 2, secs: 90,
    fast: "Revenue p(a − bp) is a downward parabola; its peak is at p = a/(2b), halfway between the roots 0 and a/b.",
    trap: "Maximising demand or price on its own instead of their product.",
    formula: "ax − bx² is maximal at x = a/(2b), value a²/(4b)",
    make: (r) => {
      const b = int(r, 1, 5), a = 2 * b * int(r, 10, 60);
      const pStar = a / (2 * b), ans = (a * a) / (4 * b);
      return {
        prompt: `At price ₹p, a shop sells ${a} − ${b}p units a day. What is the largest daily revenue possible (₹)?`,
        answer: ans, tol: 0,
        explain: `Revenue R = p(${a} − ${b}p) is largest at p = ${a}/(2 × ${b}) = ${pStar}: R = ${pStar} × ${a - b * pStar} = ${ans}.`,
        py: `answer = max(p/100 * (${a} - ${b}*p/100) for p in range(0, ${Math.floor((a / b) * 100) + 1}))`,
      };
    },
  },
  {
    key: "abs", d: 2, secs: 60,
    fast: "|x − a| + |x − b| + |x − c| is smallest at the median point; the minimum is the distance from the smallest to the largest point.",
    trap: "Setting x to the mean of a, b, c.",
    formula: "Σ|x − aᵢ| is minimised at the median of the aᵢ",
    make: (r) => {
      const pts = [int(r, -9, 0), int(r, 1, 6), int(r, 7, 15)];
      const ans = pts[2] - pts[0];
      const mean = (pts[0] + pts[1] + pts[2]) / 3;
      const atMean = pts.reduce((s, p) => s + Math.abs(mean - p), 0);
      const m = mcqN(r, ans, [[atMean, "That is the value at the mean; the minimum is at the median."], [pts[2] - pts[1], "At x = middle point the sum is the full spread, largest minus smallest."], [ans + Math.abs(pts[1]), "You evaluated at x = 0."]]);
      if (!m) return null;
      const t = (p: number) => (p < 0 ? `x + ${-p}` : p === 0 ? "x" : `x − ${p}`);
      return {
        prompt: `Find the minimum value of |${t(pts[0])}| + |${t(pts[1])}| + |${t(pts[2])}| over real x.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `The sum of distances from x to ${pts.join(", ")} is least at the median ${pts[1]}: (${pts[1]} − ${pts[0]}) + 0 + (${pts[2]} − ${pts[1]}) = ${ans}.`,
        py: `P = ${JSON.stringify(pts)}\n${m.pick("min(sum(abs(x/10 - p) for p in P) for x in range(-300, 301))")}`,
      };
    },
  },
  {
    key: "split", d: 2, secs: 60,
    fast: "For a fixed sum, the product is largest when the parts are as equal as possible.",
    trap: "Splitting unevenly to 'use' a big factor.",
    formula: "a + b + c = S fixed ⇒ abc is largest at a = b = c = S/3 (nearest integers)",
    make: (r) => {
      const S = int(r, 10, 40);
      const q = Math.floor(S / 3), rem = S % 3;
      const parts = [q, q, q].map((x, i) => x + (i < rem ? 1 : 0));
      const ans = parts.reduce((a, b) => a * b, 1);
      return {
        prompt: `a, b and c are positive integers with a + b + c = ${S}. What is the largest possible value of abc?`,
        answer: ans, tol: 0,
        explain: `Make the parts as equal as possible: ${parts.join(" + ")} = ${S}, product ${ans}.`,
        py: `answer = max(a*b*(${S} - a - b) for a in range(1, ${S}) for b in range(1, ${S}) if ${S} - a - b >= 1)`,
      };
    },
  },
];

// ───────────────────────── Special series ─────────────────────────
const SERIES: Tpl3[] = [
  {
    key: "squares", d: 1, secs: 60,
    fast: "Σk² from 1 to n is n(n+1)(2n+1)/6. For a range a..n subtract the sum up to a − 1.",
    trap: "Using the sum-of-integers formula n(n+1)/2, or subtracting the sum up to a instead of a − 1.",
    formula: "Σk² = n(n+1)(2n+1)/6, Σk³ = [n(n+1)/2]²",
    make: (r) => {
      const a = int(r, 1, 8), n = a + int(r, 5, 15), cube = r() < 0.4;
      const S = (m: number) => (cube ? ((m * (m + 1)) / 2) ** 2 : (m * (m + 1) * (2 * m + 1)) / 6);
      const ans = S(n) - S(a - 1);
      return {
        prompt: `Find ${a}${cube ? "³" : "²"} + ${a + 1}${cube ? "³" : "²"} + … + ${n}${cube ? "³" : "²"}.`,
        answer: ans, tol: 0,
        explain: `Sum to ${n} minus sum to ${a - 1}: ${S(n)} − ${S(a - 1)} = ${ans}.`,
        py: `answer = sum(k**${cube ? 3 : 2} for k in range(${a}, ${n + 1}))`,
      };
    },
  },
  {
    key: "telescope", d: 2, secs: 75,
    fast: "Split each term with partial fractions: 1/(k(k+d)) = (1/d)(1/k − 1/(k+d)); almost everything cancels.",
    trap: "Forgetting the 1/d factor when the gap d is more than 1.",
    formula: "1/(k(k+d)) = (1/d)(1/k − 1/(k+d))",
    make: (r) => {
      const d = pick(r, [1, 1, 2, 3]), n = int(r, 4, 12);
      // Σ_{k=1}^{n} 1/((1 + (k−1)d)(1 + kd)) = n / (1 + nd)
      const num = n, den = 1 + n * d;
      const ans = frac(num, den);
      const terms = Array.from({ length: Math.min(3, n) }, (_, i) => `1/(${1 + i * d} × ${1 + (i + 1) * d})`).join(" + ");
      const noD = frac(num * d, den);
      const m = mcqS(r, ans, [[d === 1 ? frac(n - 1, n) : noD, d === 1 ? "You stopped one term early: the last term is 1/(n(n+1))." : "You dropped the 1/d factor from the partial fractions."], [frac(1, den), "That is only the uncancelled tail term, without the first term 1."], [frac(n + 1, den + d), "You added one term too many."]]);
      if (!m) return null;
      return {
        prompt: `Find ${terms} + … + 1/(${1 + (n - 1) * d} × ${1 + n * d}). Give the answer as a fraction.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Each term is (1/${d})(1/a − 1/b). The sum telescopes to (1/${d})(1 − 1/${den}) = ${ans}.`,
        py: `from fractions import Fraction as F\ns = sum(F(1, (1 + (k - 1)*${d}) * (1 + k*${d})) for k in range(1, ${n + 1}))\n${m.pick('f"{s.numerator}/{s.denominator}" if s.denominator != 1 else str(s.numerator)')}`,
      };
    },
  },
  {
    key: "recur", d: 2, secs: 75,
    fast: "For aₙ₊₁ = 2aₙ + 1, add 1 to both sides: (aₙ₊₁ + 1) = 2(aₙ + 1), a geometric sequence.",
    trap: "Treating it as arithmetic (adding 1 each time) or as plain doubling.",
    formula: "aₙ₊₁ = 2aₙ + 1 ⇒ aₙ = 2ⁿ⁻¹(a₁ + 1) − 1",
    make: (r) => {
      const a1 = int(r, 1, 6), k = int(r, 5, 9);
      const ans = 2 ** (k - 1) * (a1 + 1) - 1;
      const m = mcqN(r, ans, [[a1 * 2 ** (k - 1), "That is plain doubling; each step also adds 1."], [2 ** (k - 1) * (a1 + 1), "You forgot to subtract the 1 you added at the start."], [a1 + 3 * (k - 1), "The sequence grows geometrically, not by a fixed step."]]);
      if (!m) return null;
      return {
        prompt: `a₁ = ${a1} and aₙ₊₁ = 2aₙ + 1. Find a${String(k).split("").map((c) => "₀₁₂₃₄₅₆₇₈₉"[+c]).join("")}.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `aₙ + 1 doubles each step: a${k} + 1 = 2^${k - 1} × ${a1 + 1} = ${ans + 1}, so a${k} = ${ans}.`,
        py: `a = ${a1}\nfor _ in range(${k - 1}):\n    a = 2*a + 1\n${m.pick("a")}`,
      };
    },
  },
  {
    key: "multiples", d: 1, secs: 60,
    fast: "The multiples form an AP: count = ⌊hi/d⌋ − ⌊(lo−1)/d⌋, sum = count × (first + last)/2.",
    trap: "Starting from the range's first number instead of the first multiple inside it.",
    formula: "AP sum = n(first + last)/2",
    make: (r) => {
      const d = int(r, 3, 13), three = r() < 0.5;
      const lo = three ? 100 : 10, hi = three ? 999 : 99;
      const first = Math.ceil(lo / d) * d, last = Math.floor(hi / d) * d, n = (last - first) / d + 1;
      const ans = (n * (first + last)) / 2;
      return {
        prompt: `Find the sum of all ${three ? "three" : "two"}-digit numbers divisible by ${d}.`,
        answer: ans, tol: 0,
        explain: `First ${first}, last ${last}, count ${n}. Sum = ${n} × (${first} + ${last}) / 2 = ${ans}.`,
        py: `answer = sum(x for x in range(${lo}, ${hi + 1}) if x % ${d} == 0)`,
      };
    },
  },
  {
    key: "binom", d: 2, secs: 75,
    fast: "The term in xᵏ of (1 + ax)ⁿ is C(n, k)·aᵏ·xᵏ.",
    trap: "Forgetting to raise a to the power k.",
    formula: "(1 + ax)ⁿ = Σ C(n, k) aᵏ xᵏ",
    make: (r) => {
      const n = int(r, 4, 8), k = int(r, 2, Math.min(4, n - 1)), a = pick(r, [2, 3, -2]);
      const ans = nCr(n, k) * a ** k;
      const m = mcqN(r, ans, [[nCr(n, k) * a, `You multiplied by a once; the x^${k} term carries a^${k}.`], [nCr(n, k), "You dropped the coefficient a entirely."], [nCr(n, k - 1) * a ** k, `C(n, k − 1) belongs to x^${k - 1}.`]]);
      if (!m) return null;
      return {
        prompt: `Find the coefficient of x${"⁰¹²³⁴⁵⁶⁷⁸⁹"[k]} in (1 ${a < 0 ? "−" : "+"} ${Math.abs(a)}x)${String(n).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("")}.`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `C(${n}, ${k}) × (${a})^${k} = ${nCr(n, k)} × ${a ** k} = ${ans}.`,
        py: `p = [1]\nfor _ in range(${n}):\n    p = [ (p[i] if i < len(p) else 0) + (${a} * p[i - 1] if i >= 1 else 0) for i in range(len(p) + 1)]\n${m.pick(`p[${k}]`)}`,
      };
    },
  },
];

// ───────────────────────── Races and circular tracks ─────────────────────────
const RACES: Tpl3[] = [
  {
    key: "chain", d: 2, secs: 90,
    fast: "Turn each 'beats by' into a distance ratio: when A runs L, B runs L − x; chain the ratios to get C's distance.",
    trap: "Adding the two margins (x + y), which ignores that the second margin was measured over B's shorter run.",
    formula: "C runs L · (L − x)/L · (L − y)/L when A finishes",
    make: (r) => {
      const L = pick(r, [100, 200, 400, 500, 1000]), x = (L / 100) * int(r, 4, 20), y = (L / 100) * int(r, 4, 20);
      const c = ((L - x) * (L - y)) / L;
      const ans = L - c;
      if (!isInt(ans * 10)) return null;
      const m = mcqN(r, ans, [[x + y, "You added the margins; B's margin over C applies to B's shorter distance."], [Math.abs(x - y), "Margins compound, they do not cancel."], [x + y - (x * y) / (2 * L), "Halving the overlap term is not a valid shortcut."]]);
      if (!m) return null;
      return {
        prompt: `In a ${L} m race A beats B by ${x} m, and in a ${L} m race B beats C by ${y} m. By how many metres does A beat C in a ${L} m race?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `When A runs ${L}, B runs ${L - x}; when B runs ${L}, C runs ${L - y}. So when A finishes, C has run ${L - x} × ${L - y}/${L} = ${fmt(c)} m. A wins by ${fmt(ans)} m.`,
        py: `from fractions import Fraction as F\nvB = F(${L - x}, ${L})\nvC = vB * F(${L - y}, ${L})\n${m.pick(`float(${L} - ${L} * vC)`)}`,
      };
    },
  },
  {
    key: "meet", d: 2, secs: 75,
    fast: "On a loop, same direction: first meet after L/(v₁ − v₂). Opposite directions: L/(v₁ + v₂).",
    trap: "Using the sum of speeds for the same direction or the difference for opposite directions.",
    formula: "t = L / relative speed",
    make: (r) => {
      const L = pick(r, [300, 360, 400, 600, 720, 900]), v1 = int(r, 4, 12), v2 = int(r, 2, v1 - 1), same = r() < 0.5;
      const rel = same ? v1 - v2 : v1 + v2;
      const t = L / rel;
      if (!isInt(t)) return null;
      const other = L / (same ? v1 + v2 : v1 - v2);
      const m = mcqN(r, t, [[other, same ? "Same direction: the faster runner gains v₁ − v₂ per second, not v₁ + v₂." : "Opposite directions close the gap at v₁ + v₂."], [L / v1, "That is one lap for the faster runner alone."], [2 * t, "That is the second meeting."]]);
      if (!m) return null;
      return {
        prompt: `Two runners start together from the same point on a ${L} m circular track and run in ${same ? "the same direction" : "opposite directions"} at ${v1} m/s and ${v2} m/s. After how many seconds do they first meet?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Relative speed ${same ? `${v1} − ${v2}` : `${v1} + ${v2}`} = ${rel} m/s; they meet when it covers one lap: ${L}/${rel} = ${t} s.`,
        py: `t = 1\nwhile (${v1} * t ${same ? "-" : "+"} ${v2} * t) % ${L} != 0:\n    t += 1\n${m.pick("t")}`,
      };
    },
  },
  {
    key: "start", d: 2, secs: 90,
    fast: "Each returns to the start every L/v seconds; they are both there at the LCM of the two lap times.",
    trap: "Giving the first meeting anywhere on the track instead of at the starting point.",
    formula: "t = LCM(L/v₁, L/v₂)",
    make: (r) => {
      const L = pick(r, [360, 400, 600, 720, 1200]), v1 = int(r, 3, 12), v2 = int(r, 2, 10);
      if (v1 === v2 || L % v1 || L % v2) return null;
      const t1 = L / v1, t2 = L / v2, ans = lcm(t1, t2);
      const anyMeet = L / Math.abs(v1 - v2);
      const m = mcqN(r, ans, [[isInt(anyMeet) ? anyMeet : t1 * t2, isInt(anyMeet) ? "That is their first meeting anywhere on the track, not at the start." : "The product of lap times is a common multiple, but not the least."], [t1 * t2, "The product of the lap times is a common multiple, not the least one."], [Math.max(t1, t2), "The slower runner is back then, but the faster one is not."]]);
      if (!m) return null;
      return {
        prompt: `On a ${L} m circular track, two cyclists start together from the same point at ${v1} m/s and ${v2} m/s in the same direction. After how many seconds are they together at the starting point for the first time?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Lap times ${t1} s and ${t2} s. LCM(${t1}, ${t2}) = ${ans} s.`,
        py: `t = 1\nwhile (${v1} * t) % ${L} or (${v2} * t) % ${L}:\n    t += 1\n${m.pick("t")}`,
      };
    },
  },
  {
    key: "points", d: 3, secs: 120,
    fast: "Reduce the speed ratio to a : b in lowest terms. Distinct meeting points: |a − b| in the same direction, a + b in opposite directions.",
    trap: "Using the raw speeds without reducing the ratio.",
    formula: "Meeting points = |a − b| (same) or a + b (opposite), a : b coprime",
    make: (r) => {
      let a = int(r, 2, 9), b = int(r, 1, a - 1);
      const k = int(r, 1, 4);
      const g = gcd(a, b);
      a /= g; b /= g;
      if (a === b) return null;
      const same = r() < 0.5;
      const ans = same ? a - b : a + b;
      const va = a * k * 2, vb = b * k * 2;
      const m = mcqN(r, ans, [[same ? a + b : Math.abs(a - b), same ? "a + b is for opposite directions." : "|a − b| is for the same direction."], [same ? (va - vb) : (va + vb), "You used the raw speeds; reduce the ratio to lowest terms first."], [ans + 1, "The starting point is one of the meeting points, not an extra one."]]);
      if (!m) return null;
      return {
        prompt: `Two runners on a circular track run at ${va} km/h and ${vb} km/h in ${same ? "the same direction" : "opposite directions"}, starting together. At how many distinct points on the track do they meet?`,
        options: m.options, why: m.why, answer: m.answer,
        explain: `Speed ratio ${va} : ${vb} = ${a} : ${b}. ${same ? `Same direction: ${a} − ${b}` : `Opposite: ${a} + ${b}`} = ${ans} distinct points.`,
        py: `from fractions import Fraction as F\nL = 1\nrel = F(${va} ${same ? "-" : "+"} ${vb})\npts = set()\nfor k in range(1, 200):\n    t = F(k) * L / rel\n    pts.add((F(${va}) * t) % L)\n${m.pick("len(pts)")}`,
      };
    },
  },
];

export const QA_ITEMS: Gen3[] = [
  ...build3(T.props, "props", 3101, PROPS),
  ...build3(T.base, "base", 3102, BASE),
  ...build3(T.intsol, "intsol", 3103, INTSOL),
  ...build3(T.func, "func", 3104, FUNC),
  ...build3(T.poly, "poly", 3105, POLY),
  ...build3(T.maxmin, "maxmin", 3106, MAXMIN),
  ...build3(T.series, "series", 3107, SERIES),
  ...build3(T.races, "races", 3108, RACES),
];

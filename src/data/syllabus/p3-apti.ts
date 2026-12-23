/**
 * Aptitude batch 3 (Dec 2026): the CAT, GMAT Focus and placement-OA topics the bank did not cover.
 * Topic map from the research report "Aptitude OA CAT GMAT syllabus" (Dec 2026). Items come from
 * src/data/gen/apti3-*.ts (answers recomputed in Python); the critical-reasoning items at the end are
 * hand-written and carry no script check.
 */
import { QA_ITEMS, QA_TOPICS as QA } from "@/data/gen/apti3-qa";
import { QB_ITEMS, QB_TOPICS as QB } from "@/data/gen/apti3-qb";
import { LR_ITEMS, LR_TOPICS as LR } from "@/data/gen/apti3-lr";
import { DI3_ITEMS, DI_TOPICS as DI } from "@/data/gen/apti3-di";
import type { Gen3 } from "@/data/gen/apti3";
import type { Resource } from "@/lib/types";
import { Card_, Item, R, T } from "./build";

const topic = (id: string, module: string, title: string, summary: string, notes: string, resources: Resource[]) => T(id, "aptitude", module, title, summary, notes, { resources });
const bix = (path: string, title: string) => R(`IndiaBIX: ${title}`, `https://www.indiabix.com/${path}/`, "Placement-style practice with solutions");
const brill = (slug: string, title: string) => R(`Brilliant wiki: ${title}`, `https://brilliant.org/wiki/${slug}/`, "Concept and proofs");
const iim = R("2IIM: CAT past papers with solutions", "https://www.2iim.com/cat-questions/", "Real CAT questions by topic, free");
const gmatClub = R("GMAT Club question bank", "https://gmatclub.com/forum/", "Free questions with community solutions and an error log");

// ───────────────────────── Number systems ─────────────────────────
topic(QA.props, "Number systems", "Number properties: parity, primes, signs, divisibility", "The GMAT's favourite ground: what must be true of a number from its parity, sign or factors.", `
**Concept.** Many questions never ask for a value. They ask what *must* be true. The tool is a small set of rules plus testing the cases they allow.

**Rules and why they hold.**

- Parity: even = 2k, odd = 2k + 1. odd + odd = 2(j + k + 1) is even; odd × odd = 4jk + 2j + 2k + 1 is odd; anything × even is even.
- Signs: a product is negative exactly when an odd number of factors are negative. xy < 0 means x and y have opposite signs; xy > 0 means the same sign. Squares are never negative, so x²y has the sign of y.
- Primes: 2 is the only even prime; 1 is not prime. To test n, try primes up to √n. 91 = 7 × 13 and 119 = 7 × 17 catch people out.
- Consecutive integers: among any k consecutive integers one is divisible by k, so their product is divisible by k!.
- Remainders behave like the numbers: if n leaves remainder q on division by m, then an + b leaves (aq + b) mod m.

**Fastest method.** For "must be" questions, plug in the smallest numbers that fit (1 and 2, −1 and 1) and test every option. One counterexample kills an option.

**Traps.** Assuming integers when the question says "numbers"; forgetting 0 (even, neither positive nor negative); stopping after one example for a "must be" claim.

**Worked example 1.** a odd, b even. a + 3b: odd + even = odd, always. ab + a = a(b + 1): odd × odd = odd. Both must be odd.

**Worked example 2.** xy < 0 and yz > 0: x and y differ in sign, y and z match, so x and z differ: xz < 0 must hold.

**Worked example 3.** n leaves 3 on division by 7. 5n + 4 → 5 × 3 + 4 = 19 → 19 mod 7 = 5.
`, [R("Khan Academy: arithmetic properties", "https://www.khanacademy.org/math/arithmetic"), gmatClub, bix("aptitude/problems-on-numbers", "problems on numbers")]);
Card_("p3-props-c1", "Product of k consecutive integers", "Always divisible by k!.", QA.props);
Card_("p3-props-c2", "'Must be' question", "Test the smallest numbers allowed; one counterexample rules an option out.", QA.props);

topic(QA.base, "Number systems", "Base systems", "Converting between bases, arithmetic in a base, and trailing zeros of n! in base b.", `
**Concept.** In base b, the digits are 0 to b − 1 and each place is worth b times the place to its right: (d₂d₁d₀)_b = d₂b² + d₁b + d₀.

**Formulas.**

- To base 10: Horner's rule. (2 1 3)₅ = ((2 × 5) + 1) × 5 + 3 = 58.
- From base 10: divide by b repeatedly; the remainders, read from the last to the first, are the digits.
- Trailing zeros of n! in base b: factor b = p^a q^c…; count each prime's exponent in n! with Legendre's formula vₚ(n!) = ⌊n/p⌋ + ⌊n/p²⌋ + …; divide by its exponent in b; the smallest quotient is the answer.

**Why the zeros rule works.** A trailing zero in base b is a factor of b. n! contains b^k exactly as long as every prime of b has enough copies, so the scarcest prime (after dividing by how many copies b needs) sets k.

**Fastest method.** For arithmetic in a base, convert to base 10, compute, convert back: safer than carrying in an unfamiliar base.

**Traps.** Reading remainders in the order found (reverses the number); carrying at 10 in base 7; in base 12 = 2² × 3, forgetting to halve the count of 2s.

**Worked example 1.** 58 to base 5: 58 = 11 × 5 + 3, 11 = 2 × 5 + 1, 2 = 0 × 5 + 2 → 213.

**Worked example 2.** Zeros of 30! in base 12: v₂ = 15 + 7 + 3 + 1 = 26 → 13; v₃ = 10 + 3 + 1 = 14. Answer 13.
`, [brill("number-base", "number bases"), brill("trailing-number-of-zeros", "trailing zeros and Legendre's formula"), iim]);
Card_("p3-base-c1", "Decimal → base b", "Divide repeatedly; read remainders from last to first.", QA.base);
Card_("p3-base-c2", "Zeros of n! in base b", "min over primes p of b: ⌊vₚ(n!) / (exponent of p in b)⌋.", QA.base);

topic(QA.intsol, "Number systems", "Integer solutions and Diophantine equations", "Counting whole-number solutions of linear equations, products and reciprocal equations.", `
**Linear ax + by = c.** Solutions exist only if gcd(a, b) divides c. From one solution (x₀, y₀) all others are x = x₀ + k·b/g, y = y₀ − k·a/g. Count the k that keep both in range.

**Stars and bars.** x₁ + … + xₖ = n has C(n + k − 1, k − 1) solutions in non-negative integers and C(n − 1, k − 1) in positive integers. Why: line up n stars and k − 1 bars; each arrangement is one split.

**Products.** xy = N has d(N) ordered positive solutions, where d(N) = (a + 1)(b + 1)… for N = pᵃqᵇ…. Each divisor x fixes y.

**Reciprocals.** 1/x + 1/y = 1/n ⟺ xy = n(x + y) ⟺ (x − n)(y − n) = n². So the ordered positive solutions number d(n²).

**Fastest method.** Reduce every counting question to "how many divisors" or "how many steps of the AP of solutions".

**Traps.** Mixing up positive and non-negative; counting unordered pairs when ordered are asked (or the reverse); for 1/x + 1/y = 1/n, counting divisors of n instead of n².

**Worked example 1.** 3x + 5y = 100, positive: x ≡ 0 (mod 5) → x = 5, 10, …, 30 → 6 solutions.

**Worked example 2.** x + y + z = 10, positive: C(9, 2) = 36.

**Worked example 3.** 1/x + 1/y = 1/6: d(36) = 9 ordered pairs.
`, [brill("linear-diophantine-equations-one-equation", "linear Diophantine equations"), brill("integer-equations-star-and-bars", "stars and bars"), iim]);
Card_("p3-intsol-c1", "Stars and bars", "Non-negative: C(n+k−1, k−1). Positive: C(n−1, k−1).", QA.intsol);
Card_("p3-intsol-c2", "1/x + 1/y = 1/n", "(x − n)(y − n) = n²: d(n²) ordered pairs.", QA.intsol);

// ───────────────────────── Algebra ─────────────────────────
topic(QA.func, "Algebra", "Functions and graphs", "Composition, inverses, greatest-integer functions and functional equations.", `
**Composition.** (f ∘ g)(x) = f(g(x)): apply g first. In general f(g(x)) ≠ g(f(x)).

**Inverse.** f⁻¹(k) is the y with f(y) = k. You rarely need the general formula: solve f(y) = k. A function has an inverse only if it is one-to-one.

**Greatest integer ⌊x⌋** is the largest integer ≤ x: ⌊2.7⌋ = 2, ⌊−2.3⌋ = −3. Fractional part {x} = x − ⌊x⌋ ∈ [0, 1).

**Functional equations.** Substitute cleverly to get a second equation: x → 1 − x, x → 1/x, x = 0, x = y. Then solve the linear system for f at the point you need.

**Graph transformations.** f(x) + c shifts up; f(x − c) shifts right; −f(x) reflects in the x-axis; f(−x) in the y-axis; |f(x)| folds the negative part up.

**Fastest method.** For ⌊√k⌋ sums, group k by the value of ⌊√k⌋: it is m for 2m + 1 consecutive k.

**Traps.** Doing g(f(x)) instead of f(g(x)); writing 1/f(x) for f⁻¹(x); ⌊−2.3⌋ = −2 (wrong, it is −3).

**Worked example 1.** f(x) = 2x + 1, g(x) = x² − 3: f(g(2)) = f(1) = 3, but g(f(2)) = g(5) = 22.

**Worked example 2.** f(x) + 2f(1 − x) = 3x. At x = 0: f(0) + 2f(1) = 0. At x = 1: f(1) + 2f(0) = 3. Solving: f(0) = 2, f(1) = −1.
`, [R("Wikipedia: function composition", "https://en.wikipedia.org/wiki/Function_composition"), brill("floor-function", "floor function"), iim]);
Card_("p3-func-c1", "f⁻¹(k)", "Solve f(y) = k; do not invert in general.", QA.func);
Card_("p3-func-c2", "Functional equation", "Substitute x → 1 − x (or 1/x) to get a second equation, then solve.", QA.func);

topic(QA.poly, "Algebra", "Polynomials: remainder and factor theorems, Vieta", "Remainders without long division, finding unknown coefficients, and symmetric functions of roots.", `
**Remainder theorem.** p(x) ÷ (x − a) leaves remainder p(a). Why: p(x) = (x − a)q(x) + r; put x = a.

**Factor theorem.** (x − a) divides p(x) ⟺ p(a) = 0.

**Quadratic divisor.** Dividing by (x − a)(x − b) leaves a linear remainder Ax + B, fixed by Aa + B = p(a) and Ab + B = p(b).

**Vieta for a cubic** x³ − px² + qx − r with roots α, β, γ: α + β + γ = p, αβ + βγ + γα = q, αβγ = r. For a general ax³ + bx² + cx + d: sum = −b/a, pairwise = c/a, product = −d/a.

**Symmetric functions.** α² + β² + γ² = p² − 2q. 1/α + 1/β + 1/γ = q/r.

**Fastest method.** Never long-divide for a remainder: substitute. For "find k", substitute the root and solve one linear equation.

**Traps.** Substituting x = −a for the divisor (x − a); taking the remainder by a quadratic as a constant; sign of the sum of roots (−b/a).

**Worked example 1.** x³ − 2x + 5 divided by x + 2: p(−2) = −8 + 4 + 5 = 1.

**Worked example 2.** Roots of x³ − 6x² + 11x − 6: sum 6, pairwise 11; sum of squares 36 − 22 = 14 (roots 1, 2, 3: 1 + 4 + 9 = 14).
`, [brill("remainder-factor-theorem", "remainder and factor theorems"), brill("vietas-formula", "Vieta's formulas"), iim]);
Card_("p3-poly-c1", "Remainder on ÷ (x − a)", "p(a).", QA.poly);
Card_("p3-poly-c2", "Σα² for a cubic", "(Σα)² − 2Σαβ.", QA.poly);

topic(QA.maxmin, "Algebra", "Maxima, minima and AM–GM", "Largest and smallest values without calculus: AM–GM, parabolas, distances and equal splits.", `
**AM ≥ GM.** For positive u, v: (u + v)/2 ≥ √(uv), equality when u = v. So for a fixed product, a sum is smallest when its terms are equal; for a fixed sum, a product is largest when the terms are equal.

**Why.** (√u − √v)² ≥ 0 expands to u + v ≥ 2√(uv).

**Quadratics.** ax² + bx + c has its vertex at x = −b/(2a): a maximum if a < 0, a minimum if a > 0. Revenue p(a − bp) peaks at p = a/(2b), midway between the roots.

**Distances.** |x − a₁| + … + |x − aₙ| is smallest at the median of the aᵢ.

**Integer constraints.** With a fixed sum, split as evenly as possible to maximise a product (9 + 8 + 8 for 25).

**Fastest method.** Ask "what is fixed?" A fixed product → minimise a sum with AM–GM; a fixed sum → maximise a product with equal parts.

**Traps.** Ignoring coefficients in AM–GM (2x + 8y needs 2x = 8y, not x = y); the mean instead of the median for distance sums; forgetting the factor 2 in 2√(uv).

**Worked example 1.** xy = 36: minimum of x + 4y is 2√(4 × 36) = 24, at x = 12, y = 3.

**Worked example 2.** Minimum of |x − 1| + |x − 4| + |x − 9| at x = 4: 3 + 0 + 5 = 8.
`, [brill("arithmetic-mean-geometric-mean", "AM–GM inequality"), iim, gmatClub]);
Card_("p3-maxmin-c1", "Fixed product, minimise a + b", "AM–GM: a + b ≥ 2√(ab), equal at a = b.", QA.maxmin);
Card_("p3-maxmin-c2", "Σ|x − aᵢ|", "Minimised at the median.", QA.maxmin);

topic(QA.series, "Algebra", "Special series: sums, telescoping, recursions, binomial", "Sums of squares and cubes, telescoping fractions, recursive sequences and binomial coefficients.", `
**Standard sums.** Σk = n(n+1)/2; Σk² = n(n+1)(2n+1)/6; Σk³ = [n(n+1)/2]². For a range a..n, subtract the sum up to a − 1.

**Telescoping.** 1/(k(k+d)) = (1/d)(1/k − 1/(k+d)). Adjacent terms cancel, leaving the first and last pieces.

**Linear recursions.** aₙ₊₁ = r·aₙ + c: add c/(r − 1) to both sides to make it geometric. For aₙ₊₁ = 2aₙ + 1, (aₙ₊₁ + 1) = 2(aₙ + 1), so aₙ = 2ⁿ⁻¹(a₁ + 1) − 1.

**Binomial theorem.** (1 + ax)ⁿ = Σ C(n, k)aᵏxᵏ. The coefficient of xᵏ is C(n, k)aᵏ.

**Sums of multiples** in a range form an AP: count = ⌊hi/d⌋ − ⌊(lo − 1)/d⌋, sum = count × (first + last)/2.

**Fastest method.** Write the first three terms and the last term of a telescoping sum explicitly; the pattern of what survives is obvious.

**Traps.** Dropping the 1/d factor; using Σk instead of Σk²; forgetting aᵏ in a binomial coefficient.

**Worked example 1.** 1/(1·3) + 1/(3·5) + … + 1/(19·21) = ½(1 − 1/21) = 10/21.

**Worked example 2.** Sum of the two-digit multiples of 7: 14 to 98, 13 terms, sum 13 × 112/2 = 728.
`, [brill("telescoping-series", "telescoping series"), brill("binomial-theorem-n-choose-k", "binomial theorem"), iim]);
Card_("p3-series-c1", "Σk², Σk³", "n(n+1)(2n+1)/6 and [n(n+1)/2]².", QA.series);
Card_("p3-series-c2", "1/(k(k+d))", "(1/d)(1/k − 1/(k+d)).", QA.series);

// ───────────────────────── Arithmetic ─────────────────────────
topic(QA.races, "Arithmetic", "Races and circular tracks", "Head starts, 'beats by' chains, meetings on a loop and meeting at the start.", `
**Linear races.** "A beats B by x m in an L m race" means when A has run L, B has run L − x, so speeds are in the ratio L : L − x. Chain ratios: A beats C by L − L·(L − x)/L·(L − y)/L.

**Circular track, two runners, length L.**

- Same direction: first meeting after L/(v₁ − v₂).
- Opposite directions: first meeting after L/(v₁ + v₂).
- Together at the start: LCM of the lap times L/v₁ and L/v₂.
- Distinct meeting points: reduce the speed ratio to a : b (coprime). Same direction |a − b| points; opposite a + b points.

**Why.** On a loop the faster runner must gain exactly one full lap (same direction) or the two must cover one lap between them (opposite directions) before they meet.

**Fastest method.** Work in relative speed; for meeting points, only the reduced ratio matters.

**Traps.** Adding "beats by" margins; using sum of speeds for the same direction; using raw speeds instead of the reduced ratio.

**Worked example 1.** 400 m, 6 m/s and 4 m/s, same direction: 400/2 = 200 s.

**Worked example 2.** Speeds 5 : 3 in opposite directions: 8 distinct meeting points.
`, [bix("aptitude/races-and-games", "races and games"), iim, bix("aptitude/time-and-distance", "time and distance")]);
Card_("p3-races-c1", "First meeting on a loop", "L / (v₁ − v₂) same direction; L / (v₁ + v₂) opposite.", QA.races);
Card_("p3-races-c2", "Distinct meeting points", "Reduced ratio a : b: |a − b| same direction, a + b opposite.", QA.races);

// ───────────────────────── Geometry and mensuration ─────────────────────────
topic(QB.quad, "Geometry and mensuration", "Quadrilaterals and polygons", "Rhombus, trapezium and parallelogram facts, and regular-polygon angles and diagonals.", `
**Parallelogram.** Opposite sides equal and parallel; diagonals bisect each other. Parallelogram law: d₁² + d₂² = 2(a² + b²). Area = base × height = ab sin θ.

**Rhombus.** All sides equal; diagonals bisect at right angles. side² = (d₁/2)² + (d₂/2)²; area = d₁d₂/2.

**Rectangle and square.** Diagonals equal. Square: area = d²/2.

**Trapezium.** Area = ½(a + b)h. Isosceles: each overhang is (b − a)/2, so h = √(c² − ((b − a)/2)²).

**Regular n-gon.** Exterior angle 360°/n; interior 180° − 360°/n; sum of interior angles (n − 2)·180°; diagonals n(n − 3)/2.

**Why the diagonal count.** Each vertex joins n − 3 others by a diagonal (not itself, not its two neighbours); each diagonal is counted from both ends.

**Fastest method.** In any quadrilateral question, drop a perpendicular or draw a diagonal to make right triangles, and look for Pythagorean triples (3-4-5, 5-12-13, 8-15-17, 7-24-25).

**Traps.** Using the slant side as the height; n(n − 1)/2 for diagonals (that includes sides); assuming a parallelogram's diagonals are equal.

**Worked example.** Rhombus with diagonals 16 and 30: side √(64 + 225) = 17, area 240.
`, [bix("aptitude/area", "area"), R("Khan Academy: geometry", "https://www.khanacademy.org/math/geometry"), iim]);
Card_("p3-quad-c1", "Parallelogram law", "d₁² + d₂² = 2(a² + b²).", QB.quad);
Card_("p3-quad-c2", "Diagonals of an n-gon", "n(n − 3)/2.", QB.quad);

topic(QB.trig, "Geometry and mensuration", "Trigonometry: ratios, identities, heights and distances", "Right-triangle ratios, the standard angles and elevation problems.", `
**Ratios.** sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent; cosec, sec, cot are their reciprocals.

**Standard values.** sin 30° = ½, sin 45° = 1/√2, sin 60° = √3/2; tan 30° = 1/√3, tan 45° = 1, tan 60° = √3.

**Identities.** sin² + cos² = 1; 1 + tan² = sec²; 1 + cot² = cosec². tan θ · cot θ = 1, so tan²θ + cot²θ = (tan θ + cot θ)² − 2.

**Heights and distances.** h = d tan θ. Two observations on the same side, d apart, angles α < β: h = d tan α tan β / (tan β − tan α).

**Fastest method.** From one ratio, draw the triangle with integer sides (sin θ = 5/13 → sides 5, 12, 13) and read off every other ratio.

**Traps.** Using sin where the ground distance (adjacent side) is known; inverting sec or cosec; forgetting the cross term when squaring tan + cot.

**Worked example 1.** 60 m from a tower, elevation 60°: h = 60√3 ≈ 103.92 m.

**Worked example 2.** Walking 40 m closer raises the angle from 30° to 60°: h = 40 × (1/√3)(√3)/(√3 − 1/√3) = 20√3 ≈ 34.64 m.
`, [bix("aptitude/height-and-distance", "height and distance"), R("Khan Academy: trigonometry", "https://www.khanacademy.org/math/trigonometry"), iim]);
Card_("p3-trig-c1", "tan 30°, 45°, 60°", "1/√3, 1, √3.", QB.trig);
Card_("p3-trig-c2", "Two elevation angles, d apart", "h = d tan α tan β / (tan β − tan α).", QB.trig);

// ───────────────────────── Modern maths ─────────────────────────
topic(QB.sets, "Modern maths", "Set theory and Venn counting", "Inclusion–exclusion for two and three sets, exactly-k counts, and the least and greatest possible overlap.", `
**Two sets.** n(A ∪ B) = n(A) + n(B) − n(A ∩ B). Remove the 'neither' group from the total first.

**Three sets.** n(A ∪ B ∪ C) = ΣA − Σ(pairs) + (all three).

**Exactly k.** Exactly two = Σ(pairs) − 3·(all three). Exactly one = ΣA − 2Σ(pairs) + 3·(all three).

**Why.** Someone in all three is counted 3 times in ΣA, 3 times in Σ(pairs) and once in the triple, so 3 − 3 + 1 = 1 in the union formula.

**Overlap bounds.** For shares a% and b%: the overlap is at least a + b − 100 (if positive) and at most min(a, b).

**Fastest method.** Draw the 7 regions of a three-set Venn and fill from the centre outward.

**Traps.** Forgetting 'neither'; treating a pairwise figure as 'exactly two'; multiplying percentages as if independent.

**Worked example 1.** 100 people, 60 tea, 50 coffee, 15 neither: both = 60 + 50 − 85 = 25.

**Worked example 2.** 70% read A and 80% read B: at least 50% read both, at most 70%.
`, [brill("principle-of-inclusion-and-exclusion-pie", "inclusion–exclusion"), iim]);
Card_("p3-sets-c1", "Three-set union", "ΣA − Σ(pairs) + all three.", QB.sets);
Card_("p3-sets-c2", "Least overlap of a% and b%", "a + b − 100 (if positive).", QB.sets);

topic(QB.stats, "Modern maths", "Statistics: mean, median, spread and weighted averages", "What the GMAT tests on statistics: means, medians, how standard deviation responds to changes, combined averages.", `
**Mean** = total / count. Work with totals: adding a value changes the total by that value and the count by one.

**Median** = middle of the sorted list (average of the two middle values for an even count). Mean > median suggests a right skew.

**Standard deviation** measures spread around the mean. Adding a constant to every value leaves it unchanged; multiplying by k multiplies it by |k|; the variance is multiplied by k². A data set has SD 0 only if every value is equal.

**Weighted (combined) mean** = Σnᵢmᵢ / Σnᵢ. It lies between the group means, nearer the bigger group.

**Range** = max − min. Adding a value inside the range cannot increase the range; adding the mean leaves the mean unchanged and lowers the SD.

**Fastest method.** For SD questions, picture the dots on a number line: shifting moves them together; scaling stretches the gaps.

**Traps.** Averaging two averages without weights; thinking a shift changes SD; taking the middle of an unsorted list.

**Worked example 1.** Class of 30 averaging 60 and class of 20 averaging 70: (1800 + 1400)/50 = 64.

**Worked example 2.** SD 5; every value tripled then 4 added: SD 15.
`, [R("Khan Academy: statistics and probability", "https://www.khanacademy.org/math/statistics-probability"), gmatClub, iim]);
Card_("p3-stats-c1", "SD after x → ax + b", "|a| × SD. Adding b changes nothing.", QB.stats);
Card_("p3-stats-c2", "Combined mean", "Σnᵢmᵢ / Σnᵢ, never the plain average of averages.", QB.stats);

topic(QB.prob, "Modern maths", "Probability and expected value", "Conditional probability, Bayes, 'at least one', waiting times and expected payoffs: the trading-firm and GS favourites.", `
**Conditional probability.** P(A | B) = P(A ∩ B)/P(B): restrict the sample space to B, then count.

**Bayes.** P(D | +) = P(+|D)P(D) / [P(+|D)P(D) + P(+|not D)P(not D)]. Easiest with natural frequencies: imagine 10,000 people.

**At least one.** P(≥ 1) = 1 − P(none) = 1 − (1 − p)ⁿ for n independent tries.

**Expected value.** E[X] = Σ xᵢpᵢ; expectation is linear, E[X + Y] = E[X] + E[Y] even when dependent.

**Geometric waiting time.** With success probability p per try, the expected number of tries to the first success is 1/p.

**Why 1/p.** E = p·1 + (1 − p)(1 + E): either the first try succeeds, or you have used one try and are back where you started. Solving gives E = 1/p.

**Fastest method.** Write the sample space explicitly when it is small (two dice: 36 cells); use complements for 'at least'.

**Traps.** Answering the sensitivity for P(disease | positive); adding probabilities for 'at least one'; keeping 36 as the denominator after conditioning.

**Worked example 1.** Two dice, at least one 6: 11 outcomes. P(sum ≥ 10 | a 6) = 5/11.

**Worked example 2.** Prevalence 1%, sensitivity 99%, false positives 5%: P(D | +) = 99/(99 + 495) ≈ 16.7%.
`, [brill("bayes-theorem", "Bayes' theorem"), brill("expected-value", "expected value"), R("Brainstellar: probability puzzles (quant interviews)", "https://brainstellar.com/puzzles/probability", "The style Graviton's OA reportedly adapts")]);
Card_("p3-prob-c1", "P(at least one in n)", "1 − (1 − p)ⁿ.", QB.prob);
Card_("p3-prob-c2", "Expected tries to first success", "1/p.", QB.prob);

// ───────────────────────── Speed maths ─────────────────────────
topic(QB.mental, "Speed maths", "Mental maths: speed arithmetic", "The trading-firm screen (Optiver's 80 questions in 8 minutes) and the backbone of DI speed in every OA.", `
**Why it matters.** Optiver's test gives about 6 seconds a question; IMC about 30. CAT DILR and GMAT DI reward the same skill: arithmetic you do not have to think about.

**Techniques.**

- Multiplication by splitting: 47 × 36 = 47 × 30 + 47 × 6 = 1410 + 282 = 1692.
- Near a round number: 98 × 47 = 100 × 47 − 2 × 47 = 4606.
- Difference of squares: 53 × 47 = 50² − 3² = 2491.
- Squares ending in 5: 75² → 7 × 8 = 56, then 25 → 5625.
- Squares near 50 or 100: (50 + d)² = 2500 + 100d + d².
- Percentages: x% of y = y% of x (16% of 25 = 25% of 16 = 4).
- Fractions to percent: 1/8 = 12.5%, 1/6 = 16.67%, 1/7 ≈ 14.29%, 1/9 ≈ 11.11%, 1/12 ≈ 8.33%.
- Division in chunks: 4368 ÷ 12 = (3600 + 720 + 48)/12 = 364.

**How to train.** Ten minutes a day on the timed sprint. Accuracy first, then speed: +1/−1 scoring punishes guessing.

**Traps.** Dropping a carry; misplacing a zero in a quotient; rushing past the sign in a subtraction.
`, [R("Zetamac arithmetic game (speed drill)", "https://arithmetic.zetamac.com/", "The drill trading candidates use"), R("quantvault: Optiver 80 in 8", "https://quantvault.org/optiver-80-in-8.html")]);
Card_("p3-mental-c1", "a × b near a square", "(m + d)(m − d) = m² − d².", QB.mental);
Card_("p3-mental-c2", "n5²", "n(n + 1) then 25.", QB.mental);

topic(QB.approx, "Speed maths", "Approximation and simplification", "BODMAS, rounding to pick the nearest option, square roots and compound growth estimates.", `
**BODMAS.** Brackets, Orders (powers, roots), Division and Multiplication left to right, Addition and Subtraction left to right.

**Approximation.** Round each number to an easy value, compute, then choose the closest option. Options are usually far enough apart that 1–2% error is safe.

**Square roots.** Bracket between squares; √(a² + k) ≈ a + k/(2a). √500 ≈ 22 + 16/44 ≈ 22.36.

**Compound growth.** (1 + r)ⁿ ≈ 1 + nr + n(n − 1)r²/2 for small r. Rule of 72: doubling time ≈ 72 / (r in %).

**Why the square-root rule.** (a + e)² = a² + 2ae + e² ≈ a² + 2ae, so e ≈ k/(2a).

**Fastest method.** Look at the options before computing: the spread tells you how precise you need to be.

**Traps.** Adding before multiplying; rounding every number up (errors add up); simple growth 1 + nr for compound questions.

**Worked example.** 39.98 × 25.02 + 119.9 ≈ 40 × 25 + 120 = 1120.
`, [bix("aptitude/simplification", "simplification"), bix("aptitude/square-root-and-cube-root", "square roots")]);
Card_("p3-approx-c1", "√(a² + k)", "≈ a + k/(2a).", QB.approx);
Card_("p3-approx-c2", "Rule of 72", "Doubling time ≈ 72 / r%.", QB.approx);

// ───────────────────────── Logical reasoning ─────────────────────────
topic(LR.io, "Logical reasoning", "Input–output machines", "Word or number rearrangement machines: find the rule from two steps, then predict any step.", `
**What it is.** A machine rearranges a line step by step (bank and TCS-style reasoning). You get the input and the first steps, then questions about later steps.

**Common rules.** At each step the smallest (or largest, or alphabetically first) remaining element moves to the left end of the unsorted part; or elements from both ends are placed alternately; or numbers are transformed (+1, digit sum) as they move.

**Method.** Compare input → step 1 → step 2 and ask: which element moved, where to, and did the others shift or swap? Then apply the rule once per step.

**Counting steps.** A step is skipped when the next element is already in place, so count only moves.

**Traps.** Swapping instead of shifting; assuming every element needs a step; reading the rule from one step only (two rules can fit one step).

**Worked example.** Input 37 75 15 57. Step 1: 75 37 15 57 (largest to the front). Step 2: 75 57 37 15. Done in two steps: 15 was already last.
`, [R("PrepInsta: input–output reasoning", "https://prepinsta.com/reasoning/input-output/"), bix("logical-reasoning/questions-and-answers", "logical reasoning")]);
Card_("p3-io-c1", "Find the rule", "Compare two steps: which element moved, where, and did the rest shift?", LR.io);

topic(LR.ineq, "Logical reasoning", "Coded and direct inequalities", "Chains like P > Q ≥ R = S < T: which conclusions definitely follow.", `
**Rules.** A conclusion between two letters follows only if every sign on the path between them points the same way.

- All > (or ≥, =) in one direction: the relation follows. It is strict (>) if at least one sign on the path is strict; otherwise ≥.
- Any sign pointing the other way breaks the chain: no conclusion.
- = is neutral: it neither breaks nor strengthens.

**Either–or.** If neither "A > B" nor "A = B" follows alone but together they cover every case (from A ≥ B), the answer is "either I or II follows".

**Coded form.** Bank exams write the signs as symbols (A @ B for A > B). Decode first, then apply the rules.

**Traps.** Concluding A > C from A > B < C; reading ≥ as >; missing the either–or pair.

**Worked example.** P ≥ Q > R = S. P > S follows (path ≥, >, = has one strict sign). Q ≥ P does not follow.
`, [bix("logical-reasoning/questions-and-answers", "logical reasoning")]);
Card_("p3-ineq-c1", "When a chain conclusion follows", "Every sign on the path points the same way; strict if any sign is strict.", LR.ineq);

topic(LR.floors, "Logical reasoning", "Puzzles: floors, boxes and stacks", "One person per floor (or box per position) with relative clues: the most common placement-OA puzzle.", `
**Set-up.** Draw the floors as a column, numbered from the bottom. Write each clue in shorthand: B = D + 3, C ≠ top.

**Order of attack.**

1. Absolute clues: "on the top floor", "on an odd floor".
2. Fixed blocks: "immediately above" glues two people; "exactly two between" fixes a gap.
3. Branch on the block with the fewest positions; kill branches that break a clue.

**Words that matter.** "Above" means anywhere above, "immediately above" means the next floor. "Between" counts the floors strictly between.

**Traps.** Reading "above" as "immediately above"; numbering floors from the top; forgetting that a block can sit in only a few places in a short building.

**Worked example.** Five floors. C is on the lowest floor; exactly 3 people between C and A, so A is on floor 5. B is immediately above D: (D, B) can be (2, 3) or (3, 4). B is on an even floor: B = 4, D = 3, and the last person is on 2.
`, [R("GeeksforGeeks: puzzle and seating aptitude", "https://www.geeksforgeeks.org/aptitude/seating-arrangement-aptitude/"), bix("logical-reasoning/questions-and-answers", "logical reasoning")]);
Card_("p3-floors-c1", "Above vs immediately above", "Above: any higher floor. Immediately above: the next one.", LR.floors);

topic(LR.cubes, "Logical reasoning", "Cubes and dice", "Painted cubes cut into smaller cubes, and the opposite face of a die from several views.", `
**Painted cube cut into n × n × n.**

- 3 faces painted: 8 (corners)
- 2 faces: 12(n − 2) (edges without corners)
- 1 face: 6(n − 2)² (face centres)
- 0 faces: (n − 2)³ (the inner core)

Check: 8 + 12(n − 2) + 6(n − 2)² + (n − 2)³ = n³.

**Dice from views.** A face is adjacent to four others and opposite one. In each view the three visible faces are mutually adjacent. Collect every number seen next to x: the number that never appears beside x is opposite it.

**Standard dice** have opposite faces summing to 7, but OA dice are often numbered arbitrarily: never assume it unless told.

**Traps.** Using n instead of n − 2; assuming opposite faces sum to 7.

**Worked example.** 5 × 5 × 5: two faces painted = 12 × 3 = 36; none = 27.
`, [R("IndiaBIX: cube and cuboid", "https://www.indiabix.com/verbal-reasoning/cube-and-cuboid/"), R("IndiaBIX: cubes and dice", "https://www.indiabix.com/non-verbal-reasoning/cubes-and-dice/"), R("PrepInsta: dice reasoning", "https://prepinsta.com/reasoning/dice/")]);
Card_("p3-cubes-c1", "Painted n³ cube", "8 / 12(n−2) / 6(n−2)² / (n−2)³.", LR.cubes);

topic(LR.crypt, "Logical reasoning", "Cryptarithmetic", "Letter sums where each letter is a digit: eLitmus's signature problem-solving question.", `
**Rules.** Each letter is one digit, different letters are different digits, and no number starts with 0.

**Column method.** Work right to left. Each column gives: top + bottom + carry-in = result + 10 × carry-out. With two addends a carry is 0 or 1.

**Key moves.**

- If the sum has one more digit than the addends, its first letter is 1.
- A column like A + A = A (with carry 0) forces A = 0; with carry-in 1, A + A + 1 = A + 10 forces A = 9.
- Parity: a units column X + X = Y means Y is even.

**Method.** Fix the leading carry, then the columns with the fewest unknowns; branch on carries (0 or 1) and eliminate.

**Traps.** Forgetting the carry into a column; reusing a digit for two letters; letting a leading letter be 0.

**Worked example.** AB + BA = 121 → 11(A + B) = 121 → A + B = 11.
`, [R("FACE Prep: eLitmus cryptarithmetic", "https://faceprep.in/article/elitmus-ph-test-2026-dates-syllabus-and-percentile/"), R("Wikipedia: verbal arithmetic (cryptarithms)", "https://en.wikipedia.org/wiki/Verbal_arithmetic")]);
Card_("p3-crypt-c1", "Extra leading digit in a sum", "It is 1 (the final carry).", LR.crypt);

// ───────────────────────── Critical reasoning ─────────────────────────
topic("lr3-statement-conclusion", "Critical reasoning", "Statements: conclusions, courses of action, cause and effect", "Deloitte, Mu Sigma and bank OAs: what follows from a statement, what action is sensible, and which event caused which.", `
**Conclusion.** It follows only if the statement forces it. Extreme words ("all", "only", "always", "never") in a conclusion rarely follow from a moderate statement.

**Assumption.** An unstated premise the speaker must believe. Test: negate it; if the statement then makes no sense, it is an assumption.

**Course of action.** Follows if it addresses the problem directly, is practical, and is proportionate. Drastic actions (ban, shut down) usually do not follow from a one-off problem.

**Cause and effect.** Ask which event happened first and could produce the other. Two events can also be independent causes, or effects of a common cause.

**Method.** Restate the statement in one line. For each option, ask: "Must this be true, or is it only plausible?"

**Traps.** Choosing what is true in real life but not supported by the statement; accepting extreme conclusions; reversing cause and effect.

**Worked example.** "Most students who attend the extra classes score above 80." Conclusion "Attending extra classes causes higher scores" does not follow: it is a correlation; stronger students may simply choose to attend.
`, [R("IndiaBIX: statement and conclusion", "https://www.indiabix.com/logical-reasoning/statement-and-conclusion/"), R("IndiaBIX: course of action", "https://www.indiabix.com/logical-reasoning/course-of-action/"), R("IndiaBIX: cause and effect", "https://www.indiabix.com/logical-reasoning/cause-and-effect/")]);
Card_("p3-cr-c1", "Does a conclusion follow?", "Only if the statement forces it; extreme words usually fail.", "lr3-statement-conclusion");
Card_("p3-cr-c2", "Sensible course of action", "Direct, practical, proportionate.", "lr3-statement-conclusion");

// ───────────────────────── LR sets (CAT DILR) ─────────────────────────
topic(DI.routes, "LR sets", "Routes and networks", "Cheapest routes, counting paths and road closures: a CAT DILR set type in every paper from 2022 to 2025.", `
**What it looks like.** A map or table of towns and the roads (with costs, times or capacities) between them. Questions ask for the cheapest route, how many routes exist, or what changes when a road closes.

**Cheapest route (Dijkstra by hand).** Give the start cost 0. Repeatedly take the cheapest town not yet fixed and update its neighbours: cost(v) = min(cost(v), cost(u) + w(u, v)).

**Counting paths.** On a grid moving only east and north: C(a + b, a). With a blocked point, subtract the routes through it: C(to the block) × C(from the block). In a general one-way network, add: ways(v) = Σ ways(u) over roads u → v.

**Flows.** In flow sets (water, traffic), what enters a junction equals what leaves it; write one equation per junction.

**Method.** Redraw the network as a small diagram, write the cost on each edge, and solve from the start outward.

**Traps.** Choosing the route with fewest roads; multiplying at a junction instead of adding; forgetting two-way roads can be used in either direction.

**Worked example.** Grid to (3, 3) with (1, 1) closed: C(6, 3) − C(2, 1) × C(4, 2) = 20 − 12 = 8.
`, [iim, R("Cracku: CAT DILR previous papers", "https://cracku.in/cat-previous-papers")]);
Card_("p3-routes-c1", "Paths avoiding a blocked point", "All paths − (paths to it × paths from it).", DI.routes);

topic(DI.dist, "LR sets", "Distributions and allocations", "Assign values to people under clues: CAT's most repeated set type, grouping and assignment, appeared every year.", `
**What it looks like.** A fixed list of values (marks, chocolates, prices) or attributes is shared among people, each getting one, with clues of the form "X got more than Y", "X and Y together got 15", "X got an odd number".

**Set-up.** A grid: people as rows, values as columns. Tick what is possible; cross what a clue kills.

**Order of attack.** Exact clues → sum clues (each sum leaves only a few pairs) → parity → comparisons. Branch only when a person has two values left, and test the branch on every remaining clue.

**Max–min questions.** For "what is the most X could have", fill everyone else as low as the clues allow.

**Traps.** Treating "more than" as "one more than"; forgetting each value is used once; stopping at the first branch that works without checking the rest.

**Worked example.** Values 3, 5, 6, 8. A + B = 11 → {3, 8} or {5, 6}. A is even and got more than B → A = 8, B = 3 or A = 6, B = 5; a third clue settles it.
`, [iim, R("Rodha: CAT DILR topic-wise past papers (YouTube)", "https://www.youtube.com/@Rodha")]);
Card_("p3-dist-c1", "Sum clue", "X + Y = s leaves only a few value pairs: list them.", DI.dist);

topic(DI.select, "LR sets", "Selections and committees", "Choose a team under 'not both', 'only if' and 'at least one' rules: count the teams or find who must be in.", `
**Rule language.**

- "A and B cannot both be selected": not (A and B).
- "A only if B": A → B. A cannot be in without B; B can be in without A.
- "If A then B": the same as "A only if B".
- "At least one of A and B": A or B.
- "A unless B": if not B then A.

**Counting.** Split on the conditional people (A in / A out) and count each case with combinations; or count all teams and subtract the bad ones.

**Must / could / cannot.** To show someone must be in, try to build a valid team without them; if you cannot, they must be in.

**Traps.** Reading "A only if B" as "B only if A"; treating "only if" as "if and only if"; claiming someone must be in after finding one team with them.

**Worked example.** Teams of 3 from A–E with "A and B not both": C(5, 3) − C(3, 1) = 10 − 3 = 7.
`, [iim, bix("aptitude/permutation-and-combination", "permutation and combination")]);
Card_("p3-select-c1", "A only if B", "A → B: no A without B.", DI.select);

topic(DI.truth, "LR sets", "Truth-tellers, liars and binary logic", "Each person always tells the truth or always lies: find the only consistent pattern.", `
**Rule.** A truth-teller's statements are true; a liar's are false, so the negation of a liar's statement is true.

**Method.** With n people there are 2ⁿ patterns. Assume one person's type, follow the consequences, and discard the assumption at the first contradiction. Statements about each other ("B is a liar") chain quickly.

**Shortcuts.**

- If A says "B is a liar", A and B are of opposite types.
- If A says "B tells the truth", A and B are of the same type.
- "I am a liar" can be said by no one.
- "Exactly k of us tell the truth" is a counting check: compare with the pattern.

**Traps.** Treating a liar's statement as meaningless; forgetting to recheck every statement once a pattern looks consistent.

**Worked example.** A: "B is a liar." B: "A and C are both liars." C: "A tells the truth." A and B are opposite types; C and A are the same. If A is truthful, B lies, so "A and C both liars" is false (correct, A is truthful), and C is truthful. Consistent: one liar.
`, [iim, R("Brilliant wiki: truth-tellers and liars", "https://brilliant.org/wiki/truth-tellers-and-liars/")]);
Card_("p3-truth-c1", "'B is a liar' said by A", "A and B are of opposite types.", DI.truth);

topic(DI.maxmin, "LR sets", "Max–min reasoning and number-based sets", "The largest or smallest possible value under constraints: distinct integers, medians, pigeonhole. CAT's number-based logic, 15 sets since 2018.", `
**Principle.** To push one quantity to its extreme, push everything else to the opposite extreme the rules allow.

**Distinct positive integers with a fixed total S.**

- Largest possible maximum: the others are 1, 2, …, n − 1, so max = S − n(n − 1)/2.
- Largest possible minimum: keep them consecutive, x, x + 1, …, x + n − 1, so x = ⌊(S − n(n − 1)/2)/n⌋.

**With a fixed median m.** Below m: 1, 2, …; above m (apart from the target): m + 1, m + 2, …; the target takes the rest.

**Pigeonhole.** N items in k boxes: some box has at least ⌈N/k⌉. The guaranteed minimum is the most even spread.

**Method.** Write the extreme case explicitly and check every constraint, then confirm you cannot go one further.

**Traps.** Ignoring 'distinct'; letting numbers above the median be smaller than it; rounding down in pigeonhole.

**Worked example.** 5 distinct positive integers average 20 (total 100): the largest can be 100 − (1 + 2 + 3 + 4) = 90.
`, [iim, brill("pigeonhole-principle-definition", "pigeonhole principle")]);
Card_("p3-dlmax-c1", "Maximise one of n distinct positives with sum S", "S − n(n − 1)/2.", DI.maxmin);

// ───────────────────────── GMAT Focus: Data Insights ─────────────────────────
const mba = R("mba.com: Data Insights section", "https://www.mba.com/exams/gmat-exam/about/exam-structure/data-insights", "Official format description");
topic(DI.ds, "Data insights", "GMAT Data Sufficiency", "Decide whether the statements give enough information, without solving. 20–40% of Data Insights.", `
**The five fixed answers.**

- A: statement (1) alone is sufficient, (2) alone is not.
- B: (2) alone is sufficient, (1) alone is not.
- C: together sufficient, neither alone.
- D: each alone is sufficient.
- E: not sufficient even together.

**AD / BCE method.** Check (1) alone. Sufficient → the answer is A or D; check (2) to choose. Not sufficient → B, C or E; check (2) alone, then together only if needed.

**Sufficiency means one answer.** For "what is x?": exactly one value. For a yes/no question: always yes or always no. A definite "no" is sufficient.

**How to test.** Pick numbers that satisfy the statement, trying to get two different answers: positive and negative, integer and fraction, zero, equal values.

**Traps.** Picking C when one statement already works; treating a definite "no" as insufficient; forgetting x² = 9 allows −3; letting statement (1) leak into your check of statement (2).

**Worked example.** What is x? (1) x² = 16. (2) x > 0. (1) alone: ±4, not sufficient. (2) alone: no. Together: x = 4. Answer C.
`, [mba, gmatClub]);
Card_("p3-ds-c1", "AD/BCE", "(1) sufficient → A or D; not → B, C or E.", DI.ds);
Card_("p3-ds-c2", "Yes/no DS", "Always yes or always no is sufficient; a definite 'no' counts.", DI.ds);

topic(DI.two, "Data insights", "GMAT Two-Part Analysis", "Two linked answers chosen from one list of options: all or nothing.", `
**Format.** A short problem, a table of options, and two columns (for example "price" and "units"). Pick one option per column; one option may be right for both. Both must be correct to score.

**Method.** Write the conditions as equations. Solve for one part, substitute to get the other, and check the pair against every condition.

**Kinds.** Quantitative (two unknowns from two conditions) and verbal-logical (a statement that strengthens one claim and weakens another).

**Traps.** Choosing each column independently so the pair fails one condition; assuming the two answers must differ.

**Worked example.** Revenue ₹12,000, profit ₹4,000, cost ₹20 a unit. Units × 20 = 8,000, so 400 units at ₹30.
`, [mba, gmatClub]);
Card_("p3-two-c1", "Two-part answers", "Solve together and check the pair in every condition.", DI.two);

topic(DI.table, "Data insights", "GMAT Table Analysis", "A sortable table and three true/false statements; every one must be right.", `
**Format.** A table of 4–25 rows you can sort by any column, and three statements, each marked true/false (or yes/no, consistent/inconsistent).

**Method.** For each statement, decide which column it is about and sort by it. Compute only what that statement needs: a share, a growth rate, a rank.

**Common computations.** Share = part / total; growth = (new − old) / old; per-unit = total / count; median = middle row after sorting.

**Traps.** Comparing totals when the statement is about growth or per-person figures; dividing growth by the new value; forgetting the all-or-nothing scoring and rushing the third statement.

**Worked example.** "The region with the highest sales also has the highest sales per staff member": sort by sales, note the top region, compute sales per staff for each, and compare.
`, [mba, gmatClub]);
Card_("p3-table-c1", "Table Analysis", "One statement at a time: sort by its column, compute only what it needs.", DI.table);

topic(DI.graph, "Data insights", "GMAT Graphics Interpretation", "Read a chart and complete statements from drop-down options.", `
**Format.** A bar, line, scatter or pie chart (or a Venn or flow diagram) and one or two sentences with drop-down blanks.

**Method.** Read the axes and units first. Pull the exact values the sentence needs, compute, and pick the closest option. Estimate before computing so a misread stands out.

**Common computations.** Percentage change (new − old)/old; share of a total; slope (rise over run) as a rate; reading the steepest segment of a line.

**Traps.** Dividing by the later value; reading from the wrong axis in a two-axis chart; treating a share of the largest category as a share of the total.

**Worked example.** Orders 240 in 2022 and 300 in 2024: growth (300 − 240)/240 = 25%.
`, [mba, gmatClub]);
Card_("p3-graph-c1", "Percentage change", "(new − old) / old, never over the new value.", DI.graph);

topic(DI.msr, "Data insights", "GMAT Multi-Source Reasoning", "Two or three tabs (emails, tables, memos) and questions that need information from more than one.", `
**Format.** Two or three tabs of text and tables, then about three questions, some yes/no in groups of three, some multiple choice.

**Method.** Read the question first, then go to the tab that holds the rule and the tab that holds the data. Apply the rule exactly in the order it is stated (thresholds before discounts, discounts before shipping).

**Traps.** Applying the wrong tier of a rule; mixing up "before discount" and "after discount" thresholds; using a figure from the wrong tab.

**Worked example.** Rule tab: 5% off orders of ₹7,000 or more; shipping ₹200 unless the order is ₹7,000 or more. Data tab: 27 units at ₹300 = ₹8,100. Pay 8,100 × 0.95 = ₹7,695, shipping free.
`, [mba, gmatClub]);
Card_("p3-msr-c1", "Multi-source", "Question first; rule tab, then data tab; apply rules in their stated order.", DI.msr);

// ───────────────────────── Items ─────────────────────────
const SRC = "Practice: generated for this bank (Dec 2026); answer recomputed in Python";
for (const g of [...QA_ITEMS, ...QB_ITEMS, ...LR_ITEMS, ...DI3_ITEMS] as Gen3[]) {
  Item({
    id: g.id, topic: g.topic, d: g.d, secs: g.secs, prompt: g.prompt,
    ...(g.options ? { options: g.options, ...(g.why ? { why: g.why } : {}) } : {}),
    answer: g.answer,
    ...(g.tol !== undefined && !g.options ? { tol: g.tol } : {}),
    explain: g.explain, fast: g.fast, trap: g.trap,
    ...(g.formula ? { formula: g.formula } : {}),
    ...(g.keepOrder ? { keepOrder: true } : {}),
    src: SRC,
    check: { py: g.py },
  });
}

// Critical reasoning: hand-written, judged by the rules in the notes (no script can check these).
const CR = "lr3-statement-conclusion";
/** The right test depends on what is asked: a conclusion must be forced, an assumption needed, an action sensible. */
const crTip = (p: string) =>
  /course of action|Courses of action/.test(p) ? { fast: "Ask of each action: does it tackle the stated problem, and is it practical and in proportion?", trap: "Accepting a drastic step because it would also end the problem." }
  : /^Events/.test(p) ? { fast: "Ask which event would normally bring about the other. Then try the reverse.", trap: "Taking the event listed first as the cause." }
  : /assumption/.test(p) ? { fast: "Deny each option. If the argument then falls apart, it was assumed.", trap: "Choosing something stronger than the argument needs, such as 'only' or 'always'." }
  : /most reasonable inference/.test(p) ? { fast: "Pick the option that needs the least added to the stated facts.", trap: "Choosing an option about people's motives or the future." }
  : { fast: "Ask of each option: does the statement force it, or is it only plausible?", trap: "Choosing what is true in the real world but not supported by the statement." };
const cr = (id: string, d: 1 | 2 | 3, prompt: string, options: string[], answer: number, why: (string | null)[], explain: string) =>
  Item({ id, topic: CR, d, secs: 60, prompt, options, answer, why, explain, ...crTip(prompt), src: "Practice: written for this bank in the style of Deloitte and bank OAs (Dec 2026)" });
cr("p3-cr-1", 1, "Statement: All the employees who joined this year completed the safety training.\n\nConclusion I: Employees who joined earlier did not complete the training.\nConclusion II: An employee who joined this year has completed the safety training.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 1, ["The statement says nothing about earlier joiners.", null, "I does not follow: earlier joiners are not mentioned.", "II follows directly: it restates the statement for one employee."], "II applies the 'all' statement to one member of the group. I talks about a group the statement never mentions.");
cr("p3-cr-2", 2, "Statement: The city's metro ridership doubled in the first month after fares were cut by 30%.\n\nWhich conclusion follows?", ["The fare cut was the only reason ridership rose.", "Ridership rose after the fare cut.", "Fares should be cut further.", "Buses lost half their riders."], 1, ["'Only reason' is too strong: other causes are possible.", null, "A recommendation does not follow from a single fact.", "Nothing is said about buses."], "Only the sequence of events is stated. Causation, recommendations and effects on buses go beyond it.");
cr("p3-cr-3", 2, "Statement: Several students fainted during the morning assembly because of the heat.\n\nCourses of action:\nI. The school should hold the assembly indoors or earlier during summer.\nII. The school should stop holding assemblies.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, [null, "Stopping assemblies altogether is drastic for a seasonal problem.", "II is disproportionate.", "I directly and practically addresses the cause."], "I tackles the heat directly and proportionately. II is a drastic response to a fixable problem.");
cr("p3-cr-4", 2, "Statement: A bank's loan defaults rose sharply in districts hit by floods last year.\n\nWhich is the most reasonable inference?", ["Floods reduced borrowers' ability to repay.", "The bank lends carelessly in every district.", "Borrowers in flooded districts are dishonest.", "The bank will close its branches in those districts."], 0, [null, "Nothing suggests a problem outside the flooded districts.", "Nothing in the statement concerns honesty.", "A future decision cannot be inferred."], "The defaults are tied to the flooded districts, so a flood-related fall in repayment capacity is the natural inference; the rest are unsupported.");
cr("p3-cr-5", 3, "Events:\n(A) The government raised the import duty on gold.\n(B) Gold smuggling cases at airports increased.\n\nWhich is true?", ["A is the cause and B is its effect.", "B is the cause and A is its effect.", "Both are effects of a common cause.", "Both are independent causes."], 0, [null, "A duty rise is not usually a response to smuggling; the usual direction is duty → smuggling.", "There is no third event linking them.", "They are clearly linked: a higher duty raises the reward for smuggling."], "Higher import duty raises the gap between legal and smuggled gold prices, which drives smuggling.");
cr("p3-cr-6", 2, "Statement: 'Use our app to track your spending; people who track spending save more.'\n\nWhich is an assumption in the statement?", ["Tracking spending helps people save.", "Everyone already saves enough.", "The app is free.", "Only this app can track spending."], 0, [null, "That would make the advertisement pointless.", "Price is not part of the argument.", "Too strong: the ad does not need exclusivity."], "Negate it: if tracking did not help saving, the ad's reasoning would fail. So it is assumed.");
cr("p3-cr-7", 1, "Statement: No laptop in the lab has the new software.\n\nConclusion: Some laptops in the lab have the new software.", ["Follows", "Does not follow", "Follows only if the lab has laptops", "Cannot be determined"], 1, ["It contradicts the statement.", null, "Even then, 'no laptop' rules it out.", "It can be determined: it contradicts the statement."], "'No laptop has it' directly contradicts 'some laptops have it'.");
cr("p3-cr-8", 3, "Statement: A firm checked every customer who had used its premium plan for a year. 80% of them renewed it.\n\nWhich conclusion follows?", ["Most premium customers who completed a year renewed.", "The premium plan is better than the basic plan.", "80% of all customers will renew next year.", "Customers who left were unhappy with the price."], 0, [null, "No comparison with the basic plan was made.", "The figure is about premium customers after a year, not all customers.", "Reasons for leaving are not given."], "Only the renewal share of one-year premium users is stated; 80% is 'most'.");
cr("p3-cr-9", 2, "Statement: The number of road accidents on a highway fell after speed cameras were installed.\n\nCourses of action:\nI. Install speed cameras on other highways with high accident rates.\nII. Remove the speed limits, since accidents have fallen.", ["Only I follows", "Only II follows", "Both follow", "Neither follows"], 0, [null, "That would undo the measure linked to the fall.", "II contradicts the evidence.", "I is a sensible extension of what worked."], "I extends a measure associated with fewer accidents; II reverses it.");
cr("p3-cr-10", 3, "Events:\n(A) Many farmers in the region switched from rice to millets.\n(B) The state announced a higher purchase price for millets.\n\nWhich is true?", ["A is the cause and B is its effect.", "B is the cause and A is its effect.", "Both are effects of a common cause.", "Both are independent causes."], 1, ["The state's price is not usually set in response to a switch; a better price prompts the switch.", null, "There is no third event mentioned.", "They are linked: price drives the crop choice."], "A higher guaranteed price makes millets more attractive, so farmers switch.");
cr("p3-cr-11", 2, "Statement: All managers in the firm are graduates. Some graduates in the firm are engineers.\n\nConclusion: Some managers are engineers.", ["Follows", "Does not follow", "Follows only if every graduate is a manager", "Follows if most graduates are engineers"], 1, ["The engineers among the graduates need not include any manager.", null, "Then it would follow, but nothing says every graduate is a manager.", "Even then, the engineers could all be non-managers."], "Managers ⊂ graduates, and engineers overlap graduates somewhere, possibly outside the managers.");
cr("p3-cr-12", 2, "Statement: The company's customer-support wait time rose from 2 to 9 minutes after half the support staff were moved to sales.\n\nWhich course of action follows?", ["Give support its staff back, or add self-service help for common questions", "Move the rest of the support staff to sales, since sales need them more", "Tell customers that long waiting times are normal in this industry", "Stop selling to new customers until the waiting time has fallen"], 0, [null, "This makes the wait even longer.", "This solves nothing for the customers.", "This is far too strong for a problem of staffing."], "The wait rose because staff were moved; restoring capacity or reducing demand on it addresses the cause directly.");

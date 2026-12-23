/** Kinds of quant question that had no question yet. Second methods count, simulate or search. */
import { F, Fr, calc, claims, num, pc, range, rs, sum, type Num } from "./lib.mts";
const plain = (x: Num) => String(F(x).v), frac = (x: Num) => `${F(x).n}/${F(x).d}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

calc({ id: "qa-pl-free-1", topic: "a2-profit-loss", arch: "pl-free", d: 2, secs: 70, p: { buy: 4, free: 1, off: 10 },
  prompt: (p) => `A shop runs the offer "buy ${p.buy}, get ${p.free} free" on notebooks. At the counter it takes another ${p.off}% off the bill. Meera takes exactly one full offer. What is her total discount on the list price of what she carries home?`,
  right: (p) => F(1).sub(F(p.buy).div(p.buy + p.free).mul(F(100 - p.off).div(100))).mul(100),
  alt: (p) => { const list = 50, worth = list * (p.buy + p.free), paid = F(list * p.buy).sub(F(list * p.buy * p.off).div(100)); return F(worth).sub(paid).mul(100).div(worth); },
  wrong: (p) => [[F(100 * p.free).div(p.buy + p.free).add(p.off), "You added 20% and 10%. The second discount applies only to the 80% that is still to be paid."], [F(1).sub(F(p.buy - p.free).div(p.buy).mul(F(100 - p.off).div(100))).mul(100), "You took the free one as 1 of 4. She carries home 5, so it is 1 of 5."], [F(100 * p.free).div(p.buy).add(p.off), "Two slips: the free one is 1 of 5, not 1 of 4, and discounts in a row don't add."]],
  show: (x) => pc(x), explain: () => "She pays for 4 of 5 notebooks, so she pays 80%. Then 10% off: 0.8 × 0.9 = 0.72. The discount is 28%.", fast: "Buy x, get y free means y ÷ (x + y) off.", trap: "Dividing the free items by the paid items." });

calc({ id: "qa-int-emi-1", topic: "a2-interest", arch: "int-emi", d: 3, secs: 120, p: { loan: 33000, r: 20, n: 2 },
  prompt: (p) => `Farhan borrows ₹${num(p.loan)} at ${p.r}% a year, compounded yearly. He repays it in ${p.n} equal instalments, at the end of the first and second year. How much is each instalment?`,
  right: (p) => { const q = F(100).div(100 + p.r); return F(p.loan).div(sum(range(1, p.n).map((k) => q.pow(k)))); },
  alt: (p) => { const left = (x: number) => { let b = F(p.loan); for (let i = 0; i < p.n; i++) b = b.mul(100 + p.r).div(100).sub(x); return b; }; let lo = 0, hi = p.loan * 2; while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (left(m).cmp(0) > 0) lo = m + 1; else hi = m; } return left(lo).cmp(0) === 0 ? F(lo) : F(-1); },
  wrong: (p) => [[F(p.loan).mul(F(100 + p.r).div(100).pow(2)).div(2), "You let the whole loan grow for two years. After the first instalment he owes less, so less interest is added."], [F(p.loan).mul(100 + p.r).div(200), "This has one year of interest only. In the second year he still owes money."], [F(p.loan).mul(100 + 2 * p.r).div(200), "This is simple interest on the full loan for both years."]],
  show: rs, explain: () => "Call the instalment x. After one year he owes 39,600 − x. After the second year 1.2 × (39,600 − x) = x, so 47,520 = 2.2x and x = 21,600. Check: 39,600 − 21,600 = 18,000, and 18,000 × 1.2 = 21,600.", fast: "Loan = x ÷ 1.2 + x ÷ 1.44.", trap: "Charging interest on money that is already paid back." });

calc({ id: "qa-rat-vary-1", topic: "a2-ratio-partnership", arch: "rat-vary", d: 2, secs: 90, p: { v0: 10, f0: 2, km: 300, v: 20 },
  prompt: (p) => `The fuel a boat burns per hour is proportional to the cube of its speed. At ${p.v0} km/h it burns ${p.f0} litres an hour. How much fuel does it need for a trip of ${p.km} km at ${p.v} km/h?`,
  right: (p) => F(p.f0).mul(F(p.v).div(p.v0).pow(3)).mul(F(p.km).div(p.v)),
  alt: (p) => { const k = F(p.f0).div(p.v0 ** 3); return k.mul(p.v ** 2).mul(p.km); },
  wrong: (p) => [[F(p.f0).mul(F(p.v).div(p.v0).pow(3)).mul(F(p.km).div(p.v0)), "The fuel per hour is right, but you used the time of the slow trip. At 20 km/h it takes 15 hours."], [F(p.f0).mul(F(p.v).div(p.v0).pow(2)).mul(F(p.km).div(p.v)), "You used the square of the speed. The text says cube: 2 × 2 × 2 = 8 times as much per hour."], [F(p.f0).mul(F(p.v).div(p.v0)).mul(F(p.km).div(p.v)), "You doubled the fuel per hour. It grows with the cube, so 8 times."]],
  show: (x) => `${num(x)} litres`, explain: () => "The speed doubles, so the fuel per hour is 8 times as much: 16 litres. The trip takes 300 ÷ 20 = 15 hours. 16 × 15 = 240 litres.", fast: "Per hour: speed cubed. Per km: speed squared. The slow trip needs 60 litres, so 60 × 4 = 240." });
calc({ id: "qa-rat-vary-2", topic: "a2-ratio-partnership", arch: "rat-vary", d: 3, secs: 110, p: { n1: 40, c1: 26000, n2: 70, c2: 38000, cap: 450 },
  prompt: (p) => `The cost of a dinner has a fixed part and a part that is proportional to the number of guests. It costs ₹${num(p.c1)} for ${p.n1} guests and ₹${num(p.c2)} for ${p.n2} guests. What is the smallest number of guests for which the cost per guest is at most ₹${p.cap}?`,
  right: (p) => { const m = F(p.c2 - p.c1).div(p.n2 - p.n1), c = F(p.c1).sub(m.mul(p.n1)); return c.div(F(p.cap).sub(m)).ceil(); },
  alt: (p) => { for (let n = 1; ; n++) { const cost = p.c1 + ((p.c2 - p.c1) * (n - p.n1)) / (p.n2 - p.n1); if (cost <= p.cap * n + 1e-9) return F(n); } },
  wrong: (p) => [[F(p.c2).div(p.cap).ceil(), "You kept the cost at ₹38,000. It rises with every guest."], [F(p.c1).div(p.cap).ceil(), "You kept the cost at ₹26,000. It rises with every guest."], [F(10000).div(400), "You divided the fixed part by the cost per extra guest. Compare it with what is left of ₹450 after that cost, ₹50."]],
  show: num, explain: () => "30 more guests cost ₹12,000 more, so each guest adds ₹400. The fixed part is 26,000 − 40 × 400 = ₹10,000. Per guest the cost is 400 + 10,000 ÷ n. It is at most 450 when 10,000 ÷ n ≤ 50, so n ≥ 200.", trap: "\"A fixed part plus a proportional part\" is not proportional: doubling the guests doesn't double the cost." });

calc({ id: "qa-avg-err-1", topic: "a2-averages", arch: "avg-error", d: 1, secs: 50, p: { n: 25, m: 42, good: 63, bad: 38 },
  prompt: (p) => `The average of ${p.n} test scores was worked out as ${p.m}. Later it turned out that one score of ${p.good} had been typed as ${p.bad}. What is the correct average?`,
  right: (p) => F(p.m).add(F(p.good - p.bad).div(p.n)), alt: (p) => F(p.n * p.m - p.bad + p.good).div(p.n),
  wrong: (p) => [[F(p.m).sub(F(p.good - p.bad).div(p.n)), "You moved it the wrong way. The true score is higher, so the average goes up."], [F(p.m + p.good - p.bad), "The total rises by 25, not the average. Divide the difference by the 25 scores."], [F(p.n * p.m + p.good).div(p.n), "You added 63 and forgot to take the wrong 38 out."]],
  show: num, explain: () => "The total is 63 − 38 = 25 too low. Spread over 25 scores, that is 1 each. Correct average: 43.", fast: "New average = old average + (right − wrong) ÷ n." });

const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
calc({ id: "qa-cal-rep-1", topic: "a2-clocks-calendars", arch: "cal-repeat", d: 2, secs: 90, p: { y: 2026 },
  prompt: (p) => `Rohan keeps his wall calendar for ${p.y}. In which year can he next use it, with every date on the right weekday?`,
  right: (p) => { let y = p.y, s = 0; do { s += leap(y) ? 2 : 1; y++; } while (s % 7 || leap(y) !== leap(p.y)); return F(y); },
  alt: (p) => { const day = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).getUTCDay(); for (let y = p.y + 1; ; y++) if (day(y, 0, 1) === day(p.y, 0, 1) && day(y, 11, 31) === day(p.y, 11, 31)) return F(y); },
  wrong: () => [[F(2032), "2032 begins on the same weekday, but it is a leap year. From 29 February on, the days are wrong."], [F(2033), "You moved one weekday a year for 7 years. The leap years 2028 and 2032 move two."], [F(2054), "After 28 years a calendar does fit again, but 2037 comes first."]],
  show: plain, explain: () => "1 January moves on by 1 weekday after a normal year and by 2 after a leap year. Add up from 2026: 1 (2027), 2 (2028), 4 (2029), 5, 6, 7 (2032), 9 (2033), 10, 11, 12, 14 (2037). 7 is reached in 2032, but that is a leap year. 14 is reached in 2037, a normal year like 2026.", trap: "Checking only 1 January. The year must also be of the same kind, leap or not." });

calc({ id: "qa-num-div-1", topic: "a2-divisibility-hcf-lcm", arch: "num-divis", d: 1, secs: 45, p: { m: 9 },
  prompt: (p) => `One digit of the number 52?4 can't be read. The number is divisible by ${p.m}. What is the missing digit?`,
  right: (p) => F((p.m - ((5 + 2 + 4) % p.m)) % p.m), alt: (p) => { const r = range(0, 9).filter((x) => (5204 + 10 * x) % p.m === 0); return r.length === 1 ? F(r[0]) : F(-1); },
  wrong: () => [[F(4), "The digits then add up to 15. That is enough for 3, not for 9."], [F(1), "The digits then add up to 12, which 9 doesn't divide. This digit makes the number divisible by 11."], [F(2), "The digits then add up to 13. You took 11 − 9; you need what is missing up to 18."]],
  show: num, explain: () => "The digits add up to 5 + 2 + 4 = 11 without the missing one. The next multiple of 9 is 18, so the digit is 7. Check: 5274 = 9 × 586." });
calc({ id: "qa-num-div-2", topic: "a2-divisibility-hcf-lcm", arch: "num-divis", d: 2, secs: 90, p: { m: 72 },
  prompt: (p) => `The five-digit number $5a13b$ is divisible by ${p.m}. What is the digit $a$?`,
  right: () => { const b = range(0, 9).find((x) => (130 + x) % 8 === 0)!; return F(range(0, 9).find((a) => (5 + a + 1 + 3 + b) % 9 === 0)!); },
  alt: (p) => { const r = new Set<number>(); for (let n = 50130; n < 60000; n++) if (Math.floor(n / 10) % 100 === 13 && n % p.m === 0) r.add(Math.floor(n / 1000) % 10); return r.size === 1 ? F([...r][0]) : F(-1); },
  wrong: () => [[F(6), "This is $b$. The question asks for $a$."], [F(7), "You tested the last two digits, which only shows divisibility by 4, and took $b$ = 2. For 8, test the last three: 132 ÷ 8 is not whole."], [F(0), "You left $b$ out of the sum of digits."]],
  show: num, explain: () => "72 = 8 × 9. For 8, the last three digits 13$b$ must be divisible by 8, so 136 and $b$ = 6. For 9, the sum 5 + $a$ + 1 + 3 + 6 = 15 + $a$ must be a multiple of 9, so $a$ = 3. Check: 53136 = 72 × 738.", trap: "Splitting 72 into 6 × 12. The factors must have nothing in common." });
calc({ id: "qa-num-crt-1", topic: "a2-remainders", arch: "num-crt", d: 3, secs: 110, p: { a: 7, r: 3, b: 11, s: 5, lim: 200 },
  prompt: (p) => `A farmer has fewer than ${p.lim} eggs. Packed in boxes of ${p.a}, ${p.r} eggs are left over. Packed in boxes of ${p.b}, ${p.s} are left over. What is the largest number of eggs the farmer can have?`,
  right: (p) => { let x = p.s; while (x % p.a !== p.r) x += p.b; while (x + p.a * p.b < p.lim) x += p.a * p.b; return F(x); },
  alt: (p) => F(range(0, p.lim - 1).filter((n) => n % p.a === p.r && n % p.b === p.s).pop()!),
  wrong: () => [[F(38), "This is the smallest number that fits. Adding 77 keeps both remainders."], [F(162), "You added the remainders to 154. 162 leaves 1 with 7 and 8 with 11."], [F(150), "You took 4 from 154. That works only if both packings are 4 eggs short of a full box. With 11 it is 6."]],
  show: num, explain: () => "List the numbers that leave 5 with 11: 5, 16, 27, 38. The first one that leaves 3 with 7 is 38. The pattern repeats every 7 × 11 = 77: 38, 115, 192. The next one is over 200.", fast: "Step through the list of the larger divisor and test the smaller one." });

const inBase = (s: string, b: number) => ([...s].some((c) => +c >= b) ? NaN : [...s].reduce((v, c) => v * b + +c, 0));
calc({ id: "qa-base-find-1", topic: "q3-base-systems", arch: "base-find", d: 2, secs: 75, p: { x: 13, k: 4, y: 55 },
  prompt: (p) => `In a certain number base, ${p.x} × ${p.k} = ${p.y}. Which base is it?`,
  right: (p) => F(p.k * (p.x % 10) - (p.y % 10)).div(Math.floor(p.y / 10) - p.k * Math.floor(p.x / 10)),
  alt: (p) => { const r = range(2, 36).filter((b) => inBase(String(p.x), b) * p.k === inBase(String(p.y), b)); return r.length === 1 ? F(r[0]) : F(-1); },
  wrong: () => [[F(6), "6 is the smallest base that has the digit 5. But there 13 is 9, and 9 × 4 = 36 is written 100."], [F(8), "In base 8, 13 is 11, and 11 × 4 = 44 is written 54."], [F(10), "In base 10, 13 × 4 = 52."]],
  show: num, explain: () => "In base b, 13 is b + 3 and 55 is 5b + 5. So 4(b + 3) = 5b + 5, which gives b = 7. Check: 13 is 10, 10 × 4 = 40, and 40 = 5 × 7 + 5." });
calc({ id: "qa-base-find-2", topic: "q3-base-systems", arch: "base-find", d: 3, secs: 120, p: { x: 152, y: 97, k: 3 },
  prompt: (p) => `A number is written ${p.x} in base $b$ and ${p.y} in base $b + ${p.k}$. What is the number in base ten?`,
  right: (p) => { for (let b = 6; ; b++) if (b * b + 5 * b + 2 === 9 * (b + p.k) + 7) return F(b * b + 5 * b + 2); },
  alt: (p) => { const r = range(100, 999).filter((n) => range(2, 32).some((b) => n.toString(b) === String(p.x) && n.toString(b + p.k) === String(p.y))); return r.length === 1 ? F(r[0]) : F(-1); },
  wrong: () => [[F(8), "This is the base $b$, not the number."], [F(97), "97 is how the number looks in base 11. There it means 9 × 11 + 7."], [F(86), "This is 152 read in base 7. In base 10, 86 is written 86, not 97."]],
  show: num, explain: () => "$b^2 + 5b + 2 = 9(b + 3) + 7$, so $b^2 - 4b - 32 = 0$ and $(b - 8)(b + 4) = 0$. The base is 8, and the number is 64 + 40 + 2 = 106. Check in base 11: 9 × 11 + 7 = 106." });
calc({ id: "qa-base-dig-1", topic: "q3-base-systems", arch: "base-digits", d: 2, secs: 60, p: { b: 3, k: 4 },
  prompt: (p) => `How many positive whole numbers are written with exactly ${p.k} digits in base ${p.b}?`,
  right: (p) => F(p.b ** p.k - p.b ** (p.k - 1)), alt: (p) => F(range(1, 500).filter((n) => n.toString(p.b).length === p.k).length),
  wrong: (p) => [[F(p.b ** p.k), "This lets the first digit be 0. Then the number has fewer digits."], [F(p.b ** p.k - 1), "This counts all numbers with up to 4 digits."], [F(p.b ** (p.k - 1)), "This is one choice for the first digit. It can be 1 or 2."]],
  show: num, explain: () => "The first digit is 1 or 2, the other three are 0, 1 or 2: 2 × 3 × 3 × 3 = 54. They run from 27 to 80." });

calc({ id: "qa-dio-coin-1", topic: "q3-integer-solutions", arch: "dio-coins", d: 2, secs: 100, p: { t: 40, c: [2, 5, 10] },
  prompt: (p) => `In how many ways can you pay exactly ₹${p.t} with coins of ₹${p.c[0]}, ₹${p.c[1]} and ₹${p.c[2]}? You have plenty of each, and you don't have to use every kind.`,
  right: (p) => F(range(0, p.t / 10).reduce((s, c) => s + Math.floor((p.t - 10 * c) / 10) + 1, 0)),
  alt: (p) => { const w = Array(p.t + 1).fill(0); w[0] = 1; for (const c of p.c) for (let i = c; i <= p.t; i++) w[i] += w[i - c]; return F(w[p.t]); },
  wrong: () => [[F(25), "You allowed an odd number of ₹5 coins. Then an odd amount is left, which ₹2 coins can't make."], [F(14), "You left out four ₹10 coins and nothing else."], [F(3), "This counts only the ways that use all three kinds."]],
  show: num, explain: () => "Fix the ₹10 coins. The rest is a multiple of 10, and the number of ₹5 coins must be even, so think in pairs of ₹5 worth ₹10. No ₹10 coin: 40 left, 0 to 4 pairs, 5 ways. One: 4 ways. Two: 3. Three: 2. Four: 1. Total: 15.", fast: "Fix the largest coin first and count what is left." });
calc({ id: "qa-dio-sq-1", topic: "q3-integer-solutions", arch: "dio-square", d: 3, secs: 100, p: { n: 96 },
  prompt: (p) => `How many pairs of positive whole numbers $(x, y)$ satisfy $x^2 - y^2 = ${p.n}$?`,
  right: (p) => F(range(1, p.n).filter((a) => p.n % a === 0 && a < p.n / a && (a + p.n / a) % 2 === 0).length),
  alt: (p) => { let c = 0; for (let x = 1; x <= p.n; x++) for (let y = 1; y < x; y++) if (x * x - y * y === p.n) c++; return F(c); },
  wrong: () => [[F(6), "96 has 6 factor pairs, but 1 × 96 and 3 × 32 have one odd and one even factor. Then $x$ is not whole."], [F(8), "You counted each pair twice. $x - y$ must be the smaller factor."], [F(12), "This is the number of divisors of 96."]],
  show: num, explain: () => "$(x - y)(x + y) = 96$. Both factors are odd or both are even, because they differ by $2y$. That leaves 2 × 48, 4 × 24, 6 × 16 and 8 × 12, which give (25, 23), (14, 10), (11, 5) and (10, 2). So 4.", trap: "Factor pairs of mixed parity give halves." });

calc({ id: "qa-eq-uni-1", topic: "a2-linear-equations", arch: "eq-unique", d: 2, secs: 70, p: { a: 2, b: 3, c: 7, d: 6, e: 15 },
  prompt: (p) => `For which value of $k$ do the equations $${p.a}x + ${p.b}y = ${p.c}$ and $${p.d}x + ky = ${p.e}$ have no solution?`,
  right: (p) => F(p.d).div(p.a).mul(p.b), alt: (p) => { const r = range(-60, 60).filter((k) => p.a * k - p.b * p.d === 0 && p.a * p.e - p.c * p.d !== 0); return r.length === 1 ? F(r[0]) : F(-99); },
  wrong: (p) => [[F(-p.a * p.d).div(p.b), "This makes the lines meet at a right angle. They still meet once."], [F(p.d * p.a).div(p.b), "You set 2 : 3 = $k$ : 6. In the second equation the 6 belongs to $x$ and $k$ belongs to $y$."], [F(p.b * p.e).div(p.c), "You matched $y$ with the constants. For parallel lines, $x$ and $y$ must have the same ratio."]],
  show: num, explain: () => "The lines are parallel when the $x$ and $y$ numbers have the same ratio: 6 ÷ 2 = 3, so $k$ = 9. The first equation times 3 is $6x + 9y = 21$. That contradicts 15, so there is no solution.", trap: "Check the constants too. With 21 instead of 15 there would be endless solutions." });
calc({ id: "qa-eq-uni-2", topic: "a2-linear-equations", arch: "eq-unique", d: 3, secs: 90, p: { a: 4, b: 8, c: 9, d: 12 },
  prompt: (p) => `For which values of $k$ do $kx + ${p.a}y = ${p.b}$ and $${p.c}x + ky = ${p.d}$ have infinitely many solutions?`,
  right: (p) => { const s = [-6, 6].filter((k) => k * k === p.a * p.c && k * p.d === p.b * p.c); return s.length === 1 ? `only ${s[0]}` : "6 and −6"; },
  alt: (p) => { const s = range(-100, 100).filter((k) => k * k - p.a * p.c === 0 && k * p.d - p.b * p.c === 0 && p.a * p.d - p.b * k === 0); return s.map((x) => `only ${x}`).join(); },
  wrong: () => [["6 and −6", "Both make the lines parallel. With −6 the constants don't fit, so the lines never meet."], ["only −6", "Here the lines are parallel and different, so there is no solution."], ["no value", "Try 6: both equations then say $3x + 2y = 4$."]],
  explain: () => "Parallel lines need $k/9 = 4/k$, so $k^2 = 36$ and $k = 6$ or $-6$. For the same line the constants must have that ratio too: 8 ÷ 12 = 2/3, and 6 ÷ 9 = 2/3 fits, −6 ÷ 9 doesn't. So only 6.", trap: "Stopping at $k^2 = 36$." });
calc({ id: "qa-eq-com-1", topic: "a2-quadratics", arch: "eq-common", d: 3, secs: 120, p: { a: 5, b: 2, c: 6 },
  prompt: (p) => `The equations $x^2 + ${p.a}x + p = 0$ and $x^2 - ${p.b}x - ${p.c}p = 0$ share a root, and $p$ is not 0. What is $p$?`,
  right: (p) => { const t = F(1 + p.c).div(p.a + p.b); return F(p.a).mul(t).sub(1).div(t.mul(t)); },
  alt: (p) => { const ok = range(-300, 300).filter((q) => q !== 0 && [1, -1].some((s) => { const D = p.a * p.a - 4 * q; if (D < 0) return false; const x = (-p.a + s * Math.sqrt(D)) / 2; return Math.abs(x * x - p.b * x - p.c * q) < 1e-7; })); return ok.length === 1 ? F(ok[0]) : F(-999); },
  wrong: () => [[F(-4), "This is the shared root. The question asks for $p$."], [F(5), "You lost the last $+p$ when you put $x = -p$ into the first equation."], [F(6), "A sign slipped: with $x = -p$ the first equation is $p^2 - 5p + p = 0$."]],
  show: num, explain: () => "At the shared root both are 0, so subtract them: $7x + 7p = 0$ and $x = -p$. Put it into the first: $p^2 - 5p + p = 0$, so $p(p - 4) = 0$ and $p = 4$. Check with $x = -4$: 16 − 20 + 4 = 0 and 16 + 8 − 24 = 0.", fast: "Subtract the equations first. The $x^2$ disappears." });

const lg = (b: number, x: number) => Math.log(x) / Math.log(b);
calc({ id: "qa-log-1", topic: "a2-logs-indices-surds", arch: "log-solve", d: 2, secs: 80, p: { b: 2, m: 1, n: 5, r: 4 },
  prompt: (p) => `Solve $\\log_${p.b}(x - ${p.m}) + \\log_${p.b}(x + ${p.n}) = ${p.r}$.`,
  right: () => "$x = 3$", alt: (p) => range(-50, 50).filter((x) => x > p.m && x > -p.n && Math.abs(lg(p.b, x - p.m) + lg(p.b, x + p.n) - p.r) < 1e-9).map((x) => `$x = ${x}$`).join(" or "),
  wrong: () => [["$x = 3$ or $x = -7$", "$-7$ solves the quadratic, but then both logs are taken of negative numbers."], ["$x = 6$", "You added the brackets. A sum of logs is the log of the product."], ["$x = -7$", "Both logs are then taken of negative numbers."]],
  explain: () => "$(x - 1)(x + 5) = 2^4 = 16$, so $x^2 + 4x - 21 = 0$ and $x = 3$ or $x = -7$. The logs need $x > 1$, so $x = 3$. Check: $\\log_2 2 + \\log_2 8 = 1 + 3 = 4$.", trap: "Not testing the roots in the first equation." });
calc({ id: "qa-log-2", topic: "a2-logs-indices-surds", arch: "log-solve", d: 3, secs: 110, p: { a: 6, b: 3, c: 1 },
  prompt: (p) => `Solve $\\log_2(x^2 - ${p.a}x) = ${p.b} + \\log_2(${p.c} - x)$.`,
  right: () => "$x = -4$", alt: (p) => range(-100, 100).filter((x) => x * x - p.a * x > 0 && p.c - x > 0 && Math.abs(lg(2, x * x - p.a * x) - p.b - lg(2, p.c - x)) < 1e-9).map((x) => `$x = ${x}$`).join(" or "),
  wrong: () => [["$x = 2$", "Then $1 - x = -1$, and its log doesn't exist."], ["$x = -4$ or $x = 2$", "Both solve the quadratic. For $x = 2$ the logs don't exist."], ["no solution", "You threw out $-4$ because it is negative. What counts is what stands inside the logs: 40 and 5."]],
  explain: () => "$3 = \\log_2 8$, so $x^2 - 6x = 8(1 - x)$, which gives $x^2 + 2x - 8 = 0$ and $x = 2$ or $x = -4$. Inside the logs, $x = 2$ gives −8 and −1, not allowed. $x = -4$ gives 40 and 5, and $40 = 8 × 5$.", trap: "Throwing out a negative $x$ without looking. Test the inside of each log, not $x$." });
{ const P = [[2, 50], [3, 30], [5, 20], [10, 15]], t = (q: number[]) => `$${q[0]}^{${q[1]}}$`;
  calc({ id: "qa-idx-1", topic: "a2-logs-indices-surds", arch: "idx-compare", d: 2, secs: 70, p: { P },
    prompt: (p) => `Which number is the largest: ${p.P.map(t).join(", ")}?`,
    right: (p) => t([...p.P].sort((a, b) => b[1] * Math.log(b[0]) - a[1] * Math.log(a[0]))[0]), alt: (p) => t([...p.P].sort((a, b) => (BigInt(b[0]) ** BigInt(b[1]) > BigInt(a[0]) ** BigInt(a[1]) ? 1 : -1))[0]),
    wrong: () => [[t([10, 15]), "$10^{15} = 1000^5$ and $2^{50} = 1024^5$. It is close, but 1024 is more."], [t([3, 30]), "$3^{30} = 27^{10}$ and $2^{50} = 32^{10}$."], [t([5, 20]), "$5^{20} = 25^{10}$, the smallest of the four."]],
    explain: () => "Give them the same exponent. $2^{50} = 32^{10}$, $3^{30} = 27^{10}$, $5^{20} = 25^{10}$. Against $10^{15}$ use the exponent 5: $2^{50} = 1024^5$ and $10^{15} = 1000^5$. So $2^{50}$ is the largest.", fast: "$2^{10}$ is a little more than $10^3$." }); }

const both = (a: number, s: number, amax: number, b: number, t: number, bmax: number) => { const B = new Set(range(b, bmax, t)); return range(a, amax, s).filter((x) => B.has(x)); };
calc({ id: "qa-seq-com-1", topic: "a2-progressions", arch: "seq-common", d: 2, secs: 90, p: { a: [5, 9, 13], b: [3, 10, 17], lim: 500 },
  prompt: (p) => `One sequence is ${p.a.join(", ")}, ... and another is ${p.b.join(", ")}, ... How many numbers up to ${p.lim} are in both?`,
  right: (p) => { const s = p.a[1] - p.a[0], t = p.b[1] - p.b[0], st = (s * t) / gcd(s, t); let f = p.b[0]; while (f < p.a[0] || (f - p.a[0]) % s) f += t; return F(Math.floor((p.lim - f) / st) + 1); },
  alt: (p) => F(both(p.a[0], 4, p.lim, p.b[0], 7, p.lim).length),
  wrong: () => [[F(17), "You counted the steps of 28 and forgot the first number, 17."], [F(44), "You used 4 + 7 = 11 as the step. Shared numbers come every 28, the least common multiple."], [F(72), "This is how many numbers up to 500 are in the second sequence."]],
  show: num, explain: () => "The first shared number is 17. From there both sequences meet every lcm(4, 7) = 28. (500 − 17) ÷ 28 = 17.25, so there are 17 more: 18 in all, the last one 493.", fast: "Find the first shared number, step by the lcm, count both ends." });
calc({ id: "qa-seq-com-2", topic: "a2-progressions", arch: "seq-common", d: 3, secs: 120, p: { a: [7, 13, 19], na: 50, b: [4, 13, 22], nb: 40 },
  prompt: (p) => `Sequence A starts ${p.a.join(", ")} and has ${p.na} terms. Sequence B starts ${p.b.join(", ")} and has ${p.nb} terms. Each goes up in equal steps. How many numbers are in both?`,
  right: (p) => { const s = 6, t = 9, st = (s * t) / gcd(s, t), end = Math.min(p.a[0] + s * (p.na - 1), p.b[0] + t * (p.nb - 1)); return F(Math.floor((end - 13) / st) + 1); },
  alt: (p) => F(both(7, 6, 7 + 6 * (p.na - 1), 4, 9, 4 + 9 * (p.nb - 1)).length),
  wrong: () => [[F(6), "You used 6 × 9 = 54 as the step. The least common multiple of 6 and 9 is 18."], [F(16), "You counted the steps and forgot the first shared number, 13."], [F(20), "You went on to 355, the end of B. A stops at 301."]],
  show: num, explain: () => "A ends at 7 + 49 × 6 = 301, B at 4 + 39 × 9 = 355, so shared numbers stop by 301. The first is 13, and they come every lcm(6, 9) = 18. (301 − 13) ÷ 18 = 16, so 16 more: 17 in all.", trap: "The list that ends first sets the limit." });

calc({ id: "qa-geo-sh-1", topic: "a2-circles-polygons", arch: "geo-shaded", d: 2, secs: 80, p: { w: 20, h: 12 },
  prompt: (p) => `A card measures ${p.w} cm by ${p.h} cm. From each of its two short sides a semicircle is cut out, with the whole side as its diameter. What area is left, in cm²?`,
  right: (p) => F(p.h * p.h).div(4), alt: (p) => { let cut = 0; const n = 200000; for (let i = 0; i < n; i++) { const y = ((i + 0.5) / n) * p.h - p.h / 2; cut += (2 * Math.sqrt(p.h * p.h / 4 - y * y) * p.h) / n; } return F(Math.round((cut / Math.PI) * 1000) / 1000); },
  wrong: () => [[F(18), "You took away one semicircle. There are two."], [F(12), "You took away the circumference. Use πr²."], [F(72), "You took away two full circles. The two halves make one."]],
  show: (x) => `$240 - ${num(x)}\\pi$`, explain: () => "The two semicircles make one full circle with radius 6, so 36π. The card has 20 × 12 = 240. Left: 240 − 36π, about 127 cm². They don't overlap, because 6 + 6 is less than 20." });
{ const area = (r: number) => { let c = 0; const n = 1500; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = ((i + 0.5) / n) * r, y = ((j + 0.5) / n) * r; if (x * x + y * y < r * r && (x - r / 2) ** 2 + y * y > r * r / 4 && x * x + (y - r / 2) ** 2 > r * r / 4) c++; } return (c / n / n) * r * r; };
  const opt: [string, number][] = [["$18\\pi - 36$", 18 * Math.PI - 36], ["$0$", 0], ["$9\\pi - 18$", 9 * Math.PI - 18], ["$36\\pi - 72$", 36 * Math.PI - 72]];
  calc({ id: "qa-geo-sh-2", topic: "a2-circles-polygons", arch: "geo-shaded", d: 3, secs: 130, p: { r: 12 },
    prompt: (p) => `A quarter circle has radius ${p.r} cm. Inside it, a semicircle is drawn on each of the two straight edges, with the whole edge as its diameter. What area of the quarter circle, in cm², lies in neither semicircle?`,
    right: (p) => { const q = p.r * p.r / 4, semi = p.r * p.r / 8, lensPi = semi / 1, lens = p.r * p.r / 4; return `$${q - 2 * semi + lensPi}\\pi - ${lens}$`; },
    alt: (p) => { const a = area(p.r); return opt.sort((x, y) => Math.abs(x[1] - a) - Math.abs(y[1] - a))[0][0]; },
    wrong: () => [["$0$", "The two semicircles together have the area of the quarter, but they overlap. What is counted twice there is missing elsewhere."], ["$9\\pi - 18$", "This is half of the overlap, one of its two segments."], ["$36\\pi - 72$", "This is the piece between the arc of the quarter circle and its chord."]],
    explain: () => "The quarter has 36π. Each semicircle has radius 6 and area 18π, so together 36π, the same as the quarter. So the part outside both is as large as their overlap. The overlap is two segments of a circle with radius 6 and a right angle: 2 × (9π − 18) = 18π − 36, about 20.5 cm².", fast: "If the pieces add up to the whole, area left out = area counted twice." }); }

calc({ id: "qa-men-mel-1", topic: "a2-mensuration", arch: "men-melt", d: 1, secs: 60, p: { R: 4, H: 9, r: 3, h: 4 },
  prompt: (p) => `A solid metal cylinder with radius ${p.R} cm and height ${p.H} cm is melted and made into cones with radius ${p.r} cm and height ${p.h} cm. No metal is lost. How many cones are there?`,
  right: (p) => F(p.R ** 2 * p.H).div(F(p.r ** 2 * p.h).div(3)), alt: (p) => { const V = Math.PI * p.R ** 2 * p.H; let c = 0; const n = 100000; for (let i = 0; i < n; i++) c += Math.PI * (p.r * (1 - (i + 0.5) / n)) ** 2 * (p.h / n); return F(Math.round((V / c) * 1000) / 1000); },
  wrong: (p) => [[F(p.R ** 2 * p.H).div(p.r ** 2 * p.h), "You treated the cones as cylinders. A cone has a third of that volume."], [F(p.R * p.H * 3).div(p.r * p.h), "You forgot to square the radii."], [F(p.R ** 2 * p.H * 9).div(p.r ** 2 * p.h), "You used the one third twice."]],
  show: num, explain: () => "Cylinder: π × 16 × 9 = 144π. Cone: π × 9 × 4 ÷ 3 = 12π. 144 ÷ 12 = 12 cones. Leave π in, it cancels." });
calc({ id: "qa-men-mel-2", topic: "a2-mensuration", arch: "men-melt", d: 2, secs: 90, p: { R: 6, r: 0.2 },
  prompt: (p) => `A solid copper ball with radius ${p.R} cm is drawn into a round wire with radius ${p.r} cm. How long is the wire, in metres?`,
  right: (p) => F(4 * p.R ** 3).div(3).div(F(p.r).mul(p.r)).div(100), alt: (p) => { let v = 0; const n = 100000; for (let i = 0; i < n; i++) { const z = -p.R + ((i + 0.5) / n) * 2 * p.R; v += (p.R * p.R - z * z) * (2 * p.R / n); } return F(Math.round((v / (p.r * p.r) / 100) * 1000) / 1000); },
  wrong: (p) => [[F(p.R ** 3).div(F(p.r).mul(p.r)).div(100), "You left out 4/3 in the volume of the ball."], [F(4 * p.R ** 3).div(3).div(F(p.r).mul(p.r)).div(10), "One metre has 100 cm, not 10."], [F(4 * p.R ** 3).div(3).div(F(2 * p.r).mul(2 * p.r)).div(100), "You used the diameter of the wire as its radius."]],
  show: (x) => `${num(x)} m`, explain: () => "Ball: 4/3 × π × 216 = 288π cm³. The wire is a cylinder: π × 0.04 × length. Length = 288 ÷ 0.04 = 7,200 cm = 72 m." });
calc({ id: "qa-men-fru-1", topic: "a2-mensuration", arch: "men-frustum", d: 3, secs: 90, p: { H: 12, k: 4 },
  prompt: (p) => `A solid cone is ${p.H} cm high. It is cut parallel to its base, ${p.k} cm above the base. What fraction of the cone's volume is in the lower piece?`,
  right: (p) => F(1).sub(F(p.H - p.k).div(p.H).pow(3)), alt: (p) => { const R = F(p.H), r = F(p.H - p.k); return R.mul(R).add(R.mul(r)).add(r.mul(r)).mul(p.k).div(R.pow(2).mul(p.H)); },
  wrong: (p) => [[F(p.H - p.k).div(p.H).pow(3), "This is the small cone on top."], [F(1).sub(F(p.H - p.k).div(p.H).pow(2)), "You squared the ratio. Areas go with the square, volumes with the cube."], [F(p.k).div(p.H), "This would be right for a cylinder. A cone is wider at the bottom."]],
  show: frac, explain: () => "The piece on top is a cone 8 cm high, the whole cone on a scale of 8/12 = 2/3. Its volume is (2/3)³ = 8/27 of the whole. The lower piece has 1 − 8/27 = 19/27, about 70%.", fast: "Take the small cone away from the big one. You don't need the frustum formula." });
calc({ id: "qa-co-reg-1", topic: "a2-coordinate-geometry", arch: "co-region", d: 2, secs: 90, p: { a: 3, b: 4, c: 24, m: 4 },
  prompt: (p) => `What is the area of the region where $x \\ge 0$, $y \\ge 0$, $${p.a}x + ${p.b}y \\le ${p.c}$ and $x \\le ${p.m}$?`,
  right: (p) => { const y0 = F(p.c).div(p.b), y1 = F(p.c - p.a * p.m).div(p.b); return y0.add(y1).div(2).mul(p.m); },
  alt: (p) => { let s = F(0); const n = 1000; for (let i = 0; i < n; i++) { const x = F(2 * i + 1).div(2 * n).mul(p.m); s = s.add(F(p.c).sub(x.mul(p.a)).div(p.b)); } return s.mul(p.m).div(n); },
  wrong: () => [[F(24), "This is the whole triangle. The line $x = 4$ cuts off its right part."], [F(6), "This is the part that is cut off."], [F(12), "This is only the rectangle up to $y = 3$. There is a triangle on top of it."]],
  show: num, explain: () => "At $x = 0$ the height is 24 ÷ 4 = 6. At $x = 4$ it is (24 − 12) ÷ 4 = 3. The region is a trapezium with width 4: (6 + 3) ÷ 2 × 4 = 18." });
calc({ id: "qa-co-reg-2", topic: "a2-coordinate-geometry", arch: "co-region", d: 3, secs: 100, p: { h: 2, k: 2, c: 6 },
  prompt: (p) => `What area is enclosed by $|x - ${p.h}| + ${p.k}|y| = ${p.c}$?`,
  right: (p) => F(2 * p.c).mul(F(2 * p.c).div(p.k)).div(2), alt: (p) => { let s = 0; const n = 4000; for (let i = 0; i < n; i++) { const x = p.h - p.c + ((i + 0.5) / n) * 2 * p.c; s += 2 * ((p.c - Math.abs(x - p.h)) / p.k) * ((2 * p.c) / n); } return F(Math.round(s * 1000) / 1000); },
  wrong: () => [[F(72), "This is 12 × 6, the rectangle around the figure. A rhombus has half of it."], [F(9), "This is one of the four triangles."], [F(18), "This is the upper half only."]],
  show: num, explain: () => "The figure is a rhombus around (2, 0). With $y = 0$, $x$ runs from −4 to 8, so one diagonal is 12. With $x = 2$, $y$ runs from −3 to 3, so the other is 6. Area: 12 × 6 ÷ 2 = 36.", fast: "The 2 inside $|x - 2|$ only moves the figure. The area stays the same." });
calc({ id: "qa-co-lat-1", topic: "a2-coordinate-geometry", arch: "co-lattice", d: 3, secs: 130, p: { a: 12, b: 8 },
  prompt: (p) => `A triangle has its corners at (0, 0), (${p.a}, 0) and (0, ${p.b}). How many points with whole-number coordinates lie strictly inside it?`,
  right: (p) => { const B = p.a + p.b + gcd(p.a, p.b); return F(p.a * p.b).div(2).sub(F(B).div(2)).add(1); },
  alt: (p) => { let c = 0; for (let x = 1; x < p.a; x++) for (let y = 1; y < p.b; y++) if (p.b * x + p.a * y < p.a * p.b) c++; return F(c); },
  wrong: () => [[F(40), "You counted the 3 points on the slanted side: (3, 6), (6, 4) and (9, 2)."], [F(61), "This includes all 24 points on the edges."], [F(48), "This is the area, not the number of points."]],
  show: num, explain: () => "Pick's theorem: area = inside + edge ÷ 2 − 1. The area is 48. The edges hold 12 + 8 + gcd(12, 8) = 24 points. Inside = 48 − 12 + 1 = 37.", fast: "Or go row by row: for $y$ = 1 to 7 there are 10, 8, 7, 5, 4, 2, 1 points." });

{ const f = (q: number[]) => `$\\dfrac{${q[0]}}{${q[1]}}$`;
  const A = [[9, 14], [7, 11], [5, 8], [8, 13]], B = [[14, 19], [45, 61], [31, 42], [17, 23]];
  calc({ id: "qa-spd-cmp-1", topic: "q3-mental-math", arch: "spd-compare", d: 1, secs: 45, p: { A },
    prompt: () => `Which fraction is the largest: ${[A[2], A[3], A[0], A[1]].map(f).join(", ")}?`,
    right: (p) => f([...p.A].sort((a, b) => b[0] / b[1] - a[0] / a[1])[0]), alt: (p) => f(p.A.find((a) => p.A.every((b) => a[0] * b[1] >= b[0] * a[1]))!),
    wrong: () => [[f([7, 11]), "7 × 14 = 98 is less than 9 × 11 = 99, so 9/14 is larger, by a hair."], [f([5, 8]), "5/8 = 0.625 and 9/14 is about 0.643."], [f([8, 13]), "8/13 is about 0.615, the smallest of the four."]],
    explain: () => "Compare two at a time by cross-multiplying. 5/8 and 8/13: 65 against 64, so 5/8. 5/8 and 9/14: 70 against 72, so 9/14. 9/14 and 7/11: 99 against 98, so 9/14.", fast: "a/b is more than c/d if a × d is more than c × b." });
  calc({ id: "qa-spd-cmp-2", topic: "q3-mental-math", arch: "spd-compare", d: 2, secs: 60, p: { B },
    prompt: () => `Which fraction is the smallest: ${[B[3], B[2], B[0], B[1]].map(f).join(", ")}?`,
    right: (p) => f([...p.B].sort((a, b) => a[0] / a[1] - b[0] / b[1])[0]), alt: (p) => f(p.B.find((a) => p.B.every((b) => a[0] * b[1] <= b[0] * a[1]))!),
    wrong: () => [[f([45, 61]), "Take three times 14/19 = 42/57. From there to 45/61 you add 3 and 4, and 3/4 is more than 14/19. So 45/61 is larger."], [f([31, 42]), "Twice 14/19 is 28/38. Adding 3 and 4 gives 31/42, and 3/4 pulls it up."], [f([17, 23]), "From 14/19 you add 3 and 4. 3/4 is larger than 14/19, so the result is larger too."]],
    explain: () => "All are just under 3/4, so look at the gap to 3/4. 14/19: 0.25/19. 17/23: 0.25/23. 31/42: 0.5/42 = 0.25/21. 45/61: 0.75/61 = 0.25/20.3. The largest gap has the smallest denominator under 0.25: 14/19.", fast: "Compare the gap to a simple fraction nearby." }); }
void Fr; void claims;

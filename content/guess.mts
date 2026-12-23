/** The arithmetic behind guesstimates: build the formula, keep the units, avoid the usual slips. */
import { F, calc, min, num, rs, sum } from "./lib.mts";
const G = "pg-guess", lakh = (x: Parameters<typeof num>[0]) => `${num(x)} lakh`;

// ───────── Supply side ─────────
calc({ id: "pg-gue-sup-1", topic: G, arch: "gue-supply", d: 1, secs: 60, p: { m: 3, ppm: 30, h: 10, u: 20 },
  prompt: (p) => `A copy shop near a college has ${p.m} machines. Each prints ${p.ppm} pages a minute. The shop is open ${p.h} hours a day, and a machine is busy ${p.u}% of that time. How many pages does the shop print in a day?`,
  right: (p) => F(p.m * p.ppm * 60 * p.h * p.u).div(100), alt: (p) => { let n = 0; for (let t = 0; t < p.h * 60; t++) if (t % 10 < p.u / 10) n += p.m * p.ppm; return F(n); },
  wrong: (p) => [[F(p.m * p.ppm * 60 * p.h), "You let the machines run all day. They are busy only part of the time."], [F(p.ppm * 60 * p.h * p.u).div(100), "This is one machine."], [F(p.m * p.ppm * p.h * p.u).div(100), "The speed is per minute, and you multiplied by hours."]],
  show: num, explain: () => "3 machines × 30 pages × 600 minutes × 20% = 10,800 pages.", fast: "Write the units: machines × pages per minute × minutes × busy share." });
calc({ id: "pg-gue-sup-2", topic: G, arch: "gue-supply", d: 2, secs: 90, p: { k: 4, t: 3, pk: 110, ph: 3, off: 35, oh: 5 },
  prompt: (p) => `A dosa stall can cook ${p.k} dosas at a time, and each batch takes ${p.t} minutes. People want ${p.pk} dosas an hour in the ${p.ph} busy hours and ${p.off} an hour in the ${p.oh} quiet hours. Nobody waits for the next hour. How many dosas does the stall sell in a day?`,
  right: (p) => min(F(p.k * 60).div(p.t), p.pk).mul(p.ph).add(min(F(p.k * 60).div(p.t), p.off).mul(p.oh)),
  alt: (p) => { let n = 0; for (let h = 0; h < p.ph + p.oh; h++) { let want = h < p.ph ? p.pk : p.off; for (let b = 0; b < 60 / p.t; b++) { const c = Math.min(p.k, want); want -= c; n += c; } } return F(n); },
  wrong: (p) => [[F(p.pk * p.ph + p.off * p.oh), "This is what people want. In busy hours the stall can't cook that much."], [F(p.k * 60).div(p.t).mul(p.ph + p.oh), "This is what the stall can cook. In quiet hours nobody wants that many."], [F(p.k * 60).div(p.t).mul(p.ph), "You left out the quiet hours."]],
  show: num, explain: () => "The stall can cook 4 × 20 = 80 an hour. Busy hours: 80 × 3 = 240, because 80 is less than 110. Quiet hours: 35 × 5 = 175. Together 415.", fast: "Each hour, take the smaller of capacity and demand.", trap: "One formula for the whole day hides the hours in which capacity is the limit." });
calc({ id: "pg-gue-sup-3", topic: G, arch: "gue-supply", d: 3, secs: 120, p: { f: 2, go: 45, turn: 15, h: 14, seats: 120, full: 70 },
  prompt: (p) => `${p.f} ferries run between two banks of a river for ${p.h} hours a day. A crossing takes ${p.go} minutes, and each ferry then spends ${p.turn} minutes at the bank before it goes back. A ferry has ${p.seats} seats and is ${p.full}% full on average. How many passengers cross the river in a day, both directions together?`,
  right: (p) => F(p.f * p.h * 60).div(p.go + p.turn).mul(p.seats * p.full).div(100),
  alt: (p) => { let n = 0; for (let b = 0; b < p.f; b++) for (let t = 0; t + p.go + p.turn <= p.h * 60; t += p.go + p.turn) n += p.seats * p.full; return F(n).div(100); },
  wrong: (p) => [[F(p.f * p.h * 60).div(2 * (p.go + p.turn)).mul(p.seats * p.full).div(100), "You counted round trips and forgot the passengers on the way back."], [F(p.f * p.h * 60).div(p.go + p.turn).mul(p.seats), "You filled every seat."], [F(18 * p.f * p.seats * p.full).div(100), "You left out the 15 minutes at the bank: 840 ÷ 45 gives 18 full crossings."]],
  show: num, explain: () => "One crossing and one stop take 60 minutes, so each ferry crosses 14 times. 2 ferries × 14 × 84 passengers = 2,352.", fast: "Time per crossing includes the time at the bank." });

// ───────── Demand side ─────────
calc({ id: "pg-gue-dem-1", topic: G, arch: "gue-demand", d: 1, secs: 50, p: { pop: 40, s: 25, n: 8 },
  prompt: (p) => `A city has ${p.pop} lakh people. ${p.s}% are students, and a student uses ${p.n} notebooks a year. How many notebooks do the city's students use in a year?`,
  right: (p) => F(p.pop * p.s * p.n).div(100), alt: (p) => { let n = 0; for (let i = 0; i < p.pop * 100; i++) if (i % 100 < p.s) n += p.n; return F(n).div(100); },
  wrong: (p) => [[F(p.pop * p.n), "You counted everybody and not just the students."], [F(p.pop * p.s).div(100), "This is the number of students."], [F(p.pop * p.s * p.n).div(100 * 4), "You divided by four, as if notebooks were shared in a family of four."]],
  show: lakh, explain: () => "40 lakh × 25% = 10 lakh students. 10 lakh × 8 = 80 lakh notebooks." });
calc({ id: "pg-gue-dem-2", topic: G, arch: "gue-demand", d: 2, secs: 80, p: { pop: 60, hh: 4, s: 80, d: 40 },
  prompt: (p) => `A city has ${p.pop} lakh people, ${p.hh} to a home. ${p.s}% of the homes cook with gas cylinders, and one cylinder lasts ${p.d} days. About how many cylinders are delivered in a day?`,
  right: (p) => F(p.pop * 100000).div(p.hh).mul(p.s).div(100).div(p.d), alt: (p) => { let users = 0, n = 0; for (let i = 0; i < (p.pop * 1000) / p.hh; i++) if (i % 100 < p.s) users++; for (let i = 0; i < users; i++) if (i % p.d === 0) n++; return F(n * 100); },
  wrong: (p) => [[F(p.pop * 100000 * p.s).div(100).div(p.d), "A cylinder is bought by a home and not by each person."], [F(p.pop * 100000).div(p.hh).div(p.d), "You counted every home. Only 80% use cylinders."], [F(p.pop * 100000).div(p.hh).mul(p.s).div(100).mul(p.d).div(365), "You multiplied by the days that a cylinder lasts. A cylinder that lasts longer means fewer deliveries."]],
  show: (x) => num(x, 0), explain: () => "60 lakh ÷ 4 = 15 lakh homes. 80% of them = 12 lakh. Each orders once in 40 days, so 12 lakh ÷ 40 = 30,000 a day.", fast: "Things that last D days: users ÷ D per day." });
calc({ id: "pg-gue-dem-3", topic: G, arch: "gue-demand", d: 3, secs: 110, p: { staff: 3000, inn: 60, two: 50, one: 30, vis: 200, v: 40 },
  prompt: (p) => `An office has ${num(p.staff)} staff, and ${p.inn}% are in on a normal day. Of those, ${p.two}% drink two cups of coffee, ${p.one}% drink one, and the rest drink none. There are also ${p.vis} visitors a day, and ${p.v}% of them drink one cup. How many cups are drunk on a normal day?`,
  right: (p) => F(p.staff * p.inn).div(100).mul(F(2 * p.two + p.one).div(100)).add(F(p.vis * p.v).div(100)),
  alt: (p) => { let n = 0; for (let i = 0; i < p.staff; i++) { if (i % 100 >= p.inn) continue; const k = (Math.floor(i / 100) * p.inn + (i % 100)) % 100; n += k < p.two ? 2 : k < p.two + p.one ? 1 : 0; } for (let i = 0; i < p.vis; i++) if (i % 100 < p.v) n++; return F(n); },
  wrong: (p) => [[F(p.staff).mul(F(2 * p.two + p.one).div(100)).add(F(p.vis * p.v).div(100)), "You counted all staff. Only 60% are in."], [F(p.staff * p.inn).div(100).mul(1.5).add(F(p.vis * p.v).div(100)), "You took 1.5 cups, the middle of one and two. Weight the groups, and don't forget those who drink none."], [F(p.staff * p.inn).div(100).mul(F(2 * p.two + p.one).div(100)), "You left out the visitors."]],
  show: num, explain: () => "1,800 people are in. On average they drink 0.5 × 2 + 0.3 × 1 = 1.3 cups: 2,340. Visitors add 80. Together 2,420." });

// ───────── Revenue ─────────
calc({ id: "pg-gue-rev-1", topic: G, arch: "gue-revenue", d: 2, secs: 110, p: { s: 200, wd: 5, wp: 40, we: 8, ep: 60, days: 30, wk: 8, ad: 150000 },
  prompt: (p) => `A car park has ${p.s} spaces. On a weekday each space is used by ${p.wd} cars, and each car pays ₹${p.wp}. On a weekend day it is ${p.we} cars at ₹${p.ep}. A month has ${p.days} days, and ${p.wk} of them are weekend days. Hoardings bring in ₹${num(p.ad)} a month. What is the monthly revenue?`,
  right: (p) => F((p.days - p.wk) * p.s * p.wd * p.wp + p.wk * p.s * p.we * p.ep + p.ad), alt: (p) => { let t = F(p.ad); for (let d = 1; d <= p.days; d++) for (let s = 0; s < p.s; s++) t = t.add(d <= p.wk ? p.we * p.ep : p.wd * p.wp); return t; },
  wrong: (p) => [[F(p.days * p.s * p.wd * p.wp + p.ad), "You treated all 30 days as weekdays."], [F((p.days - p.wk) * p.s * p.wd * p.wp + p.wk * p.s * p.we * p.ep), "You left out the hoardings."], [F((p.days - p.wk) * p.s * p.wp + p.wk * p.s * p.ep + p.ad), "You let one car use each space for the whole day."]],
  show: rs, explain: () => "Weekdays: 22 × 200 × 5 × 40 = ₹8.8 lakh. Weekend days: 8 × 200 × 8 × 60 = ₹7.68 lakh. Hoardings: ₹1.5 lakh. Total ₹17,98,000.", trap: "Spaces are not customers. Multiply by how often each space is used." });
calc({ id: "pg-gue-rev-2", topic: G, arch: "gue-revenue", d: 3, secs: 120, p: { m: 800, a: 25, mp: 2000, yp: 12000, t: 15, tp: 5000 },
  prompt: (p) => `A gym has ${p.m} members all year. ${p.a}% pay ₹${num(p.mp)} every month, and the rest pay ₹${num(p.yp)} once a year. ${p.t}% of all members also have a personal trainer, for ₹${num(p.tp)} a month on top. What is the gym's yearly revenue?`,
  right: (p) => F(p.m * p.a).div(100).mul(p.mp * 12).add(F(p.m * (100 - p.a)).div(100).mul(p.yp)).add(F(p.m * p.t).div(100).mul(p.tp * 12)),
  alt: (p) => { let t = F(0); for (let mo = 0; mo < 12; mo++) { t = t.add(F(p.m * p.a).div(100).mul(p.mp)).add(F(p.m * p.t).div(100).mul(p.tp)); if (mo === 0) t = t.add(F(p.m * (100 - p.a)).div(100).mul(p.yp)); } return t; },
  wrong: (p) => [[F(p.m * p.a).div(100).mul(p.mp * 12).add(F(p.m * (100 - p.a)).div(100).mul(p.yp)).add(F(p.m * p.t).div(100).mul(p.tp)), "You counted the trainer fee for one month only."], [F(p.m * p.a).div(100).mul(p.mp).add(F(p.m * (100 - p.a)).div(100).mul(p.yp)).add(F(p.m * p.t).div(100).mul(p.tp * 12)), "You counted the monthly fee for one month only."], [F(p.m * p.a).div(100).mul(p.mp * 12).add(F(p.m * (100 - p.a)).div(100).mul(p.yp)), "You left out the personal trainers."]],
  show: rs, explain: () => "Monthly payers: 200 × ₹24,000 = ₹48 lakh. Yearly payers: 600 × ₹12,000 = ₹72 lakh. Trainers: 120 × ₹60,000 = ₹72 lakh. Total ₹1.92 crore.", fast: "Turn every price into rupees per year before you add." });

// ───────── People and capacity ─────────
calc({ id: "pg-gue-ppl-1", topic: G, arch: "gue-people", d: 2, secs: 90, p: { c: 900, t: 4, u: 75, a: 10 },
  prompt: (p) => `In its busiest hour a call centre gets ${p.c} calls of ${p.t} minutes each. An agent can be on calls for ${p.u}% of an hour. On any day, ${p.a}% of the agents on the list are absent. How many agents must be on the list for that hour?`,
  right: (p) => F(p.c * p.t).div(60).mul(100).div(p.u).mul(100).div(100 - p.a).ceil(), alt: (p) => { let n = 1; while (n * (100 - p.a) * 60 * p.u < p.c * p.t * 10000) n++; return F(n); },
  wrong: (p) => [[F(p.c * p.t).div(60), "You kept every agent on calls for 60 minutes of the hour, and forgot absences."], [F(p.c * p.t).div(60).mul(100).div(p.u), "This many must be present. You also need cover for those who are absent."], [F(p.c * p.t).div(60).mul(100).div(p.u).mul(100 + p.a).div(100), "You added 10%. But 10% of 88 are absent, which leaves only 79. Divide by 0.9."]],
  show: num, explain: () => "900 × 4 = 3,600 minutes of calls. One agent gives 45 minutes, so 80 must be present. 80 ÷ 0.9 = 88.9, so 89 on the list.", trap: "To cover an absence of 10%, divide by 0.9. Don't multiply by 1.1." });
calc({ id: "pg-gue-ppl-2", topic: G, arch: "gue-people", d: 3, secs: 130, p: { posts: 12, sh: 8, off: 52, lv: 21, yr: 365 },
  prompt: (p) => `A campus has ${p.posts} guard posts that must be filled day and night, all ${p.yr} days of the year. A guard works one ${p.sh}-hour shift a day, and has ${p.off} weekly days off and ${p.lv} days of leave in a year. How many guards does the campus need?`,
  right: (p) => F(p.posts * 24 * p.yr).div(p.sh).div(p.yr - p.off - p.lv).ceil(), alt: (p) => { const need = p.posts * (24 / p.sh) * p.yr; let g = 0, have = 0; while (have < need) { g++; have += p.yr - p.off - p.lv; } return F(g); },
  wrong: (p) => [[F(p.posts * 24).div(p.sh), "This fills the posts only if nobody ever has a day off."], [F(p.posts * 24 * 7).div(p.sh * 6), "You covered the weekly day off and forgot the leave."], [F(p.posts * p.yr).div(p.yr - p.off - p.lv), "You filled one shift. A day has three."]],
  show: num, explain: () => "Shifts to fill: 12 × 3 × 365 = 13,140 a year. One guard works 365 − 52 − 21 = 292. 13,140 ÷ 292 = 45.", fast: "Shifts needed in a year ÷ shifts one person works in a year." });

// ───────── Stock and flow ─────────
calc({ id: "pg-gue-stk-1", topic: G, arch: "gue-stock", d: 2, secs: 90, p: { h: 12, f: 3, l: 15, nw: 30000 },
  prompt: (p) => `A city has ${p.h} lakh homes with ${p.f} ceiling fans each. A fan lasts ${p.l} years, and the fans were bought evenly over the years. ${num(p.nw)} new homes are built each year, also with ${p.f} fans each. How many fans are sold in a year?`,
  right: (p) => F(p.h * 100000 * p.f).div(p.l).add(p.nw * p.f), alt: (p) => { let n = 0; const fans = p.h * 1000 * p.f; for (let i = 0; i < fans; i++) if (i % p.l === 0) n += 100; return F(n + p.nw * p.f); },
  wrong: (p) => [[F(p.h * 100000 * p.f).div(p.l), "You counted replacements only. New homes need fans too."], [F(p.h * 100000 * p.f).add(p.nw * p.f), "You sold every fan again each year. Only one in 15 is replaced."], [F(p.h * 100000 * p.f).div(p.l).add(p.nw), "You gave each new home one fan."]],
  show: num, explain: () => "Fans in use: 36 lakh. One in 15 is replaced: 2.4 lakh. New homes: 30,000 × 3 = 90,000. Together 3,30,000.", fast: "Sales = replacements + growth." });
calc({ id: "pg-gue-stk-2", topic: G, arch: "gue-stock", d: 3, secs: 130, p: { st: 50, g: 3, l: 10, s: 4 },
  prompt: (p) => `${p.st} lakh washing machines are in use in a state, ${p.g} lakh more than a year ago. Every machine lasts exactly ${p.l} years and is then replaced. Ten years ago, ${p.s} lakh machines were sold. How many were sold this year?`,
  right: (p) => F(p.g + p.s), alt: (p) => { let sold = 0; const before = p.st - p.g; while (before + sold - p.s < p.st) sold++; return F(sold); },
  wrong: (p) => [[F(p.st).div(p.l), "Stock ÷ life works only if sales were the same every year. Here the stock is growing."], [F(p.st).div(p.l).add(p.g), "You used stock ÷ life for the replacements. But the machines that wear out now are the 4 lakh sold ten years ago."], [F(p.g), "This is the growth. Worn-out machines were replaced as well."]],
  show: lakh, explain: () => "The 4 lakh machines sold ten years ago wore out this year. To replace them and still grow by 3 lakh, 7 lakh had to be sold.", hidden: { l: "in words as well: ten years" }, trap: "In a growing market, stock ÷ life gives too many replacements: the machines that wear out were bought when the market was smaller." });

// ───────── Physical quantities ─────────
calc({ id: "pg-gue-phy-1", topic: G, arch: "gue-physical", d: 2, secs: 100, p: { l: 30, w: 20, h: 15, win: 20, c: 2, m: 12 },
  prompt: (p) => `A building is ${p.l} m long, ${p.w} m wide and ${p.h} m high. Windows and doors take up ${p.win}% of its four outer walls. The walls get ${p.c} coats of paint, and a litre covers ${p.m} square metres once. How many litres are needed?`,
  right: (p) => F(2 * (p.l + p.w) * p.h * (100 - p.win)).div(100).mul(p.c).div(p.m), alt: (p) => sum([p.l, p.w, p.l, p.w].map((x) => F(x * p.h).sub(F(x * p.h * p.win).div(100)))).mul(p.c).div(p.m),
  wrong: (p) => [[F(2 * (p.l + p.w) * p.h * (100 - p.win)).div(100).div(p.m), "This is one coat."], [F(2 * (p.l + p.w) * p.h).mul(p.c).div(p.m), "You painted the windows and doors."], [F(2 * (p.l + p.w) * p.h * (100 - p.win)).div(100).add(p.l * p.w).mul(p.c).div(p.m), "You painted the roof as well."]],
  show: num, explain: () => "Four walls: 2 × 50 × 15 = 1,500 m². Without openings: 1,200 m². Two coats: 2,400 m². 2,400 ÷ 12 = 200 litres." });
calc({ id: "pg-gue-phy-2", topic: G, arch: "gue-physical", d: 2, secs: 80, p: { a: 500, r: 40, c: 80 },
  prompt: (p) => `${p.r} mm of rain falls on a flat roof of ${p.a} square metres. ${p.c}% of the water reaches the tank. How many litres is that?`,
  right: (p) => F(p.a * p.r * p.c).div(100), alt: (p) => F(p.a).mul(F(p.r).div(1000)).mul(1000).mul(p.c).div(100),
  wrong: (p) => [[F(p.a * p.r), "You kept all of the rain. Only 80% reaches the tank."], [F(p.a * p.r * p.c).div(1000), "You used 100 litres for a cubic metre. It is 1,000."], [F(p.a * p.r * p.c).div(10), "You read the rain as 40 cm. It is 40 mm, or 4 cm."]],
  show: num, explain: () => "500 m² × 0.04 m = 20 m³ = 20,000 litres. 80% of that is 16,000 litres.", fast: "1 mm of rain on 1 square metre is exactly 1 litre." });

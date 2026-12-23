import { F, calc, claims, num, pc, range, rng, rs, signed, sum, type Stim } from "./lib.mts";

const chart = (o: object) => "```chart\n" + JSON.stringify(o) + "\n```";
const p1 = (x: Parameters<typeof pc>[0]) => pc(x, 1);
const up = signed(p1);

// ───────── DI-break: waterfalls and cost breakdowns ─────────
const BR = "di-break";
const W = { start: 120, price: 30, vol: 18, mat: 40, wage: 12, end: 116 };
const wf: Stim = { id: "di-break-1", title: "A furniture maker's profit, 2024 to 2025", body: chart({ type: "waterfall", title: "What changed profit (₹ crore)", unit: "₹ crore", labels: ["2024", "Price", "Volume", "Materials", "Wages", "2025"], totals: [0, 5], series: [{ name: "Profit", values: [W.start, W.price, W.vol, -W.mat, -W.wage, W.end] }] }) };
calc({ id: "di-brk-wat-1", topic: BR, arch: "brk-water", d: 2, secs: 90, stim: wf, p: { ...W }, prompt: () => "What share of the gain from price and volume was used up by higher materials and wage costs?",
  right: (p) => F(p.mat + p.wage).div(p.price + p.vol).mul(100), alt: (p) => F(100).add(F(p.start - p.end).mul(100).div(p.price + p.vol)),
  wrong: (p) => [[F(p.mat + p.wage).div(p.start).mul(100), "You compared the costs with 2024 profit. The question compares them with the gain."], [F(p.mat).div(p.price + p.vol).mul(100), "You left out wages."], [F(p.price + p.vol).div(p.mat + p.wage).mul(100), "You turned the fraction upside down."]],
  show: p1, explain: () => "Gain: 30 + 18 = 48. Costs: 40 + 12 = 52. 52 ÷ 48 = 108.3%. Costs took more than the whole gain, so profit fell.", fast: "Profit fell from 120 to 116, so the answer must be above 100%." });
calc({ id: "di-brk-wat-2", topic: BR, arch: "brk-water", d: 3, secs: 100, stim: wf, p: { ...W }, prompt: () => "Suppose materials had pulled profit down by only half as much, with everything else the same. By what percentage would profit have changed from 2024 to 2025?",
  right: (p) => F(p.end).add(F(p.mat, 2)).sub(p.start).div(p.start).mul(100), alt: (p) => F(p.price + p.vol - p.wage).sub(F(p.mat, 2)).div(p.start).mul(100),
  wrong: (p) => [[F(p.mat, 2).div(p.end).mul(100), "You compared with actual 2025 profit. Growth is measured from 2024."], [F(p.mat, 2).div(p.start).mul(100), "This is the part you saved. Profit had fallen by ₹4 crore before that."], [F(p.end - p.start).div(p.start).mul(100), "This is the actual change, without the lower materials cost."]],
  show: up, explain: () => "Half of 40 is 20, so 2025 profit would be 116 + 20 = 136. (136 − 120) ÷ 120 = +13.3%." });
calc({ id: "di-brk-wat-3", topic: BR, arch: "brk-water", d: 3, secs: 110, stim: wf, p: { ...W, r: 4 }, prompt: (p) => `The price bar comes from raising every price by ${p.r}% on the units sold in 2024. What was profit in 2024 as a percentage of sales?`,
  right: (p) => F(p.start).div(F(p.price * 100, p.r)).mul(100), alt: (p) => F(p.start * p.r).div(p.price),
  wrong: (p) => [[F(p.price).div(p.start).mul(100), "You compared the price gain with profit. You need sales first."], [F(p.end * p.r).div(p.price), "You used 2025 profit."], [F(p.start * p.r).div(p.price + p.vol), "You counted the volume bar as part of the price rise."]],
  show: p1, explain: () => "4% of 2024 sales is ₹30 crore, so sales were 30 ÷ 0.04 = ₹750 crore. 120 ÷ 750 = 16%.", fast: "Whenever a small rise is given in both rupees and percent, divide to get the base." });

const C = { mat: 40, lab: 20, over: 15, tr: 5, prof: 20 };
const cb: Stim = { id: "di-break-2", title: "Where the price of a backpack goes", body: chart({ type: "pie", title: "Share of the selling price (%)", unit: "%", labels: ["Materials", "Labour", "Overheads", "Transport", "Profit"], series: [{ name: "Share", values: [C.mat, C.lab, C.over, C.tr, C.prof] }] }) };
calc({ id: "di-brk-cost-1", topic: BR, arch: "brk-part", d: 1, secs: 50, stim: cb, p: { ...C }, prompt: () => "Materials make up what percentage of the total cost?",
  right: (p) => F(p.mat).div(100 - p.prof).mul(100), alt: (p) => F(p.mat).div(p.mat + p.lab + p.over + p.tr).mul(100),
  wrong: (p) => [[F(p.mat), "This is the share of the price. Cost is the price without the profit."], [F(p.mat).div(100 - p.tr).mul(100), "You took out transport. Take out profit."], [F(p.mat).div(p.mat + p.lab).mul(100), "You left overheads and transport out of the cost."]],
  show: p1, explain: () => "Cost is 100 − 20 = 80 parts. Materials are 40 of the 80: 50%.", trap: "A share of price is not a share of cost." });
calc({ id: "di-brk-cost-2", topic: BR, arch: "brk-shift", d: 2, secs: 75, stim: cb, p: { ...C, r: 25 }, prompt: (p) => `Materials become ${p.r}% more expensive. The price and all other costs stay the same. By what percentage does profit per backpack fall?`,
  right: (p) => F(p.mat * p.r).div(p.prof), alt: (p) => { const price = 1000, cost = (m: number) => F(price * (p.lab + p.over + p.tr)).div(100).add(F(price * p.mat * m).div(10000)); const a = F(price).sub(cost(100)), b = F(price).sub(cost(100 + p.r)); return a.sub(b).div(a).mul(100); },
  wrong: (p) => [[F(p.mat * p.r).div(100), "This is the fall in points of price. The question asks for the fall in profit itself."], [F(p.r), "You assumed profit moves by the same percentage as materials."], [F(p.mat * p.r).div(100 - p.prof), "You compared the extra cost with the old cost, not with profit."]],
  show: p1, explain: () => "Take the price as 100. Materials rise by 25% of 40 = 10, so profit drops from 20 to 10. That is a fall of 50%.", fast: "Extra cost ÷ old profit." });
calc({ id: "di-brk-cost-3", topic: BR, arch: "brk-shift", d: 3, secs: 120, stim: cb, p: { ...C, r: 25 }, prompt: (p) => `Materials become ${p.r}% more expensive, and other costs stay the same in rupees. By what percentage must the price rise for profit to stay at the same share of the price?`,
  right: (p) => { const cost = F(100 - p.prof).add(F(p.mat * p.r).div(100)); return cost.mul(100).div(100 - p.prof).sub(100); }, alt: (p) => F(range(0, 1000).find((k) => { const price = F(1000 + k).div(10), cost = F(p.lab + p.over + p.tr).add(F(p.mat * (100 + p.r)).div(100)); return price.sub(cost).mul(100).cmp(price.mul(p.prof)) === 0; })!).div(10),
  wrong: (p) => [[F(p.mat * p.r).div(100), "This passes on the extra cost only. Profit stays the same in rupees, so its share falls."], [F(p.r), "Only materials rose by 25%. They are 40% of the price."], [F(p.mat * p.r).div(p.prof), "This is the fall in profit if the price does not change."]],
  show: p1, explain: () => "Take the old price as 100. Cost rises from 80 to 90. Cost must stay 80% of the price, so the new price is 90 ÷ 0.8 = 112.5: up 12.5%.", fast: "Same profit share means the price rises by the same percentage as total cost: 10 ÷ 80 = 12.5%." });
calc({ id: "di-brk-pie-1", topic: BR, arch: "brk-pie", d: 1, secs: 40, stim: cb, p: { ...C }, prompt: () => "What is the angle of the labour and transport slices together?",
  right: (p) => F((p.lab + p.tr) * 360).div(100), alt: (p) => F(360).sub(F((p.mat + p.over + p.prof) * 18).div(5)),
  wrong: (p) => [[F(p.lab + p.tr), "This is the percentage. A full circle is 360°, so 1% is 3.6°."], [F(p.lab * 360).div(100), "You left out transport."], [F((p.lab + p.tr) * 180).div(100), "You used 180° for the circle."]],
  show: (x) => num(x) + "°", explain: () => "20 + 5 = 25% of 360° = 90°." });

// ───────── DI-trend ─────────
const TR = "di-trend";
const G = { r: ["North", "South", "East", "West"], a: [40, 90, 20, 150], b: [60, 117, 34, 180] };
const gr: Stim = { id: "di-trend-1", title: "A paint company's sales by region", body: chart({ type: "bar", title: "Sales (₹ crore)", unit: "₹ crore", labels: G.r, series: [{ name: "2023", values: G.a }, { name: "2025", values: G.b }] }) };
calc({ id: "di-trd-gro-1", topic: TR, arch: "trd-growth", d: 1, secs: 60, stim: gr, p: { a: G.a, b: G.b }, prompt: () => "Which region's sales grew by the largest percentage?",
  right: (p) => G.r[p.a.map((x, i) => p.b[i] / x).reduce((m, x, i, z) => (x > z[m] ? i : m), 0)], alt: (p) => G.r.find((_, i) => p.a.every((x, j) => p.b[i] * x >= p.b[j] * p.a[i]))!,
  wrong: () => [["West", "West has the largest rise in rupees (30), on the largest base."], ["South", "South rose by 27 on a base of 90: only 30%."], ["North", "North rose by half. One region did better."]],
  explain: () => "East: 14 on 20 = 70%. North: 20 on 40 = 50%. South: 27 on 90 = 30%. West: 30 on 150 = 20%.", fast: "Compare the rise with the base. East's rise is well over half its base; no other region's is." });
calc({ id: "di-trd-gro-2", topic: TR, arch: "trd-growth", d: 2, secs: 100, stim: gr, p: { a: G.a, b: G.b, t: 50 }, prompt: (p) => `Suppose each region's sales rise by the same amount in rupees over the next two years as they did from 2023 to 2025. How many regions will then have grown by at least ${p.t}% from 2025?`,
  right: (p) => F(p.a.filter((x, i) => (p.b[i] - x) * 100 >= p.t * p.b[i]).length), alt: (p) => F(p.a.reduce((n, x, i) => n + (F(2 * p.b[i] - x).div(p.b[i]).cmp(F(100 + p.t).div(100)) >= 0 ? 1 : 0), 0)),
  wrong: () => [[F(1), "You used the 2023 sales as the base and left out North, which rose by exactly 50%."], [F(2), "You used the 2023 sales as the base. The next rise is measured from 2025."], [F(4), "Every region grows, but you need at least 50%."]],
  show: num, explain: () => "The same rise now sits on a larger base. North: 20 ÷ 60 = 33%. South: 27 ÷ 117 = 23%. East: 14 ÷ 34 = 41%. West: 30 ÷ 180 = 17%. None reaches 50%.", trap: "Equal rises in rupees mean falling growth rates." });

const I = { y: ["2020", "2022", "2024"], rice: [100, 120, 150], wheat: [100, 125, 140] };
const ix: Stim = { id: "di-trend-2", title: "Prices of rice and wheat flour in one city", body: chart({ type: "line", title: "Price index (2020 = 100)", labels: I.y, series: [{ name: "Rice", values: I.rice }, { name: "Wheat flour", values: I.wheat }] }) };
calc({ id: "di-trd-idx-1", topic: TR, arch: "trd-index", d: 2, secs: 45, stim: ix, p: { rice: I.rice }, prompt: () => "By what percentage did the price of rice rise from 2022 to 2024?",
  right: (p) => F(p.rice[2] - p.rice[1]).div(p.rice[1]).mul(100), alt: (p) => F(p.rice[2] * 100).div(p.rice[1]).sub(100),
  wrong: (p) => [[F(p.rice[2] - p.rice[1]), "This is the change in index points. Divide by the 2022 index."], [F(p.rice[2] - p.rice[0]), "This is the rise since 2020."], [F(p.rice[2] - p.rice[1]).div(p.rice[2]).mul(100), "You divided by the 2024 index. Growth uses the starting value."]],
  show: p1, explain: () => "From 120 to 150 is a rise of 30 on 120: 25%.", trap: "Index points equal percent only when you start from the base year." });
calc({ id: "di-trd-idx-2", topic: TR, arch: "trd-index", d: 2, secs: 60, stim: ix, p: { wheat: I.wheat }, prompt: () => "The office restarts the index with 2022 = 100. What is the new index for wheat flour in 2024?",
  right: (p) => F(p.wheat[2] * 100).div(p.wheat[1]), alt: (p) => F(100).add(F((p.wheat[2] - p.wheat[1]) * 100).div(p.wheat[1])),
  wrong: (p) => [[F(100 + p.wheat[2] - p.wheat[1]), "You added the change in old index points to 100."], [F(p.wheat[2]), "This is still measured from 2020."], [F(p.wheat[1] * 100).div(p.wheat[2]), "You divided the wrong way round. The price rose, so the index is above 100."]],
  show: (x) => num(x, 1), explain: () => "140 ÷ 125 × 100 = 112." });
{ const r = rng(11), base = range(1, 2000).map(() => [5 + 95 * r(), 5 + 95 * r()]);
  const all = (f: (a: number, b: number) => boolean) => base.every(([a, b]) => f(a, b));
  const T = [() => all((a, b) => (a * I.rice[2]) / (a * I.rice[1]) > (b * I.wheat[2]) / (b * I.wheat[1])), () => all((a, b) => a * I.rice[2] > b * I.wheat[2]), () => all((a, b) => b * I.wheat[1] > a * I.rice[1]), () => all((a, b) => Math.abs(a * (I.rice[2] - I.rice[0]) - b * (I.wheat[2] - I.wheat[0])) < 1e-9 || a * (I.rice[2] - I.rice[0]) > b * (I.wheat[2] - I.wheat[0]))];
  claims({ id: "di-trd-idx-3", topic: TR, arch: "trd-index", d: 3, secs: 80, stim: ix, prompt: "Which statement must be true?", options: [["From 2022 to 2024, rice rose by a larger percentage than wheat flour.", null], ["In 2024, a kilogram of rice cost more than a kilogram of wheat flour.", "An index shows change since 2020, not the price itself. Wheat flour may have cost more all along."], ["In 2022, a kilogram of wheat flour cost more than a kilogram of rice.", "The higher index only means a faster rise since 2020."], ["Since 2020, rice rose by more rupees per kilogram than wheat flour.", "Rice rose by a larger percentage. In rupees it depends on the 2020 prices, which are not given."]], holds: (i) => T[i](), explain: "Rice: 150 ÷ 120 = +25%. Wheat flour: 140 ÷ 125 = +12%. The other statements need the prices in rupees.", trap: "Both lines start at 100 whatever the prices were." }); }

const B = { g: [25, 20, 10, 4] };
const bs: Stim = { id: "di-trend-3", title: "How fast a bakery chain's sales grew", body: chart({ type: "bar", title: "Growth in sales over the previous year (%)", unit: "%", labels: ["2022", "2023", "2024", "2025"], series: [{ name: "Growth", values: B.g }] }) };
const lev = (n: number, s = 1) => B.g.slice(0, n).reduce((x, g) => x.mul(100 + g).div(100), F(s));
{ const rise = (n: number) => lev(n).sub(lev(n - 1));
  claims({ id: "di-trd-bas-1", topic: TR, arch: "trd-base", d: 2, secs: 80, stim: bs, prompt: "Which statement is true?", options: [["Sales were higher in 2025 than in any earlier year shown.", null], ["Sales have been falling since 2022.", "The growth rate fell. Growth is still above zero, so sales kept rising."], ["Sales rose by more rupees in 2022 than in 2023.", "Take 2021 as 100. The rises are 25 in 2022 and 20% of 125 = 25 in 2023: equal."], ["Sales rose by the same number of rupees in 2024 and 2025.", "The rise was 15 in 2024 and 6.6 in 2025, taking 2021 as 100."]],
    holds: (i) => [() => range(1, 3).every((n) => lev(4).cmp(lev(n)) > 0), () => range(2, 4).every((n) => rise(n).cmp(0) < 0), () => rise(1).cmp(rise(2)) > 0, () => rise(3).cmp(rise(4)) === 0][i](), explain: "Every bar is above zero, so sales rose every year and 2025 is the highest. The bars show the speed of growth, not the size of sales." }); }
calc({ id: "di-trd-bas-2", topic: TR, arch: "trd-base", d: 2, secs: 90, stim: bs, p: { g: B.g }, prompt: () => "By what percentage were sales in 2025 higher than in 2021?",
  right: () => lev(4).sub(1).mul(100), alt: (p) => { let s = F(10000); for (const g of p.g) s = s.add(s.mul(g).div(100)); return s.sub(10000).div(100); },
  wrong: (p) => [[sum(p.g), "You added the growth rates. Each year grows on the year before, so multiply."], [lev(3).sub(1).mul(100), "You stopped at 2024."], [lev(4).div(lev(1)).sub(1).mul(100), "You started from 2022. The first bar is the growth from 2021 to 2022."]],
  show: p1, explain: () => "1.25 × 1.2 × 1.1 × 1.04 = 1.716, so sales were 71.6% higher.", fast: "1.25 × 1.2 = 1.5 and 1.5 × 1.1 = 1.65. Then add 4%: 1.716." });
calc({ id: "di-trd-bas-3", topic: TR, arch: "trd-base", d: 3, secs: 120, stim: bs, p: { g: B.g, s: 343.2 }, prompt: (p) => `Sales in 2025 were ₹${p.s} crore. By how many ₹ crore did sales rise in 2024?`,
  right: (p) => F(p.s).div(lev(4)).mul(lev(3).sub(lev(2))), alt: (p) => { const y24 = F(p.s).mul(100).div(100 + p.g[3]), y23 = y24.mul(100).div(100 + p.g[2]); return y24.sub(y23); },
  wrong: (p) => [[F(p.s).mul(p.g[2]).div(100), "You took 10% of 2025 sales. The rise in 2024 is 10% of 2023 sales."], [F(p.s).mul(100).div(100 + p.g[3]).mul(p.g[2]).div(100), "You took 10% of 2024 sales. Go back one more year."], [F(p.s).div(lev(4)).mul(p.g[2]).div(100), "You took 10% of 2021 sales."]],
  show: (x) => rs(x, 1), explain: () => "2024: 343.2 ÷ 1.04 = 330. 2023: 330 ÷ 1.1 = 300. The rise was ₹30 crore." });

const D = { q: ["Q1", "Q2", "Q3", "Q4"], o: [10, 12, 15, 20], v: [500, 480, 440, 400] };
const du: Stim = { id: "di-trend-4", title: "A grocery app in one year", body: chart({ type: "combo", title: "Orders and average order value", unit: "lakh", unit2: "₹", labels: D.q, series: [{ name: "Orders", values: D.o }, { name: "Order value", values: D.v }] }) };
const rev = D.o.map((o, i) => o * D.v[i]);
calc({ id: "di-trd-dua-1", topic: TR, arch: "trd-dual", d: 2, secs: 70, stim: du, p: { o: D.o, v: D.v }, prompt: () => "By what percentage did the app's sales (orders × order value) change from Q1 to Q4?",
  right: (p) => F(p.o[3] * p.v[3]).div(p.o[0] * p.v[0]).sub(1).mul(100), alt: (p) => { let s = 0; for (let i = 0; i < p.o[3]; i++) s += p.v[3]; let q = 0; for (let i = 0; i < p.o[0]; i++) q += p.v[0]; return F((s - q) * 100).div(q); },
  wrong: (p) => [[F(p.o[3] - p.o[0]).div(p.o[0]).mul(100), "This is the growth in orders. Each order is worth less now."], [F(p.o[3] - p.o[0]).div(p.o[0]).mul(100).add(F(p.v[3] - p.v[0]).div(p.v[0]).mul(100)), "You added the two percentage changes. Multiply the growth factors: 2 × 0.8."], [F(p.v[3] - p.v[0]).div(p.v[0]).mul(100), "This is the change in order value alone."]],
  show: up, explain: () => "Q1: 10 lakh × ₹500 = ₹50 crore. Q4: 20 lakh × ₹400 = ₹80 crore. Up 60%.", fast: "Orders × 2, value × 0.8, so sales × 1.6." });
calc({ id: "di-trd-dua-2", topic: TR, arch: "trd-dual", d: 2, secs: 90, stim: du, p: { o: D.o, v: D.v }, prompt: () => "In which quarter did sales (orders × order value) rise the most over the quarter before?",
  right: () => D.q[[1, 2, 3].reduce((m, i) => (rev[i] - rev[i - 1] > rev[m] - rev[m - 1] ? i : m), 1)], alt: (p) => { const s = p.o.map((o, i) => F(o).mul(p.v[i])); const j = [1, 2, 3].sort((a, b) => s[b].sub(s[b - 1]).cmp(s[a].sub(s[a - 1]))); return `Q${j[0] + 1}`; },
  wrong: () => [["Q2", "Q2 has the smallest fall in order value, but sales rose by only ₹7.6 crore."], ["Q3", "Sales rose by ₹8.4 crore in Q3. Work out the last quarter too."], ["The rise was the same in every quarter", "The rises are ₹7.6, ₹8.4 and ₹14 crore."]],
  explain: () => "Sales: 50, 57.6, 66 and 80 (₹ crore). The rises are 7.6, 8.4 and 14, so the largest is in Q4." });
claims({ id: "di-trd-dua-3", topic: TR, arch: "trd-dual", d: 3, secs: 80, stim: du, prompt: "Which statement does the chart support?", options: [["Sales (orders × order value) rose in every quarter after Q1.", null], ["An average order in Q4 was worth half of one in Q1.", "₹400 against ₹500 is 80%. Read the right-hand scale."], ["Orders and order value changed by the same percentage, in opposite directions.", "Orders doubled (+100%). Order value fell by 20%. The two scales make the slopes look alike."], ["Sales were highest in Q1, when order value was highest.", "Q1 sales were ₹50 crore and Q4 sales ₹80 crore."]],
  holds: (i) => [() => [1, 2, 3].every((k) => rev[k] > rev[k - 1]), () => 2 * D.v[3] === D.v[0], () => F(D.o[3] - D.o[0], D.o[0]).cmp(F(D.v[0] - D.v[3], D.v[0])) === 0, () => rev.every((x) => x <= rev[0])][i](), explain: "Sales were 50, 57.6, 66 and 80 (₹ crore), higher each time. On a chart with two scales, compare numbers and not slopes." });

const K = { n: ["A", "B", "C", "D", "E"], x: [2, 4, 6, 8, 10], y: [30, 44, 62, 50, 95] };
const sc: Stim = { id: "di-trend-5", title: "Five shops in one month", body: chart({ type: "scatter", title: "Advertising and sales", unit: "₹ lakh", labels: K.n, x: K.x, xLabel: "Advertising (₹ lakh)", series: [{ name: "Sales", values: K.y }] }) };
calc({ id: "di-trd-sca-1", topic: TR, arch: "trd-scatter", d: 2, secs: 70, stim: sc, p: { x: K.x, y: K.y }, prompt: () => "Which shop had the most sales per rupee of advertising?",
  right: (p) => "Shop " + K.n[p.x.map((x, i) => p.y[i] / x).reduce((m, v, i, z) => (v > z[m] ? i : m), 0)], alt: (p) => "Shop " + K.n.find((_, i) => p.x.every((x, j) => p.y[i] * x >= p.y[j] * p.x[i])),
  wrong: () => [["Shop E", "E has the highest sales, but it also spent the most: ₹9.5 per rupee."], ["Shop C", "C earned about ₹10.3 per rupee."], ["Shop B", "B earned ₹11 per rupee. One shop did better."]], explain: () => "A: 30 ÷ 2 = 15. B: 11. C: 10.3. D: 6.25. E: 9.5. Shop A is highest.", fast: "Sales per rupee is the slope of the line from the origin to the point. The steepest is A." });
calc({ id: "di-trd-sca-2", topic: TR, arch: "trd-scatter", d: 2, secs: 90, stim: sc, p: { x: K.x, y: K.y }, prompt: () => "Draw a straight line through shops A and E. Which shop's sales are furthest from the sales that line gives for its advertising?",
  right: (p) => { const m = F(p.y[4] - p.y[0]).div(p.x[4] - p.x[0]); const gap = p.x.map((x, i) => m.mul(x - p.x[0]).add(p.y[0]).sub(p.y[i]).abs()); return "Shop " + K.n[gap.reduce((b, g, i) => (g.cmp(gap[b]) > 0 ? i : b), 0)]; },
  alt: (p) => { const area = p.x.map((x, i) => Math.abs((p.x[4] - p.x[0]) * (p.y[i] - p.y[0]) - (x - p.x[0]) * (p.y[4] - p.y[0]))); return "Shop " + K.n[area.indexOf(Math.max(...area))]; },
  wrong: () => [["Shop B", "The line gives 46.25 for B, and it sold 44: a gap of 2.25."], ["Shop C", "The line gives 62.5 for C, and it sold 62."], ["They are all equally far", "The gaps are 2.25, 0.5 and 28.75."]], explain: () => "The line rises (95 − 30) ÷ (10 − 2) = 8.125 per ₹1 lakh. For D it gives 30 + 6 × 8.125 = 78.75. D sold 50, far below." });

// ───────── DI-table and DI-multi ─────────
const st = { ms: 48, mu: 22, mt: 140, wt: 30, ts: 80, tu: 60 };
const mt: Stim = { id: "di-table-1", title: "Staff of a company (some cells are blank)", body: `| Team | Men | Women | Total |\n|---|---|---|---|\n| Sales | ${st.ms} | | ${st.ts} |\n| Technology | | ${st.wt} | |\n| Support | ${st.mu} | | ${st.tu} |\n| All | ${st.mt} | | |` };
/** Search every table of whole numbers that agrees with the filled cells. */
const fill = (p: typeof st) => { const out: { women: number; tech: number; wu: number; all: number }[] = []; for (let ws = 0; ws <= p.ts; ws++) if (p.ms + ws === p.ts) for (let m = 0; m <= p.mt; m++) if (p.ms + m + p.mu === p.mt) for (let wu = 0; wu <= p.tu; wu++) if (p.mu + wu === p.tu) out.push({ women: ws + p.wt + wu, tech: m + p.wt, wu, all: p.mt + ws + p.wt + wu }); if (out.length !== 1) throw new Error("table is not unique"); return out[0]; };
calc({ id: "di-tab-mis-1", topic: "di-tables", arch: "tab-missing", d: 2, secs: 100, stim: mt, p: { ...st }, prompt: () => "What percentage of all staff are women?",
  right: (p) => { const w = p.ts - p.ms + p.wt + p.tu - p.mu; return F(w).div(w + p.mt).mul(100); }, alt: (p) => { const t = fill(p); return F(t.women * 100).div(t.all); },
  wrong: (p) => { const w = p.ts - p.ms + p.wt + p.tu - p.mu; return [[F(w).div(p.mt).mul(100), "You divided by the number of men, not by all staff."], [F(p.ts - p.ms + p.tu - p.mu).div(p.ts + p.tu).mul(100), "You left out the technology team."], [F(p.wt).div(p.mt - p.ms - p.mu + p.wt).mul(100), "This is the share of women in technology only."]]; },
  show: p1, explain: () => "Women: sales 80 − 48 = 32, technology 30, support 60 − 22 = 38. That is 100. All staff: 140 + 100 = 240. 100 ÷ 240 = 41.7%." });
calc({ id: "di-tab-mis-2", topic: "di-tables", arch: "tab-missing", d: 3, secs: 110, stim: mt, p: { ...st, k: 10 }, prompt: (p) => `${p.k} women move from support to technology. What percentage of the technology team are then women?`,
  right: (p) => F(p.wt + p.k).div(p.mt - p.ms - p.mu + p.wt + p.k).mul(100), alt: (p) => { const t = fill(p); return F((p.wt + p.k) * 100).div(t.tech + p.k); },
  wrong: (p) => { const m = p.mt - p.ms - p.mu; return [[F(p.wt + p.k).div(m + p.wt).mul(100), "You added the women to the top but not to the team's total."], [F(p.wt).div(m + p.wt).mul(100), "This is the share before the move."], [F(p.wt + p.k).div(m).mul(100), "You divided by the number of men in the team."]]; },
  show: p1, explain: () => "Men in technology: 140 − 48 − 22 = 70. After the move there are 40 women and 110 people. 40 ÷ 110 = 36.4%." });

const V = { c: [200, 500, 300], r: [10, 4, 8] };
const wa: Stim = { id: "di-table-2", title: "Three branches of a shoe shop", body: `| Branch | Customers | Customers who returned a pair |\n|---|---|---|\n| Alkapuri | ${V.c[0]} | ${V.r[0]}% |\n| Banjara Hills | ${V.c[1]} | ${V.r[1]}% |\n| Civil Lines | ${V.c[2]} | ${V.r[2]}% |` };
const ret = (p: { c: number[]; r: number[] }) => sum(p.c.map((c, i) => F(c * p.r[i]).div(100)));
calc({ id: "di-tab-wav-1", topic: "di-tables", arch: "tab-wavg", d: 2, secs: 70, stim: wa, p: { ...V }, prompt: () => "What percentage of all customers returned a pair?",
  right: (p) => ret(p).div(sum(p.c)).mul(100), alt: (p) => { let a = 0, n = 0; p.c.forEach((c, i) => { for (let k = 0; k < c; k++) { n++; if (k < (c * p.r[i]) / 100) a++; } }); return F(a * 100).div(n); },
  wrong: (p) => [[sum(p.r).div(3), "You averaged the percentages. The branches have different numbers of customers."], [F(p.r[1]), "This is the largest branch only."], [sum(p.r), "You added the percentages. They are shares of different groups."]],
  show: p1, explain: () => "Returns: 20 + 20 + 24 = 64 of 1,000 customers, which is 6.4%.", trap: "Never average percentages with different bases." });
calc({ id: "di-tab-rat-1", topic: "di-tables", arch: "tab-ratio", d: 2, secs: 70, stim: wa, p: { ...V }, prompt: () => "What share of all the customers who returned a pair were from Banjara Hills?",
  right: (p) => F(p.c[1] * p.r[1]).div(ret(p)), alt: (p) => { const k = p.c.map((c, i) => c * p.r[i]); return F(100).sub(F((k[0] + k[2]) * 100).div(k[0] + k[1] + k[2])); },
  wrong: (p) => [[F(p.c[1] * 100).div(sum(p.c)), "This is its share of customers, not of returns."], [F(p.r[1] * 100).div(sum(p.r)), "You compared the percentages without the number of customers."], [F(p.r[1]), "This is the share of its own customers who returned a pair."]],
  show: p1, explain: () => "4% of 500 = 20 returns. All returns: 20 + 20 + 24 = 64. 20 ÷ 64 = 31.3%." });
calc({ id: "di-tab-wav-2", topic: "di-tables", arch: "tab-wavg", d: 3, secs: 130, stim: wa, p: { ...V, n: 250, t: 8 }, prompt: (p) => `A fourth branch opens and serves ${p.n} customers. The share who returned a pair, across all four branches, becomes ${p.t}%. What is the share at the new branch?`,
  right: (p) => F(p.t).mul(sum(p.c).add(p.n)).div(100).sub(ret(p)).div(p.n).mul(100), alt: (p) => F(p.t).add(F(p.t).sub(ret(p).div(sum(p.c)).mul(100)).mul(sum(p.c)).div(p.n)),
  wrong: (p) => [[F(2 * p.t).sub(ret(p).div(sum(p.c)).mul(100)), "You gave the new branch the same weight as the other three together."], [F(p.t).sub(ret(p).div(sum(p.c)).mul(100)), "This is the rise in the overall share."], [F(4 * p.t).sub(sum(p.r)), "You averaged the four percentages as if the branches were the same size."]],
  show: p1, explain: () => "All four: 8% of 1,250 = 100 returns. The first three had 64, so the new branch had 36 of 250: 14.4%.", fast: "The average rose 1.6 points for 1,000 customers. The new 250 must carry 4 times that above 8: 8 + 6.4 = 14.4." });

const X = { city: ["Pune", "Nagpur", "Nashik"], u: [50, 25, 25], pr: [200, 320, 240], m: [8, 25, 12] };
const mx: Stim = { id: "di-mixed-1", title: "A lamp maker in three cities", body: chart({ type: "bar", title: "Lamps sold (thousand)", labels: X.city, series: [{ name: "Lamps", values: X.u }] }) + `\n\n| City | Price of a lamp | Profit as a share of price |\n|---|---|---|\n${X.city.map((c, i) => `| ${c} | ₹${X.pr[i]} | ${X.m[i]}% |`).join("\n")}` };
calc({ id: "di-mul-mix-1", topic: "di-mixed", arch: "mul-mixed", d: 2, secs: 120, stim: mx, p: { u: X.u, pr: X.pr, m: X.m }, prompt: () => "What is total profit as a percentage of total sales in rupees?",
  right: (p) => { const s = p.u.map((u, i) => F(u * p.pr[i])); return sum(s.map((x, i) => x.mul(p.m[i]))).div(sum(s)); }, alt: (p) => { let prof = F(0), sale = F(0); p.u.forEach((u, i) => { for (let k = 0; k < u; k++) { sale = sale.add(p.pr[i]); prof = prof.add(F(p.pr[i] * p.m[i]).div(100)); } }); return prof.mul(100).div(sale); },
  wrong: (p) => [[sum(p.m).div(3), "You averaged the three margins. The cities have different sales."], [sum(p.u.map((u, i) => u * p.m[i])).div(sum(p.u)), "You weighted by lamps. A margin on price must be weighted by sales in rupees."], [(() => { const s = sum(p.u.map((u, i) => u * p.pr[i])), g = sum(p.u.map((u, i) => F(u * p.pr[i] * p.m[i]).div(100))); return g.mul(100).div(s.sub(g)); })(), "You divided by cost, not by sales."]],
  show: p1, explain: () => "Sales (₹ lakh): Pune 100, Nagpur 80, Nashik 60. Profit: 8 + 20 + 7.2 = 35.2. 35.2 ÷ 240 = 14.7%." });
calc({ id: "di-mul-mix-2", topic: "di-mixed", arch: "mul-mixed", d: 3, secs: 130, stim: mx, p: { u: X.u, pr: X.pr, m: X.m, a: 10, b: 20 }, prompt: (p) => `In Nagpur the price rises by ${p.a}%, and ${p.b}% fewer lamps are sold. The cost of a lamp does not change. By what percentage does Nagpur's profit change?`,
  right: (p) => { const c = F(p.pr[1] * (100 - p.m[1])).div(100), g0 = F(p.pr[1]).sub(c), g1 = F(p.pr[1] * (100 + p.a)).div(100).sub(c); return g1.mul(100 - p.b).div(100).div(g0).sub(1).mul(100); },
  alt: (p) => { const u1 = F(p.u[1] * (100 - p.b)).div(100), cost = F(p.pr[1] * (100 - p.m[1])).div(100); const before = F(p.u[1] * p.pr[1]).sub(cost.mul(p.u[1])), after = u1.mul(p.pr[1] * (100 + p.a)).div(100).sub(cost.mul(u1)); return after.sub(before).mul(100).div(before); },
  wrong: (p) => [[F((100 + p.a) * (100 - p.b)).div(100).sub(100), "This is the change in sales. Costs also fall when fewer lamps are sold."], [F(p.a - p.b), "You added the two percentages."], [(() => { const g = F(p.m[1] + p.a).div(p.m[1]); return g.sub(1).mul(100); })(), "This is the change in profit per lamp. You forgot that fewer are sold."]],
  show: up, explain: () => "Profit per lamp was 25% of ₹320 = ₹80, so cost is ₹240. The new price is ₹352 and profit per lamp ₹112. Before: 25 × 80 = 2,000. After: 20 × 112 = 2,240. Up 12%.", fast: "Profit per lamp × 1.4, lamps × 0.8: 1.12." });

const Y = { v: 5000, r: 12, paid: 540 };
const cf: Stim = { id: "di-conflict-1", title: "Two reports about the same week", body: `**Website report.** The shop had ${num(Y.v)} visits. ${Y.r}% of the visits ended with an order being placed.\n\n**Finance report.** Payment was received for ${Y.paid} of the orders placed in those visits. An order is counted here only when it is paid.` };
{ const placed = F(Y.v * Y.r).div(100), un = placed.sub(Y.paid);
  claims({ id: "di-mul-con-1", topic: "di-mixed", arch: "mul-conflict", d: 3, secs: 90, stim: cf, prompt: "Both reports are correct. Which statement follows?", options: [["10% of the orders placed had not been paid for.", null], ["12% of visits led to a paid order.", "12% is for orders placed. Paid orders are 540 ÷ 5,000 = 10.8% of visits."], ["The website report counted 60 visits too many.", "The gap of 60 is in orders, and both reports are correct."], ["For every 100 paid orders, there were 10 unpaid ones.", "60 unpaid for 540 paid is about 11 for every 100."]],
    holds: (i) => [() => un.mul(10).cmp(placed) === 0, () => F(Y.paid * 100).div(Y.v).cmp(Y.r) === 0, () => F(Y.v - 60).mul(Y.r).div(100).cmp(Y.paid) === 0, () => un.mul(100).div(Y.paid).cmp(10) === 0][i](), explain: "Orders placed: 12% of 5,000 = 600. Paid: 540. So 60 of 600, or 10%, were not paid for. The reports differ because they define an order differently.", trap: "Check what each source counts before you call one of them wrong." }); }

import type { OpenProblem } from "@/lib/types";

/** Written cases. Every figure in the text and every checked number comes from the exhibit constants in this file. */
const n = (x: number, dp = 1) => x.toLocaleString("en-IN", { maximumFractionDigits: dp }).replace("-", "−");
const lakh = (x: number, dp = 1) => `${x < 0 ? "−" : ""}₹${n(Math.abs(x) / 1e5, dp)} lakh`;
const crore = (x: number, dp = 2) => `${x < 0 ? "−" : ""}₹${n(Math.abs(x) / 1e7, dp)} crore`;
const table = (h: string[], rows: (string | number)[][]) => `| ${h.join(" | ")} |\n|${h.map((_, i) => (i ? "---:" : "---")).join("|")}|\n${rows.map((r) => `| ${r.join(" | ")} |`).join("\n")}`;
const chart = (o: object) => "```chart\n" + JSON.stringify(o) + "\n```";
const base = { kind: "open" as const, pillar: "product" as const, competency: "product" as const, category: "product/case" as const, };
const HOW = "Answer the parts in order. Type the numbers where a box asks for them: they are checked. Then write, compare and mark yourself.";

// ───────── 1. Profit fell although sales rose ─────────
const L = { homeN: [30000, 24000], homeP: [400, 420], homeV: [240, 250], hotN: [10000, 20000], hotP: [300, 290], hotV: [240, 255], fix: [4000000, 4200000], homeH: 0.5, hotH: 0.8, late: [26, 41] };
const lp = (y: 0 | 1) => L.homeN[y] * (L.homeP[y] - L.homeV[y]) + L.hotN[y] * (L.hotP[y] - L.hotV[y]) - L.fix[y];
const homeM = L.homeP[1] - L.homeV[1], hotM = L.hotP[1] - L.hotV[1], backN = L.homeN[0] - L.homeN[1], cutN = L.hotN[1] - L.hotN[0];
export const laundry = { profit: [lp(0), lp(1)], homeVolume: (L.homeN[1] - L.homeN[0]) * (L.homeP[0] - L.homeV[0]), perHour: [homeM / L.homeH, hotM / L.hotH], plan: backN * homeM - cutN * hotM };

// ───────── 2. Enter a new city? ─────────
const E = { pop: 3000000, need: 45, years: 3, price: 1800, chain: 40, stores: 4, share: 12, two: 2, twoShare: 8, margin: 55, fixed: 4500000, open: 6000000, rule: 4 };
const chainMkt = ((E.pop * E.need) / 100 / E.years) * E.price * (E.chain / 100);
const plan = (stores: number, share: number) => (chainMkt * share * E.margin) / 1e4 - stores * E.fixed;
export const glasses = { market: chainMkt / (E.chain / 100), chainMkt, four: plan(E.stores, E.share), two: plan(E.two, E.twoShare), pay4: (E.stores * E.open) / plan(E.stores, E.share), pay2: (E.two * E.open) / plan(E.two, E.twoShare), even4: (E.stores * E.fixed * 1e4) / (chainMkt * E.margin) };

// ───────── 3. Late lab reports ─────────
const Q = { arr: [90, 110, 70, 30, 20], collect: 80, spin: 72, analyse: 60, sign: 45, normal: 70, promise: 2 };
const longest = (cap: number) => { let q = 0, m = 0; for (const a of Q.arr) { q = Math.max(0, q + a - cap); m = Math.max(m, q); } return m; };
const finish = (cap: number) => { let q = 0; for (const a of Q.arr) q = Math.max(0, q + a - cap); return 12 + q / cap; };
const clock = (h: number) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
export const lab = { queue: longest(Q.sign), wait: longest(Q.sign) / Q.sign, signAuto: Q.sign / (1 - Q.normal / 100), queueNew: longest(Q.analyse), waitNew: longest(Q.analyse) / Q.analyse, end: finish(Q.sign), endNew: finish(Q.analyse) };

// ───────── 4. Who gets a scooter loan? ─────────
const G = { name: ["Salaried, score 700 or more", "Salaried, below 700", "Self-employed, score 700 or more", "Self-employed, below 700"], n: [2000, 1500, 1200, 1300], bad: [3, 8, 9, 18], gain: 9000, loss: 51000, call: 300, callTo: 7 };
const each = (i: number, k = 1) => G.gain - ((G.gain + G.loss) * G.bad[i] * k) / 100, tot = (ids: number[], k = 1) => ids.reduce((a, i) => a + G.n[i] * each(i, k), 0);
export const loans = { even: (100 * G.gain) / (G.gain + G.loss), now: tot([0, 1]), rule700: tot([0, 2]), best: tot([0, 1, 2]), stress: tot([0, 1, 2], 1.5), callGain: ((G.gain + G.loss) * (G.bad[2] - G.callTo)) / 100 - G.call };

// ───────── 5. Where should the new cycles go? ─────────
const Z = { name: ["Metro stations", "Campuses", "Lakes and parks", "Business parks"], n: [2000, 1500, 2500, 2000], wd: [5, 4, 1, 3.5], we: [2, 3, 6.5, 0.5], fare: [10, 8, 15, 10], cost: [28, 20, 30, 25], test: [10, 20, 5, 2], add: 25, buy: 9000, life: 4, move: 300 };
const rides = (i: number) => 5 * Z.wd[i] + 2 * Z.we[i], avg = (i: number) => rides(i) * Z.fare[i] - 7 * Z.cost[i], extra = (i: number) => (rides(i) * Z.test[i] * Z.fare[i]) / Z.add - 7 * Z.cost[i];
const moved = (Z.n[1] * Z.add) / 100;
export const cycles = { avg: [0, 1, 2, 3].map(avg), extra: [0, 1, 2, 3].map(extra), payYears: Z.buy / extra(1) / 52, perMoved: extra(1) - extra(3), moved, year: moved * (extra(1) - extra(3)) * 52 };

export const WRITTEN_CASES: OpenProblem[] = [
  {
    ...base, id: "case-laundry", title: "Sales are up, profit is down: a laundry company", difficulty: "Medium", tracks: ["consulting", "apm"], tags: ["profitability", "bridge", "bottleneck"], targetMin: 30,
    statement: `A laundry company washes for homes. Last year it also began to wash for hotels. Sales went up, but profit fell. The owner asks why, and what to do.

**Exhibit 1. Two years**

${table(["", "Last year", "This year"], [["Home orders", ...L.homeN.map((x) => n(x))], ["Price per home order", ...L.homeP.map((x) => `₹${x}`)], ["Cost that changes with each home order", ...L.homeV.map((x) => `₹${x}`)], ["Hotel orders", ...L.hotN.map((x) => n(x))], ["Price per hotel order", ...L.hotP.map((x) => `₹${x}`)], ["Cost that changes with each hotel order", ...L.hotV.map((x) => `₹${x}`)], ["Rent, salaries, machines", ...L.fix.map((x) => lakh(x))], ["Hours until a home order is back", ...L.late]])}

**Exhibit 2. Machines.** A home order takes ${L.homeH} machine hours, a hotel order ${L.hotH}. The machines can run 28,000 hours a year.

**Exhibit 3. Why home customers left this year**

${chart({ type: "bar", title: "Main reason given (% of customers who left)", unit: "%", labels: ["Late delivery", "Moved away", "Price", "Quality"], series: [{ name: "Share", values: [52, 20, 14, 14] }] })}

${HOW}`,
    sections: [
      { id: "what", title: "How far did profit fall?", prompt: "Work out profit for both years. Then say in one sentence what happened to sales and profit.",
        checks: [{ label: "Profit last year", unit: "₹ lakh", value: laundry.profit[0] / 1e5, tol: 0.05 }, { label: "Profit this year", unit: "₹ lakh", value: laundry.profit[1] / 1e5, tol: 0.05 }],
        model: `Last year: 30,000 × 160 = ₹48 lakh from homes and 10,000 × 60 = ₹6 lakh from hotels, minus ₹40 lakh = **${lakh(laundry.profit[0])}**. This year: 24,000 × 170 = ₹40.8 lakh and 20,000 × 35 = ₹7 lakh, minus ₹42 lakh = **${lakh(laundry.profit[1])}**.\n\nSales rose from ₹150 lakh to ₹158.8 lakh, about 6%. Profit fell by ${lakh(laundry.profit[0] - laundry.profit[1])}, more than half.` },
      { id: "bridge", title: "Which change cost the most?", prompt: "Split the fall into home volume, home margin, hotel volume, hotel margin and fixed cost. Value a change in volume at last year's margin, and a change in margin at this year's volume.",
        checks: [{ label: "Effect of the lost home orders (with a minus sign if profit falls)", unit: "₹ lakh", value: laundry.homeVolume / 1e5, tol: 0.05 }],
        model: `${table(["Change", "Effect"], [["6,000 fewer home orders × ₹160", lakh(laundry.homeVolume)], ["Home margin up ₹10 × 24,000", lakh((homeM - (L.homeP[0] - L.homeV[0])) * L.homeN[1])], ["10,000 more hotel orders × ₹60", lakh(cutN * (L.hotP[0] - L.hotV[0]))], ["Hotel margin down ₹25 × 20,000", lakh((hotM - (L.hotP[0] - L.hotV[0])) * L.hotN[1])], ["Fixed cost", lakh(L.fix[0] - L.fix[1])], ["**Total**", `**${lakh(laundry.profit[1] - laundry.profit[0])}**`]])}\n\nThe lost home orders are the largest item. The hotel business grew, but its thinner margin ate most of that growth.` },
      { id: "cause", title: "Why did home customers leave?", prompt: "Connect the exhibits. Compare the two kinds of orders by what is scarce.",
        checks: [{ label: "Home: profit per machine hour", unit: "₹", value: laundry.perHour[0], tol: 0.5 }, { label: "Hotels: profit per machine hour", unit: "₹", value: laundry.perHour[1], tol: 0.5 }],
        model: `This year the machines are full: 24,000 × 0.5 + 20,000 × 0.8 = 28,000 hours, exactly the limit. Last year 23,000 hours were used. Home orders now come back after 41 hours, not 26, and late delivery is the main reason for leaving. So hotel work probably pushed home orders to the back of the queue.\n\nPer machine hour, a home order brings 170 ÷ 0.5 = **₹340** and a hotel order 35 ÷ 0.8 = **₹44**. The company fills its scarcest resource with its least valuable work.\n\nThis is a strong hint, not a proof. I would check whether customers left mostly after late orders.` },
      { id: "do", title: "What should the owner do?", prompt: "Give one main recommendation with its value. Assume that hotel orders go back to last year's number and all 6,000 lost home orders return, at this year's prices and costs.",
        checks: [{ label: "Profit gained by this plan", unit: "₹ lakh a year", value: laundry.plan / 1e5, tol: 0.05 }],
        model: `**Serve homes first, and keep only as much hotel work as the machines can take without delay.** Cutting hotel orders from 20,000 to 10,000 frees 8,000 machine hours. The 6,000 home orders need only 3,000.\n\nGain: 6,000 × 170 = ₹10.2 lakh. Loss: 10,000 × 35 = ₹3.5 lakh. Net **+${lakh(laundry.plan)}** a year, so profit goes to about ${lakh(laundry.profit[1] + laundry.plan)}.\n\nWhy not cut only 3,750 hotel orders, just enough to free 3,000 hours? On paper that brings ₹8.9 lakh. But the machines would be full again, and full machines are what made delivery slow. At last year's 23,000 hours it took 26 hours.\n\nLater, some of the free hours can go to hotels that accept slower service, or that pay more. At last year's hotel margin of ₹60 the hotel work would bring about 1.7 times as much.` },
      { id: "risk", title: "What could be wrong, and what happens on Monday?", prompt: "Name the weakest assumption and the first two steps.",
        model: `**Weakest assumption:** that lost customers come back. Exhibit 3 says that 20% moved away, and only 52% left because of late delivery. If just those 52% return (3,120 orders), the gain is 5.3 − 3.5 = ₹1.8 lakh. If only a third return (2,000 orders), the plan loses ₹0.1 lakh and is not worth it on its own. The break-even is about 2,060 orders (3.5 lakh ÷ 170).\n\n**First steps:** 1. Give home orders priority on the machines for four weeks, and measure delivery hours. That costs little. 2. Call 100 customers who left, and offer the old delivery time of about 26 hours. Check the hotel contracts before any order is cut, because there may be penalties.` },
    ],
    rubric: ["Profit is right for both years, and the answer says that sales rose", "The fall is split into volume, margin and fixed cost, and the parts add up", "Names the lost home orders as the largest part", "Sees that the machines are full and compares profit per machine hour", "Links late delivery to the hotel work, and says that this is not proven", "Gives one main recommendation with its value in rupees", "Names the weakest assumption and tests how wrong it may be", "Ends with concrete first steps"],
    samples: [
      { label: "Strong", got: [0, 1, 2, 3, 4, 5, 6, 7], comment: "Short, but it has a number for every claim, and it says what would make the plan fail.", text: "Sales rose 6%, but profit fell from ₹14 lakh to ₹5.8 lakh.\n\nThe fall of ₹8.2 lakh: lost home orders −9.6, better home margin +2.4, more hotel orders +6, thinner hotel margin −5, fixed cost −2. The lost home orders are the biggest part.\n\nMachines are full at 28,000 hours. A home order earns ₹340 per machine hour, a hotel order only ₹44. Since hotels came, home orders take 41 hours instead of 26, and 52% of those who left say \"late\". Hotels probably push homes back, though I can't prove it from this data.\n\n**Put homes first and take hotel work back to 10,000 orders.** If all 6,000 home orders return, profit rises by 10.2 − 3.5 = ₹6.7 lakh. It needs about 2,060 of them to break even, so customers returning is the weak point.\n\nFirst: four weeks of priority for homes, measure delivery time, and call 100 customers who left. Read the hotel contracts before cutting." },
      { label: "Average", got: [0, 2, 5], comment: "The numbers are right and it finds the lost home orders. But it never asks why they left, so more advertising sends new customers into the same 41-hour delay.", text: "Profit was ₹14 lakh and is now ₹5.8 lakh, although sales rose by about 6%.\n\nThe main reason is that 6,000 home orders were lost. At ₹160 each that is ₹9.6 lakh.\n\nI recommend a marketing campaign for home customers, with a discount of ₹20 on the first order. If the 6,000 orders come back at ₹170, that brings ₹10.2 lakh." },
      { label: "Weak", got: [], comment: "A list that would fit any company. It uses no number from the exhibits, and higher prices and lower cost answer a question that nobody asked.", text: "Profit = revenue − cost. Revenue can fall because of price or volume. Cost can rise because of fixed or variable cost.\n\nThe company should increase prices, reduce cost, improve quality, use digital marketing and motivate its employees. It can also expand to other cities, because the laundry market is growing." },
    ],
    context: { why: "The most common case type: profit moved, find out why. The exhibits are arranged so that sales growth hides the problem and the machine hours explain it.", traps: ["Stopping at \"sales rose, so cost is the problem\".", "Comparing profit per order when machine hours are scarce.", "Recommending growth while the machines are full."], followUps: ["What price would make a hotel order as good as a home order per machine hour?", "Would a new machine for ₹12 lakh be a better answer?", "How would you test the link between hotels and lost customers?"] },
  },
  {
    ...base, id: "case-glasses", title: "Should a chain of optical shops enter a new city?", difficulty: "Medium", tracks: ["consulting", "apm"], tags: ["market entry", "payback", "break-even"], targetMin: 30,
    statement: `A chain sells glasses in five cities. It thinks about opening ${E.stores} shops in a sixth. The board opens a city only if the money is back within ${E.rule} years. Should it go?

**Exhibit 1. The city**

${table(["", ""], [["People", `${n(E.pop / 1e5)} lakh`], ["Need glasses", `${E.need}%`], ["Buy a new pair every", `${E.years} years`], ["Average price of a pair", `₹${n(E.price)}`], ["Sales that go to chains (the rest goes to small shops)", `${E.chain}%`]])}

**Exhibit 2. Two plans, once the shops are known**

${table(["", `${E.stores} shops across the city`, `${E.two} shops in the two busiest markets`], [["Share of the sales of all chains", `${E.share}%`, `${E.twoShare}%`], ["Left from each rupee of sales after glasses and commission", `${E.margin} paise`, `${E.margin} paise`], ["Rent and salaries per shop, a year", lakh(E.fixed), lakh(E.fixed)], ["Cost to open one shop", lakh(E.open), lakh(E.open)]])}

The shares are the chain's own estimate, from the third year in its other cities. Use these figures for every year. ${HOW}`,
    sections: [
      { id: "size", title: "How big is the market?", prompt: "Size the yearly sales of glasses in the city, then the part that goes to chains.",
        checks: [{ label: "All glasses", unit: "₹ crore a year", value: glasses.market / 1e7, tol: 0.1 }, { label: "Chains only", unit: "₹ crore a year", value: glasses.chainMkt / 1e7, tol: 0.1 }],
        model: `30 lakh × 45% = 13.5 lakh people with glasses. One pair every three years: 13.5 ÷ 3 = 4.5 lakh pairs. 4.5 lakh × 1,800 = ₹81 crore a year. Chains get 40%: **${crore(glasses.chainMkt, 1)}**.` },
      { id: "four", title: "Does the plan with four shops pass?", prompt: "Yearly profit, payback, and the board's rule.",
        checks: [{ label: "Yearly profit, four shops", unit: "₹ lakh", value: glasses.four / 1e5, tol: 0.3 }, { label: "Payback, four shops", unit: "years", value: glasses.pay4, tol: 0.1 }],
        model: `Sales: 12% × 32.4 crore = ₹3.89 crore. 55% of that is left: ₹2.14 crore. Rent and salaries: 4 × 45 lakh = ₹1.8 crore. Profit: **${lakh(glasses.four)}** a year.\n\nOpening costs 4 × 60 lakh = ₹2.4 crore. Payback: 240 ÷ 33.8 = **${n(glasses.pay4)} years**. The rule is four years, so **this plan fails**.` },
      { id: "two", title: "And two shops?", prompt: "The same calculation. Why is it better although sales are lower?",
        checks: [{ label: "Yearly profit, two shops", unit: "₹ lakh", value: glasses.two / 1e5, tol: 0.5 }, { label: "Payback, two shops", unit: "years", value: glasses.pay2, tol: 0.06 }],
        model: `Sales: 8% × 32.4 crore = ₹2.59 crore, and 55% of that is ₹1.43 crore. Rent and salaries: ₹0.9 crore. Profit: **${lakh(glasses.two)}**. Opening: ₹1.2 crore. Payback: 120 ÷ 52.6 = **${n(glasses.pay2)} years**. It passes.\n\nThe third and fourth shop add only 4 points of share: 4% × 32.4 crore × 55% = ₹71 lakh a year, but they cost ₹90 lakh in rent and salaries. **They lose money from the first day.**` },
      { id: "true", title: "What must be true?", prompt: "Find the share at which the four shops just cover rent and salaries. Then name the two facts you would check before you sign a lease.",
        checks: [{ label: "Break-even share, four shops", unit: "% of chain sales", value: glasses.even4, tol: 0.1 }],
        model: `Four shops need 180 lakh ÷ 55% = ₹3.27 crore of sales. 3.27 ÷ 32.4 = **${n(glasses.even4)}%** of the chains' sales. The plan expects 12%, so there is little room for error. Two shops need only about 5%, and the plan expects 8%. But the board also wants its money back in four years: for that, two shops need (90 + 30) ÷ 55% = ₹218 lakh of sales, or **6.7%**. So the real room is 1.3 points.\n\nCheck first: **1.** Do the two busiest markets really bring 8%? Count people who enter the shops of other chains there for a week. **2.** Rent. If it is much higher in the busiest markets, the advantage gets smaller. In these figures rent and salaries are the same for all shops, which is doubtful. **3.** How fast did the share grow in the other cities? The 8% is a third-year figure. With 4%, then 6%, then 8%, two shops pay back in about 4.3 years, and the plan would fail the rule.` },
      { id: "rec", title: "Your recommendation to the board", prompt: "At most five sentences. Start with the answer.",
        model: `**Enter, but with two shops and not four.** Two shops in the busiest markets earn about ₹53 lakh a year and pay back in 2.3 years, inside your four-year rule. Four shops would need more than seven years, because the third and fourth cost more in rent and salaries than they bring.\n\nThe plan needs a share of 6.7% to keep the four-year rule, and we expect 8% only from the third year, so I would sign only after a week of visitor counts and a look at how fast the other cities grew.` },
    ],
    rubric: ["Market size is right and built in clear steps", "Uses the chains' part of the market and not the whole market", "Profit and payback of the four-shop plan are right and compared with the four-year rule", "Finds that two shops pass, and compares the plans", "Explains why: the last two shops cost more than they add", "Finds the share at which a plan breaks even, and says how much room there is", "Names facts to check before signing, tied to these numbers", "Starts the recommendation with a clear answer"],
    samples: [
      { label: "Strong", got: [0, 1, 2, 3, 4, 5, 6, 7], comment: "It looks at what the last two shops add. That is the insight in this case.", text: "**Go in with two shops, not four.**\n\nMarket: 30 lakh × 45% ÷ 3 = 4.5 lakh pairs × ₹1,800 = ₹81 crore. Chains have 40% = ₹32.4 crore.\n\nFour shops: 12% = ₹3.89 crore of sales. 55% of it is ₹2.14 crore, minus ₹1.8 crore for rent and salaries = ₹34 lakh a year. Opening costs ₹2.4 crore, so payback is 7.1 years. The rule is 4. It fails.\n\nTwo shops: 8% = ₹2.59 crore, ₹53 lakh a year after costs, ₹1.2 crore to open, 2.3 years. It passes.\n\nWhy: shops three and four add ₹71 lakh and cost ₹90 lakh in rent and salaries.\n\nFour shops need a 10.1% share just to cover rent and salaries, and we expect 12%. Two shops need about 5% and expect 8%.\n\nBefore signing I would count visitors at other chains in the two markets for a week, and get real rent offers there." },
      { label: "Average", got: [0, 1, 2, 7], comment: "The arithmetic is right and the answer to the question asked is right. But the second plan was in the exhibit, and it was not tested.", text: "**Don't enter this city.**\n\nMarket: 4.5 lakh pairs a year × ₹1,800 = ₹81 crore. Chains 40% = ₹32.4 crore. With 12% we get ₹3.89 crore.\n\nMargin 55% = ₹2.14 crore, minus ₹1.8 crore = ₹34 lakh a year. The four shops cost ₹2.4 crore. Payback about 7 years. The board wants 4 years." },
      { label: "Weak", got: [], comment: "It takes all people with glasses as buyers every year and all sales as reachable. Then it adds general points and never uses the board's rule.", text: "The city has 13.5 lakh people who need glasses, so the market is 13.5 lakh × 1,800 = ₹243 crore. This is a very big market and the company should capture it.\n\nStrengths: known brand. Weakness: new city. Opportunity: growing screen time. Threat: online competitors.\n\nThe company should enter with four shops and strong marketing." },
    ],
    context: { why: "Market entry in the form that tests use: size, share, profit, a rule to pass, and a smaller option that most people skip.", traps: ["Using all glasses sold and not the chains' part.", "Forgetting that a pair lasts three years.", "Judging the four shops as one block."], followUps: ["Would a franchise change the answer?", "The first year reaches only half the share. What happens to payback?", "Which other city data would you ask for first?"] },
  },
  {
    ...base, id: "case-lab", title: "Blood reports are late: find the slow step", difficulty: "Medium", tracks: ["consulting", "apm"], tags: ["operations", "bottleneck", "queue"], targetMin: 25,
    statement: `A lab promises blood reports within ${Q.promise} hours. In the late morning many are late. The manager wants a second analyser for ₹40 lakh. You have a day to find out whether that helps.

**Exhibit 1. Samples that arrive**

${chart({ type: "bar", title: "Samples per hour on a normal morning", labels: ["7 to 8", "8 to 9", "9 to 10", "10 to 11", "11 to 12"], series: [{ name: "Samples", values: Q.arr }] })}

After 12 nothing arrives. Within each hour, samples come evenly.

**Exhibit 2. The steps**

${table(["Step", "Can handle per hour"], [["Label and register", Q.collect], ["Spin", Q.spin], ["Analyse", Q.analyse], ["Doctor checks and signs each report", Q.sign]])}

**Exhibit 3. Options**

${table(["Option", "Cost", "What it does"], [["A. Second analyser", "₹40 lakh once", "Doubles the analyser"], ["B. Second doctor from 7 until all reports are signed", "₹1.5 lakh a month", "Doubles signing"], ["C. Software releases normal reports", "₹3 lakh once", `${Q.normal}% of reports are normal and need no doctor`]])}

The steps work at the same time, one after the other. To keep it simple, treat the whole lab as one line that moves at the speed of its slowest step. The work itself takes a few minutes. ${HOW}`,
    sections: [
      { id: "slow", title: "Which step decides the speed, and how long is the queue?", prompt: "Follow the slowest step hour by hour. How many samples have arrived but are not yet signed at 10 o'clock, when the queue is longest? How long does a sample that arrives then wait?",
        checks: [{ label: "Arrived but not signed at 10:00", unit: "samples", value: lab.queue, tol: 0 }, { label: "Wait at 10:00", unit: "hours", value: lab.wait, tol: 0.05 }],
        model: `Signing is the slowest step: 45 an hour.\n\n${table(["Hour", "Arrive", "Signed", "Waiting at the end"], (() => { let q = 0; return Q.arr.map((a, i) => { const d = Math.min(q + a, Q.sign); q += a - d; return [`${7 + i} to ${8 + i}`, a, d, q]; }); })())}\n\nAt 10:00, **135** are waiting. 135 ÷ 45 = **3 hours**. The promise is 2. The last report is signed at about ${clock(lab.end)}.` },
      { id: "analyser", title: "Does the second analyser help?", prompt: "Say what happens to the longest wait with option A, and why.",
        checks: [{ label: "Longest wait with option A", unit: "hours", value: lab.wait, tol: 0.05 }],
        model: `No. The analyser already handles 60 an hour, more than the 45 that the doctor signs. With two analysers the samples would only wait in front of the doctor's desk. The longest wait stays **3 hours**, and ₹40 lakh are gone.` },
      { id: "best", title: "Compare B and C", prompt: "For option C, first find how many reports an hour the signing step can now pass. Then find the new slowest step and the new longest wait. Do the same for option B, and compare the costs.",
        checks: [{ label: "Reports per hour that pass signing with C", unit: "an hour", value: lab.signAuto, tol: 1 }, { label: "Longest wait with C", unit: "hours", value: lab.waitNew, tol: 0.05 }],
        model: `With C the doctor sees only 30% of reports. 45 ÷ 0.3 = **150** an hour can pass. With B it is 90 an hour. In both cases the analyser becomes the slowest step, at 60 an hour, so **both give the same result**: at 10:00 the queue is ${lab.queueNew}, and 90 ÷ 60 = **${n(lab.waitNew)} hours**. That keeps the promise.\n\nC costs ₹3 lakh once. B costs ₹1.5 lakh every month, so C is cheaper after two months.` },
      { id: "rec", title: "Recommendation, risk and next slow step", prompt: "What do you tell the manager? What could go wrong with C, and how would you make it safe?",
        model: `**Don't buy the analyser. Let software release normal reports.** The longest wait falls from 3 to 1.5 hours for ₹3 lakh.\n\n**Risk:** a report that looks normal may not be. Doctors should set the limits, and anything outside them, or very different from the patient's last report, goes to a doctor. For the first month a doctor reads a sample of the released reports. Check also that the rules for labs allow this.\n\n**Until it works:** a second doctor in the mornings, for a month or two.\n\n**Next:** now the analyser is the slowest step. If mornings grow by more than about a tenth, the queue comes close to 2 hours again. Only then does a second analyser make sense.` },
    ],
    rubric: ["Finds that signing is the slowest step", "Follows the queue hour by hour and gets 135", "Turns the queue into a wait and compares it with the 2-hour promise", "Shows that the second analyser changes nothing, with the reason", "Sees that after the fix the analyser is the slowest step", "Compares B and C on result and on cost", "Names the medical risk and a way to control it", "Gives a clear recommendation and says when it would change"],
    samples: [
      { label: "Strong", got: [0, 1, 2, 3, 4, 5, 6, 7], comment: "It follows the queue, sees where the slow step moves, and takes the medical risk seriously.", text: "**Don't buy the analyser. Release normal reports by software.**\n\nThe doctor signs 45 an hour, the slowest step. Queue: 45 at 8:00, 110 at 9:00, 135 at 10:00, then it falls. 135 ÷ 45 = 3 hours, and we promise 2.\n\nA second analyser raises a step that is not the limit. The wait stays 3 hours.\n\nWith the software the doctor sees 30% of reports, so 150 an hour can pass. Now the analyser (60) is the limit: the longest queue is 90, and the wait 1.5 hours. A second doctor gives the same 1.5 hours, but costs ₹1.5 lakh every month and not ₹3 lakh once.\n\nRisk: a wrong \"normal\". Doctors set the limits and check a sample every day in the first month.\n\nI would look at an analyser again when mornings grow by a tenth or more, because then the wait is close to 2 hours." },
      { label: "Average", got: [0, 3, 7], comment: "The right step and the right verdict on the analyser. But there is no queue, no wait and no cost, so the manager can't see whether the promise is kept.", text: "The slowest step is the doctor, with 45 reports an hour. The analyser does 60. So a second analyser does not help, because samples would wait for the doctor.\n\nI recommend a second doctor. This doubles the speed to 90 an hour. If the lab gets many more samples later, the decision should be looked at again." },
      { label: "Weak", got: [], comment: "It compares the daily total with the analyser and ignores the hours. 320 samples in 5 hours is 64 an hour, but the queue comes from the rush, and the doctor's step isn't mentioned.", text: "In total 320 samples come in 5 hours, so 64 an hour. The analyser can do only 60 an hour. So the analyser is too slow and the lab should buy the second one. It costs ₹40 lakh, but patients will be happier and the lab will get more customers." },
    ],
    context: { why: "Operations cases test one idea: the slowest step sets the speed. The second question is always where the limit moves once you fix it.", traps: ["Averaging over the morning, which hides the rush.", "Improving a step that is not the limit.", "Forgetting that the limit moves."], followUps: ["Patients could book a time. What would that change?", "What if 10% of samples must be analysed twice?", "How would you prove in one morning that the doctor is the slow step?"] },
  },
  {
    ...base, id: "case-scooter-loans", title: "Who should get a scooter loan?", difficulty: "Hard", tracks: ["consulting", "apm"], tags: ["credit risk", "cut-off", "stress test"], targetMin: 35,
    statement: `A lender gives loans for scooters, today only to people with a salary. The sales team proposes a new rule: "Everyone with a credit score of 700 or more, and nobody else." Decide which applicants should get a loan.

**Exhibit 1. Applicants in a year**

${table(["Group", "Applicants", "Expected to default"], G.name.map((g, i) => [g, n(G.n[i]), `${G.bad[i]}%`]))}

For people with a salary, the default rates come from the lender's own loans. For the self-employed they come from a credit bureau, for loans given by other lenders.

**Exhibit 2. One loan.** A loan that is paid back earns ₹${n(G.gain)} after all costs. A loan that defaults loses ₹${n(G.loss)}.

**Exhibit 3. Reminder calls.** Calls before each due date cost ₹${G.call} per loan. In a test with self-employed borrowers with a score of 700 or more, they lowered defaults from ${G.bad[2]}% to ${G.callTo}%.

Everyone who is approved takes the loan. ${HOW}`,
    sections: [
      { id: "even", title: "At which default rate does a loan break even?", prompt: "Use Exhibit 2 only.",
        checks: [{ label: "Break-even default rate", unit: "%", value: loans.even, tol: 0.1 }],
        model: `Gain × share that pays = loss × share that defaults. 9,000 ÷ (9,000 + 51,000) = **${n(loans.even)}%**. A group is worth lending to while its default rate is below 15%.\n\nPer applicant the profit is 9,000 − 60,000 × default rate.` },
      { id: "compare", title: "Compare three rules", prompt: "Expected yearly profit of (a) today's rule, (b) the sales team's rule, (c) your best rule.",
        checks: [{ label: "Today: all with a salary", unit: "₹ lakh", value: loans.now / 1e5, tol: 0.1 }, { label: "Sales team: score 700 or more", unit: "₹ lakh", value: loans.rule700 / 1e5, tol: 0.1 }, { label: "Best rule", unit: "₹ lakh", value: loans.best / 1e5, tol: 0.1 }],
        model: `${table(["Group", "Profit per applicant", "Whole group"], G.name.map((g, i) => [g, `${each(i) < 0 ? "−" : ""}₹${n(Math.abs(each(i)))}`, lakh(G.n[i] * each(i))]))}\n\n(a) Today: 144 + 63 = **${lakh(loans.now)}**. (b) 700 or more: 144 + 43.2 = **${lakh(loans.rule700)}**. (c) Everyone except the self-employed below 700: **${lakh(loans.best)}**.\n\nThe sales team's rule is **worse than today's**. It drops 1,500 people with a salary who default at 8%, well below 15%.` },
      { id: "stress", title: "Does it survive a bad year?", prompt: "Let every default rate rise by half (3% becomes 4.5%). What does your best rule earn, and which groups still earn a profit?",
        checks: [{ label: "Best rule in a bad year", unit: "₹ lakh", value: loans.stress / 1e5, tol: 0.1 }],
        model: `Default rates become 4.5%, 12% and 13.5%. All three groups stay below 15%. Profit: ${[0, 1, 2].map((i) => n((G.n[i] * each(i, 1.5)) / 1e5)).join(" + ")} = **${lakh(loans.stress)}**, about a third less.\n\nThe self-employed with 700 or more have the least room: at 13.5% they earn only ₹900 each.` },
      { id: "calls", title: "Are the reminder calls worth it?", prompt: "Net gain per loan for the group in the test.",
        checks: [{ label: "Net gain per loan", unit: "₹", value: loans.callGain, tol: 1 }],
        model: `In every 100 loans, two defaults are avoided. Each is worth 9,000 + 51,000 = ₹60,000, because a loss turns into a gain. 2% × 60,000 = ₹1,200 per loan, minus ₹300 = **₹${n(loans.callGain)}**. For 1,200 loans that is ₹10.8 lakh a year.\n\nDon't assume the same effect for other groups. Among people with a salary and a high score only 3% default. If calls again prevent two of nine defaults, that is 0.67 points, or ₹400 for ₹300: hardly worth it.` },
      { id: "rec", title: "Recommendation and how to start", prompt: "Start with the rule and its value. Then: which number do you trust least, and how would you find out cheaply?",
        model: `**Keep lending to everyone with a salary, and add the self-employed with a score of 700 or more, with reminder calls.** Expected profit rises from ₹207 lakh to about ₹250 lakh, or ₹261 lakh with the calls. Don't lend to the self-employed below 700: at 18% they lose ₹1,800 per loan.\n\n**The 9% is the weakest number.** It comes from other lenders' customers. Our applicants may be those whom others refused.\n\n**Start with 300 loans** in this group and follow them. With calls we expect 7%, about 21 defaults over the life of the loans. Break-even with calls is 8,700 ÷ 60,000 = 14.5%, about 44. Defaults take time to appear, so compare these loans with our salaried loans **of the same age**, and set the limit before the start.\n\nThe score is not a rule by itself. Also check that the rule treats people fairly, and that we can explain a refusal.` },
    ],
    rubric: ["Break-even rate is right and used for the decision", "Profit of all three rules is right", "Says that the sales team's rule is worse than today's, and why", "Leaves out only the group above the break-even rate", "Tests the plan with higher default rates", "Values the calls with the full difference between a good and a bad loan, minus their cost", "Sees that the 9% comes from other lenders, and proposes a small test with a limit", "Starts the recommendation with a clear rule and its value"],
    samples: [
      { label: "Strong", got: [0, 1, 2, 3, 4, 5, 6, 7], comment: "Every group is judged by the same limit, and the weakest number gets a test.", text: "**Lend to everyone with a salary, plus the self-employed with 700 or more. That earns about ₹250 lakh a year, against ₹207 lakh today.**\n\nA loan breaks even at 9 ÷ 60 = 15% defaults. Three groups are below that (3%, 8%, 9%). The fourth, at 18%, loses ₹1,800 per loan.\n\nThe sales team's rule earns only ₹187 lakh, less than today. It throws out 1,500 people with a salary at 8%, who bring ₹63 lakh.\n\nBad year, all rates up by half: 4.5%, 12%, 13.5%. Still below 15%, profit ₹164 lakh.\n\nCalls: 2% × ₹60,000 = ₹1,200 saved for ₹300. Do it for the self-employed, ₹900 net per loan.\n\nI trust the 9% least, because it comes from other lenders' customers. Start with 300 loans, and compare them with our salaried loans of the same age. Stop if they are heading above 15%." },
      { label: "Average", got: [0, 1, 2, 3], comment: "All profits are right and so is the rule. But a bad year, the calls and the source of the 9% are missing, so the lender would jump in with 1,200 loans on somebody else's data.", text: "Break-even: 9,000 ÷ 60,000 = 15%.\n\nToday: ₹144 lakh + ₹63 lakh = ₹207 lakh. Score 700 rule: ₹144 lakh + ₹43.2 lakh = ₹187.2 lakh. All groups below 15%: ₹250.2 lakh.\n\nThe 700 rule is worse than today, because it loses the salaried group below 700, which is profitable. The lender should approve the first three groups and refuse the last one." },
      { label: "Weak", got: [], comment: "It follows a feeling about \"risky\" people. There is no break-even, and it accepts a rule that earns less than the current one.", text: "A credit score above 700 is good, so these people are safe. People below 700 are risky and will not pay. So the sales team is right.\n\nThe bank should also ask for more documents and take a guarantee. Defaults are bad for the bank, so it should keep them as low as possible." },
    ],
    context: { why: "Lending cases ask for a cut-off. The test is whether you judge each group by its own profit, and not by a round number such as 700.", traps: ["Minimising defaults instead of maximising profit.", "Counting an avoided default as ₹51,000. It also brings the ₹9,000.", "Trusting default rates of people you have never lent to."], followUps: ["The interest rate could differ by group. What would you charge the fourth group?", "Not everyone who is approved takes the loan. Who drops out first?", "Loans are two months old and defaults are 1%. Is that good news?"] },
  },
  {
    ...base, id: "case-cycles", title: "Written case: where should 3,000 new cycles go?", difficulty: "Hard", tracks: ["consulting", "apm"], tags: ["written case", "one metric", "average and extra"], targetMin: 50,
    statement: `This case is longer, as in written rounds of 45 to 60 minutes. Read all exhibits before you calculate.

A company rents out ${n(Z.n.reduce((a, b) => a + b, 0))} shared cycles in one city. An investor offers money for **3,000 more** at ₹${n(Z.buy)} each. A cycle lasts about ${Z.life} years. The head of operations says: "Put them at metro stations. That's where each cycle earns most." Choose **one metric** for this decision, and recommend what to do.

**Exhibit 1. Rides per cycle per day**

${chart({ type: "bar", title: "Rides per cycle per day", labels: Z.name, series: [{ name: "Monday to Friday", values: Z.wd }, { name: "Weekend", values: Z.we }] })}

**Exhibit 2. Money**

${table(["Zone", "Cycles now", "Earned per ride", "Cost per cycle per day (repairs, moving)"], Z.name.map((z, i) => [z, n(Z.n[i]), `₹${Z.fare[i]}`, `₹${Z.cost[i]}`]))}

**Exhibit 3. A test.** Last spring the company added ${Z.add}% more cycles in one part of each zone for eight weeks. All rides in these parts rose by:

${chart({ type: "bar", title: "Rise in all rides after 25% more cycles (%)", unit: "%", labels: Z.name, series: [{ name: "Rise", values: Z.test }] })}

**Other facts.** Moving a cycle to another zone for good costs ₹${Z.move}. Within a zone, a cycle costs the same per day whether it is ridden or not. ${HOW}`,
    sections: [
      { id: "metric", title: "Your metric", prompt: "One metric, how it is calculated, and why it fits this decision. Then start with today's cycles: what does one bring per week on average?",
        checks: [{ label: "Metro stations, average per cycle", unit: "₹ a week", value: cycles.avg[0], tol: 0.5 }, { label: "Business parks, average per cycle", unit: "₹ a week", value: cycles.avg[3], tol: 0.5 }],
        model: `**What one more cycle earns in a week, after its own costs.** Rides alone ignore price and cost. Total profit does not say where the next cycle should go.\n\nFirst the average of today's cycles. A week has 5 weekdays and 2 weekend days.\n\n${table(["Zone", "Rides a week", "Earned", "Cost", "Left per week"], Z.name.map((z, i) => [z, n(rides(i)), `₹${n(rides(i) * Z.fare[i])}`, `₹${n(7 * Z.cost[i])}`, `₹${n(avg(i))}`]))}\n\nOn average, metro stations are best. So the head of operations is right about today's cycles. The question is about the next ones.` },
      { id: "extra", title: "What does one extra cycle earn?", prompt: "Use the test. If 25% more cycles bring 10% more rides, each new cycle adds only 10 ÷ 25 = 40% of the average rides.",
        checks: [{ label: "Metro stations, extra cycle", unit: "₹ a week", value: cycles.extra[0], tol: 0.5 }, { label: "Campuses, extra cycle", unit: "₹ a week", value: cycles.extra[1], tol: 0.5 }],
        model: `${table(["Zone", "Extra rides as a share of the average", "Extra rides a week", "Left per week"], Z.name.map((z, i) => [z, `${n((100 * Z.test[i]) / Z.add)}%`, n((rides(i) * Z.test[i]) / Z.add, 2), `${extra(i) < 0 ? "−" : ""}₹${n(Math.abs(extra(i)))}`]))}\n\nMetro stations have enough cycles: a new one mostly takes riders from an old one and **loses ₹80 a week**. Only campuses still gain. The order is turned round: the best average is not the best place for the next cycle.` },
      { id: "buy", title: "Should the company buy 3,000 cycles?", prompt: "Take the best zone. After how many years has a new cycle earned its price? Compare with its life.",
        checks: [{ label: "Years to earn back a new cycle at a campus", unit: "years", value: cycles.payYears, tol: 0.15 }],
        model: `**No.** Even at a campus a new cycle earns ₹26.40 a week. 9,000 ÷ 26.4 = 341 weeks, or **${n(cycles.payYears)} years**. It lasts about four. In every other zone it loses money each week.\n\nThe test covers only 25% more cycles. At campuses that is ${n(moved)} cycles, far from 3,000, and the next ones would bring even less.` },
      { id: "move", title: "Is there something better?", prompt: "Look at the zone where a cycle adds least. What does one cycle gain if it moves from there to a campus? How much is that in a year, for as many cycles as the test covers?",
        checks: [{ label: "Gain per moved cycle", unit: "₹ a week", value: cycles.perMoved, tol: 0.5 }, { label: "Gain in a year for 375 cycles", unit: "₹ lakh", value: cycles.year / 1e5, tol: 0.5 }],
        model: `Business parks have too many. If the test also works backwards, taking a cycle away there loses 1.48 rides a week (₹14.80) and saves ₹175: **+₹160.20**. At a campus it adds ₹26.40. Together **₹${n(cycles.perMoved)} a week** per cycle.\n\nFor ${n(moved)} cycles: 375 × 186.6 × 52 = **${lakh(cycles.year)}** a year. Moving them costs 375 × 300 = ₹1.13 lakh, once.\n\n**Look at where the gain comes from.** Of ₹186.60, only ₹26.40 is earned at the campus. The rest is saved, because business parks have too many cycles. By the same logic lakes and parks (−₹156) and metro stations (−₹80) have too many as well. Taking a quarter out of all three zones, and putting 375 of these cycles at campuses, would be worth about ₹1.2 crore a year. The others can replace broken cycles, which saves buying new ones. All of this rests on the test working backwards, so test that first.` },
      { id: "write", title: "Write the recommendation", prompt: "About 120 words for the investor and the head of operations: decision, reason, value, risk, next step.",
        model: `**Don't buy 3,000 cycles. The company already has too many in three of its four zones.**\n\nMetro stations earn most per cycle, but in the spring test 25% more cycles brought only 10% more rides there. An extra cycle loses ₹80 a week. Even at campuses, the best zone, a new cycle needs 6.6 years to earn its price, and it lasts four.\n\nMove 375 cycles from business parks to campuses: about ₹36 lakh a year, for ₹1 lakh once. Fewer cycles at lakes and metro stations could bring more.\n\nThe risk: we tested adding cycles, not taking them away. So first take a quarter out of one business park for four weeks. It pays if rides there fall by less than about 23%.` },
    ],
    rubric: ["Chooses one metric that includes price and cost, and says why", "Weekly averages are right, with weekdays and weekends weighted", "Sees the difference between the average cycle and one more cycle", "Uses the test correctly to find what an extra cycle earns", "Rejects the purchase by comparing payback with the life of a cycle", "Finds a better option than buying: moving or retiring cycles, with its yearly value", "Keeps to the range of the test and names its limits", "Ends with a short, clear recommendation and a next step"],
    samples: [
      { label: "Strong", got: [0, 1, 2, 3, 4, 5, 6, 7], comment: "It answers the question behind the question: what does the next cycle do?", text: "**Don't buy. Move 375 cycles from business parks to campuses.**\n\nMetric: rupees per week that one more cycle brings after its own cost. Rides ignore price and cost.\n\nToday's averages per week (5 weekdays, 2 weekend days): metro ₹94, campus ₹68, parks ₹60, business ₹10. But the money is for extra cycles, and in the test 25% more cycles brought only 10%, 20%, 5% and 2% more rides. So an extra cycle brings 40%, 80%, 20% and 8% of the average rides. After cost: metro −₹80, campus +₹26, parks −₹156, business −₹160.\n\nAt a campus ₹9,000 takes 341 weeks, about 6.6 years. A cycle lasts four. So no purchase.\n\nMoving one from a business park to a campus gains about ₹187 a week. For 375 cycles, as many as the test covers: about ₹36 lakh a year.\n\nLimits: we never tested taking cycles away, and it was spring. Next step: remove a quarter in one business park for four weeks and watch the rides." },
      { label: "Average", got: [0, 1, 7], comment: "The averages are right and the text is clear. But Exhibit 3 is not used, and it reverses the answer. An exhibit that doesn't fit your story is the one to read again.", text: "Metric: weekly profit per cycle, because it includes price and cost.\n\nMetro: 29 rides × ₹10 − ₹196 = ₹94. Campus: 26 × 8 − 140 = ₹68. Parks: 18 × 15 − 210 = ₹60. Business: 18.5 × 10 − 175 = ₹10.\n\nMetro stations are best. A new cycle earns ₹9,000 in 9,000 ÷ 94 = 96 weeks, less than two years.\n\n**Recommendation: buy the 3,000 cycles and put them at metro stations. Start with 1,000 and look at the results after three months.**" },
      { label: "Weak", got: [], comment: "It picks the tallest bar in the first chart. Weekend rides at the lakes are only two days of seven, and cost is not mentioned.", text: "The chart shows that lakes and parks have the most rides, 6.5 per day. People like cycling in nature and health is a trend. So the company should put the 3,000 new cycles at lakes and parks and also do marketing on social media.\n\nIt can also add electric cycles and a better app." },
    ],
    context: { why: "Written rounds give you several exhibits and ask for one metric and one decision. One exhibit usually contradicts the obvious answer.", traps: ["Weekend and weekday averaged as if there were one of each.", "Using the average of today's cycles for new ones.", "Leaving out the exhibit that doesn't fit."], followUps: ["Would a lower fare at business parks change the answer?", "Cycles could move twice a week, for the weekend. What would you need to know?", "How would you size the test so that a 5% change is visible?"] },
  },
];

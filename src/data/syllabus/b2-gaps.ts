/** Skills the campus papers ask for and the bank lacked: share charts, forecasting by hand, finance sums, tracing, CS basics. */
import type { Resource } from "@/lib/types";
import { Card_, Item, R, T } from "./build";

T("di-share", "aptitude", "Data interpretation", "Share against growth (100% stacked charts)", "Read a chart of percentages without confusing share, size and growth.", `
**When it appears.** A chart shows each product's share of sales in two years. The question asks which product grew, or by how much. Most wrong answers read a share as if it were a sale.

**Core idea.** Sales = share × total. A chart of shares hides the total. So:

- Within one year, shares compare sizes.
- Between years, shares show who gained on whom.
- Growth needs one fact in rupees: a total, or one product's change.

$$\\text{growth ratio of a part} = \\frac{\\text{new share}}{\\text{old share}} \\times \\text{growth ratio of the total}$$

**Easy example.** Tea is 40% of ₹500 crore, then 32% of ₹750 crore. Sales go from ₹200 crore to ₹240 crore. The share fell and sales rose.

**Hard example.** Tea's share goes from 40% to 30% and coffee's from 20% to 36%. Tea sales grew 20%. Take the first total as 100. Tea was 40 and is now 48, which is 30% of the new total, so the new total is 160. Coffee was 20 and is now 36% of 160 = 57.6. It grew 188%.

**Which method?**

| You are given | Do this |
|---|---|
| Both totals | Turn each share into rupees |
| One product's growth | Take the first total as 100, find the new total from that product |
| Changes in rupees for two products | Two equations, one for each product |
| No rupee fact at all | Only compare products. Never claim that one rose or fell |

**When the shortcut fails.** Dividing the change in rupees by the change in share works only if the total stayed the same.

**Traps.** Points against percent: from 20% to 30% is 10 points, or a 50% rise in share. Comparing slices of two different firms without their totals.

**One-screen revision.** Share × total = size. Share ratio × total ratio = growth. No total → no growth claim. Set the first total to 100.
`, { resources: [R("Khan Academy: ratios and rates", "https://www.khanacademy.org/math/pre-algebra/pre-algebra-ratios-rates", "Short refresher with practice")] });
Card_("di-share-c1", "A product's share fell. Did its sales fall?", "You cannot tell. If the total grew enough, its sales rose.", "di-share");
Card_("di-share-c2", "Growth of a part, from shares?", "(new share ÷ old share) × growth ratio of the total.", "di-share");

T("di-break", "aptitude", "Data interpretation", "Cost breakdowns and waterfall charts", "Split a price into its parts, and explain a change in profit step by step.", `
**When it appears.** A pie or bar shows where the price of a product goes, or a waterfall shows why profit moved. The question changes one part and asks what happens to the rest.

**Core idea.** Decide what the 100% is before you calculate. The same rupee is a different percentage of price, of cost and of profit.

- Cost = price − profit. If profit is 20% of the price, cost is 80% of it.
- In a waterfall, start + all the steps = end. One missing bar can always be found.

**Method for "one cost changes".**

1. Take the old price as 100, so every share becomes a number.
2. Change that one cost.
3. Ask what stays the same: the price, the profit in rupees, or the profit share.

| What stays the same | New price |
|---|---|
| Price | 100, and profit absorbs the change |
| Profit in rupees | new cost + old profit |
| Profit as a share of price | new cost ÷ (1 − share) |

**Easy example.** Rent is 12% of the price and profit is 25%. As a share of cost, rent is 12 ÷ 75 = 16%.

**Hard example.** Sugar is 30% of the price, profit 10%. Sugar becomes 20% dearer. Cost goes from 90 to 96. To keep profit at 10% of the price: 96 ÷ 0.9 = 106.7, so the price must rise 6.7%. Leaving the price alone cuts profit from 10 to 4, a fall of 60%.

**Finding the base.** If a 5% price rise added ₹40 crore, sales were 40 ÷ 0.05 = ₹800 crore.

**When the shortcut fails.** "Cost up 5%, so price up 5%" holds only if the profit share must stay the same.

**Traps.** Points against percent: a margin falling from 20% to 10% is a 10-point fall and a 50% fall. Angles: 1% of a pie is 3.6°, not 1°.

**One-screen revision.** What is the 100%? → price = 100 → change one part → what is held fixed? → compare with the right base.
`, { resources: [R("Khan Academy: ratios and rates", "https://www.khanacademy.org/math/pre-algebra/pre-algebra-ratios-rates", "Short refresher with practice")] });
Card_("di-break-c1", "Materials are 40% of price, profit 20%. Materials as a share of cost?", "40 ÷ 80 = 50%.", "di-break");
Card_("di-break-c2", "New price that keeps the profit share the same?", "New cost ÷ (1 − profit share).", "di-break");

T("di-trend", "aptitude", "Data interpretation", "Trends: index numbers, base effects and two scales", "Tell a rate from a level, and read charts that are easy to misread.", `
**When it appears.** Lines or bars over several years, sometimes with two scales. The arithmetic is easy. The marks are lost by comparing the wrong things.

**Core idea.** Ask of every number: is it a *level* (sales), a *change* (sales rose by 30), a *rate* (sales grew by 20%) or an *index* (level against a base year)?

| You see | It tells you | It does not tell you |
|---|---|---|
| Growth rate falling, still above zero | Sales are rising more slowly | That sales fell |
| Index of 150 | 50% above the base year | The price in rupees |
| Two lines on two scales | How each one moves | Which is larger; where they cross means nothing |
| The steepest bar step | The largest rise in rupees | The largest rise in percent |

**Tools.**

- Growth over several years: multiply the factors. 10% then 20% is 1.1 × 1.2 = 1.32, so 32%.
- Going back: divide by the factor. Sales of 132 after 10% growth were 132 ÷ 1.1 = 120.
- Rebase an index: new index = old index ÷ index of the new base year × 100.
- Two quantities multiplied: multiply their growth factors. Price × 1.1 and units × 0.9 gives 0.99.

**Easy example.** An index goes from 125 to 150. The rise is 25 ÷ 125 = 20%, not 25%.

**Hard example.** Growth was 50% and then 20%. Which year added more rupees? Take the start as 100. The first year adds 50. The second adds 20% of 150 = 30. A lower rate on a larger base can add more or less, so always work it out.

**Scatter charts.** Sales per rupee of advertising is the slope of the line from the origin to the point. A point far from the line of the others needs its own explanation.

**When the shortcut fails.** Adding growth rates is close only when they are small. 2% + 3% is nearly right; 25% + 20% is not.

**One-screen revision.** Level, change, rate or index? → rates multiply → divide to go back → on two scales read numbers, not slopes.
`, { resources: [R("Our World in Data: how to read charts and data", "https://ourworldindata.org/", "Real charts to practise on")] });
Card_("di-trend-c1", "Growth of 25%, then 20%. Total?", "1.25 × 1.2 = 1.5, so 50%.", "di-trend");
Card_("di-trend-c2", "Index 125 becomes 150. Percentage rise?", "25 ÷ 125 = 20%.", "di-trend");

T("ps-ts", "analyst", "Statistics", "Forecasting by hand", "Smooth a series, remove the season, take one step ahead.", `
**When it appears.** Analyst and machine-learning tests give a few numbers and a rule, and ask for the next value. The sums are short. The wrong options come from using the rule in the wrong order.

**Core idea.** A forecast may use only what is known on the day it is made.

**Tools.**

- **Autoregressive rule:** next = $c + \\varphi \\times$ latest. For two steps, feed the first forecast back in. The long-run level is $c / (1 - \\varphi)$.
- **Exponential smoothing:** new forecast = $\\alpha \\times$ actual + $(1 - \\alpha) \\times$ old forecast. The same thing: old forecast + $\\alpha \\times$ error.
- **Seasonal index:** actual ÷ average level. Divide by it to remove the season. Multiply by it to put the season back.
- **Residual:** actual − trend. **Forecast error:** actual − forecast.

**Easy example.** Forecast 50, actual 60, $\\alpha$ = 0.2. New forecast = 50 + 0.2 × 10 = 52.

**Hard example.** A shop sells 90 in a quarter whose index is 0.9, so its underlying level is 100. If the level grows 10% and the next quarter's index is 1.2, forecast 110 × 1.2 = 132.

**Which method?** A formula with "previous value" → feed it forward. "Smoothing weight" → error correction. "Compare a busy and a quiet month" → divide each by its index first.

**When the shortcut fails.** Exponential smoothing lags behind a steady trend. A centred average uses the next day's value, so it is fine for describing the past and useless for forecasting.

**Traps.** Putting $\\alpha$ on the forecast; using today's actual twice for a two-step forecast; including the day itself in its own forecast.

**One-screen revision.** What is known today? → apply the rule once per step → divide out the season, multiply it back.
`, { resources: [R("Forecasting: Principles and Practice (3rd ed.)", "https://otexts.com/fpp3/", "Free textbook by Hyndman and Athanasopoulos")] });
Card_("ps-ts-c1", "Exponential smoothing in one line?", "Old forecast + α × (actual − old forecast).", "ps-ts");
Card_("ps-ts-c2", "Remove the season from a sales figure?", "Divide it by the seasonal index.", "ps-ts");

const fin: Resource[] = [
  R("Investor.gov glossary", "https://www.investor.gov/introduction-investing/investing-basics/glossary", "Plain definitions from the US securities regulator"),
  R("Basel Framework (Bank for International Settlements)", "https://www.bis.org/basel_framework/", "Risk weights and capital rules"),
];
T("bz-fin", "product", "Business problem solving", "Banking and finance basics", "Interest, ratios, returns, risk and option payoffs, at the level bank tests use.", `
**When it appears.** Bank and trading-firm tests. Most questions define the term and then need two lines of arithmetic. Knowing the words saves the time.

**The words.**

| Term | Meaning |
|---|---|
| Current ratio | current assets ÷ bills due within a year |
| Quick ratio | the same, with stock left out |
| Cash conversion cycle | days stock is held + days customers take to pay − days you take to pay suppliers |
| Net present value | today's value of future money, less the cost |
| Internal rate of return | the rate at which net present value is zero |
| Time-weighted return | yearly growth factors multiplied together; ignores when money was added |
| Money-weighted return | the investor's own rate; depends on when money was added |
| Value at risk | the loss exceeded only a small share of the time, such as 5% |
| Call / put option | the right to buy / to sell at a fixed price |
| Risk-weighted assets | each asset × its risk weight, added up |

**Tools.**

- Loan: interest this month = amount owed × yearly rate ÷ 12. The rest of the instalment repays the loan.
- Price of a bond = present value of its payments. Pays less than the market rate → sells below face value.
- Independent daily returns: the standard deviation over $n$ days = daily figure × $\\sqrt{n}$.
- Option buyer's profit = value on the date − price paid. The seller's is the same with the sign changed.

**Easy example.** A put at ₹200 costs ₹12. The share ends at ₹170. Profit = 30 − 12 = ₹18.

**Hard example.** Daily standard deviation is ₹3 lakh. Over 25 days it is 3 × 5 = ₹15 lakh. The 5% loss level is 1.65 × 15 = ₹24.75 lakh, if returns are normal, independent and average zero.

**When the shortcut fails.** The square-root rule needs independent days. In a crisis, bad days come together and the real figure is higher.

**Traps.** Adding yearly returns instead of multiplying; scaling risk by days; forgetting the price of the option; using sales where the ratio needs cost.

**One-screen revision.** Loan: interest first, then principal. Bond: discount each payment. Returns: multiply. Risk: square root of time. Options: value − price; flip the sign for the seller.
`, { resources: fin });
Card_("bz-fin-c1", "Quick ratio?", "(current assets − stock) ÷ bills due within a year.", "bz-fin");
Card_("bz-fin-c2", "Seller of a put, share ends below the strike?", "Profit = price received − (strike − share price).", "bz-fin");

T("py-trace", "foundations", "Reading code", "Trace pseudocode, flowcharts and C", "Work out what a short program prints, without running it.", `
**When it appears.** General aptitude tests from software and service firms: 10 to 20 short programs in as many minutes. No coding is needed, only care.

**Core idea.** Keep a table with one column per variable. Go line by line and write each new value under the old one. Do not do it in your head.

**Order of work.**

1. Read the last line first: which variable is printed?
2. Note where each loop stops and whether the end value is included.
3. Fill the table. After three rounds, look for a pattern.
4. Check the last round. Most wrong options are one round out.

**Easy example.** \`x = 1\`, then three times \`x = x * 2 + 1\`. x goes 3, 7, 15.

**Hard example.** \`i = 1; while i < 50: i = i * 2; count = count + 1\`. i goes 2, 4, 8, 16, 32, 64. That is 6 rounds, so count is 6. The last round starts at 32 and still counts.

**Things to know.**

- In C and Java, dividing two whole numbers drops the fraction: 7 / 2 is 3.
- \`*\`, \`/\` and \`%\` have the same rank and go from left to right.
- \`n % 10\` is the last digit; \`n / 10\` removes it.
- Two nested loops of $n$ and $i$ rounds run $1 + 2 + … + n = n(n+1)/2$ times.
- For recursion, build a table from the smallest input up.

**When the pattern fails.** An \`if\` inside the loop can break it. Trace every round where the condition changes.

**One-screen revision.** Last line first → table → loop limits → whole-number division → check the final round.
`, { resources: [R("Python Tutor", "https://pythontutor.com/", "See each step of a C, Java or Python program")] });
Card_("py-trace-c1", "What is 7 / 2 * 2 in C?", "6. 7 / 2 is 3, then 3 × 2.", "py-trace");
Card_("py-trace-c2", "Inner loop runs i times for i = 1 to n. Total?", "n(n + 1) / 2.", "py-trace");

T("py-cs", "foundations", "Reading code", "CS basics: OOP, databases, operating systems, networks", "The core subject questions that general tests borrow from computer science.", `
**When it appears.** Tests set for all branches often include five to ten questions from computer-science subjects. A few ideas cover most of them.

**Object-oriented programming.**

- *Inheritance*: a class takes over another's methods. *Overriding*: it replaces one of them.
- A method called through \`self\` uses the object's own class, even when the call sits in the parent class.
- In Python, a class attribute is shared. Assigning \`self.x\` makes a separate value on that object.

**Databases.**

- X → Y: rows with the same X have the same Y. The *closure* of X is every column it fixes: keep applying the arrows until nothing is added.
- A *candidate key* fixes every column and has no spare column in it. Columns that never appear on the right of an arrow are in every key.
- 2NF: nothing depends on only part of a key. 3NF: no non-key column depends on another non-key column.
- ACID: all or nothing, rules kept, transactions do not disturb each other, saved work survives a crash.

**Operating systems.**

- Waiting time = start − arrival, if a job runs in one go. Shortest job first gives the lowest average wait when all jobs arrive together.
- *Page fault*: the page is not in memory. FIFO removes the oldest load; LRU removes the one used longest ago.
- Deadlock needs all four: one user at a time, hold and wait, no taking away, and a circle of waiting.

**Networks.**

- /n means n fixed bits, so $2^{32-n}$ addresses, two of them reserved in an ordinary network.
- TCP sets up a connection and resends lost data. UDP does neither, and is quicker to start.
- DNS turns a name into an address.

**Worked example.** /28 leaves 4 bits: blocks of 16. Address .77 lies in the block from 64 to 79, so the network is .64 and the last address is .79.

**Traps.** Counting completion time as waiting time; thinking LRU ignores hits; calling any set that fixes everything a candidate key.

**One-screen revision.** \`self\` → own class. Closure → keep adding. LRU → every use counts. /n → $2^{32-n}$.
`, { resources: [R("Python tutorial: classes", "https://docs.python.org/3/tutorial/classes.html", "Official"), R("MDN: how the web works", "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works", "Networks in plain words")] });
Card_("py-cs-c1", "Which columns are in every candidate key?", "Those that never appear on the right of a dependency.", "py-cs");
Card_("py-cs-c2", "How many usable addresses in a /n network?", "2^(32 − n) − 2.", "py-cs");

/** The check runs the code that is shown and finds its output among the options. */
const output = (id: string, d: 1 | 2, secs: number, code: string, options: string[], answer: number, why: (string | null)[], explain: string) =>
  Item({ id, topic: "py-cs", arch: "csf-oop", d, secs, prompt: `What does this Python code print?\n\n\`\`\`python\n${code}\n\`\`\``, options, answer, why, explain, check: { py: `import io, contextlib\nsrc = ${JSON.stringify(code)}\nb = io.StringIO()\nwith contextlib.redirect_stdout(b): exec(src, {})\nanswer = ${JSON.stringify(options)}.index(b.getvalue().strip())` } });
output("py-cs-oop-1", 1, 50, "class Shape:\n    def area(self):\n        return 0\n    def describe(self):\n        return f\"area {self.area()}\"\n\nclass Square(Shape):\n    def __init__(self, side):\n        self.side = side\n    def area(self):\n        return self.side ** 2\n\nprint(Square(3).describe())", ["area 0", "area 3", "area 9", "It fails: Square has no describe method"], 2, ["`self` is a Square, so `self.area()` finds the Square version first.", "3 is the side. The area is its square.", null, "Square inherits describe from Shape."], "describe comes from Shape. It calls self.area(), and self is a Square, so the overriding method runs: 3² = 9.");
output("py-cs-oop-2", 2, 90, "class A:\n    count = 0\n    def __init__(self):\n        A.count += 1\n\nclass B(A):\n    def __init__(self):\n        super().__init__()\n        self.count = 5\n\nb = B()\na = A()\nprint(A.count, B.count, b.count)", ["2 2 5", "1 1 5", "2 5 5", "2 0 5"], 0, [null, "Both objects run A's __init__: b through super(), and a directly.", "`self.count = 5` belongs to the object b only. The class B is untouched.", "B has no count of its own, so B.count reads A.count."], "Two objects are created, so A.count is 2. B has no count of its own and reads A's: 2. b got its own count of 5.");

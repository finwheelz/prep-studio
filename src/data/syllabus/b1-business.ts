/** Business problem solving: lessons. The questions are written in content/business.mts and arrive through bank.json. */
import { Card_, R, T } from "./build";

const M = "Business problem solving";
const topic = (id: string, title: string, summary: string, notes: string, resources = [R("Khan Academy: microeconomics", "https://www.khanacademy.org/economics-finance-domain/microeconomics", "Cost, revenue and profit basics")]) => T(id, "product", M, title, summary, notes, { resources });

topic("bz-funnel", "Funnels: which channel, which list, what price", "Turn a chain of percentages into money per lead, then compare choices by the thing that runs out first.", `
**When it appears.** Analyst and consulting tests. You see two ad channels, call lists or hiring sources, each with a cost and a chain of pass rates. You choose one, or say when one beats the other.

**Core idea.** Follow one unit through the funnel. Multiply the rates to get the chance it reaches the end. Multiply by what the end is worth. Subtract each cost at the step where it is paid.

$$\\text{value per lead} = r_1 \\times (r_2 \\times \\text{margin} - \\text{cost at step 2}) - \\text{cost at step 1}$$

**Then ask what runs out.**

| What is limited | Compare |
|---|---|
| Money | profit or results per rupee spent |
| Calls, staff hours, visits | profit per call, hour or visit |
| Nothing; both can be used | use every option that makes money |

**Easy example.** Clicks cost ₹20 and 4% of them buy. Cost per buyer = 20 ÷ 0.04 = ₹500.

**Hard example.** You have 100 calls. List A has 60 names worth ₹90 a call. List B has 500 names worth ₹70 a call. Call all of A first (₹5,400), then 40 names from B (₹2,800). Total ₹8,200. Using "the better list" for all 100 calls is not possible.

**With letters.** Write each option's profit in full, then cancel what is equal on both sides. With a fixed number of calls the number cancels. With a fixed budget the budget and the margin cancel.

**What information is worth.** Best average result with the information, minus best average result without it. If the news would never change your choice, it is worth nothing.

**Traps.**

- The cheaper click is not always the cheaper customer.
- A cost paid by everyone who reaches a step is not paid only by those who pass it.
- "1.5 times back" means divide by 1.5, not take off 50%.
- Check the size of the better list.

**One-screen revision.** One unit → multiply rates → value at the end → subtract costs where they occur → compare per unit of the scarce thing → check list sizes.
`);
Card_("bz-funnel-c1", "Fixed budget: how do you compare two channels?", "Results per rupee: (product of the rates) ÷ cost per lead.", "bz-funnel");
Card_("bz-funnel-c2", "Fixed number of calls: how do you compare two lists?", "Profit per call: (product of the rates) × margin − cost per call.", "bz-funnel");

topic("bz-capex", "Machines and money: payback, break-even, NPV, bottlenecks", "Decide whether to buy, replace or speed up something, using only what the decision changes.", `
**When it appears.** A factory, kitchen or clinic can buy a machine. You are asked how long it takes to pay back, how many units it needs, or which of two options is cheaper.

**Core idea.** Count only what changes. A new machine that makes 1,200 a day where the old one made 900 adds 300 a day, not 1,200.

**Tools.**

- Break-even units = fixed cost ÷ (price − variable cost). Round up.
- Payback = (price + profit lost while fitting) ÷ extra profit per day. Add the closed days if the clock starts at the closure.
- Present value of ₹X in $n$ years at rate $r$ = $X / (1 + r)^n$. NPV = present value of what comes in, minus what you pay today.
- Actual output = speed × share of time it is running.
- A line's output = its slowest step.

**Easy example.** Rent is ₹30,000 a month. Each item sells for ₹80 and costs ₹50. Break-even = 30,000 ÷ 30 = 1,000 items.

**Hard example.** A press costs ₹2,40,000 and adds ₹2,000 a day. Fitting it stops a line that earns ₹6,000 a day for 5 days. Recover 2,40,000 + 30,000 = ₹2,70,000 at ₹2,000 a day: 135 days of running, or 140 days from the start of the closure.

**Which method?**

| The question says | Do this |
|---|---|
| "How many units…" | break-even |
| "How long until…" | payback |
| "At 10% a year…" | present values |
| "Several steps in a row" | find the slowest step, before and after |
| "Two products, one machine" | rank by profit per machine minute |
| "Lasts 2 years / lasts 6 years" | cost per year |

**When the shortcut fails.** Payback ignores everything after the payback date, so it can favour a short, small win. Break-even fails when a cost jumps at some volume: solve for each range and check that the answer lies in it.

**Traps.** Using total output; using top speed; forgetting lost sales; discounting a payment made today; ranking by profit per unit when time is scarce.

**One-screen revision.** What changes? → per day → include lost profit → match the clock to the question → check limits and rounding.
`);
Card_("bz-capex-c1", "Two products share one machine that runs out of time. How do you rank them?", "By profit per machine minute, then fill the best one up to its demand.", "bz-capex");
Card_("bz-capex-c2", "Two machines last for different numbers of years. How do you compare them?", "Turn each into a cost per year: price ÷ life + running cost.", "bz-capex");

topic("bz-price", "Pricing: discounts, elasticity, cannibalisation, bundles", "Work out what a price change does to profit, not to revenue.", `
**When it appears.** "Should we discount?", "What price is best?", "Will the new product eat the old one?" These are short to state and easy to get wrong by looking at revenue.

**Core idea.** Profit = units × (price − cost per unit) − fixed cost. A price change moves both parts of the product, in opposite directions.

**Tools.**

- Sales rise needed to pay for a discount = discount in rupees ÷ new margin in rupees. A discount comes entirely out of the margin.
- Elasticity $e$: a 1% price rise cuts units by $e$%. Work out the new units and the new margin, then multiply.
- Straight-line demand: the best price is halfway between the unit cost and the price at which nobody buys.
- Cannibalisation: net gain = new units × new margin − switchers × old margin − new fixed costs.
- Bundle or separate price: list what each group will pay, try each of those amounts as the price, and keep the best.

**Easy example.** Price ₹200, cost ₹120. A ₹20 discount cuts the margin from ₹80 to ₹60. You need 80 ÷ 60 = 1.33 times the sales: a 33% rise for a 10% discount.

**Hard example.** Sales are 500 − 2 × price, and each unit costs ₹50. Sales reach zero at ₹250. The best price is (50 + 250) ÷ 2 = ₹150. It sells 200 units and earns ₹20,000. The price that earns the most revenue is ₹125, and it earns only ₹18,750 profit.

**When the shortcut fails.** The halfway rule needs a straight-line demand and a constant unit cost. It fails if capacity is limited or only a few prices are allowed. Then test the allowed prices.

**Traps.** Maximising revenue; matching the sales rise to the discount; counting every buyer of a new product as new; pricing a bundle at the higher group's total and losing the other group.

**One-screen revision.** Margin before and after → units before and after → multiply → subtract new fixed costs → compare with doing nothing.
`);
Card_("bz-price-c1", "Sales rise needed to pay for a discount?", "Discount ÷ new margin, both in rupees.", "bz-price");
Card_("bz-price-c2", "Best price when demand is a straight line?", "Halfway between unit cost and the price at which sales reach zero.", "bz-price");

topic("bz-unit", "Unit economics: order profit, lifetime value, cost to win a customer", "Find what one order or one customer is worth, and explain why an average moved.", `
**When it appears.** Tests and cases for delivery, subscription and e-commerce firms.

**Core idea.** Take one order or one customer. Write down each rupee that comes in and goes out. Leave fixed costs aside: they do not change with one more order.

**Tools.**

- Contribution per order = the firm's own income (commission, fees) − costs caused by that order.
- Lifetime value (LTV), equal monthly profit $m$, share staying each month $r$, first month paid by all: $m / (1 - r)$.
- Customer acquisition cost (CAC) = spend ÷ customers that the spend brought. Dividing by all new customers gives a lower, blended figure.
- CAC payback = CAC ÷ monthly profit per customer. Use profit, not revenue.
- An average over groups moves for two reasons: the groups changed, or the mix did.

**Easy example.** A customer pays ₹90 profit a month and 10% leave each month. LTV = 90 ÷ 0.10 = ₹900.

**Hard example.** City orders earn ₹50 and village orders ₹20. The share of city orders falls from 80% to 60%. The average falls from ₹44 to ₹38 with no change in either place. The mix effect is −20% × ₹30 = −₹6.

**When the shortcut fails.** $m/(1-r)$ assumes the same share leaves every month. New customers usually leave faster at first. Then add the early months one at a time and use the formula from the point where the rate settles.

**Traps.** Treating the whole order value as the app's income; charging delivery only on orders that are kept; comparing LTV in revenue with CAC in cash; blaming performance when only the mix moved.

**One-screen revision.** Own income − costs of this order → repeat for returns → LTV = monthly profit ÷ monthly loss rate → payback in profit → split any average into groups and mix.
`);
Card_("bz-unit-c1", "Lifetime value with monthly profit m and a share r staying each month?", "m ÷ (1 − r), if everyone pays in the first month and r never changes.", "bz-unit");
Card_("bz-unit-c2", "Every group improved but the average fell. Why?", "The mix moved towards the group with the lower value.", "bz-unit");

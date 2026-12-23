/** Stock, card profit and credit risk: lessons. The questions are in content/finance.mts and arrive through bank.json. */
import { Card_, R, T } from "./build";

const M = "Business problem solving";
const topic = (id: string, title: string, summary: string, notes: string, resources: ReturnType<typeof R>[]) => T(id, "product", M, title, summary, notes, { resources });

topic("bz-stock", "How much to stock, how far to overbook", "Compare the cost of one too many with the cost of one too few.", `
**When it appears.** Analytics tests with a table of demand: newspapers, cakes, hotel rooms, airline seats, spare parts. The question is how many to order or accept.

**Core idea.** Look at the **next** unit only. Stock it if

$$P(\\text{it is needed}) \\times \\text{gain} > P(\\text{it is not needed}) \\times \\text{loss}$$

That is the same as: stock until demand is covered on at least this share of days,

$$\\text{cover ratio} = \\frac{\\text{gain per sale}}{\\text{gain per sale} + \\text{loss per leftover}}$$

**Easy example.** A paper costs ₹4 and sells for ₹10. Leftovers are worth nothing. Gain 6, loss 4, ratio 60%. Order the smallest number that covers demand on at least 60% of days.

**Hard example.** Overbooking is the same question turned round. An empty room loses ₹4,000, a guest without a room costs ₹2,000. Accept one more booking while the chance that a room is free is above 2,000 ÷ 6,000 = one third.

**Which direction?**

| Situation | Go |
|---|---|
| Missing a sale costs more than a leftover | above average demand |
| A leftover costs more | below average demand |
| Both cost the same | the middle of the demand (median) |

**Regular orders.**

- Safety stock = worst daily use × worst wait − average use × average wait
- Order when stock falls to: average use × average wait + safety stock
- Average stock = order size ÷ 2 + safety stock, if sales are steady

**Traps.**

- Ordering the average. It ignores what a mistake costs.
- Forgetting what a leftover still brings (returns, sale at a discount).
- Averages inside a maximum: the average of max(0, 3 − no-shows) is not max(0, 3 − average no-shows).
- Halving the safety stock. Only the ordered part goes up and down.

**When the shortcut fails.** The ratio needs a constant gain and loss per unit. If the fourth angry guest costs more than the first, add up the cases.

**One-screen revision.** Gain and loss of the next unit → ratio → read up the table until the ratio is covered → check with one unit more and one less.
`, [R("MIT OpenCourseWare: single-period inventory", "https://ocw.mit.edu/courses/15-762j-supply-chain-planning-spring-2011/", "Supply chain course with newsvendor lectures")]);
Card_("bz-stock-c1", "How many to stock when leftovers are worthless?", "The smallest number that covers demand on at least gain ÷ (gain + loss) of days.", "bz-stock");
Card_("bz-stock-c2", "Average stock with steady sales?", "Order size ÷ 2 + safety stock.", "bz-stock");

topic("bz-card", "How a card or a lender makes money", "Two bases: what customers spend and what they owe.", `
**When it appears.** Tests and cases for banks, card companies and their analytics teams. You get rates in percent and must know what each one is a percentage of.

**Core idea.** Every line belongs to a base.

| Line | Percentage of |
|---|---|
| Fee from the shops (interchange, the card bank's part) | spending |
| Rewards, cashback | spending |
| Interest earned | the balance that is carried over |
| Cost of the money (funding) | the balance |
| Losses from defaults | the balance |
| Yearly fee, service, cost of winning the customer | per customer |

$$\\text{profit} = \\text{spending} \\times (\\text{shop fee} - \\text{rewards}) + \\text{balance} \\times (\\text{interest} - \\text{funding} - \\text{losses}) + \\text{fees} - \\text{service}$$

**Two kinds of customers.** A **transactor** pays in full every month and pays no interest. A **revolver** carries a balance and pays interest. Many cards lose a little on the first and earn on the second.

**Easy example.** Balance ₹10,000, interest 36% a year, funding 8%, losses 6%: 22% × 10,000 = ₹2,200 a year.

**Hard example.** A card pays 5% back on groceries and earns 1.8% from the shops. Each grocery rupee loses 3.2%. Other spending pays 1% back, so it earns 0.8%. The card breaks even when groceries are a quarter of the other spending (0.8 ÷ 3.2). A monthly limit on the 5% protects the bank.

**Net interest margin** = (interest earned − interest paid) ÷ assets that earn interest. It is not the same as loan rate − deposit rate, because the bank also uses its own money and holds bonds.

**Which offer to whom?** For each group: chance to accept × profit if accepted − cost of sending. Choose the best **per group**, not one offer for all.

**Traps.** Interest on spending. Monthly rate read as yearly. A reward without its cap. Forgetting that some cards are never used. Percent and percentage points.

**One-screen revision.** Two bases → write each line beside its base → per customer → then mix the groups.
`, [R("Reserve Bank of India: credit card FAQs", "https://www.rbi.org.in/Scripts/FAQView.aspx?Id=92", "How card interest and charges work in India"), R("FDIC: net interest margin", "https://www.fdic.gov/analysis/quarterly-banking-profile/", "Definition and current figures in the US quarterly banking profile")]);
Card_("bz-card-c1", "Interest, funding cost and losses are percentages of what?", "The balance the customer carries, not the spending.", "bz-card");
Card_("bz-card-c2", "Net interest margin?", "(Interest earned − interest paid) ÷ assets that earn interest.", "bz-card");

topic("bz-risk", "Credit risk: who defaults, what it costs, whom to call", "Expected loss, roll rates, loans of the same age, and the cut-off that earns most.", `
**When it appears.** Lending and collections cases, and data interpretation about late loans.

**Expected loss.**

$$EL = PD \\times LGD \\times EAD$$

Chance of default × share lost if it happens × amount owed then. 4% × 60% × ₹50,000 = ₹1,200.

**A rate that covers it.** Only good borrowers pay interest. So divide by their share:

$$1 + r = \\frac{1 + \\text{costs} - PD \\times \\text{share that comes back}}{1 - PD}$$

Adding costs and expected loss gives a rate that is a little too low.

**Roll rates.** Late loans move from one month late to two, three, and then to a write-off. Multiply the steps: 5% × 40% × 50% × 80% = 0.8% of the loans. Cutting any one step by a quarter cuts the loss by a quarter.

**Loans of the same age (vintages).** New loans have had no time to default. Compare every group at the same age, for example at 6 months.

**The growing-book trap.** Defaults ÷ all loans falls when many new loans are added, even if every group gets worse. Ask for the rate by age.

**Cut-off.** Approve a group while its default rate is below

$$\\frac{\\text{gain on a good loan}}{\\text{gain on a good loan} + \\text{loss on a bad one}}$$

Gain ₹3,000 and loss ₹27,000: approve below 10%. The rate that counts is that of the **last group**, not the average of all approved.

**Whom to call.** Money from a call = amount × (chance to pay with the call − chance without it). Someone who would pay anyway is not worth a call, and neither is someone who never will.

**Hard example.** ₹80,000 with a chance that rises from 10% to 15% is worth ₹4,000. ₹10,000 that rises from 20% to 70% is worth ₹5,000. Call the small one.

**Traps.** What comes back mixed up with what is lost. The newest figures of old and new loans side by side. Average default rate used for a cut-off.

**One-screen revision.** PD × LGD × EAD → multiply the rolls → same age → last group decides the cut-off → call where the call changes most.
`, [R("Basel Committee: IRB risk weight functions", "https://www.bis.org/bcbs/irbriskweight.pdf", "Where PD, LGD, EAD and expected loss are defined")]);
Card_("bz-risk-c1", "Break-even default rate for approving loans?", "Gain on a good loan ÷ (gain on a good loan + loss on a bad one).", "bz-risk");
Card_("bz-risk-c2", "Default rate falls while lending grows. What do you ask?", "The rate for loans of the same age: new loans have had no time to default.", "bz-risk");

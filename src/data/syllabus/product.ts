import { C, N, Q, R, T } from "./build";

const HPM = R("HelloPM free resources", "https://hellopm.co/free/", "Product sense, analytics and interview sessions");
const LENNY = R("Lenny's guide to product sense", "https://www.lennysnewsletter.com/p/the-definitive-guide-to-mastering", "Long-form guide");
const EXP = R("Exponent PM mocks", "https://www.youtube.com/playlist?list=PLrtCHHeadkHrIkSw0waA_S8p2G_lYxU_j", "Watch a few; pause and answer first");
const CIC = R("Case Interviews Cracked", "https://www.youtube.com/@CaseInterviewsCracked", "Profitability, market entry, guesstimates");
const IIMA = R("IIM Ahmedabad Consult Prep Book", "https://lnkd.in/eTv_cQ2j", "Cases and guesstimates with solutions");

T("pm-sense", "product", "Product", "Product sense and design", "Users, problems, prioritised solutions and success metrics.", `
Product-sense questions ("design X for Y", "improve Z", "your favourite product") test whether you start from users and problems, not features.

**Answer structure.**

1. **Clarify** the goal and constraints. What is the product, who is it for, what does success mean (growth, engagement, revenue), which platform, any limits?
2. **Users.** List segments by need or behaviour, not demographics alone. Pick one and say why (size, intensity of need, strategic fit).
3. **Needs and pain points.** Walk the user's journey and list problems. Jobs to be done: "when I…, I want to…, so that…".
4. **Prioritise** one or two problems: frequency × severity × how poorly served today.
5. **Solutions.** Offer three, including one ambitious idea. Describe how each works for the user.
6. **Evaluate** by impact, effort, risk; choose one and define the first version (MVP): the smallest thing that tests the riskiest assumption.
7. **Metrics.** One success metric, a few supporting ones, and guardrails.
8. **Risks and next steps.**

CIRCLES is a mnemonic for the same flow: Comprehend, Identify users, Report needs, Cut through prioritisation, List solutions, Evaluate trade-offs, Summarise.

**Improve a product.** State its mission, choose a segment and goal, find friction in the journey, propose and prioritise, name the metric.

**Favourite product.** What problem it solves, for whom, why it is better than alternatives, one thing you would change and how you would measure it.

**Prioritisation frameworks.**
- RICE = Reach × Impact × Confidence / Effort.
- Impact vs effort 2×2.
- MoSCoW: must, should, could, won't.
- Kano: basic expectations, performance features, delighters.

**User research.** Interviews (ask about past behaviour, not hypotheticals; avoid leading questions), surveys, usage data, usability tests (five users find most problems).

**Go-to-market.** Target segment, value proposition, positioning, pricing, channels, launch plan and launch metrics.

**Delivery vocabulary.** PRD: problem, goals and non-goals, users, requirements (P0/P1), flows, metrics, risks. User story: "As a [user], I want [action], so that [benefit]", with acceptance criteria. Sprint, backlog, roadmap. Basic tech literacy: client–server, APIs, databases, what makes a feature expensive.

**AI features.** Ask what the model can and cannot do reliably, how it will be evaluated, what happens when it is wrong, and the cost and latency per request.

**Common mistakes.** Jumping to solutions; designing for "everyone"; listing features with no prioritisation; no metric; ignoring constraints the interviewer gave.
`, { resources: [HPM, LENNY, EXP, R("Growth.Design case studies", "https://growth.design/case-studies", "Illustrated product teardowns")], categories: ["product/metrics"] });
Q(1, "The first step in a product-design question is to…", ["list as many features as you can and rank them", "clarify the goal, the user and the limits", "estimate the size of the market in rupees", "compare the products of the main competitors"], 1, "Everything else depends on what success means.", ["You can't rank features before you know the goal.", null, "It may come later, if the goal is growth.", "Useful later. You first need to know which problem to solve."]);
Q(2, "User segments are most useful when defined by…", ["age and city", "needs and behaviour", "the day they signed up", "the device they use"], 1, "Segments should differ in what they need.", ["Two people of the same age in one city can need very different things.", null, "This is a cohort. It helps with retention but doesn't say what people need.", "This matters for building, but seldom explains the need."]);
N(2, "Reach 2,000 users a quarter, impact 2, confidence 50%, effort 4 person-months. RICE score?", 500, 0.001, "2000 × 2 × 0.5 / 4.");
Q(2, "An MVP is…", ["the first version that has all features of the main competitor", "the smallest version that tests your riskiest assumption with real users", "a clickable drawing that you show to colleagues before building", "the final product, offered to a small share of the users"], 1, "Its purpose is learning.", ["This takes long and teaches you late.", null, "This is a prototype. Real users don't get any value from it.", "This is a staged release."]);
Q(2, "In the Kano model, a feature users do not expect but love is a…", ["basic need", "performance feature", "delighter", "must-have"], 2, "Its absence does not disappoint; its presence delights.");
Q(2, "Which is a leading question in a user interview?", ["Tell me about the last time you ordered groceries.", "Wouldn't a faster checkout make you order more?", "What did you do next?", "What was hard about that?"], 1, "It suggests the answer.");
Q(2, "A good user story has the form…", ["The system shall do [action] within [time] seconds", "As a [user], I want [action], so that [benefit]", "Given [state], when [action], then [result]", "We build [feature], because [competitor] has it"], 1, "It keeps the user and the reason in view.", ["This is a system requirement. The user and the reason are missing.", null, "This is an acceptance test. It can go with a story.", "The need of a user is missing."]);
Q(2, "When choosing which user problem to solve first, weigh…", ["how many features you can build for it in a quarter", "how often it occurs and how badly it is solved today", "how loudly users complain about it in the app store", "how well the competitors have already solved it"], 1, "Impact first, then effort.", ["This counts output and not the value for users.", null, "Loud users are few, and many leave without a word.", "If it is solved well, there is less for you to win."]);
Q(3, "You are asked to 'improve Google Maps'. The weakest opening is…", ["asking which user group and goal to focus on", "immediately proposing five new features", "stating the product's mission", "listing who uses it and for what"], 1, "Solutions before problems is the classic failure.");
Q(2, "Non-goals in a PRD exist to…", ["list the risks that could delay the release", "say clearly what the release will not do", "describe what happens if the goals are missed", "collect ideas for all later releases"], 1, "They align the team on scope.", ["Risks have a section of their own.", null, "This belongs to the plan for a rollback or a next step.", "A non-goal may never be built."]);
C("Product design flow", "Clarify → users → needs → prioritise → solutions → evaluate → MVP → metrics → risks.");
C("RICE", "Reach × Impact × Confidence ÷ Effort");
C("Jobs to be done", "When I [situation], I want to [motivation], so that [outcome].");
C("Kano categories", "Basic needs, performance features, delighters.");

T("pm-metrics", "product", "Product", "Product metrics", "North Star, input metrics, guardrails, funnels and retention.", `
**Metric hierarchy.**
- **North Star metric**: the one number that captures the value users get and predicts long-term revenue. Examples: nights booked (stays marketplace), orders delivered on time (food delivery), weekly active teams sending messages (work chat).
- **Input metrics**: the levers that drive it and that teams can own (acquisition, activation, frequency, supply).
- **Guardrail metrics**: things that must not get worse (cancellations, complaints, latency, refund rate, cost).

**Test of a good metric.** Reflects real user value; the team can move it; measurable and timely; hard to game; understandable. Pair every success metric with a guardrail.

**Frameworks as checklists.**
- AARRR: Acquisition, Activation, Retention, Referral, Revenue.
- HEART: Happiness, Engagement, Adoption, Retention, Task success.

**Common metrics.**
- Acquisition: sign-ups, cost per acquisition, channel mix.
- Activation: share of new users reaching the "aha" action (first order, first project).
- Engagement: DAU, WAU, MAU, stickiness = DAU / MAU, sessions per user, time spent, actions per session.
- Retention: D1, D7, D30 retention; cohort curves (a curve that flattens means a retained core); churn = customers lost / customers at start.
- Monetisation: conversion rate, AOV, ARPU, ARPPU, GMV, take rate (platform revenue / GMV), LTV, CAC.
- Quality: crash rate, latency, NPS, CSAT, support contacts per order.

**Funnels.** Ordered steps with conversion between them; the biggest drop is the first place to look. Segment the funnel by platform, channel and new vs returning.

**Decomposition.** Break a metric into a product or sum of drivers:
- Revenue = users × orders per user × AOV.
- Orders = sessions × conversion.
- GMV = buyers × frequency × basket size.
This is the start of both metric definition and root-cause analysis.

**Measuring a feature.** Goal of the feature → the user action that shows it worked → primary metric → secondary metrics → guardrails → time frame and target → how you will measure (experiment).

**Counter-metrics.** For every metric ask how it could be gamed. Time spent can rise because the app got harder to use; sign-ups can rise with low-quality users.

**Vanity metrics.** Totals that only go up (cumulative downloads, registered users) say little about health.

**Marketplace metrics.** Both sides matter: supply (active sellers or riders, utilisation), demand (active buyers), and liquidity (search-to-fill rate, time to match).

**Reported questions to practise.** North Star for a dining-out product; top five metrics for a section of an app; metrics and data to target ads to users.
`, { resources: [HPM, R("IGotAnOffer: metric questions", "https://igotanoffer.com/blogs/product-manager/product-metric-interview-questions", "Practise defining a North Star plus inputs"), R("Amplitude: North Star playbook", "https://amplitude.com/books/north-star", "Definitions and examples")], categories: ["product/metrics"] });
Q(1, "A North Star metric should primarily reflect…", ["the revenue of the current quarter", "the value that users get from the product", "the number of people who know the product", "the speed at which the team ships features"], 1, "And it should predict long-term business results.", ["Revenue follows value, and it can rise for a while as users lose interest.", null, "Awareness comes before any use.", "This measures the team's output."]);
Q(2, "Which is a guardrail metric for a feature that pushes more notifications?", ["The share of notifications that are opened", "The share of users who switch notifications off", "The number of notifications sent per user", "The number of sessions that start from a notification"], 1, "It catches the harm the feature could do.", ["This is a success metric of the feature.", null, "This is the change itself and not its harm.", "This can go up while users get annoyed."]);
N(2, "DAU 30,000 and MAU 120,000. Stickiness in %?", 25, 0.01, "DAU / MAU.");
N(2, "10,000 visitors, 2,000 add to cart, 500 purchase. Overall conversion in %?", 5, 0.01, "500 / 10,000.");
N(2, "A platform's GMV is ₹50 crore and its revenue is ₹7.5 crore. Take rate in %?", 15, 0.01, "7.5 / 50.");
Q(2, "'Total registered users' is a weak success metric because…", ["it changes too much from one day to the next", "it can only rise and says nothing about use today", "it can't be split by city or by channel", "it counts only users who have paid"], 1, "A vanity metric.", ["It is very smooth, and that hides problems.", null, "It can be split. That still doesn't show who is active.", "It counts everybody who ever signed up."]);
Q(2, "A retention curve that flattens at 20% after week 8 suggests…", ["the product has no retained users", "a core of users finds lasting value", "tracking is broken", "everyone churns"], 1, "Flattening above zero indicates product–market fit for a segment.");
Q(2, "The total value of orders on a delivery app breaks down most usefully into…", ["users × orders per user × average order value", "active users × average order value", "visits × conversion rate", "number of orders × commission rate"], 0, "Each factor can be owned and investigated. The app's own revenue is this total times its commission, plus fees.", [null, "The number of orders per user is missing.", "This gives the number of orders and not their value.", "This leaves out the order value and leads to revenue, not to the total value."]);
Q(3, "Average session length rises 20% after a redesign. Before celebrating you should check…", ["whether the number of sessions rose by the same 20%", "whether people now need longer for the same task", "whether the redesign was cheaper than planned", "whether competitors have longer sessions as well"], 1, "A counter-metric such as task completion tells you which it is.", ["Sessions need not move together with their length.", null, "The cost doesn't explain the metric.", "This doesn't tell you if your users are better off."]);
N(2, "500 customers at the start of the month, 40 leave. Monthly churn in %?", 8, 0.01, "40 / 500.");
Q(2, "For a two-sided marketplace, which metric captures liquidity?", ["Number of sellers that signed up this month", "Share of searches that end in a booking or an order", "Average commission per order", "Number of buyers who open the app each day"], 1, "It reflects whether supply meets demand.", ["Sellers alone don't show that buyers find them.", null, "This is about earnings and not about matching.", "They may search and find nothing."]);
Q(2, "Activation is best measured by…", ["the share of new users who reach the first real benefit", "the share of new users who complete the sign-up form", "the share of new users who come back after 30 days", "the number of new users per day"], 0, "The 'aha' moment.", [null, "Signing up brings no benefit yet.", "This is retention.", "This is acquisition."]);
N(3, "ARPU ₹300 a month, gross margin 40%, monthly churn 5%, CAC ₹1,200. LTV / CAC ratio?", 2, 0.01, "LTV = 300 × 0.4 × 20 = 2,400.");
C("North Star / inputs / guardrails", "The value metric / levers teams own / things that must not get worse.");
C("AARRR", "Acquisition, Activation, Retention, Referral, Revenue.");
C("Good-metric test", "Reflects user value, movable by the team, measurable, hard to game, understandable.");
C("Feature success template", "Goal → proving action → primary metric → secondary → guardrails → time frame → experiment.");

T("pm-ab", "product", "Product", "A/B testing and experimentation", "Design, sample size, pitfalls and launch decisions.", `
An A/B test randomly assigns users to control (A) and treatment (B) so that the only systematic difference is the change. Randomisation is what lets you claim causation.

**Design steps.**
1. Hypothesis: "Changing X will raise metric Y by at least Z because…".
2. Primary metric (one), secondary metrics, guardrails.
3. Unit of randomisation: usually the user, so one person has a consistent experience. Session- or page-level randomisation breaks independence.
4. Minimum detectable effect (MDE): the smallest change worth shipping.
5. Significance level α (usually 0.05) and power (usually 80%).
6. Sample size and duration.
7. Run, without peeking, for whole weeks.
8. Check sanity (sample-ratio mismatch, A/A behaviour), then analyse and decide.

**Sample size for proportions.** Per arm:

n ≈ (z₁₋α/₂ + z₁₋β)² × [p₁(1 − p₁) + p₂(1 − p₂)] / δ²

With α = 0.05 and 80% power this is about 16 × p(1 − p) / δ², where δ is the absolute difference. Halving the MDE quadruples the sample. Smaller baseline rates and noisier metrics need more data.

**Duration.** Total sample / daily traffic, rounded up to full weeks to cover weekday and weekend behaviour.

**Analysis.** Difference in proportions with a z-test (or a t-test for means), reported with a confidence interval. Significant and above the MDE with clean guardrails: ship.

**Pitfalls.**
- **Peeking**: checking repeatedly and stopping at the first p < 0.05 inflates false positives. Fix the sample in advance or use sequential methods.
- **Sample-ratio mismatch (SRM)**: the observed split differs from the planned one (chi-square test). It signals a bug in assignment or logging; do not trust the result.
- **Novelty and primacy effects**: early behaviour differs from long-run behaviour. Run longer; compare new vs existing users.
- **Multiple comparisons**: many metrics or variants raise the chance of a false positive; correct for it.
- **Network effects / interference**: users affect each other (marketplaces, social). Randomise by cluster, city or time (switchback tests).
- **Simpson's paradox**: check segments.
- **Underpowered tests**: "not significant" is not "no effect".
- **Seasonality and overlapping experiments.**

**When you cannot A/B test.** Too little traffic, legal or ethical limits, changes that cannot be hidden (pricing, brand), long-term effects. Alternatives: pre/post with a control group (difference-in-differences), geo experiments, holdout groups, synthetic control, regression discontinuity.

**Decision framing.** Primary up and guardrails flat: ship. Primary up, a guardrail down: weigh the trade-off with a combined metric such as revenue per user. Flat: keep the simpler option. Always state the business impact, not only the p-value.
`, { resources: [R("Udacity: A/B Testing (Google)", "https://www.udacity.com/course/ab-testing--ud257", "Metrics, design, analysing results"), R("Evan Miller: sample size calculator", "https://www.evanmiller.org/ab-testing/sample-size.html", "Sanity-check your numbers"), HPM], categories: ["exp/ab"] });
Q(1, "Random assignment in an A/B test is important because it…", ["makes sure that both groups have exactly the same number of users", "makes the groups alike on average, so that they can be compared", "makes the sample look like the whole population of the country", "makes every difference between the groups statistically significant"], 1, "It balances known and unknown factors.", ["Random groups can differ a little in size.", null, "This is about random sampling and not about random assignment.", "Significance depends on the effect and the size."]);
N(2, "Baseline conversion 10%, absolute MDE 1 percentage point. Using n ≈ 16·p(1 − p)/δ², users per arm?", 14400, 150, "16 × 0.09 / 0.0001.");
N(3, "Baseline conversion is 10% and you want to detect a rise to 10.5%. Using n ≈ 16·p(1 − p)/δ², users per arm?", 57600, 600, "δ = 0.005; 16 × 0.09 / 0.000025.");
Q(2, "Halving the minimum detectable effect makes the required sample…", ["half", "double", "four times", "unchanged"], 2, "Sample size scales with 1/δ².");
Q(2, "Stopping a test the first time p < 0.05 appears is a problem because…", ["the test then has too much power, so tiny effects appear", "many looks give chance many tries, so false alarms increase", "the p-value is valid only if the test ran for a full month", "users who came early are always different from later ones"], 1, "Peeking.", ["Stopping early means fewer users and not more power.", null, "There is no fixed length. It should be set before the start.", "This can happen, but the test would also fail with users who are all alike."]);
Q(2, "Planned 50/50 split; observed 50,900 vs 49,100. You should…", ["go on, because a gap of less than 2% is normal in a random split", "look for the cause of the uneven split before you read any result", "remove 1,800 users from the larger group at random", "divide each result by the size of its group"], 1, "A gap this large on 100,000 users is far beyond chance.", ["With 1,00,000 users, a gap of 1,800 is far too large for chance.", null, "The missing users may be of a special kind. Removing others doesn't bring them back.", "Rates do this anyway. The groups may still be of different kinds."]);
N(3, "A planned 50/50 split of 1,00,000 users came out as 50,900 and 49,100. What is the chi-square statistic for that gap?", 32.4, 0.1, "2 × 900² / 50,000.");
Q(2, "The usual unit of randomisation for a product change is the…", ["page view", "user", "click", "server"], 1, "So each person sees one consistent version.");
Q(2, "A new design shows a big lift in week 1 that fades by week 3. This is likely…", ["sample-ratio mismatch", "a novelty effect", "Simpson's paradox", "a bug"], 1, "Curiosity wears off.");
Q(3, "On a ride-hailing marketplace, user-level randomisation can be biased because…", ["users in one city see both versions on the same day", "both groups share the same drivers, so one affects the other", "drivers earn more than riders, so the groups differ", "riders use the app too rarely to give enough data"], 1, "Use city-level or switchback designs.", ["Each user sees one version. The shared drivers are the problem.", null, "Drivers are not one of the groups here.", "This would cause noise and not a bias."]);
Q(2, "Result: conversion +4% (significant), average order value −3%. The best next step is to…", ["ship it, because the significant effect is the positive one", "look at revenue per user, which contains both effects", "drop it, because one of the two metrics went down", "repeat the test until both metrics are positive"], 1, "The two effects may cancel.", ["The order value may cancel the gain. Look at both together.", null, "+4% and −3% can still give more in total.", "Repeating until you like the result invites chance."]);
Q(2, "Statistical power is…", ["the chance of finding an effect although there is none", "the chance of finding an effect of a given size if it exists", "the chance that a significant result is a true effect", "the smallest effect that the business cares about"], 1, "1 − β.", ["This is the false-positive rate α.", null, "This also depends on how many ideas work at all.", "This is the minimum effect you plan for."]);
Q(2, "A test needs 115,200 users in total and the site gets 40,000 a day. People behave differently at weekends. What is the shortest sensible duration?", ["3 days", "7 days", "1 day", "30 days"], 1, "Three days cover the sample, but run a full week to include weekend behaviour.");
Q(3, "You cannot randomise a price change by user for fairness reasons. A reasonable alternative is…", ["change it for everybody and compare with the month before", "change it in some cities and compare the trends with other cities", "show it only to new users and compare them with old users", "ask users in a survey if they would accept the price"], 1, "Compare treated and control regions before and after.", ["Everything else that changed in this month would count as an effect.", null, "New and old users differ in many other ways.", "What people say about prices differs from what they do."]);
C("A/B design checklist", "Hypothesis, primary metric, guardrails, unit, MDE, α and power, sample size, duration, no peeking.");
C("Sample size rule of thumb", "n per arm ≈ 16 · p(1 − p) / δ² (α = 0.05, power 80%).");
C("SRM", "Observed split differs from planned: an assignment or logging bug. Do not trust the result.");
C("When A/B testing fails", "Low traffic, interference, unhideable changes, long-term effects → diff-in-diff, geo tests, holdouts.");

T("pm-rca", "product", "Product", "Root-cause analysis of metric changes", "A repeatable way to diagnose 'metric X dropped'.", `
"Orders fell 10%. Why?" is the most reported product and analyst case. Interviewers grade the order in which you rule things out and whether each hypothesis comes with a test.

**Framework.**

1. **Clarify the metric.** Exact definition, time window, comparison (week on week, year on year), size of the change, where it was observed.
2. **Is it real?** Tracking or logging bug, changed definition, delayed data, a dashboard filter. Reconcile with a second source.
3. **Shape in time.** Sudden step (release, outage, policy change) or gradual drift (competition, seasonality, saturation)? One-off or recurring?
4. **Segment.** Geography, platform (Android, iOS, web), app version, new vs returning users, acquisition channel, category, customer segment. A change confined to one segment points to the cause.
5. **Decompose** the metric into drivers and find which one moved: Orders = users × conversion × frequency; Revenue = orders × AOV.
6. **Funnel.** Which step lost the most?
7. **Internal causes.** Releases and bugs, pricing and fees, promotions ending, supply (stock-outs, fewer sellers or riders, longer delivery times), operations, marketing spend, policy.
8. **External causes.** Competitor actions, seasonality and holidays, weather, regulation, macro conditions, platform changes (app-store policy, payment outages).
9. **Hypothesise and test.** For each hypothesis name the data cut that would confirm or kill it.
10. **Conclude.** State the root cause, size it, and give immediate and longer-term actions, plus the alert that would catch it next time.

**MECE.** Mutually exclusive, collectively exhaustive: internal vs external; demand vs supply; users × frequency × value. A MECE first split makes the tree easy to follow.

**Tools.** 5 Whys (keep asking why until you reach something fixable); issue tree; fishbone diagram (people, process, technology, environment).

**Reasoning shortcuts.**
- Change on one platform or version right after a release: a bug.
- All platforms, one city: local supply, competition or an event.
- Numerator vs denominator: for a rate, check which one moved.
- Mix shift: the overall average can fall because the mix moved toward a lower-converting segment even if no segment got worse.
- A metric that rises can also need diagnosing: a spike in sign-ups may be bots.

**Reported prompts.** Quarter-on-quarter fall in food-delivery sales; decline in a theatre's footfall; a KPI tracker showing time rising and performance falling; a lender's collection efficiency dropping.

**Communicating.** Lay out the structure first, say which branch you will examine and why, think aloud, and summarise before moving on.
`, { resources: [HPM, R("PM Mapped: metric-drop RCA drill", "https://pmmapped.com/metric-drop-rca.html", "Practise building the tree"), EXP], categories: ["product/rca"] });
Q(1, "The first thing to check when a metric drops is…", ["which competitor started a campaign in the same week", "whether the drop is real: definition, tracking, late data", "which team released something in the same week", "how much revenue the drop will cost this quarter"], 1, "Rule out measurement before explaining it.", ["First make sure that there is something to explain.", null, "This comes soon, but only after the number is confirmed.", "You need to know that it is real before you size it."]);
Q(2, "A sudden step change on Android only, starting the day of a release, most likely points to…", ["a seasonal fall in demand", "a fault in the Android release", "a campaign by a competitor", "a change in the metric's definition"], 1, "Timing and segment both implicate the release.", ["This would show on iPhones as well, and not from one day to the next.", null, "It would hit both systems.", "This would normally move both systems."]);
Q(2, "MECE stands for…", ["Most Efficient Cost Estimate", "Mutually Exclusive, Collectively Exhaustive", "Measure, Evaluate, Compare, Execute", "Metric, Event, Cohort, Experiment"], 1, "No overlaps, no gaps.");
Q(2, "Orders are flat in every city, visits are up, and conversion fell. A likely explanation is…", ["fewer visits from people who often buy", "more visits from people who seldom buy", "a payment failure in all cities", "a tracking error that counts orders twice"], 1, "The same orders over more visits: the new visits did not buy. A payment failure would show as fewer orders in that city.", ["Then orders would have fallen.", null, "Then orders would have fallen too.", "Then orders would have gone up."]);
Q(2, "For a rate metric such as cart abandonment, an early question is…", ["did the metric move in the same way last year", "did the top or the bottom of the fraction move", "which target was set for the metric", "how do other companies define the metric"], 1, "It halves the search space.", ["Useful for the season, but first see which part changed.", null, "The target doesn't explain a change.", "This matters when you compare companies."]);
Q(2, "Which is an external factor?", ["The company raises its delivery fee", "A competitor starts free delivery", "A new version of the app loads slowly", "Popular items are out of stock"], 1, "It originates outside the company.", ["This is the company's own decision.", null, "This is the company's own product.", "Stock is managed by the company, so it counts as internal."]);
N(2, "Orders = sessions × conversion. Sessions rose 10% and conversion fell 20%. Change in orders, in %?", -12, 0.01, "1.1 × 0.8 = 0.88.");
Q(3, "300 restaurants (4% of listings) left a platform but they made up 11% of last quarter's orders. The lesson is to measure supply churn by…", ["count of restaurants", "share of orders affected", "alphabetical order", "city population"], 1, "Weight by importance, not by count.");
Q(2, "A good hypothesis in an RCA comes with…", ["the solution you would build if it is true", "the data that would confirm it or rule it out", "the name of the team that is responsible", "the reasons why you believe it is likely"], 1, "Otherwise it is only a guess.", ["First find out if it is true.", null, "This doesn't test the idea.", "Reasons help you to order the ideas. A check is still needed."]);
Q(2, "A gradual decline over six months is less likely to be caused by…", ["a competitor that grows each month", "an error in last week's release", "a market in which most people already have the product", "sellers who leave the platform one after the other"], 1, "A bug produces a step change.", ["This fits a slow decline.", null, "This fits a slow decline.", "This fits a slow decline."]);
Q(3, "Sign-ups jump 40% overnight with no campaign. A sensible first hypothesis is…", ["people telling their friends about the app", "fake accounts, or sign-ups that are counted twice", "better retention of the users who signed up last month", "a seasonal rise that comes every year at this time"], 1, "Unexplained spikes deserve the same scrutiny as drops.", ["This grows over days and weeks and doesn't jump in one night.", null, "Retention doesn't create sign-ups.", "A season builds up and would show in last year's data."]);
Q(2, "The final answer to an RCA should include…", ["the cause, the person responsible and the date of the mistake", "the cause, its size, what to do now and later, and an early warning", "a list of all causes that you looked at, in the order you did", "a new target for the metric that fits the lower level"], 1, "The question usually asks for cause and solution.", ["The aim is to repair and prevent, and not to blame.", null, "The reader wants the result first.", "This hides the problem."]);
C("RCA order", "Clarify → real? → time shape → segment → decompose → funnel → internal → external → test → conclude.");
C("MECE first splits", "Internal vs external; demand vs supply; users × frequency × value.");
C("Step change vs drift", "Step: release, outage, policy. Drift: competition, seasonality, saturation.");
C("Mix shift", "The aggregate moves because the segment mix changed, even if no segment's own rate changed.");

T("pm-guess", "product", "Product", "Guesstimates and market sizing", "Structured estimation with stated assumptions and a sanity check.", `
Guesstimates appeared at more companies than any other interview item. The number matters less than the structure; reported advice is that approach is scored over the answer.

**Method.**
1. **Clarify scope.** Geography, time unit (per day or year), units (pairs or pieces, volume or value), what is included and excluded.
2. **Choose an approach.**
   - Demand side (top-down): population → relevant segment → users → frequency → quantity.
   - Supply side: number of outlets or assets → capacity → utilisation.
   - Bottom-up from one unit: one store, one bus, one hour, then scale.
3. **Segment MECE.** By age, income, urban vs rural, user type, time of day.
4. **State assumptions** with round numbers and a reason.
5. **Compute aloud**, keeping units visible.
6. **Sanity-check** against a second approach or a known anchor; give a range.
7. **Name the assumption that matters most.**

**Market sizing.** TAM (everyone who could buy), SAM (the part you can serve), SOM (the share you can realistically win). Market value = buyers × purchases per year × price.

**Anchors for India (approximate; say so and verify before relying on them).** Population about 1.4–1.45 billion; about 4–5 people per household; roughly a third urban; large metros on the order of 1–2 crore people. A year has about 300 working days; a day about 16 waking hours.

**Arithmetic habits.** Use powers of ten: 1 lakh = 10⁵, 1 crore = 10⁷. Round aggressively (365 ≈ 360). Carry one significant figure more than you report.

**Worked skeletons.**
- *Pens sold per day in a city*: students (school, college) and office workers × pens per person per year ÷ 365, plus others.
- *Movie tickets per day in a city*: screens × shows per day × seats × average occupancy; cross-check with population × share who go × visits per year ÷ 365.
- *Staff for a dark store with 2,000 orders a day*: peak-hour orders × minutes per order ÷ 60 ÷ utilisation gives pickers; add inbound, supervision and quality; multiply for shifts and leave.
- *Burgers at one outlet per day*: operating hours split into peak and off-peak × customers per hour × burgers per customer; cap by counter capacity.
- *Gloves in a hospital per day*: beds × occupancy × gloved contacts per patient, plus outpatients, surgeries, lab and support staff; pairs → gloves.

**Common errors.** Not clarifying scope; a single unsegmented multiplication; mixing units; silent assumptions; no sanity check; false precision.

**Demand and supply.** One interviewer asked two demand-side and one supply-side guesstimate in the same round: practise both, and practise switching.
`, { resources: [CIC, IIMA, R("Guesstimate practice (GeeksforGeeks)", "https://www.geeksforgeeks.org/blogs/guesstimates/", "Solved examples")], categories: ["product/guesstimate"] });
Q(1, "The first step in a guesstimate is to…", ["think of a similar number you know and adjust it", "clarify what is counted, where and for which period", "write down the population and start to divide", "say in which range the answer probably lies"], 1, "The answer depends on what is being counted.", ["This is a good check at the end.", null, "You don't know yet what to divide it for.", "You need the scope before any number."]);
Q(2, "Estimating movie tickets from screens × shows × seats × occupancy is a…", ["demand-side approach", "supply-side approach", "random approach", "regression"], 1, "It starts from capacity.");
N(2, "A city has 250 screens, 5 shows a day, 200 seats and 40% average occupancy. Tickets sold per day?", 100000, 0, "250 × 5 × 200 × 0.4.");
N(2, "A dark store gets 200 orders in its peak hour; each takes 3 minutes to pick and pack; pickers are productive 80% of the time. Pickers needed at peak? (1 decimal)", 12.5, 0.05, "600 minutes ÷ 60 ÷ 0.8.");
N(2, "A city of 1 crore people; 30% are students or office workers using 12 pens a year each. With 365 days in a year, how many pens a day does this group use (nearest thousand)?", 99000, 1000, "30 lakh × 12 / 365 ≈ 98,630.");
Q(2, "TAM, SAM, SOM in order mean…", ["total, serviceable and obtainable market", "target, sales and operations market", "top, side and small market", "time, amount, size"], 0, "Each is a subset of the previous one.");
N(2, "Convert 3.6 crore to millions.", 36, 0.001, "1 crore = 10 million.");
Q(2, "After reaching a number you should…", ["round it up, so that the estimate is on the safe side", "check it in a second way and give a range", "repeat the same steps to make sure the sums are right", "give it with two decimals, so that it can be compared"], 1, "It shows judgement.", ["This adds a bias. A range shows the doubt better.", null, "This finds slips, but not a wrong idea.", "This suggests a precision you don't have."]);
N(3, "A 300-bed hospital at 80% occupancy with 6 gloved contacts per patient per day. Pairs of gloves for ward patients per day?", 1440, 0, "240 × 6.");
N(3, "A burger outlet is open 12 hours: 4 peak hours with 60 customers an hour and 8 off-peak hours with 20; each customer buys 1.5 burgers. Burgers per day?", 600, 0, "(240 + 160) × 1.5.");
Q(2, "Which assumption usually deserves the most scrutiny?", ["The one that moves the answer most", "The one with the largest number in it", "The one that you made last", "The one that is easiest to look up"], 0, "Sensitivity matters more than order.", [null, "A large number can be well known, like the population.", "The order has nothing to do with the importance.", "This is quick to check but may not matter."]);
N(3, "Assume 30 crore households in India, 60% of them owning exactly one two-wheeler, replaced every 10 years. Annual replacement demand, in crore units?", 1.8, 0.01, "30 × 0.6 / 10.");
C("Guesstimate method", "Clarify → approach (demand / supply / unit) → segment → assumptions → compute → sanity-check → key sensitivity.");
C("TAM / SAM / SOM", "Total addressable, serviceable addressable, serviceable obtainable market.");
C("Lakh and crore", "1 lakh = 10⁵; 1 crore = 10⁷ = 10 million.");
C("Supply-side skeleton", "Outlets × capacity × utilisation × time.");

T("pm-cases", "product", "Business", "Case interviews: profitability, growth, market entry", "The standard case types and how to structure each.", `
Cases were reported at consulting, business-analyst and product companies alike. Interviewers grade structure and communication over the final number, and candidates warned that reciting a rigid framework hurts.

**Every case.**
1. Restate the problem and the objective (metric and time frame).
2. Clarify: business model, customers, geography, competitors, what changed, constraints.
3. Ask for a moment, then present a MECE structure before any arithmetic.
4. Pick the most promising branch, state a hypothesis, ask for data, calculate aloud.
5. Synthesise: answer first, two or three reasons, risks, next steps.

**Profitability.** Profit = Revenue − Cost.
- Revenue = price × volume. Volume = market size × share. Cut by product, channel, region, customer.
- Cost = fixed + variable. Walk the value chain: raw materials → production → logistics → marketing and sales → service → overheads.
- First ask: is the decline industry-wide or company-specific? Revenue side or cost side?

**Growth.** Existing customers (more frequency, bigger basket, cross-sell), new customers (segments, regions, channels), new products, pricing. Ansoff matrix: market penetration, market development, product development, diversification. Under constraints ("no discounts, no new outlets") the levers are visibility, conversion, repeat and basket size.

**Market entry.** Market attractiveness (size, growth, margins, competition, regulation) → company fit (capabilities, synergies, brand) → entry mode (build, buy, partner) → economics (investment, break-even, payback) → risks → recommendation.

**Pricing.** Cost-plus, competitor-based, value-based. Consider elasticity, segments, bundling and tiers.

**Mergers and acquisitions.** Strategic rationale → stand-alone value of the target → synergies (revenue and cost) → price and valuation → integration risks → alternatives.

**Choosing between options.** Define criteria from the client's goals (return, risk, strategic fit, capability, time), score each option, recommend.

**Operations.** Map the process, find the bottleneck, check capacity, utilisation and quality.

**Useful concepts.** Porter's five forces (rivalry, new entrants, substitutes, buyer power, supplier power); 3C (company, customers, competitors); 4P (product, price, place, promotion); SWOT; BCG matrix (stars, cash cows, question marks, dogs); value chain; economies of scale; network effects; switching costs.

**Case maths.** Break-even volume = fixed cost / (price − variable cost). Margin = profit / revenue. Payback = investment / annual cash flow. Growth rate, market share, percentage change. Round and check units.

**Data-interpretation cases.** Read the exhibit's title and axes, find the one number that matters, ignore the rest, compute the metric, state the implication.

**Group discussions** are judged on how you engage: frame the topic, build on others by name, add a fact or example, summarise.

**Sources repeatedly cited by selected students.** Casebooks from the IIMs, FMS and XLRI and the campus consulting group; Case Interviews Cracked; Case in Point; mock interviews with peers.
`, { resources: [CIC, IIMA, R("IIT Guwahati casebook", "https://www.caciitg.com/ktc/Final%20Casebook.pdf", "Profitability cases with solutions"), R("Victor Cheng: case interview frameworks", "https://www.caseinterview.com/", "Classic issue-tree explanations")], categories: ["product/rca", "product/unit-economics"] });
Q(1, "Profit equals…", ["price × volume", "revenue − cost", "fixed cost + variable cost", "revenue ÷ cost"], 1, "The top of the profitability tree.");
Q(2, "A client's profit fell while industry profits were stable. The first split to examine is…", ["logo vs slogan", "revenue vs cost", "CEO vs CFO", "north vs south"], 1, "Then drill into the side that moved.");
N(2, "Fixed costs ₹6,00,000 a month, price ₹250, variable cost ₹130. Break-even units a month?", 5000, 0, "600,000 / 120.");
Q(2, "Selling existing products to new regions is, in the Ansoff matrix…", ["market penetration", "market development", "product development", "diversification"], 1, "Existing product, new market.");
Q(2, "Which is NOT one of Porter's five forces?", ["Threat of new entrants", "Bargaining power of suppliers", "Company culture", "Threat of substitutes"], 2, "The others are rivalry and buyer power.");
Q(2, "In a market-entry case, after sizing the market the next question is usually…", ["how fast can the company hire staff in the new country", "can the company win: skills, competitors and way of entry", "which advertising will the launch need", "how large will the market be in twenty years"], 1, "Attractiveness, then ability to win.", ["This is part of the plan after the decision.", null, "This comes after you know that you want to enter.", "The size is done. It doesn't say if this company can earn there."]);
N(2, "An investment of ₹40 lakh returns ₹10 lakh a year. Payback period in years?", 4, 0.001, "40/10.");
N(2, "Revenue ₹80 crore, costs ₹68 crore. Profit margin in %?", 15, 0.01, "12/80.");
Q(2, "A restaurant must grow sales with no discounts and no new outlets. Which lever remains?", ["Offer two meals for the price of one on weekdays", "Win more repeat visits and larger orders per guest", "Open a small stand in the next shopping centre", "Buy ingredients more cheaply from a new supplier"], 1, "Work the remaining terms of the revenue equation.", ["This is a discount.", null, "This is a new outlet.", "This raises profit but not sales."]);
Q(2, "The final recommendation in a case should start with…", ["background", "the answer", "a list of frameworks", "an apology"], 1, "Answer first, then reasons, risks and next steps.");
Q(3, "A company with excess cash is considering lending to other businesses. A key risk to raise is…", ["the company may earn more than its shareholders expect", "borrowers may not repay, and the company has no skill in judging them", "its cash would no longer lose value through inflation", "borrowers may repay too early and lower the interest earned"], 1, "Plus regulation and funding mismatch.", ["This is no risk.", null, "This would be an advantage.", "This happens, but it costs far less than loans that are not repaid."]);
N(3, "Market of ₹800 crore growing 25% a year. Size after 2 years (₹ crore)?", 1250, 0.5, "800 × 1.25².");
Q(2, "In the BCG matrix, a high-share business in a low-growth market is a…", ["star", "cash cow", "question mark", "dog"], 1, "It generates cash to fund others.");
C("Profitability tree", "Profit = Revenue (price × volume) − Cost (fixed + variable). Company-specific or industry-wide?");
C("Market-entry structure", "Market attractiveness → company fit → entry mode → economics → risks.");
C("Case flow", "Restate → clarify → structure (MECE) → analyse → synthesise (answer first).");
C("Porter's five forces", "Rivalry, new entrants, substitutes, buyer power, supplier power.");
C("Ansoff matrix", "Penetration, market development, product development, diversification.");

T("pm-finance", "product", "Business", "Unit economics and finance basics", "Contribution margin, LTV and CAC, statements, valuation, risk.", `
**Unit economics** ask whether one unit (an order, a customer) makes money.

- Contribution margin per unit = price − variable costs. For an order: AOV × gross margin + fees − delivery − packaging − payment charges.
- Break-even volume = fixed costs / contribution per unit.
- CAC = acquisition spend / new customers.
- LTV = contribution per period × expected lifetime; lifetime in periods = 1 / churn.
- LTV / CAC above about 3 is healthy; payback period = CAC / contribution per period.
- Operating leverage: with high fixed costs, profit rises quickly once volume passes break-even.

**Pricing.** Elasticity = % change in quantity / % change in price. Elastic demand (|e| > 1): a price cut raises revenue. Inelastic: a price rise raises revenue.

**Financial statements.**
- Income statement: revenue − cost of goods sold = gross profit; − operating expenses = EBITDA; − depreciation and amortisation = EBIT; − interest = profit before tax; − tax = net profit.
- Balance sheet: assets = liabilities + equity.
- Cash-flow statement: operating, investing, financing. Profit is not cash: revenue booked on credit raises receivables, not cash.
- Working capital = current assets − current liabilities. Growth that ties up inventory and receivables can drain cash even when profitable.

**Ratios.** Gross, EBITDA and net margins; ROE = net profit / equity; ROCE; current ratio; debt-to-equity; interest coverage; P/E; EV / EBITDA.

**Time value of money.** PV = FV / (1 + r)ⁿ. NPV = Σ cash flowₜ / (1 + r)ᵗ − investment; accept if positive. IRR is the rate at which NPV is zero.

**Valuation.** Discounted cash flow: project free cash flows, discount at WACC, add a terminal value. Comparables: multiples of similar companies. CAPM: expected return = risk-free rate + β × (market return − risk-free rate).

**Returns.** Time-weighted return measures the manager, ignoring cash-flow timing; money-weighted (IRR) measures the investor's experience.

**Risk.**
- Credit: expected loss = PD × LGD × EAD (probability of default, loss given default, exposure at default).
- Market: volatility, value at risk.
- Portfolio: diversification reduces risk when assets are not perfectly correlated. Sharpe ratio = (return − risk-free) / volatility.
- Bonds: price and yield move inversely; price change ≈ −duration × change in yield.
- Basel norms set bank capital requirements against risk-weighted assets.

**Lending economics.** Net interest margin = yield on loans − cost of funds; subtract credit cost and operating cost to reach return on assets. Collection efficiency = collected / due.

**Current awareness.** Know the policy rate direction, recent large deals and the news of the company you are interviewing with.
`, { resources: [R("Zerodha Varsity", "https://zerodha.com/varsity/", "Fundamental analysis and risk modules"), R("Corporate Finance Institute resources", "https://corporatefinanceinstitute.com/resources/", "Short articles on every ratio"), CIC], categories: ["product/unit-economics"] });
N(1, "AOV ₹450, gross margin 20%, delivery fee charged ₹15, rider cost ₹45, packaging ₹15. Contribution per order (₹)?", 45, 0.5, "90 + 15 − 45 − 15.");
N(2, "Fixed costs ₹9,00,000 a month and contribution ₹45 per order. Orders per month to break even?", 20000, 0, "900,000 / 45.");
N(2, "Contribution ₹45 per order, 4 orders a month, monthly churn 10%. LTV (₹)?", 1800, 0.5, "45 × 4 × 10.");
N(2, "CAC ₹600, contribution ₹180 a month. Payback in months? (1 decimal)", 3.3, 0.05, "600/180.");
Q(2, "Price rises 10% and quantity falls 5%. Demand is…", ["elastic", "inelastic", "unit elastic", "perfectly elastic"], 1, "|−5/10| = 0.5 < 1, so revenue rises.");
N(2, "Risk-free rate 7%, beta 1.2, market return 12%. CAPM expected return in %?", 13, 0.01, "7 + 1.2 × 5.");
N(2, "PD 2%, LGD 40%, exposure ₹10,00,000. Expected loss (₹)?", 8000, 0.5, "0.02 × 0.4 × 10,00,000.");
N(2, "₹1,210 received in 2 years, discounted at 10%. Present value (₹)?", 1000, 0.5, "1210 / 1.21.");
Q(2, "Revenue grew 20% but operating cash flow fell. A likely reason is…", ["depreciation rose with a new factory", "customers pay later, or stock has built up", "a bank loan was paid back during the year", "a new machine was bought for cash"], 1, "Working capital absorbed the cash.", ["Depreciation costs no cash. It lowers profit only.", null, "This belongs to cash flow from financing.", "This belongs to cash flow from investing."]);
Q(2, "The accounting identity is…", ["assets = liabilities − equity", "assets = liabilities + equity", "revenue = profit + assets", "cash = profit"], 1, "The balance sheet balances.");
N(3, "A bond has modified duration 5. Yields rise by 1 percentage point. Approximate price change in %?", -5, 0.1, "−duration × Δyield.");
N(2, "A lender earns 22% on its loans and pays 10% on its borrowing. What is its interest spread, in percentage points?", 12, 0.01, "22 − 10. Net interest margin is different: net interest income divided by all interest-earning assets.");
Q(2, "A project should be accepted on financial grounds if its…", ["NPV is positive", "payback is longest", "IRR is below the cost of capital", "revenue is high"], 0, "Positive NPV adds value.");
N(3, "Portfolio return 14%, risk-free 6%, volatility 16%. Sharpe ratio?", 0.5, 0.001, "(14 − 6)/16.");
Q(2, "LTV / CAC of 1.0 means…", ["a customer brings back the cost within one month", "a customer brings back just what it cost to win them", "the company earns as much as its competitors", "half of the customers leave each year"], 1, "No margin to cover fixed costs.", ["This is about the payback time. The ratio says nothing about it.", null, "The ratio compares only its own numbers.", "Churn is only one input of LTV."]);
N(2, "₹97 lakh collected against ₹100 lakh due. Collection efficiency in %?", 97, 0.01, "97/100.");
C("Contribution margin and break-even", "Price − variable cost; break-even units = fixed cost ÷ contribution.");
C("LTV and payback", "LTV = contribution per period ÷ churn. Payback = CAC ÷ contribution per period.");
C("Expected credit loss", "PD × LGD × EAD");
C("CAPM", "Expected return = risk-free + β (market − risk-free)");
C("Profit vs cash", "Profit includes credit sales and non-cash items; cash depends on working capital and capex.");

T("hr", "product", "Interview", "Behavioural, résumé and HR rounds", "Stories, motivation answers and what interviewers look for.", `
Résumé questioning happens in every round. Many selected students gave the same advice: know every line, because a minor mention can become a ten-minute discussion; remove anything you cannot defend.

**Project walkthrough.** Problem → your approach → why this method → result with a number → limitations → what you would do next. Be ready for: where the data came from, the tech stack and why, your exact contribution, the hardest decision and the alternative you rejected, what failed, how it would scale.

**STAR(R) for behavioural questions.** Situation (one line), Task (your responsibility), Action (what you did, most of the answer), Result (quantified), Reflection (what you learned). Ninety seconds to two minutes.

**Story bank.** Prepare six stories that between them cover most questions:
1. A failure and what you learned
2. A conflict or disagreement
3. Leadership or influence without authority
4. A tight deadline
5. Ambiguity or learning something fast
6. An impact you drove, with numbers

**Motivation questions.**
- "Tell me about yourself": present (what you do now), past (two or three relevant experiences), future (why this role). About a minute.
- "Why this role / field": what built the interest, the proof (project or internship), and why now.
- "Why this company": its business, something specific and recent, and the fit with your skills.
- "Why should we hire you": two or three strengths with evidence, matched to the job description.
- "Where do you see yourself in five or ten years": direction, not a title.
- "What if you receive another offer": answer honestly and positively.

**Reported questions.** Why consulting, and why this firm; why shift to a managerial track; where do you see yourself in ten years; a failure that taught you something; how you handle deadlines, a new project and team conflict; leadership style; how you stay updated on AI and how you use AI tools in your work; family background and hobbies; expectations from the company. One company probed "why do you want this job" in every round.

**Strengths and weaknesses.** A real weakness that is not fatal for the role, plus what you are doing about it.

**Questions to ask them.** What does success in the first six months look like; how is the team structured; what are the hardest problems the team is working on.

**Group discussion.** Assessed on engagement more than airtime: open with a frame, add one or two substantive points, build on others, bring in someone quiet, summarise. Reported topics: whether quick-commerce firms should prioritise profitability or market share; whether India's sports culture is driven by aspiration and social media; whether AI is disrupting pharmaceuticals; hypothetical "what if" prompts.

**In the room.** Think aloud; take a moment to structure; take hints; do not bluff, reason from fundamentals instead; be concise; show you want this specific job.
`, { resources: [R("Jake's Resume template", "https://www.overleaf.com/latex/templates/jakes-resume/syzfjbzwjncs", "One-page LaTeX résumé"), R("GeeksforGeeks interview experiences", "https://www.geeksforgeeks.org/interview-experiences/", "Company-wise write-ups"), EXP] });
Q(1, "STAR stands for…", ["Strategy, Tactics, Action, Review", "Situation, Task, Action, Result", "Start, Think, Act, Report", "Skill, Talent, Attitude, Result"], 1, "Add Reflection for what you learned.");
Q(2, "In a STAR answer, most of the time should go to…", ["Situation", "Task", "Action", "the company's history"], 2, "What you personally did.");
Q(2, "The best way to state a result is…", ["with the name of the manager who praised it", "with a number and what it was before", "with all the tools that you used for it", "with the number of hours you put into it"], 1, "For example: cut processing time from 3 days to 4 hours.", ["Praise doesn't show what changed.", null, "Tools are the way and not the result.", "Effort isn't a result."]);
Q(2, "'Tell me about yourself' is best answered as…", ["five minutes on your life from school until today, in order", "a minute on who you are, what you did that matters here, and why this job", "a minute on each project in your résumé, from top to bottom", "a minute on your family, your hobbies and your home town"], 1, "It sets up the rest of the interview.", ["The interviewer needs what matters for the job.", null, "They have your résumé. Choose one or two points.", "One personal line is fine. It shouldn't be the whole answer."]);
Q(2, "A good 'weakness' answer…", ["names a strength that sounds like a weakness", "names a real weakness and what you do about it", "names a weakness in a skill that the job depends on", "names a weakness that you had at school and no longer have"], 1, "Self-awareness plus action.", ["\"I work too hard\" is heard every day and convinces nobody.", null, "Be honest, but don't choose the main skill of the job without showing progress.", "This avoids the question."]);
Q(2, "If you do not know the answer to a technical question you should…", ["give the answer that seems most likely, without saying that you guess", "say so, and reason aloud from what you do know", "ask for the next question, so that no time is lost", "explain a topic nearby that you know well"], 1, "Several selected students warned against bluffing.", ["If it is wrong, they will doubt your other answers too.", null, "You lose the chance to show how you think.", "They notice, and the question is still open."]);
Q(2, "Which of these usually makes the best impression in a group discussion?", ["Speaking first and more often than the others", "Building on what others say and moving the group on", "Defending your first opinion until the end", "Giving as many facts and numbers as you can"], 1, "Quality and collaboration over airtime.", ["Speaking first helps only if you have something to say.", null, "Listening and changing your mind for a reason counts more.", "Facts help if they move the discussion on."]);
Q(2, "A line on your résumé that you cannot explain in depth should be…", ["kept, but moved to the end of the page", "removed, or learned until you can explain it", "kept, but written in more general words", "kept, if a team-mate did that part of the work"], 1, "Anything written is fair game.", ["Interviewers ask about any line.", null, "Vague lines invite more questions.", "They will ask what you did yourself."]);
Q(2, "'Why this company' should include…", ["its size, its fame and the salary it pays", "something specific about its work and how you fit it", "the reasons why its competitors turned you down", "the text on the first page of its website"], 1, "It shows you did the work.", ["This fits a hundred companies.", null, "This says nothing good about you or the company.", "Everybody can read this out. Say what it means to you."]);
Q(3, "Asked about a project decision, the strongest answer adds…", ["the other option you had and why you didn't take it", "the names of all libraries that you used", "the exact number of lines of code you wrote", "the reasons why the task was difficult"], 0, "It shows judgement, not just execution.", [null, "This shows what you used, but not why.", "This says nothing about the decision.", "This explains the effort but not the choice."]);
C("STAR(R)", "Situation, Task, Action, Result, Reflection.");
C("Six stories to prepare", "Failure, conflict, leadership, deadline, ambiguity, impact.");
C("Project walkthrough", "Problem → approach → why this method → result → limitations → next steps.");
C("Tell me about yourself", "Present → relevant past → why this role. About one minute.");

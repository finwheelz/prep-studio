import type { CaseProblem } from "@/lib/types";

export const CASE_PROBLEMS: CaseProblem[] = [
  // ───────────────────────── RCA ─────────────────────────
  {
    id: "rca-cart-abandonment",
    kind: "rca",
    title: "Cart abandonment spike on a quick-commerce app",
    pillar: "product",
    competency: "product",
    category: "product/rca",
    difficulty: "Medium",
    tracks: ["ecommerce", "apm"],
    tags: ["rca", "funnel", "segmentation", "payments"],
    targetMin: 20,
    statement: `Cart abandonment on an Indian quick-commerce app rose **8.4% week on week** in Tier-1 cities. Diagnose it.

Work the four steps on the right. In the tree, open a branch, read the data cut you would ask for, then reveal what the interviewer says and mark each hypothesis.`,
    scenario: {
      headline: "Cart abandonment up in Tier-1 cities",
      metric: "Cart abandonment rate = 1 − (orders placed / carts created)",
      delta: "+8.4% WoW (61.0% → 66.1%)",
      window: "Last 7 days vs the 7 days before",
      segment: "Tier-1 cities; Tier-2 flat",
    },
    clarifications: [
      { q: "How is abandonment defined, and did the definition or tracking change?", a: "Carts with at least one item that did not convert to an order within the session. No definition change. One analytics SDK update shipped with the app release on day 2." },
      { q: "Is it sudden or gradual?", a: "A step change on day 2 of the week, then flat at the new level." },
      { q: "Is it all platforms?", a: "Android is up sharply. iOS and web are within normal range." },
      { q: "Did carts created change, or orders placed?", a: "Carts created are flat. Orders placed fell. So the numerator moved, not the denominator." },
      { q: "Any releases, pricing changes or campaigns this week?", a: "Android app v5.12 went out on day 2. A handling fee of ₹5 was added across all cities on day 1. A competitor ran a free-delivery campaign in Mumbai only." },
    ],
    tree: [
      {
        id: "meas",
        label: "Measurement: is the change real?",
        children: [
          {
            id: "meas-sdk",
            label: "Analytics SDK update double-counts cart creation",
            ask: "Carts created per session before vs after the release, Android only.",
            evidence: "Carts per session unchanged at 1.08. Order counts match the payments ledger. The metric is real.",
            verdict: "ruled_out",
          },
          {
            id: "meas-def",
            label: "Metric definition or session timeout changed",
            ask: "Changelog of the metric definition and session logic.",
            evidence: "No change in 3 months.",
            verdict: "ruled_out",
          },
        ],
      },
      {
        id: "ext",
        label: "External: outside the product",
        children: [
          {
            id: "ext-comp",
            label: "Competitor free-delivery campaign pulls users at checkout",
            ask: "Abandonment by city; is the rise concentrated where the campaign ran?",
            evidence: "Mumbai is up 9.1%, but Delhi, Bengaluru and Hyderabad are up 8.0–8.6% with no campaign. It cannot explain a rise across all Tier-1 cities.",
            verdict: "ruled_out",
          },
          {
            id: "ext-season",
            label: "Seasonality, festival or weather",
            ask: "Same week last year; any holiday or heavy rain in Tier-1 cities.",
            evidence: "No festival. Last year the same week was flat. Tier-2 cities are flat this week.",
            verdict: "ruled_out",
          },
          {
            id: "ext-pay",
            label: "Bank or UPI outage",
            ask: "Payment success rate by payment method and bank, all platforms.",
            evidence: "UPI success on iOS and web is steady at 93%. An ecosystem-wide outage would hit every platform.",
            verdict: "ruled_out",
          },
        ],
      },
      {
        id: "int",
        label: "Internal: product, price, supply",
        children: [
          {
            id: "int-fee",
            label: "New ₹5 handling fee causes sticker shock at checkout",
            ask: "Drop-off at the bill-summary step, before vs after day 1, by platform and tier.",
            evidence: "Bill-summary drop-off rose 0.6 points on every platform and in both tiers from day 1. Real, but small and not specific to Android or Tier-1.",
            verdict: "contributing",
          },
          {
            id: "int-release",
            label: "Android v5.12 broke a step in the checkout funnel",
            ask: "Funnel conversion step by step (cart → address → bill summary → payment → order), split by app version.",
            evidence: "On v5.12 the payment → order step fell from 91% to 78%. On v5.11 it is unchanged at 91%. 64% of Tier-1 Android users are on v5.12 against 22% in Tier-2, where auto-update is slower.",
            verdict: "root",
          },
          {
            id: "int-upi",
            label: "UPI intent flow fails on the new build",
            ask: "Payment attempts by method on v5.12; error codes from the payment gateway.",
            evidence: "Card and wallet success are unchanged. UPI intent on v5.12 returns 'app not found' for 3 in 10 attempts: the release changed how installed UPI apps are detected on Android 14.",
            verdict: "root",
          },
          {
            id: "int-supply",
            label: "Stock-outs or longer delivery promise",
            ask: "Out-of-stock rate at cart, and the delivery time shown, by city.",
            evidence: "Out-of-stock rate 4.1% vs 4.0%. Promise time unchanged at 11 minutes.",
            verdict: "ruled_out",
          },
        ],
      },
    ],
    steps: [
      {
        id: "clarify",
        title: "Clarify & scope the metric",
        prompt: "Restate the problem. Define the metric, the comparison window, and what you need to know before structuring.",
        model: "Abandonment = 1 − orders / carts created, up from 61.0% to 66.1% week on week, Tier-1 only. Before structuring I would confirm: the definition and tracking have not changed; whether carts rose or orders fell; whether the change is a step or a drift; and which platforms, cities and app versions it sits in. Here: orders fell, carts are flat, step change on day 2, Android only.",
      },
      {
        id: "external",
        title: "External environment",
        prompt: "List external causes and say what single data cut would confirm or kill each.",
        model: "Competitor campaign (cut by city: ruled out, the rise is in every Tier-1 city); seasonality or weather (same week last year and Tier-2 comparison: ruled out); bank or UPI outage (payment success on iOS and web: steady, ruled out). An external cause would not be specific to one platform.",
      },
      {
        id: "internal",
        title: "Internal funnel breakdown",
        prompt: "Walk the checkout funnel. Which step moved, for whom, and since when?",
        model: "Cart → address → bill summary → payment → order. Bill summary lost 0.6 points everywhere from day 1 (handling fee). Payment → order lost 13 points on Android v5.12 only, from day 2. Within payment, only UPI intent is failing, with an 'app not found' error on Android 14. Tier-1 is hit because 64% of its Android users are already on v5.12.",
      },
      {
        id: "synthesis",
        title: "Root cause & remediation",
        prompt: "State the root cause in one sentence, size it, and give immediate and longer-term actions.",
        model: "Root cause: Android v5.12 broke UPI app detection on Android 14, so about 3 in 10 UPI payments fail at the last step; the ₹5 handling fee adds a small, separate drop. Now: halt the rollout, hot-fix or roll back, and default affected users to UPI collect or cards. Next: add payment success by app version to release gates and alerting, and stage rollouts at 5% with an automatic stop. Separately, test the handling fee properly since its effect is small but permanent.",
      },
    ],
    hints: [
      "Start by asking whether the numerator or the denominator moved.",
      "A step change on one platform points at a release, not at the market.",
      "Why Tier-1 only? Think about who gets a new app version first.",
    ],
    context: {
      why: "Metric-drop RCA is the most reported product and analyst case. Interviewers grade the order in which you rule things out, not whether you guess the cause.",
      traps: [
        "Jumping to the handling fee because it is the most visible change. It is real but far too small.",
        "Skipping the measurement check.",
        "Listing hypotheses without saying what data would test each one.",
        "Stopping at 'the Android release' without finding which step and why Tier-1.",
      ],
      followUps: ["How much revenue did this cost per day?", "What alert would have caught it within an hour?", "The fix ships and abandonment is still 0.6 points higher. Now what?"],
    },
  },
  {
    id: "rca-food-delivery-sales",
    kind: "rca",
    title: "Food-delivery sales down 10% quarter on quarter",
    pillar: "product",
    competency: "product",
    category: "product/rca",
    difficulty: "Hard",
    tracks: ["ecommerce", "apm"],
    tags: ["rca", "revenue tree", "supply", "cohorts"],
    targetMin: 25,
    statement: `"Sales dropped 10% from the prior quarter. Why did this happen? How would you solve it?"

The data below is made up for practice. In an interview you would get it only by asking.`,
    scenario: {
      headline: "Gross order value down 10% QoQ",
      metric: "Sales (GOV) = ordering users × orders per user × average order value",
      delta: "−10% QoQ",
      window: "Jul–Sep vs Apr–Jun",
      segment: "One metro city",
    },
    clarifications: [
      { q: "Which 'sales': gross order value, net revenue, or order count?", a: "Gross order value. Order count is down 9%; average order value is down 1%." },
      { q: "One city or national?", a: "One metro. Other metros are flat to slightly up." },
      { q: "Is it a seasonal quarter?", a: "Last year the same quarter was +2% on the previous one, so seasonality does not explain a 10% fall." },
      { q: "Did ordering users fall, or orders per user?", a: "Ordering users are down 2%. Orders per ordering user are down 7%." },
      { q: "Anything change on the supply side or in fees?", a: "Platform fee unchanged. About 300 restaurants in the city left after a commission revision in June. Average delivery time rose from 31 to 38 minutes." },
    ],
    tree: [
      {
        id: "meas",
        label: "Measurement",
        children: [
          {
            id: "meas-fin",
            label: "Reporting change (refunds, cancellations, tax treatment)",
            ask: "Has the GOV definition changed; does it reconcile with finance?",
            evidence: "Definition unchanged; reconciles with the ledger.",
            verdict: "ruled_out",
          },
        ],
      },
      {
        id: "ext",
        label: "External",
        children: [
          {
            id: "ext-season",
            label: "Seasonality (monsoon, exams, festivals shifting quarters)",
            ask: "Same quarter last year; other metros this quarter.",
            evidence: "Last year +2% QoQ. Other metros flat. Not seasonal.",
            verdict: "ruled_out",
          },
          {
            id: "ext-comp",
            label: "Competitor discounts or a new entrant in this city",
            ask: "Share of overlapping users whose order frequency fell; competitor campaign calendar.",
            evidence: "A rival added 10-minute food delivery in 4 pin codes in August. Frequency loss in those pin codes is 2 points worse than elsewhere, but the fall exists in every pin code.",
            verdict: "contributing",
          },
          {
            id: "ext-macro",
            label: "Lower discretionary spend",
            ask: "Average order value trend; dine-out and grocery trends in the same city.",
            evidence: "Order value nearly flat (−1%). Dining-out bookings in the city are up. Spending has not dropped.",
            verdict: "ruled_out",
          },
        ],
      },
      {
        id: "demand",
        label: "Internal: demand (users × frequency × order value)",
        children: [
          {
            id: "dem-new",
            label: "Fewer new users (marketing cut, app-store rating)",
            ask: "New ordering users per month and acquisition spend.",
            evidence: "New users down 3%, spend flat. Small.",
            verdict: "ruled_out",
          },
          {
            id: "dem-freq",
            label: "Existing users order less often",
            ask: "Orders per user by cohort; which cohorts lost frequency; what they searched for.",
            evidence: "Frequency fell 7%, concentrated in heavy users (8+ orders a month). Their searches with zero results are up 40%, mostly for restaurants no longer listed.",
            verdict: "contributing",
          },
          {
            id: "dem-aov",
            label: "Smaller baskets",
            ask: "Average order value by cuisine and time of day.",
            evidence: "−1%. Not the driver.",
            verdict: "ruled_out",
          },
        ],
      },
      {
        id: "supply",
        label: "Internal: supply and operations",
        children: [
          {
            id: "sup-rest",
            label: "Restaurant churn after the commission revision",
            ask: "Active restaurants by month; share of last quarter's orders that came from restaurants now delisted.",
            evidence: "300 restaurants left in June and July. They made up 4% of listings but 11% of last quarter's orders: several were high-frequency local favourites.",
            verdict: "root",
          },
          {
            id: "sup-eta",
            label: "Longer delivery times reduce conversion and repeat",
            ask: "Delivery time trend; conversion by promised time; rider supply per order.",
            evidence: "Average delivery time 31 → 38 minutes. Rider logins are down 12% after an incentive change in July. Sessions shown a promise above 40 minutes convert at half the rate.",
            verdict: "root",
          },
          {
            id: "sup-cancel",
            label: "More cancellations and refunds",
            ask: "Cancellation rate by reason.",
            evidence: "Cancellations up from 3.0% to 4.2%, almost all 'no rider assigned'. A consequence of the rider shortage, not a separate cause.",
            verdict: "contributing",
          },
        ],
      },
    ],
    steps: [
      {
        id: "clarify",
        title: "Clarify & scope the metric",
        prompt: "Pin down what 'sales' means, where and when, and break the metric into its drivers.",
        model: "Sales = gross order value = ordering users × orders per user × average order value. One metro, this quarter vs last, and seasonality is already excluded by last year's +2%. Users −2%, frequency −7%, order value −1%: this is a frequency problem among existing users.",
      },
      {
        id: "external",
        title: "External environment",
        prompt: "Which outside factors could cut frequency in one city only, and how would you test each?",
        model: "Seasonality: excluded by last year and by other metros. Macro: order value is flat and dining out is up. Competition: a rival's fast delivery in 4 pin codes explains an extra 2 points there, but the fall is city-wide, so it is a contributor, not the cause.",
      },
      {
        id: "internal",
        title: "Internal funnel breakdown",
        prompt: "Split internal causes into demand and supply. Follow the largest driver down.",
        model: "Demand: heavy users lost frequency and their zero-result searches are up 40% for delisted restaurants. Supply: 300 restaurants left after the June commission change, worth 11% of prior orders; rider logins fell 12% after the July incentive change, pushing delivery time from 31 to 38 minutes and cancellations from 3.0% to 4.2%.",
      },
      {
        id: "synthesis",
        title: "Root cause & remediation",
        prompt: "Give the cause, the size of each part, and what you would do this week and this quarter.",
        model: "Two internal supply shocks: restaurant churn after the commission revision removed places heavy users ordered from, and a rider-incentive change lengthened delivery times. Competition adds a little in 4 pin codes. This week: win back the top 50 delisted restaurants by order volume with a revised commission slab, and restore peak-hour rider incentives. This quarter: show substitutes for delisted favourites, tie commission changes to an order-at-risk estimate before rollout, and track restaurant churn weighted by orders, not by count.",
      },
    ],
    hints: ["Break sales into users × frequency × order value before listing causes.", "One city only: what is local? Restaurants and riders.", "Count churn by orders lost, not by restaurants lost."],
    context: {
      why: "Interviewers often follow up with variations of the same question. The logic matters more than the numbers, so be ready to defend every step.",
      traps: [
        "Starting with competitors or discounts before decomposing the metric.",
        "Treating 'restaurants left' as small because it is 4% of listings.",
        "Giving causes without a fix, when the question asked for both.",
      ],
      followUps: [
        "A KPI tracker shows delivery time rising while performance falls. What do you check first?",
        "How would you estimate the sales at risk before changing commissions?",
        "Which single metric would you put on the city manager's dashboard?",
      ],
    },
  },

  // ───────────────────────── Guesstimates ─────────────────────────
  {
    id: "guess-dark-store-staff",
    kind: "guesstimate",
    title: "Staff needed to run a dark store doing 2,000 orders a day",
    pillar: "product",
    competency: "product",
    category: "product/guesstimate",
    difficulty: "Medium",
    tracks: ["ecommerce", "apm"],
    tags: ["supply-side", "capacity model"],
    targetMin: 12,
    unit: "in-store staff",
    approach: "supply",
    statement: `"A dark store does 2,000 orders per day. How many people do you need to run the store?" Delivery riders are excluded; count in-store workers only.

Build your own estimate first: add one row per role, enter the factors that multiply to a headcount, then compare with the model build.`,
    clarifications: [
      { q: "Are riders included?", a: "No. In-store staff only." },
      { q: "Operating hours?", a: "Assume 6 am to midnight: 18 hours, two shifts." },
      { q: "Is demand flat through the day?", a: "No. Assume the busiest hour carries about 10% of daily orders." },
      { q: "How big is an order?", a: "About 8 items; picking and packing takes roughly 3 minutes in a well laid-out store." },
    ],
    model: [
      { segment: "Pickers / packers", assumption: "Peak hour 200 orders × 3 min = 600 min of work ÷ 60 min, ÷ 0.8 utilisation", factors: [200, 3, 1 / 60, 1 / 0.8] },
      { segment: "Inbound and putaway", assumption: "Receiving, shelving, expiry checks: 3 people per shift", factors: [3] },
      { segment: "Shift supervisor", assumption: "1 per shift", factors: [1] },
      { segment: "Inventory / quality / returns", assumption: "1 per shift", factors: [1] },
    ],
    modelMultiplier: { label: "Two shifts, plus 15% for weekly offs and leave", value: 2 * 1.15 },
    sanity: "About 40 people for 2,000 orders is roughly 50 orders per person per day. Pickers at 3 minutes an order could do far more in theory, so the number is driven by peak-hour load and shift cover, not by average throughput. Say that aloud.",
    range: [28, 55],
    hints: ["Size for the peak hour, not the average hour.", "Turn orders into minutes of work, then minutes into people.", "Do not forget the second shift and weekly offs."],
    context: {
      why: "A staffing question is a supply-side capacity model: the interviewer wants to see you size for the peak and include non-picking roles.",
      traps: ["Dividing daily orders evenly across hours.", "Counting only pickers.", "Forgetting shifts and leave cover.", "Including riders after being told to exclude them."],
      followUps: ["Orders double during a cricket final. What breaks first?", "How would you cut headcount by 15% without hurting delivery time?", "Which of your assumptions matters most?"],
    },
  },
  {
    id: "guess-hospital-gloves",
    kind: "guesstimate",
    title: "Gloves used in a hospital per day",
    pillar: "product",
    competency: "product",
    category: "product/guesstimate",
    difficulty: "Medium",
    tracks: ["consulting"],
    tags: ["demand-side", "segmentation"],
    targetMin: 12,
    unit: "gloves per day",
    approach: "demand",
    statement: `Estimate the number of gloves used in a hospital per day.

Clarify the scope, segment the hospital by where gloves get used, and build the estimate row by row. Count pairs, then convert.`,
    clarifications: [
      { q: "What size of hospital?", a: "Take one 300-bed multi-specialty hospital." },
      { q: "Gloves or pairs?", a: "Individual gloves. Build in pairs and double at the end." },
      { q: "Clinical use only?", a: "Include housekeeping, kitchen and waste handling." },
    ],
    model: [
      { segment: "Ward inpatients", assumption: "300 beds × 80% occupancy × 6 gloved touchpoints a day", factors: [300, 0.8, 6] },
      { segment: "ICU extra", assumption: "20 beds × 10 extra touchpoints", factors: [20, 10] },
      { segment: "Outpatients", assumption: "800 visits × 30% needing a gloved exam", factors: [800, 0.3] },
      { segment: "Surgeries", assumption: "15 surgeries × 4 staff × 2 pairs each", factors: [15, 4, 2] },
      { segment: "Lab / sample collection", assumption: "500 draws × 1 pair", factors: [500, 1] },
      { segment: "Housekeeping, kitchen, waste", assumption: "50 staff × 2 pairs", factors: [50, 2] },
    ],
    modelMultiplier: { label: "Pairs → gloves", value: 2 },
    sanity: "About 5,200 gloves, or roughly 22 per occupied bed per day. Infection-control protocol and the ICU share move the number most.",
    range: [3000, 9000],
    hints: ["Segment by where a glove gets put on: wards, ICU, outpatients, theatres, lab, support staff.", "Occupancy is not 100%.", "End with a per-bed sanity check."],
    context: {
      why: "A guesstimate can fill a whole interview round. Panels score the approach, not the number.",
      traps: ["Not asking gloves vs pairs.", "Forgetting non-clinical users.", "Giving one number with no sanity check."],
      followUps: ["Which assumption would you verify first if you had one phone call?", "How would this change for a 50-bed nursing home?", "Estimate the annual spend."],
    },
  },

  // ───────────────────────── Open product questions ─────────────────────────
  {
    id: "open-north-star-dining",
    kind: "open",
    title: "North Star metric for a dining-out product",
    pillar: "product",
    competency: "product",
    category: "product/metrics",
    difficulty: "Medium",
    tracks: ["apm", "ecommerce"],
    tags: ["north star", "input metrics", "guardrails"],
    targetMin: 15,
    statement: `"Decide the North Star metric to increase sales on a dining-out product" (table bookings and bill payment at restaurants through the app).

Write your answer section by section, then reveal the model and score yourself against the rubric.`,
    sections: [
      {
        id: "goal",
        title: "Product goal and who gets value",
        prompt: "What does the product do for diners and for restaurants? What does 'sales' mean here?",
        model: "Diners discover a restaurant, book or walk in, and pay the bill through the app, usually with an offer. Restaurants get covers they would not otherwise have had. 'Sales' is the bill value paid through the app; revenue is a commission on it.",
      },
      {
        id: "candidates",
        title: "Candidate metrics and why each fails or passes",
        prompt: "List 3–4 candidates. Test each: does it reflect user value, can the team move it, is it hard to game?",
        model: "Bookings: easy to inflate with no-shows. App opens: activity, not value. Gross bill value paid through the app: tracks sales but one large party distorts it and discounts can buy it. **Monthly diners who complete a paid visit** (seated and bill paid in-app): requires a real visit, counts people not rupees, and leads revenue.",
      },
      {
        id: "choice",
        title: "North Star and its input metrics",
        prompt: "State one metric. Break it into the inputs teams can own.",
        model: "North Star: completed paid dining visits per month. Inputs: restaurants live with availability (supply); search-to-booking conversion (discovery); show-up rate (booking quality); share of seated diners who pay in-app (payment adoption); repeat visits within 60 days (retention).",
      },
      {
        id: "guardrails",
        title: "Guardrails",
        prompt: "What must not get worse while you push the North Star?",
        model: "Discount cost per visit, restaurant churn and restaurant rating of the product, diner rating after the visit, and no-show rate. Without these the metric can be bought with offers that restaurants will not sustain.",
      },
    ],
    rubric: [
      "Defined what 'sales' means before choosing a metric",
      "Considered both sides of the marketplace",
      "Rejected at least two candidates with a reason",
      "Chosen metric reflects a completed, valuable user action",
      "Broke it into 3–5 input metrics a team could own",
      "Named guardrails, including a cost guardrail",
      "Answer took under 5 minutes to say aloud",
    ],
    context: {
      why: "The panel is checking that you choose a metric tied to real value and can defend it against obvious alternatives.",
      traps: ["Picking revenue or GMV by default.", "A metric the team can inflate without helping users.", "No guardrail.", "Ignoring the restaurant side."],
      followUps: [
        "Increase sales of a single-outlet restaurant on the product with no discounts and no new outlets.",
        "Name the top 5 metrics to track the success of one section of an app.",
        "Your North Star rises 10% but revenue is flat. What happened?",
      ],
    },
  },
  {
    id: "open-eta-ad-slot",
    kind: "open",
    title: "Use a small ad slot to lift a falling food category",
    pillar: "product",
    competency: "product",
    category: "product/metrics",
    difficulty: "Hard",
    tracks: ["apm", "ecommerce"],
    tags: ["product execution", "targeting", "success metrics"],
    targetMin: 20,
    statement: `A user has just ordered Asian food from a restaurant in Hyderabad. South Indian food sales in the city have been falling. There is a small ad space on the rider-tracking screen, where the map shows the rider's ETA.

How would you use that slot to increase South Indian food sales?`,
    sections: [
      {
        id: "clarify",
        title: "Clarify the goal and constraints",
        prompt: "What exactly are you trying to move, and what are the limits of the slot?",
        model: "Goal: South Indian orders in Hyderabad, not clicks. The user has just ordered, so the slot cannot sell them another meal now; it can only plant a next order. It is small, shown for 20–40 minutes, to someone who is waiting and glancing at the map. It must not hurt the tracking experience. I would also ask why sales are falling: demand, supply or price, because the slot only helps a demand problem.",
      },
      {
        id: "segment",
        title: "Who should see what",
        prompt: "Segment the users on the tracking screen. Who is worth showing a South Indian prompt to?",
        model: "Lapsed South Indian orderers (ordered before, not in 30 days): highest intent, remind them of their usual place. Frequent users who never tried it: offer a well-rated nearby place at a time it fits. Users ordering dinner now: prompt for tomorrow's breakfast, since South Indian food skews to breakfast. Do not show it to users whose current order is late.",
      },
      {
        id: "solution",
        title: "What goes in the slot",
        prompt: "Give 2–3 concrete ideas and pick one for a first version.",
        model: "(1) 'Tomorrow's breakfast?' card with one tap to schedule or save a dosa or idli order from a top-rated nearby restaurant. (2) A reorder card for lapsed users showing their last South Indian restaurant. (3) A restaurant-funded offer redeemable on the next order. First version: (1) and (2), because they need no discount and use an occasion where the category is strong.",
      },
      {
        id: "measure",
        title: "Success metrics and test",
        prompt: "How do you know it worked? Name the primary metric, guardrails, and the experiment.",
        model: "A/B test by user. Primary: South Indian orders per exposed user in the next 7 days. Secondary: slot tap-through, scheduled orders. Guardrails: total orders per user (check for cannibalisation of other cuisines), tracking-screen support contacts, app rating. Decision metric is incremental total orders, since shifting an order from one cuisine to another adds nothing.",
      },
    ],
    rubric: [
      "Asked why the category is falling before designing",
      "Recognised the user has just ordered, so the goal is the next order",
      "Segmented users and chose who not to show it to",
      "Used an occasion or behaviour insight, not only a discount",
      "Gave a primary metric measured in orders, not clicks",
      "Named cannibalisation as a guardrail",
      "Proposed an experiment",
    ],
    context: {
      why: "The constraint (tiny slot, user already fed) is the test: generic 'show an ad with a discount' answers miss it.",
      traps: ["Optimising click-through rate.", "Ignoring that the user just ate.", "Not checking cannibalisation.", "Assuming the fall is a demand problem."],
      followUps: ["The test shows South Indian orders up 6% but total orders flat. Ship?", "Restaurants want to pay for the slot. How do you price it?", "What would you put there if supply were the problem?"],
    },
  },
];

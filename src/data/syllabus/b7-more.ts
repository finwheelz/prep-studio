/** Figures, attention to detail, paragraph questions, workplace judgement, and speaking and writing under a clock. */
import { hashStr } from "@/lib/utils";
import { Card_, Item, R, T } from "./build";
const Q = (id: string, topic: string, arch: string, d: 1 | 2 | 3, secs: number, prompt: string, right: string, wrong: [string, string][], explain: string, extra: { fast?: string; trap?: string } = {}) => {
  const at = hashStr(id) % 4, options = wrong.map((w) => w[0]), why: (string | null)[] = wrong.map((w) => w[1]); options.splice(at, 0, right); why.splice(at, 0, null);
  Item({ id, topic, arch, d, secs, prompt, options, answer: at, why, explain, ...extra });
};
const fig = (cells: string[], cols = cells.length) => "```fig\n" + JSON.stringify({ cols, cells }) + "\n```";

T("lr-figures", "aptitude", "Logical reasoning", "Figure series and matrices", "Five rules explain most figure questions. Check them in a fixed order.", `
**When it appears.** In games-style and psychometric tests, usually 30 to 90 seconds for each figure.

**Core idea.** Don't stare at the whole picture. Follow **one part** at a time, and cross out options after each rule.

| Rule | What to look for |
|---|---|
| Turn or move | the same angle or the same number of places each time, or a step that grows |
| Overlay | the third figure has all lines of the first two |
| Cancel | lines that both figures have disappear |
| Count | dots, sides or lines: +1 each time, or first + second = third |
| Each once | every row has the same three shapes or fillings |

**Easy example.** The arrow turns 45° clockwise each time.

${fig(["arr:0", "arr:45", "arr:90", "?"])}

Next: it points down and right.

**Hard example.** Overlay or cancel? Find a line that **both** figures have.

${fig(["h0 v0", "v0 h2", "h0 h2"])}

The line on the left is in both, and it is gone. So shared lines cancel. If it were still there, it would be an overlay.

**Which way?** One element moving: turn or move. Several lines: test a shared line. Equal shapes in different numbers: count. Three shapes in a 3 × 3 square: ask what is missing in the row.

**Traps.** Stopping after the first rule: hard questions have two, and one wrong option follows only the first. Forgetting that a rule can run down the columns. Turning the wrong way.

**One-screen revision.** One part at a time → rows, then columns → turn, overlay, cancel, count, each once → test a shared line → look for a second rule.
`);
Card_("lr-figures-c1", "Overlay or cancel: how do you tell quickly?", "Find a line that both figures have. Still there: overlay. Gone: cancel.", "lr-figures");

T("lr-check", "aptitude", "Logical reasoning", "Attention to detail: compare and check", "Find the wrong digit or the entry that breaks a rule, quickly and without misses.", `
**When it appears.** Operations and banking roles, and some psychometric tests: many small items, a few seconds each.

**Core idea.** You make mistakes because you **read for meaning**. Compare shapes in blocks of two or three characters instead.

**How to compare**

1. Compare from right to left. This stops you from reading.
2. Go through one part of all lines (all post codes), then the next part.
3. Check the usual places: digits that changed places, double digits, look-alikes (0 and O, 1 and l, 5 and S, 8 and B, rn and m).

**How to apply rules**

1. Start with the rule that you can check at a glance.
2. Cross out what fails, and use the slower rules only on what is left.

**Easy example.** 9081 and 9801: the middle digits changed places.

**Hard example.** "Valid if the digits add up to an even number and no I or O is used." Look for I and O first. Add digits only for the rest.

**Which way?** One original and several copies: go part by part. A list of pairs: go row by row. Several rules: the quickest one first.

**Traps.** Stopping at the first difference when the question asks for the number of differences. "Which is valid?" read as "which is not valid?".

**One-screen revision.** Right to left, blocks of three → one part across all lines → quick rules first → read the question again before you click.
`);
Card_("lr-check-c1", "Which letters and digits look alike?", "0 and O, 1 and l and I, 5 and S, 8 and B, rn and m.", "lr-check");

T("va-para", "aptitude", "Verbal", "Paragraphs: summary, gaps, odd sentence, order", "Every sentence points back to something. Find what it points to.", `
**When it appears.** Verbal sections of longer tests. Two minutes for each question, and options that are close.

**Core idea.** A paragraph hangs together through **pointing words**: *this, such, they, the rule, but, so, therefore*. Each one needs something before it.

**Summary.** Ask two things: what is claimed, and with what limit? A good summary has both. Cross out options that

- repeat one detail or example,
- say more than the text ("always", "proves"),
- leave out the turn after *but* or *yet*.

**Gaps.** Decide from the sentence **after** the gap as well. If a contrast follows, you need *although* or *but*. Check all gaps of an option: one wrong word is enough to drop it.

**Odd sentence.** All five are about the same subject. Four of them build one thought. Look for the one with another question: the paragraph asks *why*, and this one tells *how* or *when*.

**Order.**

1. The first sentence needs nothing before it: no *this*, *but*, *such*.
2. Find pairs that must stand together: "a rule" and then "the rule".
3. Test only the options that keep these pairs.

**Easy example.** "Such a rule sounds fair" can't come first. Something must name the rule.

**Hard example.** Two orders seem possible. Look for *the* and *a*: "a limit" comes before "the limit".

**Traps.** Choosing the most elegant summary. Choosing the odd sentence because of a new word and not because of its thought.

**One-screen revision.** Claim plus limit → read past the gap → which sentence asks something else? → pairs first, then options.
`);
Card_("va-para-c1", "Which sentences can't open a paragraph?", "Those with this, such, they, but, so, therefore, or \"the\" for something not yet named.", "va-para");

Q("vr-sum-1", "va-para", "vr-summary", 2, 100, "Some city libraries now lend tools, musical instruments and cake tins as well as books. Critics call this a distraction from reading. Yet one library looked at the people who had first come for a drill. Two thirds had never had a library card, and about half of them borrowed a book within a year.\n\nWhich sentence sums up the paragraph best?",
  "Lending things other than books may bring new people to a library, and some of them go on to borrow books.", [["Libraries that lend tools and instruments lose their purpose, because their visitors no longer come to read.", "This is what the critics say. The paragraph answers them after \"Yet\"."], ["Two thirds of the people who borrow drills from a library have never had a library card in their lives.", "This is one detail from one library, and not the point."], ["Every library should lend tools, because this makes people read more than any other measure.", "The text compares no other measures and makes no demand for every library."]], "The turn comes with \"Yet\": the critics fear a distraction, but the figures suggest the opposite. A summary needs this point, with the caution of a single example.");
Q("vr-sum-2", "va-para", "vr-summary", 3, 120, "When a bank shows customers how much they spent last month compared with their neighbours, those who spent more than average tend to cut back. But those who had spent less than average often begin to spend more, as if the average were a target. Banks that added a short line of praise for low spenders found that this second effect nearly vanished.\n\nWhich sentence sums up the paragraph best?",
  "Comparing people with an average pulls low spenders up as well as high spenders down, unless the low spenders are praised.", [["Comparing people with an average makes high spenders cut back, so banks should show the comparison to all customers.", "This leaves out the second half: low spenders start to spend more."], ["Praise makes customers save money, while a comparison with neighbours has no lasting effect on what they spend.", "The comparison does have effects, on both groups. Praise only stops one of them."], ["People who spend less than average are more easily influenced by their bank than people who spend more.", "Both groups react. The text doesn't say which one reacts more strongly."]], "The paragraph has three steps: high spenders go down, low spenders go up, praise removes the second effect. Only one option has all three.");
Q("vr-clz-1", "va-para", "vr-cloze", 2, 90, "Many people think that a good night's sleep must be unbroken. ___(1), old diaries often mention a first and a second sleep, with an hour of quiet work in between. This pattern seems to have ___(2) when artificial light let people stay up later. A short time awake at night is ___(3) not always a sign that something is wrong.\n\nWhich words fit the gaps (1), (2) and (3)?",
  "However / faded / therefore", [["Therefore / faded / however", "The diaries speak against the common opinion, so (1) needs a contrast. The last sentence is a conclusion."], ["However / spread / therefore", "The pattern was there before artificial light. With later evenings it became rarer."], ["Similarly / faded / nevertheless", "The diaries don't agree with the common opinion, so \"similarly\" is wrong."]], "(1) The diaries contradict the first sentence: However. (2) An old habit ended with artificial light: faded. (3) A conclusion from both: therefore.");
Q("vr-clz-2", "va-para", "vr-cloze", 3, 110, "The committee's report is ___(1) in its praise: it names three successes and moves on. Its criticism, ___(2), fills forty pages and spares nobody. Readers who expected a ___(3) of the project will be surprised, for the authors end by asking for its budget to be doubled.\n\nWhich words fit the gaps (1), (2) and (3)?",
  "sparing / by contrast / condemnation", [["generous / by contrast / condemnation", "Three successes and then \"moves on\" is little praise, not much."], ["sparing / as a result / defence", "Long criticism isn't a result of short praise. It stands against it."], ["sparing / by contrast / celebration", "After forty pages of criticism nobody expects a celebration. The surprise is that the authors still want more money for it."]], "(1) Only three successes: sparing. (2) Little praise against forty pages of criticism: by contrast. (3) The end is a surprise because it supports the project, so readers had expected a condemnation.");
Q("vr-odd-1", "va-para", "vr-odd", 2, 100, "Four of these sentences form a paragraph. Which one does not belong?\n\n1. A lift that feels slow is often not slow at all.\n2. People who have nothing to do overestimate how long they wait.\n3. That is why many buildings have mirrors next to the lift doors.\n4. The first lifts for passengers were driven by steam.\n5. With something to look at, the same forty seconds seem much shorter.",
  "Sentence 4", [["Sentence 2", "It gives the reason for sentence 1, and \"That is why\" in sentence 3 needs it."], ["Sentence 3", "It gives the example, and sentence 5 explains why it works."], ["Sentence 5", "It ends the thought about waiting and having something to look at."]], "The paragraph is about how long waiting feels: 1, 2, 3, 5. Sentence 4 is about lifts too, but about their history.");
Q("vr-odd-2", "va-para", "vr-odd", 3, 120, "Four of these sentences form a paragraph. Which one does not belong?\n\n1. A map must leave things out, or it would be as large as the land itself.\n2. What the map-maker leaves out depends on who will use it.\n3. A walker misses the small paths on a road map, and a driver doesn't.\n4. A map that is wrong in one place makes people doubt all the others.\n5. So a map can be accurate and still be useless to the person who holds it.",
  "Sentence 4", [["Sentence 1", "It opens the thought: leaving things out is necessary."], ["Sentence 3", "It is the example for sentence 2: walkers and drivers need different things."], ["Sentence 5", "It is the conclusion: nothing is wrong on the map, but it doesn't fit the user."]], "The paragraph is about what a map leaves out and for whom. Sentence 4 is about mistakes and trust. That is another subject, and sentence 5 even speaks of an accurate map.", { trap: "The odd sentence often shares the most important word with the others." });
Q("vr-jmb-1", "va-para", "vr-jumble", 3, 110, "Put the sentences in the best order.\n\nP. The idea is to make people think before they fill a pool.\nQ. Many towns charge more per litre once a home has used a certain amount of water.\nR. Some towns have therefore begun to set the limit by the number of people in the home.\nS. But the limit is the same for each home, so a family of six reaches it long before a couple does.",
  "Q, P, S, R", [["Q, S, R, P", "After R the reader has moved on to limits by person. \"The idea\" of the pool then comes too late and explains nothing in R."], ["P, Q, S, R", "\"The idea\" needs something before it: the idea of what?"], ["Q, P, R, S", "\"Therefore\" in R needs the problem from S before it."]], "Q names the rule. P gives its aim (\"The idea\"). S shows the problem (\"But the limit\"). R gives the answer to it (\"therefore\").", { fast: "Find the pair first: S and then R, because \"therefore\" needs the problem. Only two options keep it with Q in front." });
Q("vr-jmb-2", "va-para", "vr-jumble", 3, 110, "Put the sentences in the best order.\n\nP. When a flood destroyed it, nobody could say who owed what.\nQ. Within a month she had also found two suppliers who had charged too much.\nR. For years, the village shop kept its accounts in a single notebook.\nS. So the owner bought an old computer and asked a schoolgirl to enter the bills she could still find.",
  "R, P, S, Q", [["R, S, Q, P", "\"So the owner bought\" needs a reason, and the flood is the reason. It must come before S."], ["S, Q, R, P", "S begins with \"So\" and can't open the paragraph."], ["R, P, Q, S", "\"She\" in Q is the schoolgirl. She must be named in S first."]], "R names the notebook. P: a flood destroyed \"it\". S: \"So\" the owner acts and asks a schoolgirl. Q: \"she had also found\".");

T("hr-sjt", "product", "Interview", "Workplace judgement tests", "Choose the best and the worst reaction to a problem at work, and stay honest in work-style questions.", `
**When it appears.** Some companies add 10 to 20 situations or a work-style questionnaire to the online test.

**No official key exists here.** Every company sets its own key and doesn't publish it. The questions below follow principles that most of them share. Treat them as practice in reasoning and not as facts.

**What the good reactions have in common**

1. They deal with the **problem** first, and with the blame later or not at all.
2. They go to the **person concerned** first, in private, and higher up only if this fails or the matter is serious.
3. They tell those affected **early**, with facts and a proposal.
4. They stay **honest**, even if it is unpleasant.
5. They match the size of the problem. A small slip needs no formal complaint.

**When you must go higher at once:** safety, harassment, fraud, private data. Don't try to solve these quietly with the person.

**Easy example.** You find a mistake in a report that went out yesterday. Check how large it is, and tell your manager at once, with a corrected version.

**Hard example.** Two managers want something by tonight. Don't choose for yourself. Tell both, with your estimate of the hours, and ask them to agree on the order.

**Best and worst.** Find the worst first. It usually hides something, does nothing or hurts somebody. Then compare the two best ones: which solves the problem **and** informs the others?

**Work-style questionnaires.** "I like to plan my day." "I prefer to decide quickly." There is no right answer. Many tests ask the same thing several times in other words and compare your answers. So answer as you really are at work, without long thought. Nobody prefers "strongly agree" everywhere, and a job that needs another person would not make you happy.

**Traps.** Choosing what a hero would do alone at night. Choosing "talk to HR" for each small thing. Answering as you think the company wants, and contradicting yourself twenty questions later.

**One-screen revision.** Problem first → the person first → early, with facts → honest → size → serious matters go higher at once.
`);
Card_("hr-sjt-c1", "Which problems go higher at once, without a private talk first?", "Safety, harassment, fraud and private data.", "hr-sjt");
Q("sjt-1", "hr-sjt", "sjt-work", 1, 60, "You notice a wrong total in a report that your team sent to a client yesterday. Your manager is free again in two hours. Which first step is most effective?", "Check how far the error goes, prepare a corrected page and tell your manager as soon as possible", [["Send the client a corrected report at once and tell your manager about it at the end of the week", "Quick, but the client gets a second report that nobody else has checked, and your manager hears of it late."], ["Wait and see if the client notices, since many clients never check the totals", "This hides a mistake. If the client finds it, the damage is larger."], ["Find out who in the team made the mistake and ask this person to explain it to the client", "This starts with blame. The client needs a correct number first."]], "It deals with the problem, uses the two hours well, and lets the manager decide how to tell the client. There is no official key for such questions.");
Q("sjt-2", "hr-sjt", "sjt-work", 1, 60, "In a meeting, a colleague presents your analysis and doesn't say that it is yours. It has never happened before. Which reaction is most effective?", "Talk to the colleague alone after the meeting, and ask them to correct it with the team", [["Interrupt the meeting and say that the analysis is yours and not your colleague's", "It may have been carelessness. In front of everybody, it becomes a fight."], ["Say nothing, but stop sharing your work with this colleague from now on", "The colleague never learns about the problem, and the team loses."], ["Write to your manager and to HR on the same day and ask for a formal warning", "This is too much for a first time that may have been a slip."]], "Go to the person first and in private, and name what should happen. If it happens again, talk to your manager.");
Q("sjt-3", "hr-sjt", "sjt-work", 2, 75, "At 2 pm two managers each ask you for a piece of work by this evening. Each needs about five hours, and both say that theirs is urgent. Which reaction is most effective?", "Tell both now that only one can be done today, and ask them to agree on which one comes first", [["Do the work for the more senior manager first and explain it to the other one tomorrow", "Rank doesn't show which work matters more, and the other manager learns of it too late to react."], ["Start both, work on them in turn, and hand in as much of each as you have in the evening", "Two halves help nobody, and you knew this at 2 pm."], ["Stay until midnight and finish both, so that neither manager has to know about the conflict", "The deadline was the evening, so one is late in any case. And the conflict will come back."]], "They have the information to decide, and you have the estimate. Telling them at 2 pm leaves time to move a deadline or find help.");
Q("sjt-4", "hr-sjt", "sjt-work", 2, 75, "A team-mate hands in their part late for the third time, and your own work is delayed by it. Which reaction is **least** effective?", "Rewrite their part yourself without a word, and tell the team only that everything is on time", [["Ask them in private what causes the delay and what would help them to keep the next date", "This is a good first step. It looks for the cause."], ["Agree with them on an earlier date for a first version, so that problems show up sooner", "This helps to prevent the next delay."], ["Tell your manager about the effect on the date, after you have spoken with the team-mate", "This is right after three times, and the order is fair."]], "It hides the problem from everybody: the team-mate learns nothing, the manager plans with wrong information, and it will happen a fourth time.");
Q("sjt-5", "hr-sjt", "sjt-work", 2, 75, "A colleague shows you, as a joke, a list with names, telephone numbers and salaries of customers that they saved on their own phone. Company rules forbid this. Which reaction is most effective?", "Tell them to stop, and report it today to the person responsible for data protection or to your manager", [["Tell them in private to delete the list, and leave it there if they promise to do so", "This would do for a small slip. Here customers may be harmed, and you can't know where the list has gone."], ["Look at the list with them, so that you know exactly which customers are on it", "Then you have also seen private data without a reason."], ["Say nothing, since you are not their manager and the list is not on your phone", "Knowing about it and saying nothing puts customers at risk."]], "Private data is one of the few things that go higher at once. The company may have a duty to inform its customers.", { trap: "\"First talk to the person\" is a good rule for quarrels and mistakes, but not for safety, harassment, fraud or private data." });
Q("sjt-6", "hr-sjt", "sjt-style", 1, 45, "A work-style questionnaire has 120 statements, such as \"I like clear rules\", with answers from \"strongly disagree\" to \"strongly agree\". Similar statements come back several times. What is the most sensible way to answer?", "Answer quickly and as you usually are at work, and use strong answers only where they fit", [["Work out what the company wants to hear and choose the strongest answer in this direction each time", "Such answers often contradict each other later, and extreme answers everywhere look unlikely."], ["Choose the middle answer everywhere, because nobody can say that it is wrong", "Then the test says nothing about you."], ["Remember your earlier answers and change them a little each time, so that you look flexible", "The test compares similar statements. Changing them looks careless or dishonest."]], "There is no best profile. Consistent and honest answers are the easiest to give and the hardest to hold against you.");

T("va-comm", "aptitude", "Verbal", "Listening, speaking and short essays", "Type what you hear once, talk for a minute with a plan, write 150 to 200 words in fifteen minutes.", `
**When it appears.** Automated language tests and first-round recordings. A computer or a listener scores how clear you are.

Practise all three on this site: open **Drill & OA** and choose **Listening, speaking and writing**.

**Type a sentence that you hear once**

1. Listen to the end first. Don't type while the voice speaks.
2. Say it once in your head, in groups of three or four words.
3. Type, and then check the small words: *a, the, of, has, had*. Most points are lost there.

**One-minute talk with a short time to plan**

| Time | What to say |
|---|---|
| 10 seconds | your answer, in one sentence |
| 40 seconds | two reasons, each with an example |
| 10 seconds | the answer again, with a consequence |

Write only five words as notes. Full sentences make you read.

**Short essay, 150 to 200 words in 15 minutes**

1. 3 minutes: your position, two reasons, one point against you.
2. 9 minutes: four short paragraphs. Position. First reason with an example. Second reason with an example. The point against you and your answer.
3. 3 minutes: check verbs, articles and the number of words.

**Easy example.** "Should offices ban phones in meetings?" Position: yes, for meetings under half an hour.

**Hard example.** "Is failure useful?" It is too wide. Narrow it: "Failure is useful when somebody writes down why it happened."

**Which way?** You have an opinion: take it. You have none: take the side with the better examples.

**Traps.** Starting without a plan. "There are many advantages and disadvantages", and no position. A learned text that doesn't fit the question. Speaking fast because you are nervous.

**One-screen revision.** Listen to the end → check small words → answer, two reasons, answer → take a side → keep three minutes to check.
`, { resources: [R("BBC Learning English", "https://www.bbc.co.uk/learningenglish/", "Short recordings with a text, good for dictation")] });
Card_("va-comm-c1", "Plan for a one-minute talk?", "Answer (10 s), two reasons with examples (40 s), answer again with a consequence (10 s).", "va-comm");

// ───────── Finding a bug, and pipelines that don't leak. Every option is run against the tests. ─────────
{ const Code = (id: string, topic: string, arch: string, d: 2 | 3, secs: number, prompt: string, right: string, wrong: [string, string][], py: (options: string[]) => string, explain: string, extra: { fast?: string; trap?: string; packages?: string[] } = {}) => {
    const { packages, ...more } = extra; const at = hashStr(id) % 4, options = wrong.map((w) => w[0]), why: (string | null)[] = wrong.map((w) => w[1]); options.splice(at, 0, right); why.splice(at, 0, null);
    Item({ id, topic, arch, d, secs, prompt, options, answer: at, why, explain, ...more, check: { py: py(options), ...(packages ? { packages } : {}) } });
  };
  /** Applies each option to the code as [old, new], runs it on the cases, and expects exactly one repair to pass. */
  const repairs = (src: string, fix: Record<string, [string, string]>, cases: string, truth: string, fn: string) => (options: string[]) => `src = ${JSON.stringify(src)}
fix = ${JSON.stringify(options.map((o) => fix[o]))}
${truth}
cases = ${cases}
import copy
ok = []
for i, (a, b) in enumerate(fix):
    assert src.count(a) == 1
    env = {}
    exec(src.replace(a, b), env)
    try:
        good = all(env["${fn}"](copy.deepcopy(c)) == truth(copy.deepcopy(c)) for c in cases)
    except Exception:
        good = False
    if good: ok.append(i)
env = {}
exec(src, env)
assert any(env["${fn}"](copy.deepcopy(c)) != truth(copy.deepcopy(c)) for c in cases)
assert len(ok) == 1
answer = ok[0]`;
  const run = `def longest_run(a):\n    best = run = 1\n    for i in range(1, len(a)):\n        if a[i] == a[i - 1]:\n            run += 1\n        else:\n            best = max(best, run)\n            run = 1\n    return best`;
  Code("pyc-bug-1", "py-core", "pyc-bug", 2, 90, `This function should return the length of the longest run of equal neighbours in a list that is not empty. For \`[4, 4, 7]\` it returns 2, which is right. For \`[4, 7, 7]\` it returns 1.\n\n\`\`\`python\n${run}\n\`\`\`\n\nWhich single change repairs it?`,
    "Return `max(best, run)` in the last line", [["Start the loop with `range(0, len(a))`", "Then `a[0]` is compared with `a[-1]`, the last element, and the last run is still ignored."], ["Set `run = 0` in the `else` branch", "Then every run after the first is counted one too short."], ["Start with `best = run = 0`", "Then the first run is counted one too short, and the last run is still ignored."]],
    repairs(run, { "Return `max(best, run)` in the last line": ["return best", "return max(best, run)"], "Start the loop with `range(0, len(a))`": ["range(1, len(a))", "range(0, len(a))"], "Set `run = 0` in the `else` branch": ["            run = 1", "            run = 0"], "Start with `best = run = 0`": ["best = run = 1", "best = run = 0"] }, "[[4,4,7],[4,7,7],[1],[5,5,5],[1,2,3],[2,2,1,1,1],[1,2,2,1],[3,3,1,3]]", "from itertools import groupby\ndef truth(a): return max(len(list(g)) for _, g in groupby(a))", "longest_run"),
    "`best` is updated only when a run ends inside the list. The last run ends with the list, so nobody records it. Compare once more after the loop.", { fast: "Test the end of the list first. Many loops forget the last group.", trap: "A function that passes the first example can still be wrong." });
  const drop = `def drop_negatives(a):\n    for x in a:\n        if x < 0:\n            a.remove(x)\n    return a`;
  Code("pyc-bug-2", "py-core", "pyc-bug", 2, 75, `This function should remove all negative numbers from a list. For \`[3, -1, -2, 5]\` it returns \`[3, -2, 5]\`.\n\n\`\`\`python\n${drop}\n\`\`\`\n\nWhich single change repairs it?`,
    "Loop over a copy: `for x in a[:]:`", [["Return a copy: `return a[:]`", "The copy is made too late. −2 is still in the list."], ["Use `a.pop(x)` in place of `a.remove(x)`", "`pop` takes a position. `pop(-1)` removes the last element, here 5."], ["Write `if x <= 0:`", "This also removes zeros, and −2 is still skipped."]],
    repairs(drop, { "Loop over a copy: `for x in a[:]:`": ["for x in a:", "for x in a[:]:"], "Return a copy: `return a[:]`": ["return a", "return a[:]"], "Use `a.pop(x)` in place of `a.remove(x)`": ["a.remove(x)", "a.pop(x)"], "Write `if x <= 0:`": ["x < 0", "x <= 0"] }, "[[3,-1,-2,5],[],[-1],[-1,-1,-1],[0,1,2],[4,-4,4,-4,-4]]", "def truth(a): return [x for x in a if x >= 0]", "drop_negatives"),
    "When −1 is removed, everything after it moves one place to the left. The loop goes on to the next position and jumps over −2. With a copy, the list that you walk through doesn't change. Shorter still: `[x for x in a if x >= 0]`.", { trap: "Changing a list while you loop over it." });
  const data = `import numpy as np, warnings
warnings.filterwarnings("ignore")
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import cross_val_score, train_test_split
def draw(s):
    r = np.random.default_rng(s)
    return r.normal(size=(100, 2000)), np.r_[np.zeros(50), np.ones(50)].astype(int)
`;
  const lines: Record<string, string> = {
    "`pipe = make_pipeline(SelectKBest(k=20), LogisticRegression())`, then `cross_val_score(pipe, X, y)`": "cross_val_score(make_pipeline(SelectKBest(k=20), LogisticRegression()), X, y).mean()",
    "`X2 = SelectKBest(k=20).fit_transform(X, y)`, then `cross_val_score(LogisticRegression(), X2, y)`": "cross_val_score(LogisticRegression(), SelectKBest(k=20).fit_transform(X, y), y).mean()",
    "`X2 = SelectKBest(k=20).fit_transform(X, y)`, then split `X2` into train and test, fit on train, score on test": "(lambda t: LogisticRegression().fit(t[0], t[2]).score(t[1], t[3]))(train_test_split(SelectKBest(k=20).fit_transform(X, y), y, random_state=s, stratify=y))",
    "`pipe = make_pipeline(SelectKBest(k=20), LogisticRegression())`, then `pipe.fit(X, y).score(X, y)`": "make_pipeline(SelectKBest(k=20), LogisticRegression()).fit(X, y).score(X, y)",
  };
  const [L0, L1, L2, L3] = Object.keys(lines);
  Code("pym-pipe-1", "sk-pipelines-leakage", "pym-pipe", 2, 90, "You have 100 rows and 2,000 columns, and want to keep the 20 columns that best separate the two classes. Which code gives an honest estimate of the accuracy on new data?", L0,
    [[L1, "The columns were chosen with all rows, so each test fold has already helped to choose them."], [L2, "The split comes too late. The test rows took part in the choice of the columns."], [L3, "This scores the model on the rows it was trained on."]],
    (o) => `${data}opts = ${JSON.stringify(o.map((k) => lines[k]))}
res = [np.mean([eval(e, {**globals(), "X": draw(s)[0], "y": draw(s)[1], "s": s}) for s in range(5)]) for e in opts]
honest = [i for i, v in enumerate(res) if abs(v - 0.5) < 0.1]   # the columns are pure noise, so an honest score is near 0.5
assert len(honest) == 1 and all(v > 0.7 for i, v in enumerate(res) if i != honest[0])
answer = honest[0]`,
    "Anything that looks at `y` or learns from the data is part of the model, and so is the choice of columns. In a pipeline it is repeated inside each fold, on the training rows only. To check it, we ran the four versions on pure noise, where 50% is the honest result. Only the pipeline comes close to 50%. The others report more than 70%.", { packages: ["scikit-learn", "numpy"], fast: "Ask: did a test row influence any step before the score?" });
  Code("pym-pipe-2", "sk-pipelines-leakage", "pym-pipe", 3, 100, "A table has 100 rows and 2,000 columns of random numbers. The two classes, 50 rows each, have nothing to do with them. A colleague picks the 20 columns that best separate the classes, using all rows, and then runs 5-fold cross-validation of a logistic regression on these 20 columns. The accuracy is 86%. What accuracy do you expect if the choice of columns moves inside the cross-validation?",
    "About 50%", [["About 86%", "The 86% come from choosing the columns with the test rows. Without that, nothing is left to find."], ["About 70%, because some of the chosen columns are useful", "The columns are random. None of them is useful for new rows."], ["About 95%, because the columns then fit each fold better", "They fit the training rows of each fold better. The test rows are new."]],
    (o) => `${data}inside = np.mean([cross_val_score(make_pipeline(SelectKBest(k=20), LogisticRegression()), *draw(s), cv=5).mean() for s in range(6)])
outside = np.mean([(lambda X, y: cross_val_score(LogisticRegression(), SelectKBest(k=20).fit_transform(X, y), y, cv=5).mean())(*draw(s)) for s in range(6)])
assert abs(outside - 0.86) < 0.04
import re
vals = [int(re.search(r"\\d+", t).group()) for t in ${JSON.stringify(o)}]
answer = int(np.argmin([abs(v / 100 - inside) for v in vals]))`,
    "With 2,000 random columns, some separate the 100 rows well by luck. If all rows take part in the choice, that luck is in the test folds too, and the score looks great. Inside the cross-validation, the lucky columns of the training rows mean nothing for the test rows. What is left is guessing between two equal classes: 50%.", { packages: ["scikit-learn", "numpy"], trap: "A high score from cross-validation proves nothing if a step before it has seen all rows." });
  /** Runs the code of the question and finds the option that it prints. */
  const Out = (id: string, topic: string, arch: string, d: 3, secs: number, code: string, right: string, wrong: [string, string][], explain: string, extra: { fast?: string; trap?: string } = {}) =>
    Code(id, topic, arch, d, secs, `What does this code print?\n\n\`\`\`python\n${code}\n\`\`\``, right, wrong, (o) => `import io, contextlib\nb = io.StringIO()\nwith contextlib.redirect_stdout(b): exec(${JSON.stringify(code)}, {})\nanswer = ${JSON.stringify(o)}.index(b.getvalue().strip())`, explain, { ...extra, packages: ["pandas", "numpy"] });
  Out("pyd-join-lv3", "py2-pd-merge", "pyd-join", 3, 110, `import pandas as pd\norders = pd.DataFrame({"cust": [1, 1, 2], "amount": [100, 50, 80]})\npaid = pd.DataFrame({"cust": [1, 1, 2], "paid": [60, 90, 80]})\nm = orders.merge(paid, on="cust")\nprint(len(m), m["amount"].sum())`, "5 380",
    [["3 230", "This would be right if each customer had one row in one of the tables. Customer 1 has two rows in both."], ["4 230", "Customer 1 gives 2 × 2 = 4 rows, and customer 2 one more."], ["9 690", "This is every row with every row. The merge joins only rows of the same customer."]],
    "Customer 1 has two orders and two payments. Each order meets each payment: 4 rows, and each amount appears twice, 2 × 150 = 300. Customer 2 gives one row with 80. That is 5 rows and a sum of 380, although only 230 was ordered. Sum each table by customer first, and then merge.", { trap: "Many rows on both sides multiply without a warning. `validate=\"one_to_many\"` would raise an error here." });
  Out("pyd-win-lv3", "py2-pd-window", "pyd-window", 3, 130, `import pandas as pd\ndf = pd.DataFrame({"shop": ["A", "A", "B", "A", "B", "B"],\n                   "sales": [10, 20, 5, 30, 7, 9]})\nprev2 = df.groupby("shop")["sales"].transform(lambda s: s.shift(1).rolling(2).mean())\nprint(prev2.fillna(0).tolist())`, "[0.0, 0.0, 0.0, 15.0, 0.0, 6.0]",
    [["[0.0, 15.0, 0.0, 25.0, 6.0, 8.0]", "This is the mean without the shift: it includes the current row."], ["[0.0, 0.0, 15.0, 12.5, 17.5, 18.5]", "This runs over the whole column and mixes the two shops."], ["[0.0, 10.0, 0.0, 15.0, 5.0, 6.0]", "This would need `min_periods=1`. By default, `rolling(2)` wants two values."]],
    "Within shop A the sales are 10, 20, 30. After the shift: nothing, 10, 20. The mean of two is there only for the third: 15. Within shop B: 5, 7, 9, shifted: nothing, 5, 7, so 6 for the third. `transform` puts the results back in the old row order, and the missing ones become 0.", { fast: "Do each group on its own, then write the numbers back in the order of the rows." });
  Q("st-choose-lv3", "st-which-test", "tst-choose", 3, 70, "The same 30 patients rate their pain on a scale from 1 to 5 before a treatment, after one week and after four weeks. The ratings only have an order; the steps need not be equal. Which test asks whether the ratings differ between the three times?", "The Friedman test", [["The Kruskal-Wallis test", "It is also based on ranks, but for independent groups. Here the same patients come three times."], ["One-way ANOVA", "It compares means of independent groups. These are repeated ratings with only an order."], ["The Wilcoxon signed-rank test", "It is for the same people at two times. Here there are three."]], "Three questions decide. How many groups? Three. Independent or the same people? The same. Numbers with equal steps, or only an order? Only an order. For three or more repeated measurements with ranks, that is the Friedman test.", { fast: "Same people, ranks: two times Wilcoxon signed-rank, three or more Friedman. Different people, ranks: two groups Mann-Whitney, three or more Kruskal-Wallis." });
  Q("pyc-choose-lv1", "py-collections", "pyc-choose", 1, 35, "A program checks one million times whether a user id is in a fixed collection of 100,000 ids. Which structure makes the checks fastest?", "A set", [["A list", "`in` walks through a list from the start, up to 100,000 steps each time."], ["A tuple", "A tuple is searched step by step, just like a list."], ["A deque", "A deque is fast at both ends, but `in` still walks through it."]], "A set finds an item by its hash, in about the same time whatever its size. The other three compare one element after the other.");
}

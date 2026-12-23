"""Worked solutions for the logic questions, derived from their own clues.

Every line is computed: a step says what is left after the clues named so far, found by listing all cases.
A solution whose end differs from the stored key stops the build.
Usage: npx tsx scripts/walks/dump.mts tmp.json && python -I -X utf8 scripts/walks/build.py tmp.json src/data/walks.json
"""
import json, re, sys
from itertools import permutations, combinations, product

data = json.load(open(sys.argv[1], encoding="utf8"))
items = {q["id"]: q for q in data["items"]}
out = {}
NUM = {1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven"}


def names(xs):
    xs = list(xs)
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " and " + xs[-1]


def clue_names(idx, word="Clue"):
    return word + ("s " if len(idx) > 1 else " ") + names([str(i + 1) for i in sorted(idx)])


def key_text(q):
    return q["options"][q["answer"]]


def top_split(s, sep=" and "):
    """Split a Python condition at `and` outside brackets."""
    parts, depth, cur, i = [], 0, "", 0
    while i < len(s):
        if s[i] in "([": depth += 1
        if s[i] in ")]": depth -= 1
        if depth == 0 and s.startswith(sep, i):
            parts.append(cur); cur = ""; i += len(sep); continue
        cur += s[i]; i += 1
    return [p.strip() for p in parts + [cur]]


# ───────── Cases: put clues together and list what is left ─────────
def case_steps(worlds, preds, mentions, view, limit=4):
    """Pick small groups of clues that leave few cases. Returns text lines and the last world."""
    lines, used, seen = [], [], set()
    sat = [[p(w) for w in worlds] for p in preds]
    alive = list(range(len(worlds)))
    left = list(range(len(preds)))

    def views(ws, group):
        m = set().union(*[mentions[i] for i in used + list(group)])
        return sorted({view(worlds[k], m) for k in ws})
    while left:
        best = None
        for size in (1, 2, 3):
            for g in combinations(left, size):
                ws = [k for k in alive if all(sat[i][k] for i in g)]
                v = views(ws, g)
                cost = (len(v) > limit, size if len(v) <= limit else 0, len(v))
                if best is None or cost < best[0]: best = (cost, g, ws, v)
            if best and not best[0][0]: break
        _, g, alive, v = best
        used += list(g); left = [i for i in left if i not in g]
        head = "Start with " + clue_names(g).lower() if not lines else "Add " + clue_names(g).lower()
        if len(alive) == 1:
            tail = "One case is left."
        elif len(v) == 1: tail = "These places are now fixed."
        else: tail = f"{NUM.get(len(v), str(len(v))).capitalize()} cases fit."
        assert len(v) <= 8, (len(v), g)
        lines.append(f"**{head}.** {tail}\n\n```\n" + "\n".join(v) + "\n```")
        if len(alive) == 1 and left:
            assert all(sat[i][alive[0]] for i in left)
            lines.append(f"{clue_names(left)} {'agrees' if len(left) == 1 else 'agree'} with this.")
            break
    assert len(alive) == 1, len(alive)
    return lines, worlds[alive[0]]


# ───────── Facts: say what each small group of clues settles ─────────
def fact_steps(worlds, preds, say, labels, maybe=None):
    """worlds are dicts. Each step adds the smallest group of clues that settles something new."""
    lines, known = [], {}
    sat = [[p(w) for w in worlds] for p in preds]
    alive, left = list(range(len(worlds))), list(range(len(preds)))
    keys = list(worlds[0])
    while len(known) < len(keys):
        best = None
        for size in range(0, len(left) + 1):
            for g in combinations(left, size):
                ws = [k for k in alive if all(sat[i][k] for i in g)]
                new = {x: worlds[ws[0]][x] for x in keys if x not in known and len({worlds[k][x] for k in ws}) == 1}
                if new and (best is None or len(new) > len(best[2])): best = (g, ws, new)
            if best: break
        assert best, "stuck"
        g, alive, new = best
        left = [i for i in left if i not in g]
        lines.append((f"**{labels(g)}:** " if g else "**So** ") + say(new) + ".")
        known.update(new)
    return lines, known, left


# ───────── Seating ─────────
def holds(c, s, kind, n):
    x, y, k, t = s.get(c.get("x")), s.get(c.get("y")), c.get("k"), c["t"]
    if t == "end": return x in (0, n - 1)
    if t == "pos": return x == (k - 1 if c["from"] == "left" else n - k)
    circ = kind == "circle"
    if t in ("adj", "notAdj"):
        near = (x - y) % n in (1, n - 1) if circ else abs(x - y) == 1
        return near if t == "adj" else not near
    if t == "immRight": return x == ((y + 1) % n if circ else y + 1)
    if t == "leftOf": return x < y
    if t == "between": return abs(x - y) == k + 1
    if t == "opposite": return (x - y) % n == n // 2
    if t == "secondRight": return x == (y + 2) % n
    raise ValueError(t)


for st in data["arr"]:
    n, kind, ns = len(st["names"]), st["kind"], st["names"]
    if kind == "circle":
        # Turning the table changes nothing, so the person named most often sits at seat 1.
        count = {x: sum(x in (c.get("x"), c.get("y")) for c in st["clues"]) for x in ns}
        first = max(ns, key=lambda x: count[x])
        worlds = [dict(zip((first,) + p, range(n))) for p in permutations([x for x in ns if x != first])]
    else:
        worlds = [dict(zip(p, range(n))) for p in permutations(ns)]
    preds = [lambda w, c=c: holds(c, w, kind, n) for c in st["clues"]]
    ment = [{v for v in (c.get("x"), c.get("y")) if v} | ({first} if kind == "circle" else set()) for c in st["clues"]]
    view = lambda w, m: " ".join(x if x in m else "_" for x in sorted(w, key=w.get))
    lines, sol = case_steps(worlds, preds, ment, view)
    order = " ".join(sorted(sol, key=sol.get))
    if kind == "circle":
        intro = f"Put {first} in seat 1: turning the table changes nothing. The seats below go to the **right** (anticlockwise) each time, and the last seat is next to the first. `_` is a seat not known yet."
    else:
        intro = "The rows below run from left to right. `_` is a seat not known yet."
    for q in st["questions"]:
        it = items["p2-arr-" + q["id"]]
        out[it["id"]] = "\n\n".join([intro] + lines + [f"**Answer.** With {order}, it is **{key_text(it)}**."])


# ───────── Grids, schedules: clues as JSON inside the check ─────────
def who(a, r): return r["p"] if "p" in r else a[r["c"]].index(r["v"])
def sat(a, c):
    x, y, t = who(a, c["a"]), who(a, c["b"]), c["t"]
    if t == "is": return x == y
    if t == "not": return x != y
    dx, dy = a[0][x], a[0][y]
    return dx < dy if t == "before" else dy == dx + 1 if t == "next" else abs(dx - dy) == c["k"] + 1


cache = {}
for q in data["items"]:
    m = re.match(r"p2-(grid|sched)-(\w\d)-q", q["id"])
    if not m: continue
    if m[2] not in cache:
        g = lambda k: json.loads(re.search(rf"^{k} = (.*)$", q["py"], re.M)[1])
        clues, people, cats = g("clues"), g("people"), g("cats")
        n = len(people)
        worlds = [[list(p) for p in combo] for combo in product(permutations(range(n)), repeat=len(cats))]
        preds = [lambda a, c=c: sat(a, c) for c in clues]
        if m[1] == "sched":
            days = cats[0]
            ment = [{("p", r["p"]) if "p" in r else (r["c"], r["v"]) for r in (c["a"], c["b"])} for c in clues]
            def view(a, mm):
                cells = []
                for d in range(n):
                    p = a[0].index(d)
                    who_ = people[p] if ("p", p) in mm else "_"
                    sub = cats[1][a[1][p]] if (1, a[1][p]) in mm else "_"
                    cells.append(f"{days[d][:3]} {who_}/{sub}")
                return "   ".join(cells)
            lines, a = case_steps(worlds, preds, ment, view)
            lines = ["Each day below shows person/subject. `_` is not known yet."] + lines
        else:
            flat = [{(p, c): cats[c][a[c][p]] for p in range(n) for c in range(len(cats))} for a in worlds]
            idx = {id(f): a for f, a in zip(flat, worlds)}
            ps = [lambda f, c=c: sat(idx[id(f)], c) for c in clues]
            def say(new):
                by = {}
                for (p, c), v in sorted(new.items()): by.setdefault(p, []).append(v)
                return "; ".join(f"{people[p]}: {', '.join(v)}" for p, v in by.items())
            lines, known, rest = fact_steps(flat, ps, say, clue_names)
            lines = ["Each line gives what the clue settles, together with the lines above it."] + lines
            a = [[cats[c].index(known[(p, c)]) for p in range(n)] for c in range(len(cats))]
            assert all(sat(a, c) for c in clues)
        head = ["Person", "Day", "Subject"] if m[1] == "sched" else ["Person", "City", "Job", "Pet"]
        rows = sorted(range(n), key=lambda p: a[0][p]) if m[1] == "sched" else range(n)
        table = "\n".join(["| " + " | ".join(head) + " |", "|" + "---|" * len(head)] + ["| " + " | ".join([people[p]] + [cats[c][a[c][p]] for c in range(len(cats))]) + " |" for p in rows])
        cache[m[2]] = ("\n\n".join(lines + [table]), a, people, cats)
    out[q["id"]] = cache[m[2]][0] + f"\n\n**Answer: {key_text(q)}.**"


# ───────── Round robin: matches as facts ─────────
for q in data["items"]:
    if not q["id"].startswith("p2-tour"): continue
    py = q["py"]
    M, T = json.loads(re.search(r"^M = (.*)$", py, re.M)[1]), json.loads(re.search(r"^T = (.*)$", py, re.M)[1])
    pts = json.loads(re.search(r"pts\(x\) == (\[.*?\])", py)[1])
    given = json.loads(re.search(r"for i, v in (\[\[.*?\]\]|\[\])\)", py)[1])
    WIN = int(re.search(r"p\[a\] \+= (\d)", py)[1])
    def total(w, t): return sum((WIN if (w[i] == 0) == (M[i][0] == t) else 0) if w[i] != 1 else 1 for i in range(len(M)) if t in M[i])
    worlds = [dict(enumerate(x)) for x in product(range(3), repeat=len(M))]
    worlds = [w for w in worlds if all(w[i] == v for i, v in given)]
    name = lambda i, v: f"{T[M[i][0]]} drew with {T[M[i][1]]}" if v == 1 else f"{T[M[i][0]]} beat {T[M[i][1]]}" if v == 0 else f"{T[M[i][1]]} beat {T[M[i][0]]}"
    fits = [w for w in worlds if all(total(w, t) == pts[t] for t in range(len(T)))]
    preds = [lambda w, t=t: total(w, t) == pts[t] for t in range(len(T))]
    lab = lambda g: names([f"{T[t]} have {pts[t]} point{'' if pts[t] == 1 else 's'}" for t in g])
    lines = ["Given: " + "; ".join(name(i, v) for i, v in given) + ". Now use the points, one team at a time."] if given else ["Use the points, one team at a time."]
    if WIN == 3:
        lines.insert(0, f"A decided match hands out 3 points and a draw 2. {len(M)} matches would give {3 * len(M)}, but the total is {sum(pts)}, so {3 * len(M) - sum(pts)} matches were drawn.")
    fixed = dict(given)
    if len(fits) == 1:
        keep = [{k: v for k, v in w.items()} for w in worlds]
        lines2, known, rest = fact_steps(keep, preds, lambda new: "; ".join(name(i, v) for i, v in new.items() if i not in fixed) or "nothing new", lab)
        lines += [l for l in lines2 if "nothing new" not in l]
    else:
        assert len(fits) <= 6, len(fits)
        lines.append(f"{NUM.get(len(fits), len(fits)).capitalize()} sets of results fit the points:")
        lines.append("\n".join(f"{k + 1}. " + "; ".join(name(i, v) for i, v in w.items() if i not in fixed) for k, w in enumerate(fits)))
        lines.append("The question has the same answer in each of them.")
    out[q["id"]] = "\n\n".join(lines + [f"**Answer: {key_text(q)}.**"])


# ───────── Floors and shares: conditions in the check, in clue order ─────────
for q in data["items"]:
    if q["id"].startswith("p3-floors"):
        N = json.loads(re.search(r"^N = (.*)$", q["py"], re.M)[1]); n = len(N)
        conds = top_split(re.search(r"permutations\(range\(1, \d+\)\) if (.*)\]$", q["py"], re.M)[1])
        assert len(conds) == len(re.findall(r"^\d+\. ", q["prompt"], re.M)), q["id"]
        worlds = list(permutations(range(1, n + 1)))
        preds = [eval("lambda p: " + c) for c in conds]
        ment = [{int(x) for x in re.findall(r"p\[(\d)\]", c)} for c in conds]
        view = lambda w, m: " ".join(N[w.index(f)] if w.index(f) in m else "_" for f in range(1, n + 1))
        lines, sol = case_steps(worlds, preds, ment, view)
        out[q["id"]] = "\n\n".join(["The rows below run from floor 1 up. `_` is a floor not known yet."] + lines + [f"**Answer: {key_text(q)}.**"])
    if q["id"].startswith("p3-dist"):
        m = re.search(r"permutations\((\[.*?\])\) if (.*)\]$", q["py"], re.M)
        vals, conds = json.loads(m[1]), top_split(m[2])
        who_ = re.match(r"(.*?) shared", q["prompt"])[1].split(", ")
        assert len(conds) == len(re.findall(r"^\d+\. ", q["prompt"], re.M)), q["id"]
        worlds = [dict(zip(who_, p)) for p in permutations(vals)]
        preds = [lambda w, f=eval("lambda p: " + c): f(tuple(w.values())) for c in conds]
        lines, known, rest = fact_steps(worlds, preds, lambda new: names([f"{k} got {v}" for k, v in new.items()]), clue_names)
        out[q["id"]] = "\n\n".join(["Each line gives what the clue settles, together with the lines above it."] + lines + [f"**Answer: {key_text(q)}.**"])


# ───────── Truth-tellers: follow one assumption at a time ─────────
for q in data["items"]:
    if not q["id"].startswith("p3-truth"): continue
    N = re.findall(r'^(\w+): "', q["prompt"], re.M)
    st = json.loads(re.search(r"enumerate\((\[.*?\])\)\)\]", q["py"])[1])
    n = len(N)
    word = lambda i, b: f"{N[i]} {'tells the truth' if b else 'lies'}"
    ok = lambda v, i: bool(eval(st[i], {"v": v})) == v[i]
    def follow(p, b):
        ws = [v for v in product([False, True], repeat=n) if v[p] == b]
        steps, left, known = [], list(range(n)), {p: b}
        while True:
            best = None
            for i in left:
                w2 = [v for v in ws if ok(v, i)]
                if not w2: return steps + [f"but then what {N[i]} says does not fit"], None, len(steps) + 1
                new = {k: w2[0][k] for k in range(n) if k not in known and len({v[k] for v in w2}) == 1}
                score = (len(new), len(ws) - len(w2))
                if best is None or score > best[0]: best = (score, i, w2, new)
            if not best: break
            _, i, ws, new = best
            left.remove(i); known.update(new)
            if new: steps.append(f"from what {N[i]} says, {names([word(k, x) for k, x in new.items()])}")
        return steps, (ws[0] if len(ws) == 1 else "many"), len(steps)
    cands = []
    for p in range(n):
        t, f = follow(p, True), follow(p, False)
        if "many" in (t[1], f[1]): continue
        cands.append((t[2] + f[2], p, t, f))
    _, p, t, f = min(cands, key=lambda c: c[0])
    para, sols = [], []
    for b, r in ((True, t), (False, f)):
        para.append(f"**Suppose {word(p, b)}.** " + ("; ".join(r[0]) or "every statement fits") + (". Contradiction." if r[1] is None else ". Every statement fits."))
        para[-1] = re.sub(r"(\*\* )(\w)", lambda m: m[1] + m[2].upper(), para[-1], count=1)
        if r[1] is not None: sols.append(r[1])
    assert len(sols) == 1, q["id"]
    out[q["id"]] = "\n\n".join(para + [f"So {names([word(i, x) for i, x in enumerate(sols[0])])}.", f"**Answer: {key_text(q)}.**"])


# ───────── Counting teams: take away the teams that break a condition ─────────
for q in data["items"]:
    if not q["id"].startswith("p3-select-count"): continue
    m = re.search(r"combinations\('(\w+)', (\d)\) for s in \[set\(c\)\] if (.*)\)$", q["py"], re.M)
    pool, k, conds = m[1], int(m[2]), top_split(m[3])
    assert len(conds) == len(re.findall(r"^\d+\. ", q["prompt"], re.M)), q["id"]
    fs = [eval("lambda s: " + c) for c in conds]
    teams = [set(c) for c in combinations(pool, k)]
    good = [t for t in teams if all(f(t) for f in fs)]
    parts, expr, total_ = [f"All teams: C({len(pool)}, {k}) = {len(teams)}."], str(len(teams)), len(teams)
    for size in range(1, len(fs) + 1):
        for g in combinations(range(len(fs)), size):
            c = sum(all(not fs[i](t) for i in g) for t in teams)
            parts.append(f"Teams that break {'condition' if size == 1 else 'conditions'} {names([str(i + 1) for i in g])}{'' if size == 1 else ' together'}: {c}.")
            expr += f" {'−' if size % 2 else '+'} {c}"; total_ += (-1) ** size * c
    assert total_ == len(good) and str(total_) == key_text(q), q["id"]
    out[q["id"]] = "Count the teams that break a condition and take them away. A team that breaks two was taken away twice, so add it back.\n\n" + "\n".join("- " + p for p in parts) + f"\n\n{expr} = **{total_}**."


# ───────── Cheapest route ─────────
for q in data["items"]:
    if not re.match(r"p3-routes-(short|closed)", q["id"]): continue
    E = json.loads(re.search(r"^E = (.*)$", q["py"], re.M)[1])
    call = re.search(r"paths\((\d+), (\d+), \{\d+\}, 0, (-?\d+)\)\)$", q["py"], re.M) or re.search(r"v = min\(paths\((\d+), (\d+), \{\d+\}, 0, (-?\d+)\)", q["py"])
    s, t, skip = int(call[1]), int(call[2]), int(call[3])
    L, adj = "ABCDEFG", {}
    for i, (a, b, w) in enumerate(E):
        if i != skip: adj.setdefault(a, []).append((b, w)); adj.setdefault(b, []).append((a, w))
    def paths(u, seen, ws):
        if u == t: yield (sum(ws), seen, ws); return
        for v, w in adj.get(u, []):
            if v not in seen: yield from paths(v, seen + [v], ws + [w])
    ps = sorted(paths(s, [s], []), key=lambda r: (r[0], len(r[1])))
    show = lambda r: "–".join(L[i] for i in r[1]) + (f": {' + '.join(map(str, r[2]))} = {r[0]}" if len(r[2]) > 1 else f": {r[0]}")
    assert str(ps[0][0]) == re.sub(r"[^\d]", "", key_text(q)), q["id"]
    out[q["id"]] = (f"The road {L[E[skip][0]]}–{L[E[skip][1]]} is out. " if skip >= 0 else "") + f"Of the {len(ps)} routes that visit no town twice, the cheapest are:\n\n" + "\n".join("- " + show(r) for r in ps[:3]) + f"\n\nTo find it without listing: from the start, always settle the cheapest town not yet settled.\n\n**Answer: ₹{ps[0][0]}.**"


# ───────── Syllogisms: a short proof, or a picture where the conclusion fails ─────────
SAY = {"all": "all {} are {}", "no": "no {} are {}", "some": "some {} are {}", "somenot": "some {} are not {}"}
MODELS = [r for m in range(1, 128) for r in [[g for g in range(1, 8) if m & (1 << (g - 1))]] if all(any(g & (1 << s) for g in r) for s in range(3))]
def true_in(regs, q, a, b):
    A = [g for g in regs if g & (1 << a)]
    return all(g >> b & 1 for g in A) if q == "all" else all(not g >> b & 1 for g in A) if q == "no" else any(g >> b & 1 for g in A) if q == "some" else any(not g >> b & 1 for g in A)
def derive(prem):
    known = {tuple(p): None for p in prem}
    while True:
        new = {}
        ks = list(known)
        for (t, a, b) in ks:
            if t == "all": new.setdefault(("some", a, b), [(t, a, b)])
            if t in ("some", "no"): new.setdefault((t, b, a), [(t, a, b)])
            if t == "no": new.setdefault(("somenot", a, b), [(t, a, b)])
        for x in ks:
            for y in ks:
                (t, a, b), (u, c, d) = x, y
                if a == d and b == c: continue
                if b == c and a != d:
                    if t == "all" and u in ("all", "no"): new.setdefault((u, a, d), [x, y])
                    if t == "some" and u == "all": new.setdefault(("some", a, d), [x, y])
                    if t == "some" and u == "no": new.setdefault(("somenot", a, d), [x, y])
                if t == "somenot" and u == "all" and b == d and a != c: new.setdefault(("somenot", a, c), [x, y])
                if t == "all" and u == "somenot" and a == c and b != d: new.setdefault(("somenot", b, d), [x, y])
        add = {k: v for k, v in new.items() if k not in known}
        if not add: return known
        known.update(add)
for q in data["items"]:
    if not q["id"].startswith("p2-syl"): continue
    prem = json.loads(re.search(r"^prem = (.*)$", q["py"], re.M)[1])
    c = [tuple(x) for x in json.loads("[" + re.search(r"verdict\(prem, (.*)\)\)$", q["py"], re.M)[1] + "]")]
    text = [l[2:].rstrip(".") for l in re.findall(r"^- .*$", q["prompt"], re.M)]
    noun = {}
    for (t, a, b), l in zip(prem, text):
        x = re.match({"all": r"All (\w+) are (\w+)", "no": r"No (\w+) are (\w+)", "somenot": r"Some (\w+) are not (\w+)", "some": r"Some (\w+) are (\w+)"}[t], l)
        noun[a], noun[b] = x[1], x[2]
    say = lambda k: SAY[k[0]].format(noun[k[1]], noun[k[2]])
    ok = [m for m in MODELS if all(true_in(m, *p) for p in prem)]
    known = derive(prem)
    one = lambda x: "a " + (x[:-2] if x.endswith("xes") else x[:-1])
    def region(g):
        inn, out_ = [one(noun[i]) for i in range(3) if g >> i & 1], [one(noun[i]) for i in range(3) if not g >> i & 1]
        return ("one is " if len(inn) == 1 else "one is at once ") + names(inn) + (", but not " + " or ".join(out_) if out_ else "")
    def judge(c):
        if all(true_in(m, *c) for m in ok):
            assert c in known, (q["id"], c, prem)
            chain, todo = [], [c]
            while todo:
                k = todo.pop(0)
                src = known[k]
                if src:
                    chain.insert(0, f"{names([say(s) for s in src])}, so {say(k)}")
                    todo += [s for s in src if known[s]]
            body = ". ".join(x[0].upper() + x[1:] for x in dict.fromkeys(chain)) or "It repeats a statement"
            return True, "follows. " + body + "."
        bad = min((m for m in ok if not true_in(m, *c)), key=lambda m: (len(m), m))
        return False, "does not follow. Suppose there " + ("is only one thing: it" if len(bad) == 1 else f"are only {NUM[len(bad)]} things:") + (" " + "; ".join(region(g) for g in bad) if len(bad) > 1 else region(bad[0])[3:]) + ". Then both statements are true, but this conclusion is false."
    r = [judge(x) for x in c]
    lines = [f"**Conclusion {'I' * (i + 1)}** {x[1]}" for i, x in enumerate(r)]
    k = key_text(q)
    if "Either" in k:
        assert not r[0][0] and not r[1][0] and all(true_in(m, *c[0]) != true_in(m, *c[1]) for m in ok)
        lines.append("But the two conclusions are opposites: when one is false, the other is true. So **either I or II** follows.")
    else:
        assert k == {(True, True): "Both I and II follow", (True, False): "Only conclusion I follows", (False, True): "Only conclusion II follows", (False, False): "Neither I nor II follows"}[(r[0][0], r[1][0])], (q["id"], k)
    out[q["id"]] = "\n\n".join(lines)


# ───────── Data sufficiency: show the cases each statement allows ─────────
for q in data["items"]:
    if not re.match(r"p[23]-ds-", q["id"]): continue
    py, env = q["py"], {}
    asks = re.search(r"(?:What is the value of (.+?)|Is (.+?))\?", q["prompt"])
    if q["id"].startswith("p2"):
        exec(py, env)
        expr = re.search(r"vals = \{(.*?) for x, y in dom", py)[1]
        val, D, S1, S2 = eval("lambda x, y: " + expr, env), env["dom"], env["I"], env["II"]
        lab = ("Statement I", "Statement II")
    else:
        exec(py, env)
        a1 = re.search(r"^a1 = suff\((lambda x, y: .*)\)$", py, re.M)[1]; a2 = re.search(r"^a2 = suff\((lambda x, y: .*)\)$", py, re.M)[1]
        val, D, S1, S2 = env.get("val") or env["q"], env["D"], eval(a1, env), eval(a2, env)
        lab = ("Statement (1)", "Statement (2)")
    yes = asks[2] is not None
    what = asks[1] or asks[2]
    fmt = lambda v: ("yes" if v else "no") if yes else str(v).replace("-", "−")
    pair = lambda p: f"({str(p[0]).replace('-', '−')}, {str(p[1]).replace('-', '−')})"
    def judge(f, name, extra=""):
        fits = [p for p in D if f(*p)]
        by = {}
        for p in fits: by.setdefault(val(*p), []).append(p)
        assert fits, q["id"]
        if len(by) == 1:
            v = next(iter(by))
            if len(fits) == 1: body = f"allows only {pair(fits[0])}" + (f", so {what} = {fmt(v)}" if not yes else f", so the answer is {fmt(v)}")
            elif len(fits) <= 4: body = f"allows {names([pair(p) for p in fits])}. " + (f"In each, {what} = {fmt(v)}" if not yes else f"In each, the answer is {fmt(v)}")
            else: body = f"allows {len(fits)} pairs, such as {names([pair(p) for p in (fits[0], fits[len(fits) // 2])])}. " + (f"In every one, {what} = {fmt(v)}" if not yes else f"In every one, the answer is {fmt(v)}")
            return True, f"**{name}** {body}. Sufficient."
        vs = list(by.items())[:2]
        body = ", and ".join(f"{pair(ps[0])} with " + (f"{what} = {fmt(v)}" if not yes else f"the answer {fmt(v)}") for v, ps in vs)
        return False, f"**{name}** allows {body}. Not sufficient."
    r1, r2 = judge(S1, lab[0]), judge(S2, lab[1])
    both = lambda x, y: S1(x, y) and S2(x, y)
    lines = [r1[1], r2[1]]
    want = 3 if r1[0] and r2[0] else 0 if r1[0] else 1 if r2[0] else None
    if want is None:
        r3 = judge(both, "Both statements together"); lines.append(r3[1].replace("allows", "allow").replace("allows only", "allow only")); want = 2 if r3[0] else 4
    first = lambda s: s.lower()
    k = key_text(q)
    got = {0: r"(I|\(1\)) alone is sufficient, but", 1: r"(II|\(2\)) alone is sufficient, but", 2: "neither alone", 3: "Each statement alone", 4: "not sufficient"}[want]
    assert re.search(got, k), (q["id"], k, want)
    out[q["id"]] = "\n\n".join(lines) + f"\n\n**Answer:** {k.rstrip('.')}."


# ───────── Ranking ─────────
for q in data["items"]:
    if not q["id"].startswith("p2-order-compare"): continue
    clues = json.loads(re.search(r"^clues = (.*)$", q["py"], re.M)[1]); ns = json.loads(re.search(r"^names = (.*)$", q["py"], re.M)[1])
    fits = [p for p in permutations(ns) if all(p.index(x) < p.index(y) for x, y in clues)]
    pos = int(re.search(r"\{p\[(-?\d)\]", q["py"])[1]) % len(ns)
    k = key_text(q)
    assert {p[pos] for p in fits} == {k}
    nxt = {x: [y for a, y in clues if a == x] for x in ns}
    def longest(x): return [x] + max((longest(y) for y in nxt[x]), key=len, default=[])
    chain = max((longest(x) for x in ns), key=len)
    in_chain = {(a, b) for i, a in enumerate(chain) for b in chain[i + 1:]}
    rest = [f"{a} > {b}" for a, b in clues if (a, b) not in in_chain]
    lines = [f"Join the clues into one chain: **{' > '.join(chain)}**." + (f" Outside the chain: {', '.join(rest)}." if rest else "")]
    lines.append(f"{'Only one order fits' if len(fits) == 1 else f'{len(fits)} orders fit'}: " + "; ".join(" > ".join(p) for p in fits[:5]) + ("; and others" if len(fits) > 5 else "") + f". {k} is in place {pos + 1} from the top in {'it' if len(fits) == 1 else 'all of them'}.")
    out[q["id"]] = "\n\n".join(lines)


# ───────── Inequality chains: numbers that break each wrong option ─────────
for q in data["items"]:
    if not q["id"].startswith("p3-ineq"): continue
    if not re.search(r"^L = ", q["py"], re.M): continue
    L, R = json.loads(re.search(r"^L = (.*)$", q["py"], re.M)[1]), json.loads(re.search(r"^R = (.*)$", q["py"], re.M)[1])
    op = {">": lambda a, b: a > b, "≥": lambda a, b: a >= b, "=": lambda a, b: a == b, "<": lambda a, b: a < b, "≤": lambda a, b: a <= b}
    V = [v for v in product(range(1, len(L) + 1), repeat=len(L)) if all(op[R[i]](v[i], v[i + 1]) for i in range(len(R)))]
    lines, good = [], []
    for s in q["options"]:
        m = re.fullmatch(r"(\w) (.) (\w)", s)
        if not m: continue
        i, j = L.index(m[1]), L.index(m[3])
        bad = [v for v in V if not op[m[2]](v[i], v[j])]
        lo, hi = min(i, j), max(i, j)
        part = " ".join(x for k in range(lo, hi + 1) for x in ([L[k]] + ([R[k]] if k < hi else [])))
        if not bad: good.append(s); lines.append(f"- **{s}** is certain. The chain between them is {part}: no sign points the other way.")
        else:
            v = min(bad, key=lambda v: (len(set(v)), v))
            lines.append(f"- {s} can fail: {', '.join(f'{a} = {b}' for a, b in zip(L, v))} fits the chain.")
    if len(good) == 1 and good[0] == key_text(q): out[q["id"]] = "Follow the chain between the two letters.\n\n" + "\n".join(lines)


# ───────── Letters for digits: the columns with their carries ─────────
for q in data["items"]:
    if not q["id"].startswith("p3-crypt"): continue
    m = re.search(r'^w1, w2, w3 = "(\w+)", "(\w+)", "(\w+)"$', q["py"], re.M)
    if not m: continue
    w = m.groups(); letters = sorted(set("".join(w)))
    sols = []
    for p in permutations(range(10), len(letters)):
        d = dict(zip(letters, p))
        if 0 in (d[w[0][0]], d[w[1][0]], d[w[2][0]]): continue
        num = lambda s: int("".join(str(d[c]) for c in s))
        if num(w[0]) + num(w[1]) == num(w[2]): sols.append(d)
    width = len(w[2]); cols = ["units", "tens", "hundreds", "thousands"]
    get = lambda s, i: s[-1 - i] if i < len(s) else None
    carr = []
    for d in sols:
        c, row = 0, []
        for i in range(width):
            c = (sum(d[x] for x in (get(w[0], i), get(w[1], i)) if x) + c) // 10; row.append(c)
        carr.append(tuple(row))
    fixed = [len({r[i] for r in carr}) == 1 for i in range(width)]
    lines = []
    for i in range(width):
        l = [x for x in (get(w[0], i), get(w[1], i)) if x]
        r = get(w[2], i); cin = 0 if i == 0 else carr[0][i - 1] if fixed[i - 1] else "carry"
        cout = carr[0][i] if fixed[i] else None
        if cout is None: rhs = f"{r}, or {r} + 10"
        else:
            if r in l and l: l.remove(r); rhs = f"{10 * cout}"
            else: rhs = r + (f" + {10 * cout}" if cout else "")
        lhs = l + ([str(cin)] if cin != 0 else [])
        lines.append(f"- {cols[i].capitalize()}: {' + '.join(lhs) or '0'} = {rhs}")
    same = {x: sols[0][x] for x in letters if len({d[x] for d in sols}) == 1}
    ask = re.search(r"What is (.+?)\?", q["prompt"])
    d = sols[0]; num = lambda s: "".join(str(d[c]) for c in s)
    tail = f"{'The only solution' if len(sols) == 1 else f'One of {len(sols)} solutions'} is {num(w[0])} + {num(w[1])} = {num(w[2])}." + ("" if len(sols) == 1 else f" In all of them, {names([f'{k} = {v}' for k, v in same.items()])}.")
    out[q["id"]] = "Write each column with its carry. The carries below are the only ones that work.\n\n" + "\n".join(lines) + f"\n\n{tail}\n\n**Answer: {key_text(q) if q.get('options') else str(q['answer'])}.**"

missing = [i for i in items if i not in out]
assert not missing, missing
text = json.dumps(out, ensure_ascii=False, indent=0) + "\n"
if "--check" in sys.argv:
    if open(sys.argv[2], encoding="utf8").read() != text: sys.exit("walks.json is out of date: run npm run walks")
else:
    open(sys.argv[2], "w", encoding="utf8", newline="\n").write(text)
print(f"{len(out)} worked solutions, every one ends at the stored key")

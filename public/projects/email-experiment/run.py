"""Reading a three-arm e-mail experiment.
Data: Kevin Hillstrom's MineThatData e-mail challenge (2008): 64,000 customers, assigned at random, followed for two weeks.
Run:  pip install pandas scipy      then      python run.py
"""
import json, sys, urllib.request
from pathlib import Path
import numpy as np, pandas as pd
from scipy import stats

URL = "http://www.minethatdata.com/Kevin_Hillstrom_MineThatData_E-MailAnalytics_DataMiningChallenge_2008.03.20.csv"
DATA = Path(sys.argv[1] if len(sys.argv) > 1 else "data"); DATA.mkdir(exist_ok=True); file = DATA / "h.csv"
if not file.exists(): file.write_bytes(urllib.request.urlopen(URL).read())
df = pd.read_csv(file); ARM = {"No E-Mail": "none", "Mens E-Mail": "men", "Womens E-Mail": "women"}; df["arm"] = df.segment.map(ARM); out = {"n": len(df)}

# 1. Can we trust the split? -----------------------------------------------------
n = df.arm.value_counts()[["none", "men", "women"]]; out["arms"] = n.to_dict(); out["srm_p"] = float(stats.chisquare(n).pvalue)
bal = {}
for c in ["recency", "history", "mens", "womens", "newbie"]:
    g = [df[c][df.arm == a] for a in ("none", "men", "women")]; sd = df[c].std()
    bal[c] = {"means": [float(v.mean()) for v in g], "max_gap_sd": float(max(abs(g[i].mean() - g[0].mean()) for i in (1, 2)) / sd), "p": float(stats.f_oneway(*g).pvalue)}
out["balance"] = bal

# 2. Effect of each e-mail against no e-mail ---------------------------------------
def diff(a, b):
    d = a.mean() - b.mean(); se = np.sqrt(a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b)); return {"diff": float(d), "lo": float(d - 1.96 * se), "hi": float(d + 1.96 * se), "se": float(se), "p": float(2 * stats.norm.sf(abs(d / se)))}
get = lambda a, m, q=slice(None): df[m][(df.arm == a)]
out["means"] = {m: {a: float(get(a, m).mean()) for a in n.index} for m in ("visit", "conversion", "spend")}
out["effect"] = {m: {a: diff(get(a, m), get("none", m)) for a in ("men", "women")} for m in ("visit", "conversion", "spend")}
out["men_vs_women"] = {m: diff(get("men", m), get("women", m)) for m in ("visit", "conversion", "spend")}
ps = sorted((out["effect"]["spend"][a]["p"], a) for a in ("men", "women")); out["holm"] = {a: float(min(1, max(q * (2 - i) for i, (q, _) in enumerate(ps[: k + 1])))) for k, (_, a) in enumerate(ps)}

# 3. Is the spend result a few big orders? Bootstrap, and look at buyers only -----------
r = np.random.default_rng(1); boot = {}
for a in ("men", "women"):
    x, z = get(a, "spend").to_numpy(), get("none", "spend").to_numpy(); b = [r.choice(x, len(x)).mean() - r.choice(z, len(z)).mean() for _ in range(2000)]; boot[a] = [float(np.quantile(b, q)) for q in (0.025, 0.975)]
out["boot"] = boot; out["max_spend"] = float(df.spend.max()); buyers = df[df.spend > 0]
out["buyers"] = {a: {"n": int((buyers.arm == a).sum()), "avg": float(buyers.spend[buyers.arm == a].mean())} for a in n.index}
out["sd"] = {a: float(get(a, "spend").std()) for a in n.index}; out["mde_spend"] = {a: 2.8 * out["effect"]["spend"][a]["se"] for a in ("men", "women")}      # 80% power, 5% two-sided

# 4. Different customers, different e-mail? What each one bought in the past year decides the group ---
df["past"] = np.select([(df.mens == 1) & (df.womens == 1), df.mens == 1], ["both", "men only"], "women only")
seg = {}
for s, d in df.groupby("past"):
    c = d.spend[d.arm == "none"]; cv = d.visit[d.arm == "none"]
    seg[s] = {"n": len(d), "none": float(c.mean()), **{a: {**diff(d.spend[d.arm == a], c), "visit": diff(d.visit[d.arm == a], cv)} for a in ("men", "women")}, "men_vs_women": diff(d.spend[d.arm == "men"], d.spend[d.arm == "women"])}
out["segments"] = seg

# 5. Choose a rule on one half, measure it on the other half ---------------------------
def policy_value(d, choose):                                         # random assignment, so the matching third is a fair sample
    want = choose(d); hit = d[d.arm == want]; return float(hit.spend.mean()), len(hit)
rows = []
for seed in range(200):
    a = df.sample(frac=0.5, random_state=seed); b = df.drop(a.index); best = a.groupby(["past", "arm"]).spend.mean().unstack()[["men", "women"]].idxmax(axis=1); one = a.groupby("arm").spend.mean()[["men", "women"]].idxmax()   # both plans are chosen on the same half
    rows.append([policy_value(b, lambda d: d.past.map(best))[0], policy_value(b, lambda d: pd.Series(one, d.index))[0], one == "men"])
rows = np.array(rows); out["targeting"] = {"rule": float(rows[:, 0].mean()), "men_to_all": float(rows[:, 1].mean()), "gain": float((rows[:, 0] - rows[:, 1]).mean()), "share_better": float((rows[:, 0] > rows[:, 1]).mean()), "share_same": float((rows[:, 0] == rows[:, 1]).mean()), "men_chosen": float(rows[:, 2].mean())}

# 6. Money. Margin and cost per e-mail are assumptions, so show where the answer flips -----
e = out["effect"]["spend"]["men"]; COST = 0.01
out["profit"] = {str(m): {"mid": e["diff"] * m - COST, "low": e["lo"] * m - COST} for m in (0.2, 0.3, 0.4)}; out["breakeven_margin_low"] = COST / e["lo"]; out["breakeven_cost_low"] = 0.2 * e["lo"]
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8"); print(json.dumps(out, indent=1))

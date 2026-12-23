"""Where does an online shop lose its visitors?
Data: UCI "Online Shoppers Purchasing Intention" (Sakar and others, 2018), CC BY 4.0. 12,330 visits to one shop in a year.
Run:  pip install pandas scipy      then      python run.py
"""
import io, json, sys, urllib.request, zipfile
from pathlib import Path
import numpy as np, pandas as pd
from scipy import stats

URL = "https://archive.ics.uci.edu/static/public/468/online+shoppers+purchasing+intention+dataset.zip"
DATA = Path(sys.argv[1] if len(sys.argv) > 1 else "data"); DATA.mkdir(exist_ok=True); file = DATA / "online_shoppers_intention.csv"
if not file.exists(): zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(URL).read())).extractall(DATA)
d = pd.read_csv(file); d["buy"] = d.Revenue.astype(int); out = {"visits": len(d), "rate": d.buy.mean()}
def wilson(k, n): z = 1.96; p = k / n; c = (p + z*z/2/n) / (1 + z*z/n); h = z * np.sqrt(p*(1-p)/n + z*z/4/n/n) / (1 + z*z/n); return [float(c - h), float(c + h)]
def table(by, t=None):
    t = d if t is None else t; g = t.groupby(by, observed=True).buy.agg(["size", "sum"]); return [{"group": str(i), "visits": int(r["size"]), "rate": r["sum"] / r["size"], "ci": wilson(r["sum"], r["size"])} for i, r in g.iterrows()]

# 1. Funnel. The data has no cart step, so the stages are depth of browsing -----------------------
steps = {"visit": d.index >= 0, "saw a product page": d.ProductRelated >= 1, "saw 5 or more": d.ProductRelated >= 5, "saw 20 or more": d.ProductRelated >= 20}
out["funnel"] = [{"step": k, "visits": int(np.sum(v)), "buyers": int(d.buy[v].sum())} for k, v in steps.items()] + [{"step": "bought", "visits": int(d.buy.sum()), "buyers": int(d.buy.sum())}]

# 2. Who converts? -----------------------------------------------------------------------------
d["depth"] = pd.cut(d.ProductRelated, [-1, 0, 4, 9, 19, 49, 1e9], labels=["0", "1-4", "5-9", "10-19", "20-49", "50+"])
out["buyers_under_20"] = int(d.buy[d.ProductRelated < 20].sum()); out["months"] = int(d.Month.nunique()); out["depth"] = table("depth"); out["visitor"] = table("VisitorType"); out["weekend"] = table("Weekend"); m = d.groupby("Month").buy.agg(["size", "mean"]); out["month"] = {i: [int(r["size"]), float(r["mean"])] for i, r in m.iterrows()}
top = d.TrafficType.value_counts().head(6).index; out["traffic"] = table("TrafficType", d[d.TrafficType.isin(top)]); top = d.OperatingSystems.value_counts().head(3).index; out["system"] = table("OperatingSystems", d[d.OperatingSystems.isin(top)])

# 3. New visitors convert better. Is that only because they come in better months or from better sources? ---
two = d[d.VisitorType.isin(["New_Visitor", "Returning_Visitor"])].assign(new=lambda t: t.VisitorType == "New_Visitor")
def standard(by):                                                     # compare like with like, then average over the same mix
    g = two.groupby([by, "new"]).buy.agg(["mean", "size"]).unstack().dropna(); g = g[(g["size"].min(axis=1) >= 20)]; w = g["size"].sum(axis=1); n = g["size"]; return {"covers": float(w.sum() / len(two)), "raw_new": float((g["mean"][True] * n[True]).sum() / n[True].sum()), "raw_returning": float((g["mean"][False] * n[False]).sum() / n[False].sum()), "new": float((g["mean"][True] * w).sum() / w.sum()), "returning": float((g["mean"][False] * w).sum() / w.sum())}
two["both"] = two.Month + two.TrafficType.astype(str); out["new_vs_returning"] = {"raw": {"new": float(two.buy[two.new].mean()), "returning": float(two.buy[~two.new].mean())}, **{f"same {k}": standard(c) for k, c in {"month": "Month", "source": "TrafficType", "month and source": "both"}.items()}}
out["returning_by_depth"] = {str(k): [int(len(g)), float(g.buy.mean())] for k, g in two[~two.new].groupby("depth", observed=True)}
out["depth_of_new"] = {str(b): float(two.ProductRelated[two.new == b].median()) for b in (True, False)}

# 4. A trap in this file: PageValues is worked out from purchases, so it already contains the answer --------
pv = d.PageValues > 0; out["page_value_trap"] = {"rate_if_zero": float(d.buy[~pv].mean()), "rate_if_positive": float(d.buy[pv].mean()), "buyers_with_zero": float((~pv)[d.buy == 1].mean())}

# 5. Size the prize and the tests. The lift in each idea is an assumption, the visits are measured ---------------
def per_arm(p, lift): q = p * (1 + lift); return int(np.ceil((1.96 + 0.84) ** 2 * (p*(1-p) + q*(1-q)) / (q - p) ** 2))
ret = d[d.VisitorType == "Returning_Visitor"]; shallow = d[d.ProductRelated.between(1, 9)]; ideas = {"returning visitors": ret, "visits with 1 to 9 product pages": shallow}
out["prize"] = {k: {"visits": len(t), "rate": float(t.buy.mean()), "extra_orders_at_10pct": float(t.buy.sum() * 0.1), "per_arm_10pct": per_arm(t.buy.mean(), 0.10), "per_arm_20pct": per_arm(t.buy.mean(), 0.20)} for k, t in ideas.items()}
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

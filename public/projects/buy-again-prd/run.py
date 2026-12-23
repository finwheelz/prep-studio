"""Would a "Buy again" list help? Evidence for the product spec.
Data: UCI "Online Retail II" (Chen, 2012), CC BY 4.0. A UK online gift shop, December 2009 to December 2011, in pounds.
Run:  pip install pandas openpyxl      then      python run.py
"""
import io, json, sys, urllib.request, zipfile
from pathlib import Path
import numpy as np, pandas as pd

URL = "https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip"
DATA = Path(sys.argv[1] if len(sys.argv) > 1 else "data"); DATA.mkdir(exist_ok=True); cache = DATA / "retail.pkl"
if not cache.exists():                                                # the Excel file is slow to read, so keep a fast copy
    book = DATA / "online_retail_II.xlsx"
    if not book.exists(): zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(URL).read())).extractall(DATA)
    first, second = pd.read_excel(book, sheet_name=None).values()     # the two sheets overlap for 1 to 9 December 2010
    both = pd.concat([first[first.InvoiceDate < second.InvoiceDate.min()], second]); both.columns = ["invoice", "sku", "name", "qty", "date", "price", "customer", "country"]
    both[["invoice", "sku", "name"]] = both[["invoice", "sku", "name"]].astype(str); both.reset_index(drop=True).to_pickle(cache)
raw = pd.read_pickle(cache); out = {"rows_raw": len(raw)}

# 1. One basket = one customer on one day ---------------------------------------------------------
d = raw.drop_duplicates(); d = d[~d.invoice.str.startswith("C") & (d.qty > 0) & (d.price > 0) & d.sku.str.match(r"^\d{5}") & d.customer.notna()].copy()
d["day"] = d.date.dt.normalize(); d["value"] = d.qty * d.price; b = d.groupby(["customer", "day", "sku"], as_index=False).value.sum().sort_values(["day", "customer"])
b["seen"] = b.duplicated(["customer", "sku"]); b["n"] = b.groupby("customer").day.rank(method="dense").astype(int); later = b[b.n > 1]
out["baskets"] = int(b.groupby(["customer", "day"]).ngroups); out["later_baskets"] = int(later.groupby(["customer", "day"]).ngroups); k = later.groupby(["customer", "day"]).agg(lines=("sku", "size"), again=("seen", "sum"))
out["repeat"] = {"share_lines": float(later.seen.mean()), "share_value": float(later.value[later.seen].sum() / later.value.sum()), "baskets_with_any": float((k.again > 0).mean()), "median_lines": float(k.lines.median())}
out["repeat_by_order"] = {str(q): float(t.seen.mean()) for q, t in later.groupby(pd.cut(later.n, [1, 2, 3, 5, 10, 1e9], labels=["2nd", "3rd", "4th-5th", "6th-10th", "11th+"]), observed=True)}
pairs = b.groupby(["customer", "sku"]).size(); out["pairs_repeated"] = float((pairs > 1).mean()); loyal = b.groupby("customer").n.transform("max") >= 11; same = later[loyal.reindex(later.index)]; out["same_customers"] = {str(q): float(t.seen.mean()) for q, t in same.groupby(pd.cut(same.n, [1, 2, 3, 5, 10, 1e9], labels=["2nd", "3rd", "4th-5th", "6th-10th", "11th+"]), observed=True)}
gap = b.groupby(["customer", "sku"]).day.diff().dt.days.dropna(); out["gap_days"] = [float(gap.quantile(q)) for q in (0.25, 0.5, 0.75)]

# 2. Replay the last six months: show 10 products before each basket and see how many were bought -----------------
cut = pd.Timestamp("2011-06-01"); hist, seen_pop = {}, {}; rows = []; days = {}; K = 10
sold = b.groupby(["day", "sku"]).size().rename("c").reset_index(); recent = {}
for day, t in b.groupby("day"):
    if day >= cut:
        w = sold[(sold.day < day) & (sold.day >= day - pd.Timedelta(days=28))].groupby("sku").c.sum(); best = set(w.nlargest(K).index)
        for c, x in t.groupby("customer"):
            h = hist.get(c)
            if not h: continue
            basket = set(x.sku); freq = sorted(h, key=lambda s: (-h[s][0], -h[s][1].value))[:K]; last = sorted(h, key=lambda s: (-h[s][1].value, -h[s][0]))[:K]
            rows.append((c, days[c], len(h), len(basket), len(basket & set(freq)), len(basket & set(last)), len(basket & best)))
    for c in t.customer.unique(): days[c] = days.get(c, 0) + 1
    for c, s in zip(t.customer, t.sku):
        q = hist.setdefault(c, {}); n = q.get(s, (0, None))[0]; q[s] = (n + 1, day)
R = pd.DataFrame(rows, columns=["customer", "orders", "known", "size", "most often", "most recent", "bestsellers"]); out["replay"] = {"baskets": len(R), "customers": int(R.customer.nunique()), **{m: {"any_hit": float((R[m] > 0).mean()), "hits_per_basket": float(R[m].mean()), "share_of_basket": float(R[m].sum() / R["size"].sum())} for m in ("most often", "most recent", "bestsellers")}}
r = np.random.default_rng(0); ids = R.customer.unique(); grp = R.assign(a=R["most often"] > 0, z=R["bestsellers"] > 0).groupby("customer").agg(a=("a", "sum"), z=("z", "sum"), n=("a", "size")).loc[ids].to_numpy(float); bs = [(lambda s: (s[:, 0].sum() - s[:, 1].sum()) / s[:, 2].sum())(grp[r.integers(0, len(grp), len(grp))]) for _ in range(1000)]; out["replay"]["gain_any_hit"] = [float(np.quantile(bs, q)) for q in (0.025, 0.5, 0.975)]
out["by_history"] = {str(i): {"baskets": len(t), "most often": float((t["most often"] > 0).mean()), "bestsellers": float((t["bestsellers"] > 0).mean())} for i, t in R.groupby(pd.cut(R.known, [0, 9, 29, 99, 1e9], labels=["1-9 products", "10-29", "30-99", "100+"]), observed=True)}

out["by_orders"] = {str(i): {"baskets": len(t), "most often": float((t["most often"] > 0).mean()), "bestsellers": float((t["bestsellers"] > 0).mean())} for i, t in R.groupby(pd.cut(R.orders, [0, 1, 2, 5, 10, 1e9], labels=["1", "2", "3-5", "6-10", "11+"]), observed=True)}

# 3. Size the experiment. The unit is the customer, the metric is ordering again within 30 days -------------------
snaps = [pd.Timestamp(x) for x in ("2011-06-01", "2011-07-01", "2011-08-01", "2011-09-01", "2011-10-01", "2011-11-01")]; v = []
o = b[["customer", "day"]].drop_duplicates()
for s in snaps: act = o[(o.day < s) & (o.day >= s - pd.Timedelta(days=180))].customer.unique(); v.append((len(act), len(set(act) & set(o[(o.day >= s) & (o.day < s + pd.Timedelta(days=30))].customer)) / len(act)))
p = float(np.mean([x[1] for x in v])); out["experiment"] = {"active_customers": [x[0] for x in v], "reorder_30d": [x[1] for x in v], "mean": p, "per_arm": {f"{int(l*100)}% lift": int(np.ceil((1.96 + 0.84) ** 2 * (p*(1-p) + p*(1+l)*(1-p*(1+l))) / (p*l) ** 2)) for l in (0.05, 0.10, 0.15, 0.20)}}
half = v[-1][0] // 2; need = lambda l: (1.96 + 0.84) ** 2 * (p*(1-p) + p*(1+l)*(1-p*(1+l))) / (p*l) ** 2; out["experiment"]["range_95_points"] = float(1.96 * np.sqrt(2 * p * (1 - p) / half) * 100); out["experiment"]["detects"] = next(l / 1000 for l in range(1, 1000) if need(l / 1000) <= half)
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

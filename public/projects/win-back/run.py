"""Which lapsed customers are worth a win-back voucher?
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

d = raw.drop_duplicates(); d = d[~d.invoice.str.startswith("C") & (d.qty > 0) & (d.price > 0) & d.sku.str.match(r"^\d{5}") & d.customer.notna()].copy(); d["day"] = d.date.dt.normalize(); d["value"] = d.qty * d.price
o = d.groupby(["customer", "day"], as_index=False).value.sum()

# 1. At four past dates, list the lapsed customers, then see who came back with no voucher at all --------------
rows = []
for s in map(pd.Timestamp, ("2010-12-01", "2011-03-01", "2011-06-01", "2011-09-01")):
    h = o[o.day < s].groupby("customer").agg(last=("day", "max"), orders=("day", "size"), avg=("value", "mean")); h["gap"] = (s - h["last"]).dt.days; h = h[h.gap.between(91, 365)]
    f = o[(o.day >= s) & (o.day < s + pd.Timedelta(days=90))]; h["spend"] = f.groupby("customer").value.sum().reindex(h.index).fillna(0); h["back"] = h.spend > 0; h["back30"] = h.index.isin(f[f.day < s + pd.Timedelta(days=30)].customer); rows.append(h.assign(date=str(s.date())))
L = pd.concat(rows).reset_index(); L["recency"] = pd.cut(L.gap, [90, 180, 270, 365], labels=["3-6 months", "6-9 months", "9-12 months"]).astype(str); L["loyal"] = np.where(L.orders == 1, "1 order", np.where(L.orders <= 4, "2-4 orders", "5+ orders"))
out["lapsed"] = {k: {"n": len(t), "back": float(t.back.mean())} for k, t in L.groupby("date")}; out["n"] = len(L); out["customers"] = int(L.customer.nunique()); seen = L.customer.value_counts(); out["on_several_dates"] = float((seen > 1).mean()); out["back_in_30_days"] = float(L.back30.mean())

# 2. The offer. Margin, voucher and cost per contact are assumptions ----------------------------------------
M, V, C = 0.40, 10.0, 0.50
def econ(t, m=M, v=V, c=C):
    p, s = t.back.mean(), t.spend[t.back].clip(upper=t.spend[t.back].quantile(0.95)).mean()   # trim the few giant orders
    gain = s * m - v; return {"n": len(t), "back": float(p), "spend": float(s), "breakeven_lift": float((v * p + c) / gain) if gain > 0 else None, "used_by_natural_at_5pts": float(p / (p + 0.05)), "cost_per_extra_at_5pts": float((v * (p + 0.05) + c) / 0.05), "profit_per_100_at_3pts": float(100 * (0.03 * s * m - v * (p + 0.03) - c)), "profit_per_100_at_5pts": float(100 * (0.05 * s * m - v * (p + 0.05) - c))}
out["segments"] = [{"recency": a, "loyal": b, **econ(t)} for (a, b), t in L.groupby(["recency", "loyal"])]; out["overall"] = econ(L); mid = float(L.spend[L.back].median()); out["at_median"] = {"spend": mid, "breakeven_lift": float((V * L.back.mean() + C) / (mid * M - V))}
out["by_loyal"] = {k: econ(t) for k, t in L.groupby("loyal")}; out["by_recency"] = {k: econ(t) for k, t in L.groupby("recency")}
out["stable"] = {k: [float(t.back[t.date == x].mean()) for x in sorted(L.date.unique())] for k, t in L.groupby("loyal")}
out["sensitivity"] = {f"margin {int(m*100)}%, voucher {v}": {k: econ(t, m, v)["breakeven_lift"] for k, t in L.groupby("loyal")} for m in (0.3, 0.4, 0.5) for v in (5, 10, 15)}

# 3. A hold-out test, sized for the lift that matters ---------------------------------------------------
def smallest(p, n): return next(u / 1000 for u in range(1, 500) if per_arm(p, u / 1000) <= n)     # smallest lift that n people per group can show
def per_arm(p, u): q = p + u; return int(np.ceil((1.96 + 0.84) ** 2 * (p*(1-p) + q*(1-q)) / u ** 2))
now = o.day.max() + pd.Timedelta(days=1); h = o.groupby("customer").agg(last=("day", "max"), orders=("day", "size")); h = h[(now - h["last"]).dt.days.between(91, 365)]; half = len(h) // 2; out["shows"] = {"one round": smallest(L.back.mean(), half), "four rounds": smallest(L.back.mean(), 4 * half)}; out["needed_for_breakeven"] = per_arm(L.back.mean(), out["overall"]["breakeven_lift"])
out["today"] = {k: int(v) for k, v in pd.Series(np.where(h.orders == 1, "1 order", np.where(h.orders <= 4, "2-4 orders", "5+ orders"))).value_counts().items()}; out["test"] = {k: {f"{u} points": per_arm(t.back.mean(), u / 100) for u in (3, 5, 8, 10)} for k, t in [*L.groupby("loyal"), ("everyone", L)]}
out["cost_if_no_effect_september"] = float(sum(n * (C + V * L.back[(L.loyal == k) & (L.date == "2011-09-01")].mean()) for k, n in out["today"].items()))
out["cost_if_no_effect"] = float(sum(n * (C + V * L.back[L.loyal == k].mean()) for k, n in out["today"].items()))   # vouchers go only to people who would have come anyway
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

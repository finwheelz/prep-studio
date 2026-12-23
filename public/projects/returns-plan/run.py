"""What are the returns, who makes them, and what should the product do about it?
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

# 1. Lines: purchases and cancellations of real products by known customers -------------------------
d = raw.drop_duplicates(); d = d[d.sku.str.match(r"^\d{5}") & (d.price > 0)].copy(); d["c"] = d.invoice.str.startswith("C"); d["value"] = d.qty.abs() * d.price
buy, ret = d[~d.c & (d.qty > 0)], d[d.c & (d.qty < 0)]; out["all"] = {"buy_value": buy.value.sum(), "return_value": ret.value.sum(), "rate_value": ret.value.sum() / buy.value.sum(), "rate_lines": len(ret) / len(buy), "unknown_customer_lines": int(ret.customer.isna().sum())}
buy, ret = buy[buy.customer.notna()].sort_values("date"), ret[ret.customer.notna()].sort_values("date")

# 2. Tie each cancellation to the last earlier purchase of that product by that customer ---------------
b = buy[["customer", "sku", "date", "qty", "invoice"]].rename(columns={"date": "bought", "qty": "bought_qty", "invoice": "order"})
r = pd.merge_asof(ret.assign(back=-ret.qty), b.assign(date=b.bought), on="date", by=["customer", "sku"]); r["days"] = (r.date - r.bought).dt.total_seconds() / 86400
ok = r.order.notna(); out["matched"] = {"lines": float(ok.mean()), "value": float(r.value[ok].sum() / r.value.sum())}
m = r[ok].copy(); m["kind"] = np.where((m.days <= 1) & (m.back >= m.bought_qty), "order undone within a day", np.where(m.back >= m.bought_qty, "whole line returned later", "part of the line returned"))
g = m.groupby("kind").agg(lines=("value", "size"), value=("value", "sum"), median_days=("days", "median")); g["share_value"] = g.value / g.value.sum(); g["share_lines"] = g.lines / g.lines.sum(); out["kinds"] = g.to_dict("index")
top = r.value.sort_values(ascending=False); out["concentration"] = {"top10_lines": float(top.head(10).sum() / top.sum()), "top_line": float(top.iloc[0]), "top1pct_lines": float(top.head(len(top) // 100).sum() / top.sum())}
two = m.value.nlargest(2).index; rest = m.drop(two); out["two_giants"] = {"units": [int(v) for v in m.back[two]], "value": [float(v) for v in m.value[two]], "minutes": [float(v * 1440) for v in m.days[two]], "share_of_all": float(m.value[two].sum() / out["all"]["return_value"])}
out["without_giants"] = {k: float(v) for k, v in (rest.groupby("kind").value.sum() / rest.value.sum()).items()}; u = m[(m.kind == "order undone within a day")]; out["undone_in_60_min"] = {"share_of_lines": float((u.days <= 1 / 24).mean())}
out["typical_line"] = {"returned": float(r.value.median()), "sold": float(buy.value.median())}; out["rate_value_without_giants"] = float((ret.value.sum() - m.value[two].sum()) / (buy.value.sum() - m.value[two].sum()))
per = m[m.kind == "order undone within a day"]; out["orders_undone_per_1000"] = float(1000 * per.order.nunique() / buy.invoice.nunique())
lines = buy.groupby("invoice").size(); undone = per.drop_duplicates(["order", "sku"]).groupby("order").size(); out["orders_with_undone_line"] = {"orders": int(len(undone)), "every_line_undone": float((undone >= lines.reindex(undone.index)).mean())}
usual = buy.groupby("sku").qty.transform("median"); far = buy.qty > 10 * usual; out["check_at_10x"] = {"lines": float(far.mean()), "orders": float(far.groupby(buy.invoice).any().mean())}
caught = set((buy.invoice + "|" + buy.sku)[far]); hitb = pd.Series([k in caught for k in per.order + "|" + per.sku], index=per.index); out["check_at_10x"]["undone_orders_it_reaches"] = float(hitb.groupby(per.order).any().mean()); out["unmatched_of_all"] = float(1 - ok.sum() / (len(ret) + out["all"]["unknown_customer_lines"]))
for x in (20, 50, 100): f = buy.qty > x * usual; out[f"check_at_{x}x"] = {"orders": float(f.groupby(buy.invoice).any().mean())}
later = m[m.kind != "order undone within a day"]; out["days_later"] = [float(later.days.quantile(q)) for q in (0.25, 0.5, 0.75, 0.9)]

# 3. Return rate by what was bought and by whom. Only purchases with 60 full days after them ----------------
base = buy[buy.date <= buy.date.max() - pd.Timedelta(days=60)].copy(); hit = set(zip(later.order[later.days <= 60], later.sku[later.days <= 60])); out["later_than_60_days"] = float((later.days > 60).mean());     # the same 60 days for every purchase
base["back"] = [k in hit for k in zip(base.invoice, base.sku)]
first = base.groupby("customer").date.transform("min"); surely_new = first >= pd.Timestamp("2010-03-01"); base["who"] = np.where(base.date.dt.normalize() == first.dt.normalize(), "first order", "later order")
base["price_band"] = pd.cut(base.price, [0, 1, 2, 5, 10, 1e9], labels=["under 1", "1 to 2", "2 to 5", "5 to 10", "over 10"]); base["qty_band"] = pd.cut(base.qty, [0, 1, 5, 11, 23, 1e9], labels=["1", "2-5", "6-11", "12-23", "24+"])
rate = lambda by: {str(k): {"lines": int(len(t)), "rate": float(t.back.mean())} for k, t in base.groupby(by, observed=True)}
out["base_rate"] = float(base.back.mean()); out["by_price"], out["by_qty"], out["by_who"] = rate("price_band"), rate("qty_band"), {str(k): {"lines": int(len(t)), "rate": float(t.back.mean())} for k, t in base[surely_new].groupby("who")}
sku = base.groupby("sku").agg(lines=("back", "size"), back=("back", "sum"), name=("name", "last"), price=("price", "median")); out["products_sold"] = len(sku); sku = sku[sku.lines >= 200]; p0 = base.back.mean()
sku["low"] = [((k + 1.92) - 1.96 * np.sqrt(k * (n - k) / n + 0.96)) / (n + 3.84) for k, n in zip(sku.back, sku.lines)]; bad = sku.sort_values("low", ascending=False).head(10); out["worst"] = [{"name": x["name"].strip().title(), "lines": int(x.lines), "rate": float(x.back / x.lines), "low": float(x.low), "price": float(x.price)} for _, x in bad.iterrows()]
out["products_clearly_high"] = int((sku.low > 2 * p0).sum()); out["products_tested"] = len(sku); hot = base[base.sku.isin(sku.index[sku.low > 2 * p0])]; out["clearly_high_share"] = {"lines": len(hot) / len(base), "returns": float(hot.back.sum() / base.back.sum())}
half = base.date < base.date.min() + (base.date.max() - base.date.min()) / 2; h = base[half].groupby("sku").back.agg(["size", "sum"]); h = h[h["size"] >= 100]; low = ((h["sum"] + 1.92) - 1.96 * np.sqrt(h["sum"] * (h["size"] - h["sum"]) / h["size"] + 0.96)) / (h["size"] + 3.84); flag = low.index[low > 2 * base.back[half].mean()]
out["falls_back"] = {"first_half": float(base.back[half & base.sku.isin(flag)].mean()), "second_half": float(base.back[~half & base.sku.isin(flag)].mean())}   # flagged on the first half only, nothing changed
cust = base.groupby("customer").back.agg(["sum", "size"]); out["customers"] = {"share_with_any": float((cust["sum"] > 0).mean()), "top5pct_share": float(cust["sum"].sort_values(ascending=False).head(int(len(cust) * 0.05)).sum() / cust["sum"].sum())}
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

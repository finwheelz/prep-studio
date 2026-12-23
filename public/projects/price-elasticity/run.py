"""How much do units fall when the price rises, and when does a discount pay?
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

# 1. Product-weeks, with two different ideas of "the price" ----------------------------------
s = raw.drop_duplicates(); s = s[~s.invoice.str.startswith("C") & (s.qty > 0) & (s.price > 0) & s.sku.str.match(r"^\d{5}") & (s.country == "United Kingdom") & s.customer.notna()].copy()
s["week"] = (s.date.dt.normalize() - pd.Timestamp("2009-11-30")).dt.days // 7; s = s[s.week < s.week.max()]
out["price_by_size"] = {b: float(v) for b, v in (s.price / s.groupby("sku").price.transform("median")).groupby(pd.cut(s.qty, [0, 5, 11, 23, 99, 1e9], labels=["1-5", "6-11", "12-23", "24-99", "100+"]), observed=True).median().items()}
small = s[s.qty < 12]                                                  # small orders pay the shelf price, big ones a bulk price
g = s.assign(v=s.qty * s.price).groupby(["sku", "week"]).agg(units=("qty", "sum"), v=("v", "sum"), buyers=("customer", "nunique")); g["avg_price"] = g.v / g.units
q = small.groupby(["sku", "week"]).agg(small_units=("qty", "sum"), shelf=("price", lambda x: x.mode().iloc[0]), small_buyers=("customer", "nunique"))
p = g.join(q, how="inner").reset_index(); p = p[p.groupby("sku").week.transform("size") >= 40]; out["products"], out["rows"] = p.sku.nunique(), len(p); out["small_share_of_units"] = float(p.small_units.sum() / p.units.sum())

k = small[small.sku.isin(p.sku.unique())]; whole = s.groupby("invoice").qty.sum().reindex(k.invoice).to_numpy()    # a small line is not a small order
out["small_lines"] = {"units_in_orders_of_100_plus": float(k.qty[whole >= 100].sum() / k.qty.sum()), "units_in_orders_under_12": float(k.qty[whole < 12].sum() / k.qty.sum()), "median_order_units": float(np.median(whole))}

# 2. Compare each product with itself, and take out what each week did to everyone ---------------
def within(t, cols):
    x = t[cols].apply(np.log)
    for _ in range(30): x = x - x.groupby(t.sku).transform("mean"); x = x - x.groupby(t.week).transform("mean")
    return x
def slope(t, y, xcol, fe=True):
    z = within(t, [y, xcol]) if fe else t[[y, xcol]].apply(np.log).apply(lambda c: c - c.mean()); a, b = z[y].to_numpy(), z[xcol].to_numpy(); beta = (a * b).sum() / (b * b).sum()
    u = pd.Series(b * (a - beta * b)).groupby(t.sku.to_numpy()).sum(); se = np.sqrt((u ** 2).sum()) / (b * b).sum(); return {"e": float(beta), "lo": float(beta - 1.96 * se), "hi": float(beta + 1.96 * se)}
out["elasticity"] = {"1 across products, average price": slope(p, "units", "avg_price", False), "2 same product, average price": slope(p, "units", "avg_price"),
                     "2b same product, shelf price, all orders": slope(p, "units", "shelf"), "3 same product, shelf price, small orders": slope(p, "small_units", "shelf"), "4 as 3, counting buyers": slope(p, "small_buyers", "shelf")}
b = p.sort_values(["sku", "week"]); by = b.groupby("sku"); same = lambda k: (by.shelf.shift(k) == b.shelf) & ((by.week.shift(k) - b.week).abs() == abs(k))   # the weeks must follow each other in the calendar
held = b[(same(1) & same(2)) | (same(1) & same(-1)) | (same(-1) & same(-2))]; out["held_share"] = len(held) / len(p); out["elasticity"]["5 as 3, prices held for 3 weeks"] = slope(held, "small_units", "shelf")
med = p.groupby("sku").shelf.median(); p["tier"] = pd.qcut(p.sku.map(med), 3, labels=["cheap", "middle", "dear"]).astype(str)
out["by_tier"] = {t: {**slope(d, "small_units", "shelf"), "all": slope(d, "units", "shelf"), "price": float(d.shelf.median())} for t, d in p.groupby("tier")}

# 3. Is the extra demand borrowed from later weeks? Follow clean price cuts of 10% or more ---------
wide = p.pivot(index="sku", columns="week", values="shelf"); un = p.pivot(index="sku", columns="week", values="small_units").reindex_like(wide).fillna(0); tot = un.sum() / un.sum().mean(); un = un / tot; ev = []
W = wide.columns.to_numpy()
for sku, row in wide.iterrows():
    x = row.to_numpy(); u = un.loc[sku].to_numpy()
    for i in range(4, len(W) - 8):
        b, a = x[i - 4:i], x[i:i + 8]
        if np.isnan(b).any() or np.isnan(a[:4]).any() or b.std() > 1e-9 or W[i + 7] - W[i - 4] != 11: continue
        if a[0] <= 0.9 * b[0] and (a[:4] <= 0.9 * b[0]).all(): ev.append(np.r_[u[i - 4:i], u[i:i + 8], a[0] / b[0] - 1])
ev = np.array(ev); out["cuts"] = {"n": len(ev)}
if len(ev):
    base = ev[:, :4].mean(); out["cuts"].update(depth=float(np.median(ev[:, -1])), index=[float(v) for v in ev[:, :12].mean(axis=0) / base])

# 4. When does a discount pay? Margins are assumptions, the elasticity is measured -----------------
e, wide_e = out["elasticity"]["3 same product, shelf price, small orders"], out["elasticity"]["2b same product, shelf price, all orders"]
def profit(d, m, el): return float((1 - d) ** el * (m - d) / m - 1)     # change in gross profit, with cost fixed at 1 - m of the old price
out["discount"] = {f"{int(d*100)}% off, margin {int(m*100)}%": {"mid": profit(d, m, e["e"]), "best": profit(d, m, e["lo"]), "average_price_mid": profit(d, m, out["elasticity"]["2 same product, average price"]["e"]), "dear_all_best": profit(d, m, out["by_tier"]["dear"]["all"]["lo"]), "units_needed": float(m / (m - d) - 1), "units_expected": float((1 - d) ** e["e"] - 1), "all_units_expected": float((1 - d) ** wide_e["e"] - 1), "all_mid": profit(d, m, wide_e["e"]), "dear_mid": profit(d, m, out["by_tier"]["dear"]["e"]), "dear_all_mid": profit(d, m, out["by_tier"]["dear"]["all"]["e"])} for d in (0.1, 0.2) for m in (0.3, 0.4, 0.5, 0.6)}
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

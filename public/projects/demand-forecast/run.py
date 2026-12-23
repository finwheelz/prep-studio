"""Weekly demand forecast with a reorder rule.
Data: UCI "Online Retail II" (Chen, 2012), CC BY 4.0. A UK online gift shop, December 2009 to December 2011, in pounds.
Run:  pip install pandas scikit-learn openpyxl      then      python run.py
"""
import io, json, sys, urllib.request, zipfile
from pathlib import Path
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor

URL = "https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip"
DATA = Path(sys.argv[1] if len(sys.argv) > 1 else "data"); DATA.mkdir(exist_ok=True); cache = DATA / "retail.pkl"
if not cache.exists():                                                # the Excel file is slow to read, so keep a fast copy
    book = DATA / "online_retail_II.xlsx"
    if not book.exists(): zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(URL).read())).extractall(DATA)
    first, second = pd.read_excel(book, sheet_name=None).values()     # the two sheets overlap for 1 to 9 December 2010
    both = pd.concat([first[first.InvoiceDate < second.InvoiceDate.min()], second]); both.columns = ["invoice", "sku", "name", "qty", "date", "price", "customer", "country"]
    both[["invoice", "sku", "name"]] = both[["invoice", "sku", "name"]].astype(str); both.reset_index(drop=True).to_pickle(cache)
raw = pd.read_pickle(cache); out = {"rows_raw": len(raw)}

# 1. Clean: real products, real sales, and no order that was cancelled in full afterwards ------
d = raw[raw.sku.str.match(r"^\d{5}") & (raw.price > 0)].drop_duplicates()
sale, cancel = d[(d.qty > 0) & ~d.invoice.str.startswith("C")].copy(), d[d.invoice.str.startswith("C") & (d.qty < 0)]
key = lambda t: t.customer.astype(str) + "|" + t.sku + "|" + t.qty.abs().astype(str)
rows = pd.concat([sale.assign(k=key(sale)), cancel.assign(k=key(cancel))]); rows = rows[rows.customer.notna()].sort_values(["date", "qty"], ascending=[True, False], kind="stable"); open_sales, gone = {}, []
for i, k, q in zip(rows.index, rows.k, rows.qty):                     # each cancellation removes one sale: the latest open one before it
    if q > 0: open_sales.setdefault(k, []).append(i)
    elif open_sales.get(k): gone.append(open_sales[k].pop())
void = sale.index.isin(gone)
out["void_lines"], out["void_units"] = int(void.sum()), int(sale.qty[void].sum()); sale = sale[~void]
sale["week"] = (sale.date.dt.normalize() - pd.Timestamp("2009-11-30")).dt.days // 7
last = int(sale.week.max()) - 1                                       # the final week is cut off part-way
units = sale[sale.week <= last].pivot_table(index="sku", columns="week", values="qty", aggfunc="sum", fill_value=0).reindex(columns=range(last + 1), fill_value=0)

# 2. Pick products using only what was known before the test period -------------------------
H, TEST = 3, 26                                                       # 2 weeks' delivery + 1 week between orders
start = last - H - TEST + 1; past = units.loc[:, start - 51:start]
value = sale[(sale.week > start - 52) & (sale.week <= start)].assign(v=lambda t: t.qty * t.price).groupby("sku").v.sum()
pick = value[past.gt(0).sum(axis=1).reindex(value.index) >= 40].nlargest(200).index
Y = units.loc[pick].to_numpy(float); n, weeks = Y.shape; out.update(products=n, weeks=weeks, test_from=str((pd.Timestamp("2009-11-30") + pd.Timedelta(weeks=start + 1)).date()), share_revenue=float(value[pick].sum() / value.sum()))

# 3. One row per product and week: what is known at the end of week t, and the next 3 weeks ------
total = Y.sum(axis=0)
def feats(t):
    w = lambda k: Y[:, max(0, t - k + 1):t + 1].mean(axis=1)
    ly = Y[:, t - 51:t - 51 + H].sum(axis=1) if t >= 51 else np.full(n, np.nan); lt = Y[:, t - 55:t - 51].mean(axis=1) if t >= 55 else np.full(n, np.nan)
    s = total[t - 51:t - 51 + H].mean() / total[t - 55:t - 51].mean() if t >= 55 else np.nan
    return np.column_stack([Y[:, t], Y[:, t - 1], w(4), w(8), w(13), Y[:, t - 12:t + 1].std(axis=1), (Y[:, t - 12:t + 1] == 0).mean(axis=1), ly, lt, np.full(n, s), np.full(n, (t + 2) % 52)])
target = lambda t: Y[:, t + 1:t + 1 + H].sum(axis=1)
F = {t: feats(t) for t in range(13, last + 1)}
def boosted(t):                                                       # trained only on weeks whose 3-week result is already known
    T = range(13, t - H + 1); return HistGradientBoostingRegressor(loss="poisson", max_iter=200, learning_rate=0.05, max_leaf_nodes=15, min_samples_leaf=40, random_state=0).fit(np.vstack([F[k] for k in T]), np.concatenate([target(k) for k in T]))
pred = {m: {} for m in ("last 4 weeks", "same weeks last year", "last 4 weeks x season", "boosted trees")}; model = None
for t in range(start - 13, last - H + 1):                             # 13 earlier weeks set the safety stock
    f = F[t]; pred["last 4 weeks"][t] = f[:, 2] * H; pred["same weeks last year"][t] = f[:, 7]; pred["last 4 weeks x season"][t] = f[:, 2] * H * f[:, 9]
    if model is None or (t - start) % 4 == 0: model = boosted(t)
    pred["boosted trees"][t] = model.predict(f)
size = np.argsort(-Y[:, start - 51:start + 1].sum(axis=1))             # largest products first, by the year before the test
for top in (100, 150):                                                # mixes: trees for the largest products, simple average for the rest
    big = np.isin(np.arange(n), size[:top]); pred[f"trees for top {top}, average for the rest"] = {t: np.where(big, pred["boosted trees"][t], pred["last 4 weeks"][t]) for t in pred["boosted trees"]}
test = range(start, last - H + 1); A = np.stack([target(t) for t in test])
def wape(P, rows=slice(None)): return float(np.abs(P - A)[:, rows].sum() / A[:, rows].sum())
P = {m: np.stack([v[t] for t in test]) for m, v in pred.items()}
out["accuracy"] = {m: {"wape": wape(p), "bias": float((p.sum() - A.sum()) / A.sum())} for m, p in P.items()}
autumn = np.array([pd.Timestamp("2009-11-30") + pd.Timedelta(weeks=t + 1) >= pd.Timestamp("2011-09-01") for t in test]); out["bias_by_season"] = {m: {k: float(p[w].sum() / A[w].sum() - 1) for k, w in {"before September": ~autumn, "from September": autumn}.items()} for m, p in P.items()}
out["by_size"] = {m: [wape(p, g) for g in np.array_split(size, 4)] for m, p in P.items()}
out["by_week"] = [{"week": str((pd.Timestamp("2009-11-30") + pd.Timedelta(weeks=t + 1)).date()), "actual": float(A[i].sum()), **{m: float(p[i].sum()) for m, p in P.items()}} for i, t in enumerate(test)]
r = np.random.default_rng(0); e = {m: np.abs(P[m] - A).sum(axis=0) for m in P}; den = A.sum(axis=0); diff = []
for _ in range(1000): i = r.integers(0, n, n); diff.append((e["last 4 weeks"][i].sum() - e["boosted trees"][i].sum()) / den[i].sum())
E4, EB = np.abs(P["last 4 weeks"] - A), np.abs(P["boosted trees"] - A); W = len(test); wide = []      # resample products and blocks of 5 weeks, because neighbouring weeks share demand
for _ in range(2000): i = r.integers(0, n, n); j = np.concatenate([np.arange(b, b + 5) % W for b in r.integers(0, W, W // 5 + 1)])[:W]; wide.append((E4 - EB)[j][:, i].sum() / A[j][:, i].sum())
out["gain_wide"] = [float(np.quantile(wide, q)) for q in (0.025, 0.5, 0.975)]; out["weeks_better"] = [int((EB.sum(axis=1) < E4.sum(axis=1)).sum()), W]
out["error_removed"] = [float((E4 - EB)[:, g].sum()) for g in np.array_split(size, 4)]; ly = start - 51; out["units_vs_last_year"] = {"chosen": float(Y[:, start + 1:last + 1].sum() / Y[:, start - 51:last - 51].sum() - 1), "shop": float(units.loc[:, start + 1:last].to_numpy().sum() / units.loc[:, start - 51:last - 52].to_numpy().sum() - 1)}
out["gain_vs_simple"] = [float(np.quantile(diff, q)) for q in (0.025, 0.5, 0.975)]

# 4. Turn forecasts into orders and replay the 26 weeks ------------------------------------
def replay(m, z):
    err = np.stack([pred[m][t] - target(t) for t in range(start - 13, start - H + 1)]); sd = np.sqrt((err ** 2).mean(axis=0))
    stock = pred[m][start] + z * sd; pipe = [np.zeros(n)]; short = need = hold = 0.0
    for t in range(start, last - 1):                                  # an order placed after week t can be sold in week t + 3
        order = np.maximum(0, np.ceil(pred[m][t] + z * sd - stock - sum(pipe))) if t <= last - H else np.zeros(n)
        pipe.append(order); dem = Y[:, t + 1]; sold = np.minimum(stock, dem); short += (dem - sold).sum(); need += dem.sum(); stock = stock - sold; hold += stock.sum() ; stock = stock + pipe.pop(0)
    return 1 - short / need, hold / (last - 1 - start) / (need / (last - 1 - start))
out["policy"] = {m: [dict(zip(("z", "fill", "weeks_of_stock"), (z, *map(float, replay(m, z))))) for z in (0, 0.5, 1, 1.5, 2, 3, 4)] for m in P}
out["stock_for_90"] = {m: float(np.interp(0.90, [x["fill"] for x in v], [x["weeks_of_stock"] for x in v])) if v[-1]["fill"] >= 0.9 else None for m, v in out["policy"].items()}
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

"""Cohort retention and repeat purchase, in SQL.
Data: UCI "Online Retail II" (Chen, 2012), CC BY 4.0. A UK online gift shop, December 2009 to December 2011, in pounds.
Run:  pip install pandas openpyxl      then      python run.py      (SQLite comes with Python; it reads queries.sql)
"""
import io, json, re, sqlite3, sys, urllib.request, zipfile
from pathlib import Path
import pandas as pd

URL = "https://archive.ics.uci.edu/static/public/502/online+retail+ii.zip"
DATA = Path(sys.argv[1] if len(sys.argv) > 1 else "data"); DATA.mkdir(exist_ok=True); cache = DATA / "retail.pkl"
if not cache.exists():                                                # the Excel file is slow to read, so keep a fast copy
    book = DATA / "online_retail_II.xlsx"
    if not book.exists(): zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(URL).read())).extractall(DATA)
    first, second = pd.read_excel(book, sheet_name=None).values()     # the two sheets overlap for 1 to 9 December 2010
    both = pd.concat([first[first.InvoiceDate < second.InvoiceDate.min()], second]); both.columns = ["invoice", "sku", "name", "qty", "date", "price", "customer", "country"]
    both[["invoice", "sku", "name"]] = both[["invoice", "sku", "name"]].astype(str); both.reset_index(drop=True).to_pickle(cache)
raw = pd.read_pickle(cache); out = {"rows_raw": len(raw)}

# Clean in pandas, analyse in SQL. Day and month are whole numbers so that date gaps are simple subtraction.
d = raw.drop_duplicates(); out["duplicates"] = len(raw) - len(d)
s = d[~d.invoice.str.startswith("C") & (d.qty > 0) & (d.price > 0) & d.sku.str.match(r"^\d{5}")].copy()
s["day"] = (s.date.dt.normalize() - pd.Timestamp("2009-12-01")).dt.days; s["month_no"] = (s.date.dt.year - 2009) * 12 + s.date.dt.month - 12
db = sqlite3.connect(":memory:"); s[["invoice", "sku", "qty", "price", "customer", "day", "month_no"]].to_sql("sales", db, index=False)
for name, sql in re.findall(r"-- (\d_\w+):[^\n]*\n(.*?;)", Path(__file__).with_name("queries.sql").read_text(encoding="utf-8"), re.S):
    out[name] = pd.read_sql(sql, db).to_dict("records")

# Not back within 90 days is not the same as lost: how many of those first-time customers came back later?
f = s[s.customer.notna()].groupby("customer").day.agg(first="min"); days = s[s.customer.notna()][["customer", "day"]].drop_duplicates().merge(f, left_on="customer", right_index=True); second = days[days.day > days["first"]].groupby("customer").day.min(); f["gap"] = second.reindex(f.index) - f["first"]
last_day = int(s.day.max()); new = f[(f["first"] >= 90) & (f["first"] + 90 <= last_day)]; miss = new[~(new.gap <= 90)]; year = new[new["first"] + 365 <= last_day]
out["later_than_90"] = {"new_customers": len(new), "not_back_in_90": len(miss), "of_those_back_later": int(miss.gap.notna().sum()), "with_a_full_year": len(year), "back_in_90": float((year.gap <= 90).mean()), "back_in_365": float((year.gap <= 365).mean())}

# The same retention table computed a second way, to catch a wrong join or window.
c = s[s.customer.notna()]; m0 = c.groupby("customer").month_no.min(); k = c.month_no - c.customer.map(m0)
again = c.assign(m0=c.customer.map(m0), k=k).groupby(["m0", "k"]).customer.nunique()
assert all(again[(r["m0"], r["k"])] == r["customers"] for r in out["2_cohorts"]) and len(again) == len(out["2_cohorts"])
assert abs((s.qty * s.price).sum() - out["1_reconcile"][0]["revenue"]) < 0.01
out["checked"] = "retention table and revenue match a separate pandas calculation"
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

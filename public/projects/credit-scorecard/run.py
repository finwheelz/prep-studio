"""Credit card early-warning scorecard.
Data: UCI "Default of Credit Card Clients" (Yeh, 2009), CC BY 4.0. Taiwan, 2005, amounts in NT$.
Run:  pip install pandas scikit-learn xlrd      then      python run.py
"""
import io, json, sys, urllib.request, zipfile
from pathlib import Path
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, roc_curve
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

URL = "https://archive.ics.uci.edu/static/public/350/default+of+credit+card+clients.zip"
DATA = Path(sys.argv[1] if len(sys.argv) > 1 else "data"); DATA.mkdir(exist_ok=True)
file = DATA / "default of credit card clients.xls"
if not file.exists():
    zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(URL).read())).extractall(DATA)
out = {}

# 1. Load and clean -----------------------------------------------------------
raw = pd.read_excel(file, header=1).rename(columns={"default payment next month": "bad", "PAY_0": "PAY_1"})
df = raw.drop(columns="ID").drop_duplicates().reset_index(drop=True)
out["rows_raw"], out["rows"], out["bad_rate"] = len(raw), len(df), df.bad.mean()

# 2. Features: only facts known at the end of September -------------------------
pay = [f"PAY_{i}" for i in range(1, 7)]; bill = [f"BILL_AMT{i}" for i in range(1, 7)]
X = pd.DataFrame({
    "late_now": df.PAY_1.clip(lower=0),                               # months behind, latest statement
    "late_worst": df[pay].max(axis=1).clip(lower=0),                  # worst in six months
    "late_count": (df[pay] > 0).sum(axis=1),                          # how many of six statements were late
    "use_now": df.BILL_AMT1 / df.LIMIT_BAL,                           # share of the limit in use
    "use_avg": df[bill].mean(axis=1) / df.LIMIT_BAL,
    "paid_share": (df.PAY_AMT1 / df.BILL_AMT2.where(df.BILL_AMT2 > 0)).clip(0, 1).fillna(1),  # last bill repaid
    "limit": df.LIMIT_BAL,
})
y = df.bad
idx_fit, idx_test = train_test_split(df.index, test_size=0.2, stratify=y, random_state=7)
idx_train, idx_val = train_test_split(idx_fit, test_size=0.25, stratify=y[idx_fit], random_state=7)

# 3. Bin each feature on the training rows and turn bins into weight of evidence ------
def make_bins(x, t):
    tree = DecisionTreeClassifier(max_leaf_nodes=5, min_samples_leaf=0.05, random_state=0).fit(x.to_frame(), t)
    return [-np.inf, *sorted(c for c in tree.tree_.threshold if c != -2), np.inf]
def woe_table(x, t, cuts):
    g = t.groupby(pd.cut(x, cuts), observed=False).agg(["size", "sum"]); bad = g["sum"]; good = g["size"] - bad
    pg, pb = (good + 0.5) / good.sum(), (bad + 0.5) / bad.sum(); woe = np.log(pg / pb)
    return pd.DataFrame({"n": g["size"], "bad_rate": bad / g["size"], "woe": woe}), float(((pg - pb) * woe).sum())
cuts, tables, iv = {}, {}, {}
for c in X:
    cuts[c] = make_bins(X.loc[idx_train, c], y[idx_train]); tables[c], iv[c] = woe_table(X.loc[idx_train, c], y[idx_train], cuts[c])
W = pd.DataFrame({c: pd.cut(X[c], cuts[c]).map(tables[c].woe).astype(float) for c in X})
out["iv"] = dict(sorted(iv.items(), key=lambda k: -k[1]))
out["bins_late_now"] = [{"bin": str(i), "n": int(r.n), "bad": r.bad_rate, "woe": r.woe} for i, r in tables["late_now"].iterrows()]

# 4. Logistic regression on the binned features, checked for sign -------------------
model = LogisticRegression(C=1.0).fit(W.loc[idx_train], y[idx_train]); coef = dict(zip(X, model.coef_[0]))
keep = [c for c in X if coef[c] < 0]                                  # more evidence of "good" must lower risk
while True:
    model = LogisticRegression(C=1.0).fit(W.loc[idx_train, keep], y[idx_train]); coef = dict(zip(keep, model.coef_[0]))
    wrong = [c for c in keep if coef[c] >= 0]
    if not wrong: break
    keep = [c for c in keep if c not in wrong]
out["coef"], out["dropped"] = coef, [c for c in X if c not in keep]
p = pd.Series(model.predict_proba(W[keep])[:, 1], df.index)
factor = 20 / np.log(2); score = (600 - factor * np.log(p / (1 - p) * 4)).round()   # 600 = 4 good for 1 bad; +20 doubles the odds

# 5. Is it any good? Compare with a one-line rule and with boosted trees -------------
boost = HistGradientBoostingClassifier(max_depth=4, learning_rate=0.06, max_iter=150, random_state=0).fit(X.loc[idx_train], y[idx_train])
pb = pd.Series(boost.predict_proba(X)[:, 1], df.index)
def ks(t, s): a, b, _ = roc_curve(t, s); return float((b - a).max())
def boot(t, s, n=300):
    r = np.random.default_rng(0); t, s = t.to_numpy(), s.to_numpy(); v = []
    for _ in range(n): i = r.integers(0, len(t), len(t)); v.append(roc_auc_score(t[i], s[i]))
    return [float(np.quantile(v, q)) for q in (0.025, 0.975)]
T = idx_test
out["models"] = {k: {"auc": float(roc_auc_score(y[T], s[T])), "ks": ks(y[T], s[T]), "ci": boot(y[T], s[T])} for k, s in {"rule": X.late_now, "scorecard": p, "boosted": pb}.items()}
out["auc_train"] = float(roc_auc_score(y[idx_train], p[idx_train]))
band = pd.qcut(p[T].rank(method="first"), 10, labels=range(1, 11))
out["deciles"] = [{"d": int(k), "pred": float(p[T][g.index].mean()), "actual": float(g.mean()), "bads": int(g.sum())} for k, g in y[T].groupby(band, observed=True)]
top2 = band.isin([9, 10]); out["top20_capture"] = float(y[T][top2].sum() / y[T].sum())

# 6. Decision: whom to call before the next bill? The three inputs are assumptions -----
COST, LGD = 200, 0.60                                                 # NT$ per call; share of the balance lost on default
def value(called, save, rows): return float((called * (save * LGD * y[rows] * df.BILL_AMT1[rows].clip(lower=0) - COST)).sum())
flat = y[idx_train].mean()                                            # one default rate for everybody: no score at all
def policies(rows, save):
    owed = save * LGD * df.BILL_AMT1[rows].clip(lower=0); gain = p[rows] * save * LGD * df.BILL_AMT1[rows].clip(lower=0)    # expected loss avoided by calling
    return {"nobody": pd.Series(False, rows), "everybody": pd.Series(True, rows), "late now": X.late_now[rows] > 0, "balance only": flat * owed > COST, "score": gain > COST, "boosted": pb[rows] * owed > COST}
out["policy"] = {str(s): {k: {"called": int(c.sum()), "value": value(c, s, T)} for k, c in policies(T, s).items()} for s in (0.05, 0.10, 0.20)}
out["n_test"], out["n_train"] = len(T), len(idx_train)

# 7. Monitoring: population stability index, and a check across groups the model never saw --
edges = np.quantile(p[idx_train], np.linspace(0, 1, 11)); edges[0], edges[-1] = -np.inf, np.inf
def psi(a, b):
    qa, qb = [np.maximum(np.histogram(v, edges)[0], 0.5) / len(v) for v in (a, b)]; return float(((qb - qa) * np.log(qb / qa)).sum())
out["psi_test"] = psi(p[idx_train], p[T]); low = T[df.LIMIT_BAL[T] <= 50000]; out["psi_low_limit"] = psi(p[idx_train], p[low]); out["n_low"] = len(low)
sex = df.SEX[T].map({1: "men", 2: "women"}); pol = policies(T, 0.10)["score"]
out["groups"] = {g: {"n": int((sex == g).sum()), "actual": float(y[T][sex == g].mean()), "pred": float(p[T][sex == g].mean()), "called": float(pol[sex == g].mean()), "auc": float(roc_auc_score(y[T][sex == g], p[T][sex == g]))} for g in ("men", "women")}
out["score_q"] = [float(score[T].quantile(q)) for q in (0.1, 0.5, 0.9)]
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8")
print(json.dumps(out, indent=1, default=float))

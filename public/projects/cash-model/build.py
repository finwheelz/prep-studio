"""Builds model.xlsx: unit economics and an 18-month cash model for a small rooftop-solar upkeep service.
All inputs are assumptions except the price. Every other cell in the workbook is a live formula.
Run:  pip install openpyxl      then      python build.py
"""
import json, math
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter as L

INPUTS = [  # name, low, base, high, unit, where it comes from
    ("Plan price a year, with GST", 1800, 1800, 1800, "Rs", "Public price list for 4 visits a year, July 2026"), ("GST rate", .18, .18, .18, "", "Rate for this type of service; confirm with an accountant"),
    ("Visits per plan a year", 4, 4, 4, "", "Set by the plan"), ("Visits a crew does in a day", 6, 8, 10, "", "Assumption: ride along with a crew for two days"),
    ("Working days a month", 24, 24, 24, "", "Assumption"), ("Crew cost a month (2 people)", 36000, 34000, 32000, "Rs", "Assumption: check local job ads"),
    ("Travel and water per visit", 70, 55, 45, "Rs", "Assumption: log 20 trips"), ("Cost to win a customer", 500, 350, 250, "Rs", "Assumption: run a small paid test"),
    ("New customers in month 1", 60, 100, 140, "", "Assumption"), ("Monthly growth in new customers", .05, .10, .14, "", "Assumption"),
    ("Renewal after 12 months", .35, .50, .65, "", "Assumption: nothing public for this service"), ("Fixed cost a month", 90000, 90000, 90000, "Rs", "Assumption: one founder's pay, phone, software, small store"),
    ("Kit per crew", 40000, 40000, 40000, "Rs", "Assumption: two dealer quotes"), ("Opening cash", 1500000, 1500000, 1500000, "Rs", "Assumption")]
ROWS = ["New customers", "Renewals", "Plans sold", "Active customers", "Visits due", "Crews needed", "Cash in (net of GST)", "Crew cost", "Travel and water", "Cost to win customers", "Kit for new crews", "Fixed cost", "Net cash", "Closing cash", "Revenue earned", "Profit", "Prepaid, still owed"]
wb = Workbook(); I = wb.active; I.title = "Inputs"; bold, blue, grey = Font(bold=True), Font(color="0000FF"), PatternFill("solid", fgColor="EEEEEE")
I.append(["Input", "Low", "Base", "High", "Unit", "Source or how to check it"])
for r in INPUTS: I.append(list(r))
for c in I[1]: c.font, c.fill = bold, grey
for row in I.iter_rows(min_row=2, min_col=2, max_col=4):
    for c in row: c.font = blue; c.number_format = "0%" if 0 < c.value < 1 else "#,##0"
U = wb.create_sheet("Unit economics"); U.append(["One customer, one year", "Low", "Base", "High"])
i = {n: k + 2 for k, (n, *_) in enumerate(INPUTS)}; ref = lambda name, col: f"Inputs!${col}${i[name]}"
unit = [("Price without GST", "={p}/(1+{g})"), ("Crew cost per visit, fully booked", "={c}/({v}*{d})"), ("Cost of visits", "=({x}3+{t})*{n}"), ("Left after visits", "={x}2-{x}4"), ("Left after winning the customer", "={x}5-{w}"),
        ("Months to earn back the cost of winning", "={w}/({x}5/12)"), ("Left over 3 years, with renewals", "={x}5*(1+{r}+{r}^2)-{w}"), ("Customers needed to cover fixed cost", "={f}*12/{x}5")]
for name, f in unit:
    U.append([name] + [f.format(x=x, p=ref(INPUTS[0][0], x), g=ref("GST rate", x), c=ref("Crew cost a month (2 people)", x), v=ref("Visits a crew does in a day", x), d=ref("Working days a month", x), t=ref("Travel and water per visit", x), n=ref("Visits per plan a year", x), w=ref("Cost to win a customer", x), r=ref("Renewal after 12 months", x), f=ref("Fixed cost a month", x)) for x in "BCD"])
for name, x in (("Low", "B"), ("Base", "C"), ("High", "D")):
    s = wb.create_sheet(name); s.append(["Month"] + list(range(1, 19))); R = {n: k + 2 for k, n in enumerate(ROWS)}; q = lambda n: ref(n, x)
    for n in ROWS: s.cell(R[n], 1, n)
    for m in range(1, 19):
        c, p = L(m + 1), L(m); first = m == 1; at = lambda n, col=c: f"{col}{R[n]}"
        f = {"New customers": f"=ROUND({q('New customers in month 1')}*(1+{q('Monthly growth in new customers')})^({c}1-1),0)",
             "Renewals": f"=ROUND({L(m - 11)}{R['Plans sold']}*{q('Renewal after 12 months')},0)" if m > 12 else 0, "Plans sold": f"={at('New customers')}+{at('Renewals')}",
             "Active customers": f"=SUM({L(max(2, m - 10))}{R['Plans sold']}:{at('Plans sold')})", "Visits due": f"={at('Active customers')}*{q('Visits per plan a year')}/12",
             "Crews needed": f"=ROUNDUP({at('Visits due')}/({q('Visits a crew does in a day')}*{q('Working days a month')}),0)", "Cash in (net of GST)": f"={at('Plans sold')}*{q(INPUTS[0][0])}/(1+{q('GST rate')})",
             "Crew cost": f"=-{at('Crews needed')}*{q('Crew cost a month (2 people)')}", "Travel and water": f"=-{at('Visits due')}*{q('Travel and water per visit')}", "Cost to win customers": f"=-{at('New customers')}*{q('Cost to win a customer')}",
             "Kit for new crews": f"=-MAX(0,{at('Crews needed')}-{'0' if first else at('Crews needed', p)})*{q('Kit per crew')}", "Fixed cost": f"=-{q('Fixed cost a month')}", "Net cash": f"=SUM({at('Cash in (net of GST)')}:{at('Fixed cost')})",
             "Closing cash": f"={q('Opening cash') if first else at('Closing cash', p)}+{at('Net cash')}", "Revenue earned": f"={at('Active customers')}*{q(INPUTS[0][0])}/(1+{q('GST rate')})/12",
             "Profit": f"={at('Revenue earned')}+SUM({at('Crew cost')}:{at('Cost to win customers')})+{at('Fixed cost')}",
             "Prepaid, still owed": f"={'0' if first else at('Prepaid, still owed', p)}+{at('Cash in (net of GST)')}-{at('Revenue earned')}"}
        for n, v in f.items(): s.cell(R[n], m + 1, v).number_format = "#,##0"
for s in wb:
    s.column_dimensions["A"].width = 38; s.freeze_panes = "B2"
    for c in s[1]: c.font = bold
    for col in range(2, s.max_column + 1): s.column_dimensions[L(col)].width = 11
I.column_dimensions["F"].width = 60
for row in U.iter_rows(min_row=2, min_col=2):
    for c in row: c.number_format = "#,##0"
wb.save(Path(__file__).with_name("model.xlsx"))

# The same model in plain Python. check.ps1 opens the workbook in Excel and compares every month with this.
def run(k, stop_after=None, months=18, steady=None, **change):     # stop_after: no sales after that month; steady: the same number of new customers every month
    v = {n: r[k] for n, *r in INPUTS}; v.update(change); g = lambda n: v[n]; net = g(INPUTS[0][0]) / (1 + g("GST rate")); sold, rows, cash, crews, owed = [], [], g("Opening cash"), 0, 0.0; rnd = lambda z: math.floor(z + 0.5)
    for m in range(months):
        new = rnd(g("New customers in month 1") * (1 + g("Monthly growth in new customers")) ** m); ren = rnd(sold[m - 12] * g("Renewal after 12 months")) if m >= 12 else 0; new = steady or new; new, ren = (0, 0) if stop_after and m >= stop_after else (new, ren); sold.append(new + ren); act = sum(sold[-12:]); vis = act * g("Visits per plan a year") / 12
        need = math.ceil(vis / (g("Visits a crew does in a day") * g("Working days a month")) - 1e-9); run_cost = need * g("Crew cost a month (2 people)") + vis * g("Travel and water per visit") + new * g("Cost to win a customer") + g("Fixed cost a month")
        nc = sold[-1] * net - run_cost - max(0, need - crews) * g("Kit per crew"); cash += nc; crews = need; owed += sold[-1] * net - act * net / 12; rows.append({"owed": owed, "active": act, "crews": need, "net": nc, "cash": cash, "profit": act * net / 12 - run_cost})
    per = net - (g("Crew cost a month (2 people)") / (g("Visits a crew does in a day") * g("Working days a month")) + g("Travel and water per visit")) * g("Visits per plan a year")
    return {"left_after_visits": per, "left_after_win": per - g("Cost to win a customer"), "customers_needed": g("Fixed cost a month") * 12 / per, "lowest_cash": min(r["cash"] for r in rows), "end_cash": rows[-1]["cash"], "months": rows}
out = {n: run(k) for k, n in enumerate(("low", "base", "high"))}; one = {}
for n, lo, base, hi, *_ in INPUTS:
    if lo != hi: one[n] = [run(1, **{n: lo})["end_cash"], run(1, **{n: hi})["end_cash"]]
over = run(1, stop_after=18, months=30)["months"]; out["if_sales_stop"] = {"first_month_below_zero": next(i + 1 for i, r in enumerate(over) if r["cash"] < 0), "cash_month_30": over[-1]["cash"]}
base = {n: r[1] for n, *r in INPUTS}; price = base[INPUTS[0][0]] / (1 + base["GST rate"]); per_day = base["Visits a crew does in a day"] * base["Working days a month"]; visit = base["Crew cost a month (2 people)"] / per_day + base["Travel and water per visit"]
out["cost_of_owed_visits"] = out["base"]["months"][17]["owed"] / (price / base["Visits per plan a year"]) * visit
def month(n): v = n * base["Visits per plan a year"] / 12; return n * price / 12 - math.ceil(v / per_day - 1e-9) * base["Crew cost a month (2 people)"] - v * base["Travel and water per visit"] - base["Fixed cost a month"]   # a month with whole crews and no new customers
out["whole_crews"] = {"first": next(n for n in range(1, 9999) if month(n) >= 0), "always_from": max(n for n in range(1, 9999) if month(n) < 0) + 1}
trial = run(1, months=3, steady=33)["months"]; got = 99 * price; out["trial"] = {"customers": 99, "paid_out": got - sum(r["net"] for r in trial), "prepaid": got}
out["price_without_gst_in_it"] = {k: run(1, **{"GST rate": 0})[k] for k in ("left_after_visits", "customers_needed", "end_cash")}
out["one_at_a_time"] = one; out["price_test"] = {str(p): {k: run(1, **{INPUTS[0][0]: p})[k] for k in ("left_after_visits", "customers_needed", "end_cash", "lowest_cash")} for p in (1500, 1800, 2400, 3000)}
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
for k in ("low", "base", "high"): print(k, {a: round(b) for a, b in out[k].items() if a != "months"}, [round(r["cash"] / 1e5, 1) for r in out[k]["months"]], out[k]["months"][-1])
print(one, out["price_test"])

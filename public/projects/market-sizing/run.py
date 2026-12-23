"""How big is paid upkeep for home rooftop solar in India?
Every input has a source or is marked as an assumption. Run:  pip install numpy      then      python run.py
"""
import json
from pathlib import Path
import numpy as np
CR = 1e7; out = {}

# 1. Inputs --------------------------------------------------------------------------------
systems = 4_194_051                    # home systems installed under PM Surya Ghar by 5 August 2026 (Ministry figures in the Rajya Sabha)
homes_covered = 5_043_893              # homes served by them, same date: some systems are shared
size = 14_894.95e3 / systems           # kW per system: 14,894.95 MW installed by the same date
price_visit = 550                      # Rs per visit for 3.25 to 6.60 kW, which holds the average system: Rs 2,200 for 4 visits a year (SolarSquare price list, July 2026)
low_mid_high = {                       # ASSUMPTIONS: low, middle, high
    "pays": (0.02, 0.06, 0.12),        # share of homes that pay today. CEEW: awareness is low, and cleaning is usually left to the owner
    "visits": (2, 4, 8), "price": (450, 550, 650)   # 450 is the list price for a system up to 3.25 kW; 650 is a guess
   }
out["inputs"] = {"systems": systems, "size_kw": size, "price_visit": price_visit, "ranges": low_mid_high}

# 2. Bottom-up: homes x share that pays x visits a year x price ----------------------------------
mid = {k: v[1] for k, v in low_mid_high.items()}; value = lambda pays, visits, price: systems * pays * visits * price / CR
out["base_crore"] = value(**mid)
out["tornado"] = {k: [value(**{**mid, k: v[0]}), value(**{**mid, k: v[2]})] for k, v in low_mid_high.items()}
r = np.random.default_rng(0); draw = lambda t: r.triangular(*t, 100_000); sim = value(draw(low_mid_high["pays"]), draw(low_mid_high["visits"]), draw(low_mid_high["price"]))
out["range_80"] = [float(np.quantile(sim, q)) for q in (0.1, 0.5, 0.9)]
out["ceiling_crore"] = value(1, 4, price_visit)     # if every home paid for four visits

# 3. A second route that shares no input with the first except the homes: what is clean glass worth to an owner? --------
units_kw, tariff = 1200, 6.0           # 100 units per kW per month (government's figure for the scheme: about 300 a month from 3 kW); Rs per unit is an ASSUMPTION
worth = lambda saved: size * units_kw * saved * tariff   # Rs a year for one system, if visits save this share of output
out["worth_per_system"] = {f"{int(s*100)}% saved": worth(s) for s in (0.03, 0.05, 0.08, 0.12)}; year = 4 * price_visit; out["price_per_year"] = year; out["saving_needed"] = year / (size * units_kw * tariff)
out["value_at_stake_crore"] = {f"{int(s*100)}%": systems * worth(s) / CR for s in (0.03, 0.05, 0.08)}

# 4. Reconcile with a published figure: CEEW (June 2026) puts cleaning at Rs 1,900 crore a year -----------------
start = 10e6 * 150 * 12 / CR; steps = [("CEEW's method: 10 GW, Rs 150 per kW, monthly, everyone pays", start)]
a = systems * size * 150 * 12 / CR; b = a * 4 / 12; c = systems * 4 * price_visit / CR; d = c * mid["pays"]
out["ceew_crore"] = 1900; steps += [("Use installed systems at their average size", a), ("4 visits a year, not 12", b), ("Price per visit from a price list", c), ("Only homes that pay today", d)]; out["bridge"] = [[n, float(v)] for n, v in steps]

# 5. What would make it big? The scheme aims at one crore homes; the paying shares are ASSUMPTIONS ----------------
target = 10_000_000; later = target * systems / homes_covered; out["homes_per_system"] = homes_covered / systems; out["later"] = {"homes": target, "systems": later, "crore": {f"{int(p*100)}% pay": later * p * 4 * price_visit / CR for p in (0.06, 0.15, 0.25)}}
out["base_without_gst"] = out["base_crore"] / 1.18                      # what sellers keep if the list price includes 18% GST
gj_mh_up = (755_882 + 679_303 + 684_592) / 3_938_805   # Gujarat, Maharashtra, Uttar Pradesh on 20 July 2026 (Lok Sabha question 525)
out["top3_share"] = gj_mh_up
Path(__file__).with_name("results.json").write_text(json.dumps(out, indent=1, default=float) + "\n", encoding="utf-8"); print(json.dumps(out, default=float))

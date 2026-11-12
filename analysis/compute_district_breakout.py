#!/usr/bin/env python3
"""Large-project (10+ unit) permitted units per year, inside vs outside MIN, split by council district (3 and 7).

Same universe, period definitions and units as the headline production figures in
src/data/min-stats.ts (pre = Jan 2019-Jul 17 2022, 3.54 yr; post = Jul 18 2022-Dec 2025, 3.45 yr).
Output: src/data/generated/district-breakout.json
"""
import csv, json, os, collections

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "data", "min_permits_enriched_2025.csv")
OUT = os.path.join(HERE, "..", "src", "data", "generated", "district-breakout.json")
PRE_Y, POST_Y = 3.54, 3.45

units = collections.defaultdict(float)
units_x = collections.defaultdict(float)   # excludes the Q4 2021 - Q1 2022 pre-MIN entitlement rush
projects = collections.defaultdict(int)
for r in csv.DictReader(open(SRC)):
    if r["is_large"] != "True" or r["has_units"] != "True":
        continue
    try:
        u = float(r["numberofunits"])
    except ValueError:
        u = 0.0
    k = (r["council_district"], "inside" if r["in_min"] == "Y" else "outside", r["period"])
    units[k] += u
    projects[k] += 1
    if not (r["period"] == "pre" and r["quarter"] in ("2021Q4", "2022Q1")):
        units_x[k] += u

out = {"preYears": PRE_Y, "postYears": POST_Y, "districts": {}}
for d in ("3", "7"):
    out["districts"][d] = {}
    for area in ("inside", "outside"):
        pre_rate = units[(d, area, "pre")] / PRE_Y
        post_rate = units[(d, area, "post")] / POST_Y
        out["districts"][d][area] = {
            "preRate": round(pre_rate), "postRate": round(post_rate),
            "changePct": round(100 * (post_rate / pre_rate - 1), 1),
            "changePctExRush": round(100 * ((units_x[(d, area, "post")] / POST_Y) / (units_x[(d, area, "pre")] / (PRE_Y - 0.5)) - 1), 1),
            "preProjects": projects[(d, area, "pre")], "postProjects": projects[(d, area, "post")],
        }
json.dump(out, open(OUT, "w"), indent=2)
print(json.dumps(out, indent=2))

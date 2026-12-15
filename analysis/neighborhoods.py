"""Where MIN bites: projects and homes in zoning permits for 10+ home projects inside today's MIN boundary, by the
City's neighborhood map, four years before MIN (July 18, 2016 to July 17, 2020) against four years under it (July 18,
2022 to July 17, 2026), with the subsidy gap for a new 2-bedroom in each neighborhood.

These are plain counts. Most neighborhoods have too few projects for a range; District 3 carries the formal test
(zoning_filings.py). The neighborhood map is the City's (OpenDataPhilly, 159 neighborhoods), not one drawn for this.

Subsidy gap: new-building 2-bedroom rent in the neighborhood's ZIP (min-calculator.json, from Zillow's ZORI) minus
MIN's 40% AMI rent net of the utility allowance. A neighborhood takes the ZIP that covers most of its area inside MIN.

Inputs: data/zoning_filings_cohort.csv, data/phila_neighborhoods.geojson, data/phila_zipcodes.geojson,
data/min_boundary_post230007.geojson, ../src/data/generated/min-calculator.json
Output: neighborhoods.json, ../src/data/generated/min-neighborhoods.json
"""
import json
from pathlib import Path

import pandas as pd
from shapely.geometry import Point, shape
from shapely.prepared import prep

HERE = Path(__file__).parent
DATA = HERE / "data"
SITE = HERE.parent / "src" / "data" / "generated"
B0, B1, P0, P1 = (pd.Timestamp(x, tz="UTC") for x in ("2016-07-18", "2020-07-18", "2022-07-18", "2026-07-18"))
SHOW_MIN_BEFORE = 4  # neighborhoods with at least this many projects before MIN get a row in the chart


def polys(name, key):
    return [(str(f["properties"][key]), shape(f["geometry"]).buffer(0)) for f in json.load(open(DATA / name))["features"]]


def main():
    minb = shape(json.load(open(DATA / "min_boundary_post230007.geojson"))["features"][0]["geometry"]).buffer(0)
    hoods = polys("phila_neighborhoods.geojson", "MAPNAME")
    zips = polys("phila_zipcodes.geojson", "code")
    calc = json.load(open(SITE / "min-calculator.json"))
    afford2 = round(calc["cityGross40"]["two_br"] * (1 - calc["utilityAllowance"]))
    rent2 = calc["newBuildingRent"]["two_br"]
    zori = {z["zip"]: z["zori"] for z in calc["zips"]}

    c = pd.read_csv(DATA / "zoning_filings_cohort.csv", parse_dates=["zp_date"])
    c = c[c.in_min_current].copy()
    pp = [(n, prep(g)) for n, g in hoods]
    c["hood"] = [next((n for n, g in pp if g.contains(Point(x, y))), None) for x, y in zip(c.lng, c.lat)]
    c["per"] = None
    c.loc[(c.zp_date >= B0) & (c.zp_date < B1), "per"] = "before"
    c.loc[(c.zp_date >= P0) & (c.zp_date < P1), "per"] = "under"
    c = c[c.per.notna()]

    # Comparison areas' change, for a reference mark (same periods, same band as the main test)
    res = json.load(open(HERE / "zoning_filings_results.json"))
    main_row = res["rows"][0]

    rows = []
    for name, g in hoods:
        part = g.intersection(minb)
        sub = c[c.hood == name]
        if part.area / g.area < 0.02 and sub.empty:
            continue
        b, u = sub[sub.per == "before"], sub[sub.per == "under"]
        if len(b) + len(u) == 0:
            continue
        zarea = sorted(((z, part.intersection(zg).area) for z, zg in zips), key=lambda t: -t[1])
        zp = next((z for z, a in zarea if z in rent2), None)
        ztot = sum(a for _, a in zarea) or 1
        zshare = round(dict(zarea).get(zp, 0) / ztot, 2) if zp else None
        rows.append({"name": name, "projectsBefore": int(len(b)), "projectsUnder": int(len(u)),
                     "homesBefore": int(b.units.sum()), "homesUnder": int(u.units.sum()),
                     "zip": zp, "zipShare": zshare, "zori": zori.get(zp), "rent2": rent2.get(zp),
                     "gap2": (rent2[zp] - afford2) if zp else None,
                     "shareInMin": round(part.area / g.area, 2)})
    rows.sort(key=lambda r: -r["homesBefore"])
    out = {"periods": {"before": "July 18, 2016 to July 17, 2020", "under": "July 18, 2022 to July 17, 2026"},
           "afford2": afford2, "showMinBefore": SHOW_MIN_BEFORE,
           "method": {"cityGross40_2br": calc["cityGross40"]["two_br"], "utilityAllowance": calc["utilityAllowance"],
                      "factor2br": calc["newBuildingFactor"]["two_br"], "zoriMonth": calc["zoriMonth"],
                      "sources": calc["sources"]},
           "comparison": {"projectsChg": main_row["projects"]["control_chg_pct"],
                          "homesChg": main_row["homes"]["control_chg_pct"]},
           "rows": rows}
    (HERE / "neighborhoods.json").write_text(json.dumps(out, indent=1))
    (SITE / "min-neighborhoods.json").write_text(json.dumps(out, indent=1))
    for r in rows:
        print(f"{r['name']:28s} {r['projectsBefore']:3d} -> {r['projectsUnder']:3d}   {r['homesBefore']:5d} -> {r['homesUnder']:5d}"
              f"   ZIP {r['zip']} gap ${r['gap2']}")
    print("comparison change:", out["comparison"])


if __name__ == "__main__":
    main()

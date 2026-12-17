"""Map data for the MIN story map (public/story/).

Reads the same files the main site uses, so the story map and the site cite one set of numbers:
  analysis/data/project_starts_cohort.csv   project starts (project_starts.py)
  src/data/generated/min-evidence.json      comparison results (zoning_filings.py, project_starts.py)
  src/data/generated/min-map.json           overlay stages and projects since July 2022 (build_map_data.py)
  src/data/generated/min-calculator.json    rents and affordable limits (build_calculator_data.py)
  analysis/data/min_buildings_completed.csv 10+ home buildings finished inside MIN since July 2022
                                            (build_building_inventory.py)
  analysis/data/*.geojson                   council districts, University City District, Center City

Writes public/story/data.js (window.MIN). Run from the repo root:
  python3 analysis/build_story_data.py
"""

import json
import re
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "analysis" / "data"
GEN = ROOT / "src" / "data" / "generated"
OUT = ROOT / "public" / "story" / "data.js"

BASE0, RUSH0 = pd.Timestamp("2016-07-18"), pd.Timestamp("2020-07-18")
MIN, B230007, END = pd.Timestamp("2022-07-18"), pd.Timestamp("2023-04-25"), pd.Timestamp("2026-07-18")

# The four completed MIN developments in the City's 2025 Mixed Income Housing Program Report
# (src/data/min-stats.ts, MIN_PIPELINE.delivered). Coordinates come from min-map.json.
# "aff" is every affordable unit in the building. Two buildings also used the voluntary bonus,
# and the report does not split their units by program, so the four add to 24; MIN's own is 19.
DELIVERED = [
    ("1615 Foulkrod St", "1615 Foulkrod St", 23, 5, "2024-08-23", "MIN"),
    ("1611 Foulkrod St", "1611-13 Foulkrod St", 11, 3, "2025-02-20", "MIN"),
    ("300-10 W Norris St", "300 W Norris St", 33, 10, "2025-05-02", "MIN and voluntary bonus"),
    ("2520 N Front St", "2520 N Front St", 18, 6, "2025", "MIN and voluntary bonus"),
]


# Inventory category -> story map group. MIN-unit buildings and the one other building filed under MIN
# share a group; 4902-06 Chestnut, a change of use the City says MIN does not cover, has its own.
BUILT_GROUP = {
    "Filed before MIN": "before",
    "Filed before MIN: voluntary bonus": "bonus",
    "Filed before MIN: subsidized": "subsidy",
    "Exempt: tax-credit housing": "subsidy",
    "MIN units": "under",
    "Filed under MIN: other": "under",
    "Not covered: change of use": "notcovered",
}
BUILT_NOTE = {
    "3750 BROWN ST": "Filed after MIN took effect. All 32 homes low-income, financed with federal housing tax credits",
    "4902-06 CHESTNUT ST": "Conversion to 11 apartments. The City says MIN does not cover it: a change of use adds no floor area",
    "1635 N 5TH ST": "Philadelphia Housing Authority development",
    "3701 BROWN ST": "Filed before MIN; tax-credit housing (PHFA)",
    # Voluntary bonus: how the City's 2023-2025 program reports record each building
    "1900 N FRONT ST": "Filed before MIN; voluntary bonus, 11 affordable homes on site at 50% of area median income",
    "3748 LANCASTER AVE": "Filed before MIN; voluntary bonus, 4 affordable homes on site at 60% of area median income",
    "723 N 35TH ST": "Filed before MIN; voluntary bonus, 2 affordable homes on site at 50% of area median income",
    "3615 CHESTNUT ST": "Filed before MIN; voluntary bonus, paid $6,934,956 to the Housing Trust Fund",
    "3401 HAMILTON ST": "Filed before MIN; voluntary bonus, paid $265,000 to the Housing Trust Fund",
}


def nice(a):
    """1001-07 S 4TH ST -> 1001-07 S 4th St"""
    return re.sub(r"(\d)(St|Nd|Rd|Th)\b", lambda m: m[1] + m[2].lower(), str(a).title())


def r5(x):
    return round(float(x), 5)


def rounded(geom):
    """Round coordinates to 5 decimals (about 1 m) to keep the file small."""
    def walk(c):
        return [walk(x) for x in c] if isinstance(c[0], list) else [r5(c[0]), r5(c[1])]
    return {"type": geom["type"], "coordinates": walk(geom["coordinates"])}


def fc(features):
    return {"type": "FeatureCollection", "features": features}


def main():
    ev = json.loads((GEN / "min-evidence.json").read_text())
    mp = json.loads((GEN / "min-map.json").read_text())
    calc = json.loads((GEN / "min-calculator.json").read_text())

    # --- project starts, grouped exactly as project_starts.py main() does
    d = pd.read_csv(DATA / "project_starts_cohort.csv", parse_dates=["start"])
    d = d[d.tract_ppsf.notna()].copy()
    d["in_min"] = np.where(d.start >= B230007, d.in_min_current, d.in_min_original)
    d["period"] = None
    d.loc[(d.start >= BASE0) & (d.start < RUSH0), "period"] = "before"
    d.loc[(d.start >= MIN) & (d.start < END), "period"] = "under"
    v = d[d.in_min].tract_ppsf
    lo, hi = v.quantile(0.05), v.quantile(0.95)
    d["grp"] = "other"
    d.loc[~d.in_min_current & d.tract_ppsf.between(lo, hi), "grp"] = "comparable"
    d.loc[d.in_min, "grp"] = "min"
    s = d[d.period.notna() & d.grp.isin(["min", "comparable"])]

    # Check against the published results before writing anything
    n = s.groupby(["grp", "period"]).size()
    m = ev["main"]["projects"]
    for (g, p), key in [(("min", "before"), "insideBase"), (("min", "under"), "insidePost"),
                        (("comparable", "before"), "controlBase"), (("comparable", "under"), "controlPost")]:
        assert abs(n[(g, p)] / 4 - m[key]) <= 0.051, (g, p, n[(g, p)], m[key])

    projects = fc([{
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [r5(r.lng), r5(r.lat)]},
        "properties": {"g": r.grp, "p": r.period, "u": int(r.units), "a": nice(r.address),
                       "y": int(r.start.year), "uc": bool(r.in_ucd and r.in_min_current),
                       "cc": bool(r.in_cc_core)},
    } for r in s.itertuples()])

    # Center City core comparison projects (outside MIN, any price band) for the University City step
    cc = d[d.period.notna() & d.in_cc_core & ~d.in_min_current]
    core = fc([{
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [r5(r.lng), r5(r.lat)]},
        "properties": {"g": "core", "p": r.period, "u": int(r.units), "a": nice(r.address), "y": int(r.start.year)},
    } for r in cc.itertuples()])
    uc = ev["ucSize"]
    assert (cc.period == "before").sum() == uc["core"]["before"]["projects"], (cc.period == "before").sum()
    assert (cc.period == "under").sum() == uc["core"]["underMin"]["projects"]
    ucp = s[s.grp.eq("min") & s.in_ucd & s.in_min_current]
    assert (ucp.period == "before").sum() == uc["uc"]["before"]["projects"]
    assert (ucp.period == "under").sum() == uc["uc"]["underMin"]["projects"]

    # --- main measure: projects by zoning permit date, grouped exactly as zoning_filings.py main() does
    z = pd.read_csv(DATA / "zoning_filings_cohort.csv", parse_dates=["zp_date"])
    z = z[z.tract_ppsf.notna()].copy()
    z["zp_date"] = z.zp_date.dt.tz_localize(None) if z.zp_date.dt.tz is not None else z.zp_date
    z["period"] = None
    z.loc[(z.zp_date >= BASE0) & (z.zp_date < RUSH0), "period"] = "before"
    z.loc[(z.zp_date >= MIN) & (z.zp_date < END), "period"] = "under"
    zv = z[z.in_min].tract_ppsf
    z["grp"] = "other"
    z.loc[~z.in_min_current & z.tract_ppsf.between(zv.quantile(0.05), zv.quantile(0.95)), "grp"] = "comparable"
    z.loc[z.in_min, "grp"] = "min"
    zs = z[z.period.notna() & z.grp.isin(["min", "comparable"])]
    zn = zs.groupby(["grp", "period"]).size()
    zm = ev["zoning"]["main"]["projects"]
    for (g, p_), key in [(("min", "before"), "insideBase"), (("min", "under"), "insidePost"),
                         (("comparable", "before"), "controlBase"), (("comparable", "under"), "controlPost")]:
        assert abs(zn[(g, p_)] / 4 - zm[key]) <= 0.051, (g, p_, zn[(g, p_)], zm[key])
    zprojects = fc([{
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [r5(r.lng), r5(r.lat)]},
        "properties": {"g": r.grp, "p": r.period, "u": int(r.units), "a": nice(r.address),
                       "y": int(r.zp_date.year), "uc": bool(r.in_ucd and r.in_min), "cc": bool(r.in_cc_core)},
    } for r in zs.itertuples()])
    zc = z[z.period.notna() & z.in_cc_core & ~z.in_min_current]
    zcore = fc([{
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [r5(r.lng), r5(r.lat)]},
        "properties": {"g": "core", "p": r.period, "u": int(r.units), "a": nice(r.address), "y": int(r.zp_date.year)},
    } for r in zc.itertuples()])
    zucp = z[z.period.notna() & z.in_min & z.in_ucd]
    zuc = {k: {"before": {"projects": int((x.period == "before").sum()), "homes": int(x.units[x.period == "before"].sum())},
               "underMin": {"projects": int((x.period == "under").sum()), "homes": int(x.units[x.period == "under"].sum())}}
           for k, x in (("uc", zucp), ("core", zc))}
    zu = ev["zoning"]["ucVsCore"]["units"]
    assert abs(zuc["uc"]["before"]["homes"] / 4 - zu["insideBase"]) <= 0.51 and abs(zuc["core"]["underMin"]["homes"] / 4 - zu["controlPost"]) <= 0.51

    # --- every 10+ home building finished inside MIN since July 18, 2022
    b = pd.read_csv(DATA / "min_buildings_completed.csv", dtype={"zoning_permit": str}, keep_default_na=False)
    aff = {key.upper(): (a_, prog) for _, key, _, a_, _, prog in DELIVERED}
    aff["300 W NORRIS ST"] = aff.pop("300 W NORRIS ST")
    def built_note(r):
        if r.address in BUILT_NOTE:
            return BUILT_NOTE[r.address]
        if r.category == "MIN units":
            k = next(k for k in aff if k.split()[0].split("-")[0] == r.address.split()[0].split("-")[0])
            n, prog = aff[k]
            return f"{n} affordable homes ({prog}), per the City's 2025 report"
        if r.category == "Filed before MIN: voluntary bonus":
            return "Filed before MIN; used the voluntary bonus"
        return "Filed before MIN"
    built = fc([{
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [r5(r.lng), r5(r.lat)]},
        "properties": {"g": BUILT_GROUP[r.category], "a": nice(r.address), "u": int(r.homes),
                       "y": int(r.completed[:4]), "n": built_note(r)},
    } for r in b.itertuples()])
    bg = pd.Series([f["properties"]["g"] for f in built["features"]])
    bu = pd.Series([f["properties"]["u"] for f in built["features"]])
    builtNums = {g: {"buildings": int((bg == g).sum()), "homes": int(bu[bg == g].sum())} for g in BUILT_GROUP.values()}
    builtNums["all"] = {"buildings": len(b), "homes": int(b.homes.astype(int).sum())}
    assert builtNums["under"]["buildings"] == 4 and builtNums["notcovered"]["buildings"] == 1, builtNums

    # --- overlay as it grew
    overlay = fc([{
        "type": "Feature",
        "geometry": rounded({"type": "MultiPolygon", "coordinates": st["polygons"]}),
        "properties": {"id": st["id"], "label": st["label"], "acres": st["acres"]},
    } for st in mp["stages"]])

    # --- projects with zoning permits since MIN took effect, inside MIN, by status today
    since = fc([{
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [p["lng"], p["lat"]]},
        "properties": {"s": p["stage"], "u": p["units"], "a": p["address"]},
    } for p in mp["projects"] if p["inside"]])

    # When each of those projects filed its zoning application: the permit number dates it. ZP-2022-008600 is about
    # July 18, 2022 (zoning_filings.py, FILED_CUTOFF), the same line the Data page uses.
    permit_of = pd.read_csv(DATA / "zoning_cohort_map.csv")
    permit_of["k"] = permit_of.address.str.title() + "|" + permit_of.lng.round(5).astype(str) + "|" + permit_of.units.astype(int).astype(str)
    permit_of = permit_of.drop_duplicates("k").set_index("k").permitnumber
    since_filed = {"before": 0, "after": 0}
    for q in (q for q in mp["projects"] if q["inside"]):
        yr, seq = map(int, re.match(r"ZP-(\d{4})-(\d{6})", permit_of[f'{q["address"]}|{q["lng"]}|{q["units"]}']).groups())
        since_filed["before" if yr < 2022 or (yr == 2022 and seq < 8600) else "after"] += 1

    by_addr = {p["address"]: p for p in mp["projects"]}
    delivered = fc([{
        "type": "Feature",
        "geometry": {"type": "Point", "coordinates": [by_addr[key]["lng"], by_addr[key]["lat"]]},
        "properties": {"a": name, "u": units, "aff": aff, "co": co, "prog": prog, "n": i + 1},
    } for i, (name, key, units, aff, co, prog) in enumerate(DELIVERED)])
    assert sum(f["properties"]["aff"] for f in delivered["features"]) == 24

    def outline(path, keep=None, prop=None):
        g = json.loads(Path(path).read_text())
        feats = [f for f in g["features"] if keep is None or str(f["properties"].get(prop)) in keep]
        return fc([{"type": "Feature", "geometry": rounded(f["geometry"]),
                    "properties": {k: f["properties"].get(k) for k in ([prop] if prop else [])}} for f in feats])

    cd = json.loads((DATA / "council_districts_2024.geojson").read_text())
    dist_key = next(k for k in cd["features"][0]["properties"] if "dist" in k.lower())
    districts = outline(DATA / "council_districts_2024.geojson", {"3", "7", "3.0", "7.0"}, dist_key)
    for f in districts["features"]:
        f["properties"] = {"d": int(float(f["properties"][dist_key]))}

    # Neighborhoods (City map) for the "Where MIN bites" step: counts and rent gaps from neighborhoods.py,
    # polygons clipped to today's MIN boundary so the shading covers only MIN.
    from shapely.geometry import mapping, shape as _shape
    hoods = json.loads((ROOT / "src" / "data" / "generated" / "min-neighborhoods.json").read_text())
    hrow = {r["name"]: r for r in hoods["rows"]}
    minb = _shape(json.loads((DATA / "min_boundary_post230007.geojson").read_text())["features"][0]["geometry"]).buffer(0)
    # Self-finance line (the dial on the main site): the rent a new unit needs for MIN (20% of homes at 40% of area median
    # income) to pay for itself with no subsidy, as a range across land costs, from min-calculator.json.
    SA = 0.2
    fin = {}
    for bed in ["studio", "one_br", "two_br"]:
        aff = round(calc["cityGross40"][bed] * (1 - calc["utilityAllowance"]))
        need = lambda be: round((be - SA * aff) / (1 - SA))
        low, high = need(calc["breakEven"][bed]["low"]), need(calc["breakEven"][bed]["high"])
        zr = sorted(({"zip": z["zip"], "hood": z["hood"], "rent": calc["newBuildingRent"][bed][z["zip"]]} for z in calc["zips"]),
                    key=lambda q: -q["rent"])
        fin[bed] = {"aff": aff, "low": low, "high": high, "zips": zr,
                    "clear": sum(q["rent"] >= low for q in zr), "nearly": sum(q["rent"] >= high for q in zr)}
    LINE2 = fin["two_br"]["low"]
    hfeat = []
    for f in json.loads((DATA / "phila_neighborhoods.geojson").read_text())["features"]:
        r = hrow.get(f["properties"]["MAPNAME"])
        if not r:
            continue
        g = _shape(f["geometry"]).buffer(0).intersection(minb).simplify(0.0001)
        if g.is_empty:
            continue
        hfeat.append({"type": "Feature", "geometry": rounded(json.loads(json.dumps(mapping(g)))),
                      "properties": {"n": r["name"], "hb": r["homesBefore"], "hu": r["homesUnder"],
                                     "chg": (round(r["homesUnder"] / r["homesBefore"] - 1, 2) if r["homesBefore"] else 1),
                                     "sh": (max(LINE2 - r["rent2"], 0) if r.get("rent2") else None)}})
    rents = list(calc["newBuildingRent"]["two_br"].values())
    avg2 = round(sum(rents) / len(rents))
    subsidy = max(avg2 - round(calc["cityGross40"]["two_br"] * (1 - calc["utilityAllowance"])), 0)
    def gap(bed):
        r = list(calc["newBuildingRent"][bed].values())
        return max(round(sum(r) / len(r)) - round(calc["cityGross40"][bed] * (1 - calc["utilityAllowance"])), 0)
    subsidy_by_bed = {bed: gap(bed) for bed in ["studio", "one_br", "two_br"]}
    calc_small = {k: calc[k] for k in ["newBuildingRent", "cityGross40", "utilityAllowance"]}

    # /TOC stations: homes zoning allows on underused lots within a quarter mile, and how many are inside MIN
    # (Build Philly Now's /TOC analysis; the same figures as src/data/toc-gate.ts).
    ts = (ROOT / "src" / "data" / "toc-gate.ts").read_text()
    tgate = {m.group(1): int(m.group(2).replace("_", "")) for m in re.finditer(r"^\s+(allowed|behind|lotsBehind|overlayParcels|overlayParcelsInMin|allStationsAllowed|allStationsBehind): ([\d_]+),", ts, re.M)}
    trows = {m.group(1): (int(m.group(2)), int(m.group(3))) for m in re.finditer(r'name: "([^"]+)", allowed: (\d+), behind: (\d+)', ts)}
    stn = json.loads((DATA / "toc_stations_mfl.json").read_text())["stations"]
    tocf = fc([{"type": "Feature", "geometry": {"type": "Point", "coordinates": [q["lng"], q["lat"]]},
                "properties": {"n": q["name"], "a": trows[q["name"]][0], "b": trows[q["name"]][1],
                               "sh": round(trows[q["name"]][1] / trows[q["name"]][0], 2)}} for q in stn])
    assert len(tocf["features"]) == 13

    zon = [f for f in since["features"] if f["properties"]["s"] == "zoning"]
    nums = {
        "asOf": ev["asOf"], "pulled": mp["pulled"],
        "main": ev["main"], "d3": ev["district3"], "d7": ev["district7"], "uc": uc,
        "ucVsGreater": ev["ucVsGreater"], "boundary": ev["boundaryTable"],
        "acres2022": mp["stages"][0]["acres"], "acres2023": mp["stages"][1]["acres"],
        "since": {s_: sum(f["properties"]["s"] == s_ for f in since["features"]) for s_ in ["zoning", "building", "complete"]},
        "sinceFiled": since_filed,
        "zoningOnlyHomes": sum(f["properties"]["u"] for f in zon),
        "subsidy2br": subsidy, "subsidyByBed": subsidy_by_bed, "calc": calc_small,
        "built": builtNums,
        "filedBefore": int((b.filed != "after").sum()),
        # City 2025 Mixed Income Housing Program Report, as in src/data/min-stats.ts and mihb-stats.ts
        "minAffordable": 19, "bonusAffordable": 194, "bonusRevenue": "$37.0 million",
        "placebo": ev["placebo2018"], "yearlyShare": ev["yearlyShare"], "parcelOdds": ev["parcelOdds"],
        "ucVsCore": ev["ucVsCore"], "zoning": ev["zoning"], "zuc": zuc,
        "hoods": {k: hoods[k] for k in ("rows", "comparison", "afford2", "showMinBefore", "periods")},
        "fin": fin, "toc": tgate,
    }

    js = "window.MIN=" + json.dumps({
        "nums": nums, "overlay": overlay, "projects": zprojects, "core": zcore, "since": since,
        "delivered": delivered, "districts": districts, "built": built,
        "ucd": outline(DATA / "ucd_boundary.geojson"),
        "ccCore": outline(DATA / "cc_core_boundary.geojson"),
        "labels": mp["labels"],
        "hoods": fc(hfeat),
        "tocStations": tocf,
    }, separators=(",", ":")) + ";\n"
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(js)
    print(f"wrote {OUT.relative_to(ROOT)} ({len(js) / 1024:.0f} KB)")
    print(n.to_string(), "\n", nums["since"], nums["zoningOnlyHomes"], "subsidy", subsidy)


if __name__ == "__main__":
    main()

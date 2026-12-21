"""
Year-by-year pipeline for the home-page map.

Adds to src/data/generated/min-map.json (written by build_map_data.py), without redrawing anything else:
  - each project's completion date (co), from analysis/data/map_co_dates.csv (map_co_dates.py), so the map can show a
    project's status as of each year rather than today's status;
  - cmp: the project is in the comparable areas (outside today's MIN, in a tract inside the price band; see
    comparable_areas.py);
  - comparable: the comparable areas' outline inside the map window;
  - years: for each MIN year (July 18 to July 17) and the months since, inside MIN and in the comparable areas
    citywide: new zoning permits, new building permits, and at the year's end, projects waiting (zoning permit only),
    building (building permit, no certificate of occupancy) and completed since July 2022.
Counts cover projects of 10+ homes that got a zoning permit on or after July 18, 2022, from
analysis/data/zoning_cohort_map.csv (zoning_conversion.py). Run from the repo root after build_map_data.py.
"""
import json
import sys
from pathlib import Path

import pandas as pd
from shapely.geometry import box, shape

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from build_map_data import BBOX, rings  # noqa: E402

GEN = HERE.parent / "src" / "data" / "generated"
MIN_DATE = "2022-07-18"


def windows(pulled):
    ys = [f"{y}-07-18" for y in range(2022, 2027)]
    w = [(f"{a[:4]}–{b[2:4]}", a, b) for a, b in zip(ys, ys[1:])]   # MIN years, July 18 to July 17
    if pulled > ys[-1]:
        w.append((f"Jul–{pd.Timestamp(pulled):%b} {pulled[:4]}", ys[-1], pulled))
    return w


def stats(P, pulled):
    out = []
    for label, a, b in windows(pulled):
        z = [p for p in P if p["zp"] < b]
        has_bp = lambda p: p["bp"] and p["bp"] < b  # noqa: E731
        done = [p for p in z if p["co"] and p["co"] < b]
        building = [p for p in z if has_bp(p) and not (p["co"] and p["co"] < b)]
        h = lambda L: sum(p["units"] for p in L)  # noqa: E731
        nz = [p for p in P if a <= p["zp"] < b]
        nb = [p for p in P if p["bp"] and a <= p["bp"] < b]
        wait = [p for p in z if not has_bp(p)]
        early = [p for p in building if p["zp"] < a]
        out.append({
            "label": label, "start": a, "end": b,
            "newZoning": len(nz), "newZoningHomes": h(nz),
            "newBuilding": len(nb), "newBuildingHomes": h(nb),
            "waiting": len(wait), "waitingHomes": h(wait),
            "building": len(building), "buildingHomes": h(building),
            "buildingEarlier": len(early), "buildingEarlierHomes": h(early),
            "completed": len(done), "completedHomes": h(done),
            "total": len(z), "totalHomes": h(z),
        })
    return out


def main():
    m = json.load(open(GEN / "min-map.json"))
    cmpj = json.load(open(GEN / "min-comparable.json"))
    lo, hi = cmpj["lo"], cmpj["hi"]
    co = pd.read_csv(HERE / "data" / "map_co_dates.csv", dtype={"opa": str}).fillna("")
    co_addr = dict(zip(co.address.str.upper(), co.co_date))
    co_opa = dict(zip(co.opa.str.zfill(9), co.co_date))

    z = pd.read_csv(HERE / "data" / "zoning_cohort_map.csv", parse_dates=["zp_date", "bp_date"], dtype={"opa": str})
    z = z[(z.units >= 10) & (z.zp_date >= pd.Timestamp(MIN_DATE, tz="UTC"))].copy()
    z["zp"] = z.zp_date.dt.date.astype(str)
    z["key"] = z.address.str.upper() + "|" + z.zp
    ppsf = dict(zip(z.key, z.tract_ppsf))

    for p in m["projects"]:
        p["co"] = (co_addr.get(p["address"].upper()) or None) if p["stage"] == "complete" else None
        v = ppsf.get(p["address"].upper() + "|" + p["zp"])
        p["cmp"] = (not p["inside"]) and v is not None and lo <= v <= hi
    missing = [p["address"] for p in m["projects"] if p["stage"] == "complete" and not p["co"]]
    assert not missing, missing

    # A finished building is a MIN project only if the City counts its affordable homes under MIN. The rest were
    # filed before MIN took effect, used the voluntary bonus, or are tax-credit housing.
    inv = pd.read_csv(HERE / "data" / "min_buildings_completed.csv", keep_default_na=False)
    min_addr = {a.upper() for a in inv.address[inv.category == "MIN units"]}
    for p in m["projects"]:
        if p["co"] and p["inside"]:
            p["cls"] = "min" if p["address"].upper() in min_addr else "other"

    # comparable areas citywide, same cohort file
    cz = z[(z.in_min_current.astype(str) != "True") & z.tract_ppsf.between(lo, hi)]
    cmp_projects = [{
        "zp": r.zp, "bp": None if pd.isna(r.bp_date) else r.bp_date.date().isoformat(), "units": int(r.units),
        "co": (co_opa.get(str(r.opa).zfill(9)) or None) if bool(r.co) and not pd.isna(r.bp_date) else None,
    } for r in cz.itertuples()]
    pulled = m["pulled"]
    m["years"] = {"inside": stats([p for p in m["projects"] if p["inside"]], pulled),
                  "comparable": stats(cmp_projects, pulled)}
    win = box(*BBOX)
    m["comparable"] = rings(shape(cmpj["geometry"]).intersection(win), 0.0002)
    json.dump(m, open(GEN / "min-map.json", "w"), separators=(",", ":"))
    for k, v in m["years"].items():
        print(k)
        for r in v:
            print(" ", r)


if __name__ == "__main__":
    main()

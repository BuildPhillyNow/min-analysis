"""Every building with 10+ new homes completed inside MIN since it took effect, and why each
does or does not include MIN affordable units.

Universe  City building permits (Building / Residential Building) for 10 or more dwelling units,
          inside the current MIN boundary, with a certificate of occupancy (or, for alterations
          without one, a completion date) on or after July 18, 2022. Repeat permits for one
          building (shell then fit-out) are merged; two full permits at one address are two
          buildings or phases and their homes are added.
Excluded  Permits that create no new homes: make-safe repairs and interior or roof work on
          existing apartment buildings (listed in RENOVATIONS, each read from its permit scope).
Filing    MIN applies to projects whose zoning application was filed after July 18, 2022
          (City 2024 Mixed Income Housing Program Report; METHODOLOGY.md). Open data has no
          application date, so filing is estimated from the zoning permit number, which is
          assigned at filing: ZP-2021 and earlier and the pre-2020 numeric series were filed
          before MIN; ZP-2023 and later after; for ZP-2022, permits numbered below 8,000 were
          being issued by early July 2022, so they were filed before MIN, and 9,000 and up after.
          Where no development zoning permit is on the parcel, a 2020 or 2021 building permit
          number means zoning was filed before MIN.
Program   MIN units: listed in the City's 2025 Mixed Income Housing Program Report (min-stats.ts).
          Voluntary bonus: the zoning or building permit scope says the Mixed Income Housing
          Bonus (14-702(7)) was used; the bonus can be earned with affordable units or a payment.
          Tax credits: listed in PHFA's Low-Income Housing Tax Credit rounds (BPN's PHFA extract).

Writes analysis/data/min_buildings_completed.csv. Run from the repo root:
  python3 analysis/build_building_inventory.py
"""

import csv
import json
import re
import urllib.parse
import urllib.request
from collections import OrderedDict, defaultdict
from pathlib import Path

from shapely.geometry import Point, shape
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "analysis" / "data"
OUT = DATA / "min_buildings_completed.csv"
CARTO = "https://phl.carto.com/api/v2/sql"

# No new homes (scope read by hand, December 2026)
RENOVATIONS = {
    "4726 CHESTNUT ST": "make-safe repairs", "4728 CHESTNUT ST": "make-safe repairs",
    "4624-42 WALNUT ST": "fire-damage repairs", "4600 BALTIMORE AVE": "make-safe repairs",
    "4231-41 LOCUST ST": "leasing office and gym in an existing apartment building",
    "2742-70 MASCHER ST": "interior finishes in existing row houses",
    "516-26 S 42ND ST": "exercise room change in an existing apartment building",
    "4701-29 PINE ST": "renovation of existing units", "5001-11 OXFORD AVE": "renovation of existing units",
    "4833 GRISCOM ST": "interior alterations", "4311-15 SPRUCE ST": "storage area",
    "4317-21 SPRUCE ST": "basement gym", "164-76 W ALLEGHENY AVE": "renovation of an existing building",
    "4649 PAUL ST": "renovation of an existing apartment building", "4413-17 WALNUT ST": "roof work",
    "3500-40 POWELTON AVE": "renovation, no change in number of units",
    "4519-45 CHESTNUT ST": "water-damage repairs", "4501 LARCHWOOD AVE": "interior alterations",
    "4524-38 WALNUT ST": "adds six homes to an existing building",
    "179-89 W BERKS ST": "addition with no change in occupancy",
}
# Filing read by hand where the parcel's zoning permit can't be matched or the number is ambiguous
FILED = {"3615 CHESTNUT ST": ("ZP-2022-005023", "before"),      # permit sits on a pre-consolidation parcel
         "1801-03 N HOWARD ST": ("ZP-2022-008232", "before")}  # issued July 15, 2022, so filed earlier
# Filed after MIN but outside it: the City confirmed (2026-12-17) that a change of use with no new floor area is not
# "development", so the building is not a Residential Housing Project.
NOT_COVERED = {"4902-06 CHESTNUT ST"}
MIN_REPORT = {"1615 FOULKROD ST", "1611-13 FOULKROD ST", "300 W NORRIS ST", "2520 N FRONT ST"}
NOTES = {
    "3750 BROWN ST": "Brown Street Apartments, Women's Community Revitalization Project: all 32 homes low-income "
                     "with federal tax credits (PHFA 2022 award), so exempt from MIN",
    "4902-06 CHESTNUT ST": "Conversion to 11 apartments (zoning permit ZP-2023-009719, filed 2023). The City says it is "
                           "not a MIN project: a change of use adds no floor area, so it is not \"development\"",
    "3615 CHESTNUT ST": "Zoning filed about May 2022 (ZP-2022-005023) using the voluntary bonus, low-income option",
    "1801-03 N HOWARD ST": "Conversion; zoning permit issued July 15, 2022, three days before MIN took effect",
    "2214 N FRONT ST": "Development zoning permit ZP-2022-004268 filed about April 2022",
    "1635 N 5TH ST": "Philadelphia Housing Authority development corporation (PHADC)",
}


def q(sql):
    url = CARTO + "?q=" + urllib.parse.quote(sql)
    with urllib.request.urlopen(url, timeout=300) as r:
        return json.load(r)["rows"]


def filed(pn):
    m = re.match(r"ZP-(\d{4})-(\d+)", pn or "")
    if not m:
        return "before"
    y, n = int(m[1]), int(m[2])
    if y != 2022:
        return "before" if y < 2022 else "after"
    return "before" if n < 8000 else ("after" if n >= 9000 else "around July 18")


def main():
    mins = unary_union([shape(f["geometry"]) for f in
                        json.loads((DATA / "min_boundary_post230007.geojson").read_text())["features"]])
    rows = q("""select permitnumber,address,opa_account_num,typeofwork,permitissuedate,permitcompleteddate,
        certificateofoccupancydate,numberofunits,opa_owner,council_district,ST_X(the_geom) lng,ST_Y(the_geom) lat
        from permits where permittype in ('Building','Residential Building') and numberofunits>=10
        and typeofwork not ilike '%make safe%'
        and (certificateofoccupancydate>='2022-07-18'
             or (certificateofoccupancydate is null and permitcompleteddate>='2022-07-18' and status='Completed'))""")
    rows = [r for r in rows if r["lng"] and mins.contains(Point(r["lng"], r["lat"]))]

    sites = OrderedDict()
    for r in sorted(rows, key=lambda r: r["permitissuedate"]):
        nc = "New Construction" in r["typeofwork"]
        s = sites.setdefault((r["address"], nc), {
            "address": r["address"], "opa": str(r["opa_account_num"]), "new_construction": nc, "permits": [],
            "homes": 0, "completed": "", "bp_issued": r["permitissuedate"][:10], "lng": round(r["lng"], 5),
            "lat": round(r["lat"], 5), "council_district": r["council_district"], "owner": r["opa_owner"] or ""})
        s["permits"].append(r["permitnumber"])
        if "Shell" not in r["typeofwork"]:
            s["homes"] += int(r["numberofunits"])
        s["completed"] = max(s["completed"], (r["certificateofoccupancydate"] or r["permitcompleteddate"] or "")[:10])
    for s in sites.values():
        s["homes"] = s["homes"] or max(int(r["numberofunits"]) for r in rows if r["address"] == s["address"])

    opas = sorted({s["opa"] for s in sites.values()})
    inlist = ",".join(f"'{o}'" for o in opas)
    zps = defaultdict(list)
    for z in q(f"""select permitnumber,opa_account_num,typeofwork,permitissuedate from permits where permittype='Zoning'
            and opa_account_num in ({inlist}) and permitissuedate>='2016-01-01' order by permitissuedate"""):
        if z["typeofwork"] in ("New construction, addition, GFA change", "Change of Use",
                               "Combined Lot Line Relocation and New Development"):
            zps[z["opa_account_num"]].append(z)
    bonus = {r["opa_account_num"] for r in q(f"""select opa_account_num from permits where opa_account_num in ({inlist})
            and (approvedscopeofwork ilike '%mixed income%' or approvedscopeofwork ilike '%14-702(7)%'
                 or approvedscopeofwork ilike '%14-702 (7)%' or approvedscopeofwork ilike '%low income bonus%')""")}
    phfa = list(csv.DictReader(open(ROOT.parent / "buildphillynow" / "deliverables" / "OPEN_DATA_PUBLIC_REPO_2026-11" /
                                    "housing-pipeline-public" / "code" / "sources" / "phfa_lihtc_philadelphia.csv")))

    out = []
    for s in sites.values():
        if s["address"] in RENOVATIONS:
            continue
        z = [x for x in zps[s["opa"]] if x["permitissuedate"][:10] <= s["bp_issued"]
             and x["permitissuedate"][:4] >= str(int(s["bp_issued"][:4]) - 4)]
        zp = min((x["permitnumber"] for x in z), key=lambda p: (filed(p) != "before", p), default="")
        bp = s["permits"][0]
        m = re.match(r"CP-(\d{4})", bp)
        timing = filed(zp) if zp else ("before" if not m or int(m[1]) <= 2021 else "unknown")
        zp, timing = FILED.get(s["address"], (zp, timing))
        num, street = re.match(r"(\d+)", s["address"])[1], s["address"].split()[-2]
        lihtc = any(num in p["address"].upper() and street in p["address"].upper() for p in phfa) \
            or s["address"] == "3750 BROWN ST"
        if s["address"] in MIN_REPORT:
            cat = "MIN units"
        elif s["address"] in NOT_COVERED:
            cat = "Not covered: change of use"
        elif timing == "after" and lihtc:
            cat = "Exempt: tax-credit housing"
        elif timing == "after":
            cat = "Filed under MIN: other"
        elif s["opa"] in bonus or s["address"] == "3615 CHESTNUT ST":
            cat = "Filed before MIN: voluntary bonus"
        elif lihtc or s["address"] == "1635 N 5TH ST":
            cat = "Filed before MIN: subsidized"
        else:
            cat = "Filed before MIN"
        out.append({**{k: s[k] for k in ("address", "homes", "completed", "new_construction", "council_district",
                                         "owner", "lng", "lat")},
                    "building_permit": bp, "zoning_permit": zp, "filed": timing, "category": cat,
                    "note": NOTES.get(s["address"], "")})
    out.sort(key=lambda r: r["completed"])
    with OUT.open("w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys()))
        w.writeheader()
        w.writerows(out)
    by = defaultdict(lambda: [0, 0])
    for r in out:
        by[r["category"]][0] += 1
        by[r["category"]][1] += r["homes"]
    print(f"wrote {OUT.relative_to(ROOT)}: {len(out)} buildings, {sum(r['homes'] for r in out):,} homes")
    for k, (n, h) in sorted(by.items(), key=lambda x: -x[1][1]):
        print(f"  {k:45s} {n:3d} buildings {h:6,d} homes")
    for r in out:
        if r["category"] in ("MIN units", "Filed under MIN: other", "Exempt: tax-credit housing", "Not covered: change of use") \
                or r["filed"] != "before":
            print("  ", r["completed"], r["address"], r["homes"], r["zoning_permit"], r["filed"], "|", r["category"])


if __name__ == "__main__":
    main()

"""
Did fewer housing projects get zoning permits inside /MIN than in comparable areas?

MIN applies only to zoning applications filed on or after July 18, 2022. A building permit
issued after that date can belong to a project zoned years earlier under the old rules, so
counting projects by zoning permit date isolates the projects MIN actually reached.

Cohort   Zoning permits for new construction or an addition, 2016 on: the City's current
         permit types ('New construction, addition, GFA change'; 'Combined Lot Line
         Relocation and New Development') and, before the March 2020 switch, the legacy
         types (ZP_ZON/USE and ZP_ZONING; NEWCON and ADD). Conversions that need only a
         change-of-use permit are not included.
Projects Repeat zoning permits on the same parcel within 3 years are one project, dated
         by the first. Units: the largest "(N) DWELLING UNITS" count on the project's
         permits; if none is written, BPN's project groupings for the parcel. 10+ homes only.
Periods  Same as the project-starts comparison: baseline Jul 18, 2016 - Jul 17, 2020;
         abatement rush Jul 18, 2020 - Jul 17, 2022; under MIN Jul 18, 2022 - Jul 17, 2026.
         The date is the zoning permit's issue date, which follows the application by
         weeks to months, so a variant drops the first 6 months under MIN.
Areas    Inside: the MIN boundary in force on the permit date (the 2022 boundary before
         Apr 25, 2023). Comparison: outside the current boundary, in tracts whose pre-MIN
         price per square foot is within the 5th-95th percentile of inside tracts.

Writes analysis/data/zoning_filings_cohort.csv and analysis/zoning_filings_results.json.
Run from the repo root:
  uv run --no-project --with shapely --with requests --with pandas --with numpy \
      python analysis/zoning_filings.py [--refresh]
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from shapely.geometry import Point, shape
from shapely.prepared import prep

from ais import fill_tracts
from zoning_conversion import carto, parse_units

HERE = Path(__file__).parent
DATA = HERE / "data"
OUT = DATA / "zoning_filings_cohort.csv"
B0, R0, MIN, END = (pd.Timestamp(x, tz="UTC") for x in ("2016-07-18", "2020-07-18", "2022-07-18", "2026-07-18"))
B230007 = pd.Timestamp("2023-04-25", tz="UTC")
YEARS = {"baseline": 4.0, "rush": 2.0, "post": 4.0}
RNG = np.random.default_rng(20261215)


def pull():
    rows = []
    for y in range(2016, pd.Timestamp.now().year + 1):
        rows.append(carto(f"""
          SELECT p.permitnumber, p.address, p.opa_account_num, p.permitissuedate, p.permittype, p.typeofwork,
                 p.approvedscopeofwork, ST_X(p.the_geom) AS lng, ST_Y(p.the_geom) AS lat, o.census_tract
          FROM permits p LEFT JOIN opa_properties_public o ON o.parcel_number = p.opa_account_num
          WHERE ((p.permittype = 'Zoning' AND p.typeofwork IN ('New construction, addition, GFA change',
                                                             'Combined Lot Line Relocation and New Development'))
              OR (p.permittype IN ('ZP_ZON/USE', 'ZP_ZONING') AND p.typeofwork IN ('NEWCON', 'ADD')))
            AND p.permitissuedate >= '{y}-01-01' AND p.permitissuedate < '{y + 1}-01-01'"""))
    return pd.concat(rows, ignore_index=True)


def geom(name):
    return shape(json.load(open(DATA / name))["features"][0]["geometry"]).buffer(0)


def build(refresh=False):
    if OUT.exists() and not refresh:
        return pd.read_csv(OUT, parse_dates=["zp_date"])
    z = pull()
    z["zp_date"] = pd.to_datetime(z.permitissuedate, utc=True)
    z = z[z.lng.notna() & z.opa_account_num.notna()].copy()
    z["opa"] = z.opa_account_num.astype(str).str.split(".").str[0].str.zfill(9)
    z["text_units"] = z.approvedscopeofwork.map(parse_units)
    z = z.sort_values(["opa", "zp_date"])
    gap = z.groupby("opa").zp_date.diff().dt.days
    z["_p"] = (gap.isna() | (gap > 3 * 365.25)).cumsum()
    g = z.groupby("_p")
    d = g.head(1).set_index("_p").copy()
    d["text_units"] = g.text_units.max()
    d["permits"] = g.size()
    d = d.reset_index(drop=True)

    b = pd.read_csv(DATA / "bpn_parcel_project.csv", usecols=["opa_number", "max_unit_count", "category", "track"],
                    low_memory=False)
    b = b[(b.category == "development") & b.track.isin(["housing", "mixed_use"])]
    b["opa"] = b.opa_number.astype(str).str.zfill(9)
    d = d.merge(b.groupby("opa").max_unit_count.max().rename("bpn_units"), on="opa", how="left")
    d["units"] = d.text_units.where(d.text_units.notna(), d.bpn_units)
    d["units_source"] = np.where(d.text_units.notna(), "zoning text", np.where(d.bpn_units.notna(), "bpn", "unknown"))
    d = d[d.units >= 10].copy()

    d = fill_tracts(d)
    t = pd.read_csv(DATA / "tract_prices_pre_min.csv").rename(columns={"ppsf": "tract_ppsf"})
    t["census_tract"] = pd.to_numeric(t.census_tract, errors="coerce")
    d = d.merge(t[["census_tract", "tract_ppsf"]], on="census_tract", how="left")

    orig, cur = prep(geom("min_boundary_2022_original.geojson")), prep(geom("min_boundary_post230007.geojson"))
    ucd, core = prep(geom("ucd_boundary.geojson")), prep(geom("cc_core_boundary.geojson"))
    districts = [(int(f["properties"]["district"]), prep(shape(f["geometry"]).buffer(0)))
                 for f in json.load(open(DATA / "council_districts_2024.geojson"))["features"]]
    pts = [Point(x, y) for x, y in zip(d.lng, d.lat)]
    d["in_min_current"] = [cur.contains(p) for p in pts]
    d["in_min_original"] = [orig.contains(p) for p in pts]
    d["in_min"] = [(cur if dt >= B230007 else orig).contains(p) for p, dt in zip(pts, d.zp_date)]
    d["in_ucd"] = [ucd.contains(p) for p in pts]
    d["in_cc_core"] = [core.contains(p) for p in pts]
    d["council_district"] = [next((n for n, g in districts if g.contains(p)), np.nan) for p in pts]
    keep = ["permitnumber", "address", "opa", "zp_date", "permittype", "typeofwork", "permits", "text_units",
            "bpn_units", "units", "units_source", "lng", "lat", "census_tract", "tract_ppsf", "council_district",
            "in_min", "in_min_original", "in_min_current", "in_ucd", "in_cc_core"]
    d[keep].sort_values("zp_date").to_csv(OUT, index=False)
    return pd.read_csv(OUT, parse_dates=["zp_date"])


def period(s, grace=0):
    post0 = MIN + pd.DateOffset(months=grace)
    return np.select([(s >= B0) & (s < R0), (s >= R0) & (s < MIN), (s >= post0) & (s < END)],
                     ["baseline", "rush", "post"], "other")


def rates(df, grace):
    per = period(df.zp_date, grace)
    yrs = dict(YEARS, post=4.0 - grace / 12)
    return {k: ((per == k).sum() / yrs[k], df.units[per == k].sum() / yrs[k]) for k in yrs}


def gap(ins, ctl, grace=0, base="baseline"):
    a, b = rates(ins, grace), rates(ctl, grace)
    out = {}
    for i, k in enumerate(["projects", "homes"]):
        if a[base][i] == 0 or b[base][i] == 0:
            return None
        ic, cc = a["post"][i] / a[base][i] - 1, b["post"][i] / b[base][i] - 1
        out[k] = {"inside_per_yr": [round(a[p][i], 1) for p in YEARS], "control_per_yr": [round(b[p][i], 1) for p in YEARS],
                  "inside_chg_pct": round(ic * 100, 1), "control_chg_pct": round(cc * 100, 1), "gap_pp": round((cc - ic) * 100, 1)}
    return out


def boot(ins, ctl, grace=0, base="baseline", n=3000):
    ig, cg = dict(tuple(ins.groupby("census_tract"))), dict(tuple(ctl.groupby("census_tract")))
    ik, ck = list(ig), list(cg)
    res = {"projects": [], "homes": []}
    for _ in range(n):
        g = gap(pd.concat([ig[k] for k in RNG.choice(ik, len(ik))]), pd.concat([cg[k] for k in RNG.choice(ck, len(ck))]),
                grace, base)
        if g:
            for k in res:
                res[k].append(g[k]["gap_pp"])
    return {k: {"gap_ci95": [round(float(np.percentile(v, q)), 1) for q in (2.5, 97.5)],
                "share_positive": round(float((np.array(v) > 0).mean()), 3)} for k, v in res.items()}


def main():
    d = build("--refresh" in sys.argv)
    d = d[d.tract_ppsf.notna()]
    ins_all, out_all = d[d.in_min], d[~d.in_min_current]
    v = ins_all.tract_ppsf
    band = out_all[out_all.tract_ppsf.between(v.quantile(.05), v.quantile(.95))]
    results = {"rows": [], "yearly": []}

    def run(label, ins, ctl, grace=0, base="baseline"):
        g = gap(ins, ctl, grace, base)
        if not g:
            return
        b = boot(ins, ctl, grace, base)
        row = {"label": label, "n_inside_post": int((period(ins.zp_date, grace) == "post").sum()),
               "n_control_post": int((period(ctl.zp_date, grace) == "post").sum()),
               **{k: {**g[k], **b[k]} for k in g}}
        results["rows"].append(row)
        print(f"\n{label}  (inside projects under MIN: {row['n_inside_post']})")
        for k in g:
            x = row[k]
            print(f"  {k:8s} inside {x['inside_per_yr']} ({x['inside_chg_pct']:+.0f}%)  comparison {x['control_per_yr']}"
                  f" ({x['control_chg_pct']:+.0f}%)  gap {x['gap_pp']:.0f} {x['gap_ci95']} P(>0)={x['share_positive']}")

    print("per year: baseline, rush, under MIN")
    run("all 10+ home projects, comparison 5-95 band", ins_all, band)
    run("drop the first 6 months under MIN", ins_all, band, grace=6)
    run("comparison: all outside MIN", ins_all, out_all)
    # One permit system only: the City's current system started in March 2020, and its permits seldom state a
    # unit count, so units come from BPN's project records far more often after 2020 than before.
    run("current permit system only (2020-22 as the before period)", ins_all, band, base="rush")
    run("District 3 inside MIN", ins_all[ins_all.council_district == 3], band)
    run("District 7 inside MIN", ins_all[ins_all.council_district == 7], band)
    run("University City vs Center City core", ins_all[ins_all.in_ucd], out_all[out_all.in_cc_core])
    run("District 3 outside University City", ins_all[(ins_all.council_district == 3) & ~ins_all.in_ucd], band)

    # Trend check before MIN: change from Jul 2016-Jul 2018 to Jul 2018-Jul 2020.
    m = pd.Timestamp("2018-07-18", tz="UTC")
    def two(df):
        x = df[(df.zp_date >= B0) & (df.zp_date < R0)]
        return int((x.zp_date < m).sum()), int((x.zp_date >= m).sum()), float(x.units[x.zp_date < m].sum()), float(x.units[x.zp_date >= m].sum())
    i, c = two(ins_all), two(band)
    results["placebo_2018"] = {"inside": i, "control": c,
                               "inside_projects_chg": round((i[1] / i[0] - 1) * 100, 1), "control_projects_chg": round((c[1] / c[0] - 1) * 100, 1),
                               "inside_homes_chg": round((i[3] / i[2] - 1) * 100, 1), "control_homes_chg": round((c[3] / c[2] - 1) * 100, 1)}
    print("\ntrend before MIN, 2016-18 -> 2018-20:", results["placebo_2018"])

    print("\nyear to July 17: inside / comparison projects, inside share")
    for y in range(2017, 2027):
        a, b = pd.Timestamp(f"{y}-07-18", tz="UTC"), pd.Timestamp(f"{y - 1}-07-18", tz="UTC")
        ni = int(((ins_all.zp_date >= b) & (ins_all.zp_date < a)).sum())
        nc = int(((band.zp_date >= b) & (band.zp_date < a)).sum())
        results["yearly"].append({"year_to_july": y, "inside": ni, "comparison": nc, "share": round(ni / (ni + nc), 3)})
        print(f"  {y}: {ni:3d} / {nc:3d}  {ni / (ni + nc):.0%}")
    (HERE / "zoning_filings_results.json").write_text(json.dumps(results, indent=1))


if __name__ == "__main__":
    main()

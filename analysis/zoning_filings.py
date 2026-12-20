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
import re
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
# --with-use adds change-of-use permits (conversions of existing buildings with no new floor area):
# the current 'Change of Use' type and the legacy ZP_USE ENTSTR (entire structure) and PARTCH (partial change).
WITH_USE = "--with-use" in sys.argv
if WITH_USE:
    OUT = DATA / "zoning_filings_with_use_cohort.csv"
B0, R0, MIN, END = (pd.Timestamp(x, tz="UTC") for x in ("2016-07-18", "2020-07-18", "2022-07-18", "2026-07-18"))
B230007 = pd.Timestamp("2023-04-25", tz="UTC")
YEARS = {"baseline": 4.0, "rush": 2.0, "post": 4.0}
RNG = np.random.default_rng(20261215)
# Renovations of existing buildings that carry a "new construction" zoning permit but add no homes. Sansom Place West
# (3600-3650 Chestnut St, 443 of its 448 apartments in Penn's renovation) is a lot-line change plus infill.
RENOVATIONS = {"3600 CHESTNUT ST", "3606 CHESTNUT ST"}
FILED_CUTOFF = 8600  # ZP-2022 sequence number filed about July 18, 2022 (8000 and 9000 bracket it)


def pull():
    rows = []
    for y in range(2016, pd.Timestamp.now().year + 1):
        rows.append(carto(f"""
          SELECT p.permitnumber, p.address, p.opa_account_num, p.permitissuedate, p.permittype, p.typeofwork,
                 p.approvedscopeofwork, ST_X(p.the_geom) AS lng, ST_Y(p.the_geom) AS lat, o.census_tract
          FROM permits p LEFT JOIN opa_properties_public o ON o.parcel_number = p.opa_account_num
          WHERE ((p.permittype = 'Zoning' AND p.typeofwork IN ('New construction, addition, GFA change',
                                                             'Combined Lot Line Relocation and New Development'))
              OR (p.permittype IN ('ZP_ZON/USE', 'ZP_ZONING') AND p.typeofwork IN ('NEWCON', 'ADD'))
              {"OR (p.permittype = 'Zoning' AND p.typeofwork = 'Change of Use') OR (p.permittype = 'ZP_USE' AND p.typeofwork IN ('ENTSTR', 'PARTCH'))" if WITH_USE else ""})
            AND p.permitissuedate >= '{y}-01-01' AND p.permitissuedate < '{y + 1}-01-01'"""))
    return pd.concat(rows, ignore_index=True)


# Permits in these work types that are plainly not housing: telecom gear, signs, canopies and the like. They carry no
# unit count of their own and would otherwise borrow one from a housing project on the same parcel.
HARD_JUNK = re.compile(r"antenna|telecom|monopole|\brrus?\b|solar|billboard|\bsigns?\b|signage|cell(ular)? tower", re.I)
SOFT_JUNK = re.compile(r"canopy|canopies|awning|infill|partial demolition|\bshed\b|fence|pergola|carport|cabinet|generator|"
                       r"mechanical equipment|ramp", re.I)
HOUSING = re.compile(r"dwelling|multi-?family|household living|residential|\(?\d+\)?\s+(total\s+|residential\s+)?units\b", re.I)
BUILDING = re.compile(r"erection of (a|an|one|two|three|four|\(?\d)[^.;]{0,40}(structure|building)|new construction|"
                      r"lot (line|adjust)|relocation of lot|subdivision|consolidat", re.I)


# Permits that are part of a project counted under another permit, read by hand from the permit text
SAME_PROJECT = {
    "ZP-2023-004016": "4306 Market St lot adjustment folds 4306 into the 4312 Market St site (ZP-2023-006539)",
}


# Projects zoned under MIN that are not privately financed market-rate development, read by hand
NOT_PRIVATE = {
    "3750 BROWN ST": "tax credits (Women's Community Revitalization Project, Community Justice Land Trust)",
    "4401 HOLDEN ST": "tax credits (PHFA)",
    "5113 FRANKFORD AVE": "Frankford Community Development Corporation (nonprofit); 80 of 132 homes affordable per its building permit; applied for 9% tax credits in 2024",
}


def nc_permits(d):
    """For each project, the City's new-construction building permits on its parcel issued from one year before to five
    years after its zoning permit: their largest unit count (0 if none stated) and whether any text is residential.
    Both NaN where there is no such permit."""
    opas = sorted(o for o in set(d.opa) if o.isdigit())
    rows = []
    for i in range(0, len(opas), 400):
        inlist = ",".join(f"'{o}'" for o in opas[i:i + 400])
        rows.append(carto(f"""
          SELECT lpad(opa_account_num::text, 9, '0') AS opa, permitissuedate, numberofunits, approvedscopeofwork
          FROM permits WHERE opa_account_num IN ({inlist})
            AND ((permittype IN ('Building', 'Residential Building') AND typeofwork = 'New Construction')
              OR permittype = 'BP_NEWCNST')"""))
    bp = pd.concat(rows, ignore_index=True)
    bp["t"] = pd.to_datetime(bp.permitissuedate, utc=True)
    bp["u"] = pd.to_numeric(bp.numberofunits, errors="coerce").fillna(0)
    txt = bp.approvedscopeofwork.fillna("")
    bp["res"] = txt.str.contains(r"(?:" + HOUSING.pattern + r")|group living|living units|apartment|\bR-?2\b|family",
                                 case=False, regex=True)
    bp["nonres"] = txt.str.contains(r"education|assembly|self.storage|storage facility|airport|artist studio|"
                                    r"\bR-?1\b|hotel|warehouse|industrial|office building", case=False, regex=True)
    m = d[["opa", "zp_date"]].reset_index().merge(bp, on="opa")
    m = m[(m.t >= m.zp_date - pd.DateOffset(years=1)) & (m.t <= m.zp_date + pd.DateOffset(years=5))]
    g = m.groupby("index")
    return pd.DataFrame({"units": g.u.max(), "residential": g.res.any(), "nonresidential": g.nonres.any()}).reindex(d.index)


def bp_units(d):
    """Largest unit count on a new-construction or addition building permit for each project's parcel, issued from one
    year before to five years after its zoning permit; NaN where the parcel has no such permit."""
    opas = sorted(o for o in set(d.opa) if o.isdigit())
    rows = []
    for i in range(0, len(opas), 400):
        inlist = ",".join(f"'{o}'" for o in opas[i:i + 400])
        rows.append(carto(f"""
          SELECT lpad(opa_account_num::text, 9, '0') AS opa, permitissuedate, numberofunits FROM permits
          WHERE opa_account_num IN ({inlist}) AND numberofunits IS NOT NULL
            AND ((permittype IN ('Building', 'Residential Building')
                  AND typeofwork IN ('New Construction', 'Addition and/or Alteration'))
              OR (permittype IN ('BP_NEWCNST', 'BP_ADDITON')))"""))
    bp = pd.concat(rows, ignore_index=True)
    bp["t"] = pd.to_datetime(bp.permitissuedate, utc=True)
    m = d[["opa", "zp_date"]].reset_index().merge(bp, on="opa")
    m = m[(m.t >= m.zp_date - pd.DateOffset(years=1)) & (m.t <= m.zp_date + pd.DateOffset(years=5))]
    return m.groupby("index").numberofunits.max().reindex(d.index)


def not_housing(text):
    t = text if isinstance(text, str) else ""
    if HARD_JUNK.search(t):
        return not HOUSING.search(t)
    if SOFT_JUNK.search(t):
        return not (HOUSING.search(t) or BUILDING.search(t))
    return False


def geom(name):
    return shape(json.load(open(DATA / name))["features"][0]["geometry"]).buffer(0)


def build(refresh=False):
    if OUT.exists() and not refresh:
        return pd.read_csv(OUT, parse_dates=["zp_date"])
    z = pull()
    z["zp_date"] = pd.to_datetime(z.permitissuedate, utc=True)
    # A permit filed on a lot the City has since merged or split can lack a parcel account while still carrying a map
    # point. Keep it, keyed by its address, rather than drop it (about 6% of zoning permits).
    lost = int(z.lng.isna().sum())
    print(f"zoning permits pulled: {len(z)}; dropped for no map point: {lost}; no parcel account but kept: {int((z.lng.notna() & z.opa_account_num.isna()).sum())}")
    assert lost <= 0.02 * len(z), "more than 2% of zoning permits have no map point: check the pull before trusting the cohort"
    z = z[z.lng.notna()].copy()
    z["opa"] = z.opa_account_num.astype(str).str.split(".").str[0].str.zfill(9)
    # A permit with no parcel account takes the account of another permit at the same address when there is one (3935
    # Ogden St: the 87-home permit has none, its lot-line permit does), so it can borrow BPN's unit count.
    addr0 = z.address.fillna("").str.upper().str.replace(r"\s+", " ", regex=True).str.strip()
    known = z[z.opa_account_num.notna()].assign(a=addr0).groupby("a").opa.first()
    nopa = z.opa_account_num.isna()
    z.loc[nopa, "opa"] = addr0[nopa].map(known)
    z.loc[nopa & z.opa.isna(), "opa"] = "NOPA:" + z.address.fillna(z.permitnumber).astype(str).str.upper()
    z = z[~z.address.fillna("").str.upper().isin(RENOVATIONS)].copy()
    z = z[~z.approvedscopeofwork.map(not_housing)].copy()
    z["text_units"] = z.approvedscopeofwork.map(parse_units)
    # A parcel can get a new OPA number between permits (2739 N 5th St: 885251905 in 2019, 881000064 in 2020), so
    # repeat permits are matched on the site: the parcel number, or the same street address.
    z["_addr"] = z.address.fillna("").str.upper().str.replace(r"\s+", " ", regex=True).str.strip()
    site = z.groupby("_addr").opa.transform("first").where(z._addr != "", z.opa)
    z["site"] = site.groupby(z.opa).transform("first")
    z = z.sort_values(["site", "zp_date", "permitnumber"], kind="mergesort")
    gap = z.groupby("site").zp_date.diff().dt.days
    z["_p"] = (gap.isna() | (gap > 3 * 365.25)).cumsum()
    g = z.groupby("_p")
    d = g.head(1).set_index("_p").copy()
    d["text_units"] = g.text_units.max()
    d["permits"] = g.size()
    d = d.reset_index(drop=True)

    b = pd.read_csv(DATA / "bpn_parcel_project.csv", usecols=["project_id", "opa_number", "max_unit_count", "category",
                    "track", "first_event_date", "last_event_date"], low_memory=False)
    b = b[(b.category == "development") & b.track.isin(["housing", "mixed_use"]) & b.max_unit_count.notna()].copy()
    b["span_yrs"] = (pd.to_datetime(b.last_event_date, utc=True, errors="coerce")
                     - pd.to_datetime(b.first_event_date, utc=True, errors="coerce")).dt.days / 365.25
    b["opa"] = b.opa_number.astype(str).str.zfill(9)
    b["f"] = pd.to_datetime(b.first_event_date, utc=True, errors="coerce") - pd.DateOffset(years=1)
    b["l"] = pd.to_datetime(b.last_event_date, utc=True, errors="coerce") + pd.DateOffset(years=1)
    # Borrow a BPN unit count only from a project on the parcel that was active within a year of the zoning permit
    m = d[["opa", "zp_date"]].reset_index().merge(b[["opa", "project_id", "max_unit_count", "f", "l", "span_yrs"]], on="opa")
    m = m[(m.zp_date >= m.f) & (m.zp_date <= m.l)].sort_values("max_unit_count", ascending=False).drop_duplicates("index")
    d["bpn_units"] = m.set_index("index").max_unit_count
    d["bpn_project"] = m.set_index("index").project_id
    d["bpn_span_yrs"] = m.set_index("index").span_yrs
    # A borrowed count can belong to another project on the parcel (3300 Chestnut St: BPN's 2007-2025 record has 98
    # homes; the 2024 zoning permit there is for a Penn performing arts center). Check it against the City's own
    # building permits: if the parcel got a new-construction permit from one year before to five years after the
    # zoning permit for a plainly non-residential use (a school, an airport building, self-storage, a hotel), and none
    # of those permits is residential or has 10+ units, the borrowed count is dropped.
    nc = nc_permits(d)
    d["nc_units"] = nc.units
    veto = (d.text_units.isna() & (nc.units < 10) & nc.nonresidential.eq(True) & nc.residential.ne(True))
    d["units"] = d.text_units.where(d.text_units.notna(), d.bpn_units.where(~veto))
    d["units_source"] = np.select([d.text_units.notna(), d.units.notna()], ["zoning text", "bpn"], "unknown")
    d[d.text_units.isna() & d.bpn_units.notna() & veto].to_csv(DATA / "zoning_filings_vetoed.csv", index=False)
    d = d[d.units >= 10].copy()
    # MIN covers zoning applications filed on or after July 18, 2022. An extension, renewal or reinstatement of an
    # earlier approval is not a new application (4001 Market St, ZP-2022-008403: "EXTEND PERMIT" for the 2019 approval),
    # so it is merged into the earlier project. A new application for the same site is a new project, under the rules
    # in force when it was filed (4312 Market St: zoned 2018, new design on a consolidated lot filed 2023).
    d = d.sort_values("zp_date")
    ext = d.approvedscopeofwork.fillna("").str.contains(r"\bextend|extension|renew|reinstat", case=False)
    seen = d.bpn_project.notna() & d.duplicated("bpn_project")
    d = d[~(ext & seen)]
    # Read by hand: a lot adjustment filed for the same building as another permit on a neighboring parcel
    d = d[~d.permitnumber.isin(SAME_PROJECT)]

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
            "bpn_units", "bpn_project", "bpn_span_yrs", "nc_units", "units", "units_source", "lng", "lat", "census_tract", "tract_ppsf", "council_district",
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

    # Filing date. The data give the date a zoning permit was issued, not when it was applied for. Permit numbers are
    # assigned in order at application (ZP-YYYY-NNNNNN), and issue dates by number show ZP-2022-0080xx to -0090xx were
    # filed around July 18, 2022. Projects issued under MIN but filed before it were zoned under the old rules.
    def filed_before(df, cut=FILED_CUTOFF):
        m = df.permitnumber.str.extract(r"ZP-(\d{4})-(\d{6})").astype(float)
        return (period(df.zp_date) == "post") & ((m[0] < 2022) | ((m[0] == 2022) & (m[1] < cut))).fillna(False)
    fi, fc = filed_before(ins_all), filed_before(band)
    results["filed_before_min"] = {
        "inside": int(fi.sum()), "inside_post": int((period(ins_all.zp_date) == "post").sum()),
        "control": int(fc.sum()), "control_post": int((period(band.zp_date) == "post").sum())}
    print("\nissued under MIN but filed before it:", results["filed_before_min"])
    run("filed under MIN only (permits filed before July 18, 2022 dropped)", ins_all[~fi], band[~fc])
    run("District 3, filed under MIN only", ins_all[~fi & (ins_all.council_district == 3)], band[~fc])

    # Privately financed projects of 10+ homes zoned inside MIN under its rules: zoning permit issued on or after July 18,
    # 2022 (to date, not only to July 2026) and filed after MIN took effect. Financing read by hand from the owner of
    # record and PHFA's 9% tax-credit lists; HUD's database of 4% bond deals has not been checked yet.
    full = build()
    k = full[(full.zp_date >= MIN) & full.in_min].copy()
    m = k.permitnumber.str.extract(r"ZP-(\d{4})-(\d{6})").astype(float)
    k["filed"] = np.select([(m[0] < 2022) | ((m[0] == 2022) & (m[1] < 8000)), (m[0] == 2022) & (m[1] < 9000)],
                           ["before", "around July 18, 2022"], "after")
    k = k[k.filed != "before"]
    k["financing"] = k.address.map(NOT_PRIVATE).fillna("private")
    results["kpi_projects"] = [{"address": a, "permit": p_, "issued": str(t.date()), "homes": int(u), "district": int(c),
                                "filed": f, "financing": fn}
                               for a, p_, t, u, c, f, fn in zip(k.address, k.permitnumber, k.zp_date, k.units,
                                                                k.council_district, k.filed, k.financing)]
    kp = k[k.financing == "private"]
    print(f"\nprivately financed, filed after MIN: {(kp.filed == 'after').sum()} projects, {kp.units[kp.filed == 'after'].sum():.0f} homes;"
          f" filed around July 18, 2022: {(kp.filed != 'after').sum()}")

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
    (HERE / ("zoning_filings_with_use_results.json" if WITH_USE else "zoning_filings_results.json")).write_text(json.dumps(results, indent=1))


if __name__ == "__main__":
    main()

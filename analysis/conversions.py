"""Conversions: existing buildings turned into 10+ homes with a change-of-use zoning permit (no new floor area), inside
MIN and in comparable areas, before and under MIN. Same periods, comparison band and gap test as zoning_filings.py.

A change-of-use permit often states no unit count (the City's current system seldom does), so units are filled from the
City's own records, in order:
  1. the zoning permit's own text;
  2. the largest unit count on a building permit for the parcel (any work type) issued from one year before to five
     years after the zoning permit;
  3. the largest unit count on a rental license for the parcel issued from the zoning permit to five years after.
Whatever is still unknown is written to data/conversions_unknown.csv to be read by hand.

A change-of-use permit on a parcel that also got a new-construction zoning permit within three years is part of a new
building already counted in zoning_filings.py, so it is left out here.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from shapely.geometry import Point, shape
from shapely.prepared import prep

import zoning_filings as zf

HERE = Path(__file__).parent
DATA = HERE / "data"
OUT = DATA / "conversions_cohort.csv"
HAND = DATA / "conversions_hand_read.csv"  # permitnumber, units, note (filled by hand)


def pull():
    rows = []
    for y in range(2016, pd.Timestamp.now().year + 1):
        rows.append(zf.carto(f"""
          SELECT p.permitnumber, p.address, p.opa_account_num, p.permitissuedate, p.permittype, p.typeofwork,
                 p.approvedscopeofwork, ST_X(p.the_geom) AS lng, ST_Y(p.the_geom) AS lat, o.census_tract
          FROM permits p LEFT JOIN opa_properties_public o ON o.parcel_number = p.opa_account_num
          WHERE ((p.permittype = 'Zoning' AND p.typeofwork = 'Change of Use')
              OR (p.permittype = 'ZP_USE' AND p.typeofwork IN ('ENTSTR', 'PARTCH')))
            AND p.permitissuedate >= '{y}-01-01' AND p.permitissuedate < '{y + 1}-01-01'"""))
    return pd.concat(rows, ignore_index=True)


def by_opa(sql_for, opas):
    out = []
    for i in range(0, len(opas), 300):
        inlist = ",".join(f"'{o}'" for o in opas[i:i + 300])
        out.append(zf.carto(sql_for(inlist)))
    return pd.concat(out, ignore_index=True)


def windowed_max(d, other, start_years, end_years):
    other = other.copy()
    other["t"] = pd.to_datetime(other.t, utc=True, errors="coerce")
    other["u"] = pd.to_numeric(other.u, errors="coerce")
    m = d[["opa", "zp_date"]].reset_index().merge(other, on="opa")
    m = m[(m.t >= m.zp_date + pd.DateOffset(years=start_years)) & (m.t <= m.zp_date + pd.DateOffset(years=end_years))]
    return m.groupby("index").u.max().reindex(d.index)


def build(refresh=False):
    if OUT.exists() and not refresh:
        return pd.read_csv(OUT, parse_dates=["zp_date"])
    z = pull()
    z["zp_date"] = pd.to_datetime(z.permitissuedate, utc=True)
    z = zf.fill_location(z)   # permits on lots the City has since merged have no account or point; look them up by address
    z = z[z.lng.notna() & z.opa_account_num.notna()].copy()
    z["opa"] = z.opa_account_num.astype(str).str.split(".").str[0].str.zfill(9)
    txt = z.approvedscopeofwork.fillna("")
    z = z[txt.str.contains(zf.HOUSING.pattern + r"|apartment|rooming|group living", case=False, regex=True)
          & ~z.approvedscopeofwork.map(zf.not_housing)].copy()
    z["text_units"] = z.approvedscopeofwork.map(zf.parse_units)
    # One project per parcel per three years, as for new buildings
    z = z.sort_values(["opa", "zp_date"])
    gapd = z.groupby("opa").zp_date.diff().dt.days
    z["_p"] = (gapd.isna() | (gapd > 3 * 365.25)).cumsum()
    g = z.groupby("_p")
    d = g.head(1).set_index("_p").copy()
    d["text_units"] = g.text_units.max()
    d["permits"] = g.size()
    d = d.reset_index(drop=True)

    # Part of a new building already counted: any new-construction zoning permit on the parcel within three years
    nc = by_opa(lambda inl: f"""SELECT lpad(opa_account_num::text, 9, '0') AS opa, permitissuedate AS t FROM permits
        WHERE opa_account_num IN ({inl}) AND ((permittype = 'Zoning' AND typeofwork IN
          ('New construction, addition, GFA change', 'Combined Lot Line Relocation and New Development'))
          OR (permittype IN ('ZP_ZON/USE', 'ZP_ZONING') AND typeofwork IN ('NEWCON', 'ADD')))""", sorted(set(d.opa)))
    nc["t"] = pd.to_datetime(nc.t, utc=True)
    m = d[["opa", "zp_date"]].reset_index().merge(nc, on="opa")
    near = set(m[(m.t - m.zp_date).abs() <= pd.Timedelta(days=3 * 365)]["index"])
    d["with_new_building"] = d.index.isin(near)
    d = d[~d.with_new_building].copy()

    opas = sorted(set(d.opa))
    bp = by_opa(lambda inl: f"""SELECT lpad(opa_account_num::text, 9, '0') AS opa, permitissuedate AS t,
        numberofunits AS u FROM permits WHERE opa_account_num IN ({inl}) AND numberofunits IS NOT NULL
        AND permittype NOT IN ('Zoning', 'ZP_USE', 'ZP_ZON/USE', 'ZP_ZONING')""", opas)
    lic = by_opa(lambda inl: f"""SELECT lpad(opa_account_num::text, 9, '0') AS opa, initialissuedate AS t,
        numberofunits AS u FROM business_licenses WHERE opa_account_num IN ({inl}) AND licensetype = 'Rental'
        AND numberofunits IS NOT NULL""", opas)
    d["bp_units"] = windowed_max(d, bp, -1, 5)
    d["license_units"] = windowed_max(d, lic, 0, 5)
    hand = pd.read_csv(HAND) if HAND.exists() else pd.DataFrame(columns=["permitnumber", "units", "note"])
    d["hand_units"] = d.permitnumber.map(hand.set_index("permitnumber").units)
    d["units"] = d.text_units.combine_first(d.hand_units).combine_first(d.bp_units).combine_first(d.license_units)
    d["units_source"] = np.select(
        [d.text_units.notna(), d.hand_units.notna(), d.bp_units.notna(), d.license_units.notna()],
        ["zoning text", "hand read", "building permit", "rental license"], "unknown")

    d = zf.fill_tracts(d)
    t = pd.read_csv(DATA / "tract_prices_pre_min.csv").rename(columns={"ppsf": "tract_ppsf"})
    t["census_tract"] = pd.to_numeric(t.census_tract, errors="coerce")
    d = d.merge(t[["census_tract", "tract_ppsf"]], on="census_tract", how="left")
    orig, cur = prep(zf.geom("min_boundary_2022_original.geojson")), prep(zf.geom("min_boundary_post230007.geojson"))
    districts = [(int(f["properties"]["district"]), prep(shape(f["geometry"]).buffer(0)))
                 for f in json.load(open(DATA / "council_districts_2024.geojson"))["features"]]
    pts = [Point(x, y) for x, y in zip(d.lng, d.lat)]
    d["in_min_current"] = [cur.contains(p) for p in pts]
    d["in_min"] = [(cur if dt >= zf.B230007 else orig).contains(p) for p, dt in zip(pts, d.zp_date)]
    d["council_district"] = [next((n for n, g_ in districts if g_.contains(p)), np.nan) for p in pts]
    keep = ["permitnumber", "address", "opa", "zp_date", "permittype", "typeofwork", "permits", "text_units", "hand_units",
            "bp_units", "license_units", "units", "units_source", "lng", "lat", "census_tract", "tract_ppsf",
            "council_district", "in_min", "in_min_current", "approvedscopeofwork"]
    d[keep].sort_values("zp_date").to_csv(OUT, index=False)
    return pd.read_csv(OUT, parse_dates=["zp_date"])


def main():
    d = build("--refresh" in sys.argv)
    nb = pd.read_csv(DATA / "zoning_filings_cohort.csv")  # the new-building comparison band uses the same tract prices
    v = nb[nb.in_min & nb.tract_ppsf.notna()].tract_ppsf
    lo, hi = v.quantile(.05), v.quantile(.95)
    d = d[d.tract_ppsf.notna()]
    scope = d[d.in_min | (~d.in_min_current & d.tract_ppsf.between(lo, hi))]
    per = zf.period(scope.zp_date)
    scope = scope[pd.Series(per, index=scope.index).isin(["baseline", "post"])]
    unknown = scope[scope.units_source == "unknown"]
    unknown[["permitnumber", "address", "zp_date", "in_min", "approvedscopeofwork"]].to_csv(
        DATA / "conversions_unknown.csv", index=False)
    print("change-of-use housing permits in scope:", len(scope), "| unit source:", scope.units_source.value_counts().to_dict())
    print("unknown, to read by hand:", len(unknown), "| inside MIN:", int(unknown.in_min.sum()))

    big = d[d.units >= 10]
    ins, out = big[big.in_min], big[~big.in_min_current]
    band = out[out.tract_ppsf.between(lo, hi)]
    results = {}
    for label, k in [("conversions of 10+ homes", "main")]:
        g = zf.gap(ins, band)
        b = zf.boot(ins, band)
        results[k] = {m: {**g[m], **b[m]} for m in g}
        print(f"\n{label}")
        for m in g:
            x = results[k][m]
            print(f"  {m:8s} inside {x['inside_per_yr']} ({x['inside_chg_pct']:+.0f}%)  comparison {x['control_per_yr']}"
                  f" ({x['control_chg_pct']:+.0f}%)  gap {x['gap_pp']:.0f} {x['gap_ci95']} P(>0)={x['share_positive']}")
    results["unknown"] = {"total": int(len(unknown)), "inside": int(unknown.in_min.sum())}
    (HERE / "conversions_results.json").write_text(json.dumps(results, indent=1, default=float))


if __name__ == "__main__":
    main()

"""
Which parts of the city are the "comparable areas"?

The comparison group in zoning_filings.py is every project of 10+ homes outside today's MIN boundary in a census tract
whose median home sale price per square foot, July 2016 to July 2020 (analysis/data/tract_prices_pre_min.csv), falls
between the 5th and 95th percentile of the tracts where projects inside MIN sit. This script names those tracts, draws
them (outside MIN only), and lists the City neighborhoods they cover, so readers can see the comparison.

Inputs: analysis/data/zoning_filings_cohort.csv, analysis/data/tract_prices_pre_min.csv,
analysis/data/census_tracts_2010.geojson (City of Philadelphia, Census_Tracts_2010, ArcGIS Online),
analysis/data/phila_neighborhoods.geojson, analysis/data/min_boundary_post230007.geojson.
Writes src/data/generated/min-comparable.json and public/data/comparable_tracts.csv. Run from the repo root.
"""
import json
from pathlib import Path

import pandas as pd
from shapely.geometry import mapping, shape
from shapely.ops import unary_union

ROOT = Path(__file__).parent.parent
DATA = ROOT / "analysis" / "data"


def main():
    d = pd.read_csv(DATA / "zoning_filings_cohort.csv")
    d = d[d.tract_ppsf.notna()]
    ins = d[d.in_min.astype(str) == "True"]
    lo, hi = ins.tract_ppsf.quantile(.05), ins.tract_ppsf.quantile(.95)
    t = pd.read_csv(DATA / "tract_prices_pre_min.csv")
    t["census_tract"] = pd.to_numeric(t.census_tract, errors="coerce")
    inband = t[t.ppsf.between(lo, hi)]
    minb = shape(json.load(open(DATA / "min_boundary_post230007.geojson"))["features"][0]["geometry"]).buffer(0)
    hoods = [(f["properties"]["MAPNAME"], shape(f["geometry"]).buffer(0))
             for f in json.load(open(DATA / "phila_neighborhoods.geojson"))["features"]]
    # The price file's tract numbers drop the suffix of split tracts (10 covers 10.01 and 10.02): match on the whole
    # number and draw the parts together.
    parts = {}
    for f in json.load(open(DATA / "census_tracts_2010.geojson"))["features"]:
        n = float(f["properties"]["NAME10"])
        parts.setdefault(float(int(n)), []).append(shape(f["geometry"]).buffer(0))
    tracts = {k: unary_union(v) for k, v in parts.items()}
    rows, geoms = [], []
    for r in inband.itertuples():
        g = tracts.get(r.census_tract)
        if g is None:
            continue
        out = g.difference(minb)
        if out.area < 0.05 * g.area:      # the tract lies inside MIN: no comparison projects can come from it
            continue
        best = max(hoods, key=lambda h: h[1].intersection(out).area)[0]
        rows.append({"tract": f"{r.census_tract:g}", "ppsf_2016_20": round(r.ppsf), "sales": int(r.n), "neighborhood": best})
        geoms.append(out)
    rows.sort(key=lambda x: -x["ppsf_2016_20"])
    pd.DataFrame(rows).to_csv(ROOT / "public" / "data" / "comparable_tracts.csv", index=False)
    union = unary_union(geoms).simplify(0.0003)
    cmp_projects = d[(d.in_min_current.astype(str) != "True") & d.tract_ppsf.between(lo, hi)]
    hood_counts = pd.Series([x["neighborhood"] for x in rows]).value_counts()
    out = {
        "lo": round(lo), "hi": round(hi), "tracts": len(rows),
        "tractsAll": int(len(t)), "projects": int(len(cmp_projects)),
        "neighborhoods": hood_counts.index.tolist(),
        "geometry": json.loads(json.dumps(mapping(union))),
        "city": json.loads(json.dumps(mapping(unary_union(list(tracts.values())).buffer(0.0005).buffer(-0.0005).simplify(0.0005)))),
    }
    def edge(sel):
        names = []
        for r in sel.itertuples():
            g = tracts.get(r.census_tract)
            o = g.difference(minb) if g is not None else None
            if o is not None and o.area >= 0.05 * g.area:
                names.append(max(hoods, key=lambda h: h[1].intersection(o).area)[0])
        return pd.Series(names).value_counts().index.tolist()

    from shapely.geometry import Point
    ph = []
    for r in cmp_projects.itertuples():
        pt = Point(r.lng, r.lat)
        ph.append(next((n for n, g in hoods if g.contains(pt)), "Unknown"))
    pc = pd.Series(ph).value_counts()
    out["projectHoods"] = [{"name": k, "projects": int(v)} for k, v in pc.head(12).items()]

    out["above"] = edge(t[t.ppsf > hi])      # priced above the band: left out
    out["below"] = edge(t[t.ppsf < lo])      # priced below the band: left out
    out["unmatched"] = [f"{x:g}" for x in inband.census_tract if x not in tracts]
    json.dump(out, open(ROOT / "src" / "data" / "generated" / "min-comparable.json", "w"))
    print(f"band ${lo:.0f}-${hi:.0f}/sf; {len(rows)} tracts outside MIN; projects {len(cmp_projects)}")
    print(hood_counts.head(40).to_string())


if __name__ == "__main__":
    main()

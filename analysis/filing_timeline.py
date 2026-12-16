"""
When were MIN-era zoning permits filed? Quarterly zoning permits for projects of 10+ homes, inside MIN and in the
comparable areas, split three ways:
  - issued before MIN took effect (July 18, 2022);
  - issued under MIN but filed before it: the permit number dates the filing (ZP-2022 numbers below 8600, and every
    earlier year), the same rule as zoning_filings.py, so MIN's rules did not apply;
  - filed under MIN.
Inputs: analysis/data/zoning_filings_cohort.csv (zoning_filings.py), src/data/generated/min-comparable.json
(comparable_areas.py). Writes src/data/generated/min-filing-timeline.json. Run from the repo root.
"""
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).parent.parent
GEN = ROOT / "src" / "data" / "generated"
MIN = pd.Timestamp("2022-07-18", tz="UTC")
FILED_CUTOFF = 8600  # ZP-2022 permit numbers at or above this were filed on or after July 18, 2022
START = pd.Timestamp("2019-01-01", tz="UTC")


def main():
    d = pd.read_csv(ROOT / "analysis" / "data" / "zoning_filings_cohort.csv", parse_dates=["zp_date"])
    d = d[(d.units >= 10) & (d.zp_date >= START)].copy()
    c = json.load(open(GEN / "min-comparable.json"))
    m = d.permitnumber.str.extract(r"ZP-(\d{4})-(\d{6})").astype(float)
    filed_before = (m[0] < 2022) | ((m[0] == 2022) & (m[1] < FILED_CUTOFF)) | m[0].isna()
    d["kind"] = "before"
    d.loc[(d.zp_date >= MIN) & filed_before, "kind"] = "grandfathered"
    d.loc[(d.zp_date >= MIN) & ~filed_before, "kind"] = "under"
    d["q"] = d.zp_date.dt.tz_convert(None).dt.to_period("Q").astype(str)
    groups = {
        "inside": d[d.in_min.astype(str) == "True"],
        "comparable": d[(d.in_min_current.astype(str) != "True") & d.tract_ppsf.between(c["lo"], c["hi"])],
    }
    qs = pd.period_range(START.tz_convert(None), d.zp_date.max().tz_convert(None), freq="Q").astype(str).tolist()
    out = {"quarters": qs, "groups": {}}
    for k, g in groups.items():
        t = g.groupby(["q", "kind"]).size().unstack(fill_value=0).reindex(qs, fill_value=0)
        t_h = g.groupby(["q", "kind"]).units.sum().unstack(fill_value=0).reindex(qs, fill_value=0)
        for col in ("before", "grandfathered", "under"):
            if col not in t:
                t[col] = 0
            if col not in t_h:
                t_h[col] = 0
        out["groups"][k] = {col: t[col].astype(int).tolist() for col in ("before", "grandfathered", "under")}
        post = g[g.zp_date >= MIN]
        out["groups"][k]["totalPost"] = int(len(post))
        out["groups"][k]["grandfatheredTotal"] = int((post.kind == "grandfathered").sum())
        out["groups"][k]["grandfatheredHomes"] = int(post[post.kind == "grandfathered"].units.sum())
        out["groups"][k]["totalPostHomes"] = int(post.units.sum())
        out["groups"][k]["homes"] = {col: t_h[col].astype(int).tolist() for col in ("before", "grandfathered", "under")}
        last = post[post.kind == "grandfathered"].zp_date.max()
        out["groups"][k]["lastGrandfathered"] = None if pd.isna(last) else last.date().isoformat()
    out["policy"] = [
        {"date": "2021-12-31", "label": "Full abatement deadline", "note": "abatement applications filed from Jan. 1, 2022 phase down 10% a year (Bill 200366, signed Dec. 15, 2020)"},
        {"date": "2022-07-18", "label": "MIN takes effect", "note": "for zoning applications filed from this date (Bill 210633-A)"},
        {"date": "2023-04-25", "label": "MIN corridor added", "note": "54th to 63rd Street (Bill 230007)"},
    ]
    json.dump(out, open(GEN / "min-filing-timeline.json", "w"))
    for k, g in out["groups"].items():
        print(k, {x: g[x] for x in ("totalPost", "grandfatheredTotal", "lastGrandfathered")})
        print("  grandfathered by quarter:", dict(zip(qs, g["grandfathered"])))


if __name__ == "__main__":
    main()

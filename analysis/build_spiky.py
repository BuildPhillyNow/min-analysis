"""
Quarterly homes in zoning permits for projects of 10+ homes, inside MIN and in the comparable areas, July 2016 to
September 2026, from the cleaned set (zoning_filings.py). Writes src/data/generated/min-spiky.json for the home-page
chart of how uneven the decline is: each quarter is a handful of projects, so one large project moves a bar.

Run from the repo root: python3 analysis/build_spiky.py
"""
import json
import sys
from pathlib import Path

import pandas as pd

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from zoning_filings import B0, MIN, build  # noqa: E402

OUT = HERE.parent / "src" / "data" / "generated" / "min-spiky.json"


def main():
    d = build()
    d["zp_date"] = pd.to_datetime(d.zp_date, utc=True)
    d = d[(d.zp_date >= B0) & d.tract_ppsf.notna()].copy()
    v = d[d.in_min].tract_ppsf
    d["grp"] = None
    d.loc[~d.in_min_current & d.tract_ppsf.between(v.quantile(0.05), v.quantile(0.95)), "grp"] = "comparable"
    d.loc[d.in_min, "grp"] = "inside"
    d = d[d.grp.notna()].copy()
    d["q"] = d.zp_date.dt.tz_localize(None).dt.to_period("Q")
    qs = pd.period_range(B0.tz_localize(None).to_period("Q"), pd.Timestamp("2026-09-30").to_period("Q"), freq="Q")
    out = {"quarters": [str(q) for q in qs], "minQuarter": str(MIN.tz_localize(None).to_period("Q")), "groups": {}}
    for g in ["inside", "comparable"]:
        x = d[d.grp == g]
        homes = x.groupby("q").units.sum().reindex(qs, fill_value=0)
        n = x.groupby("q").size().reindex(qs, fill_value=0)
        top = x.sort_values("units", ascending=False).head(6)
        out["groups"][g] = {
            "homes": [int(h) for h in homes], "projects": [int(c) for c in n],
            "biggest": [{"q": str(r.q), "address": str(r.address).title(), "homes": int(r.units)} for r in top.itertuples()],
        }
    OUT.write_text(json.dumps(out, separators=(",", ":")))
    for g, v_ in out["groups"].items():
        print(g, v_["homes"]); print(v_["biggest"])
    print(out["quarters"][0], out["quarters"][-1], out["minQuarter"])


if __name__ == "__main__":
    main()

"""Resampled ranges for the main measure's shortfall in homes (Data page, under the main measure).
Same tract resampling as zoning_filings.py (3,000 resamples, tracts redrawn inside and in the comparison band).
Each resample's shortfall is 4 years x (homes a year before MIN x (1 + the comparison's change) - homes a year under MIN).
Writes src/data/generated/min-homes-range.json. Run from the repo root: python analysis/homes_range.py"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import zoning_filings as zf  # noqa: E402

d = zf.build(False)
d = d[d.tract_ppsf.notna()]
ins_all, out_all = d[d.in_min], d[~d.in_min_current]
v = ins_all.tract_ppsf
band = out_all[out_all.tract_ppsf.between(v.quantile(0.05), v.quantile(0.95))]
ig, cg = dict(tuple(ins_all.groupby("census_tract"))), dict(tuple(band.groupby("census_tract")))
ik, ck = list(ig), list(cg)

short = []
for _ in range(3000):
    i = pd.concat([ig[k] for k in zf.RNG.choice(ik, len(ik))])
    c = pd.concat([cg[k] for k in zf.RNG.choice(ck, len(ck))])
    g = zf.gap(i, c)
    if g:
        h = g["homes"]
        short.append(4 * (h["inside_per_yr"][0] * (1 + h["control_chg_pct"] / 100) - h["inside_per_yr"][2]))
short = np.array(short)


def rng(level):
    lo, hi = (100 - level) / 2, 100 - (100 - level) / 2
    return [round(float(x), -2) + 0.0 for x in np.percentile(short, [lo, hi])]


out = {"resamples": len(short), "shareShort": round(float((short > 0).mean()), 3), "ci95": rng(95), "ci90": rng(90), "ci80": rng(80)}
(HERE.parent / "src" / "data" / "generated" / "min-homes-range.json").write_text(json.dumps(out, indent=1) + "\n")
print(out)

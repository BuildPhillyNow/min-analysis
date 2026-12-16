"""
Cohort behind the home-page and story maps: the cleaned set of projects of 10+ homes (zoning_filings.py: unit counts
checked, repeat permits and extensions merged) with each project's first later building permit and whether that
permit has a certificate of occupancy, from the City's permits table (Carto).

Writes analysis/data/zoning_cohort_map.csv. Run from the repo root: python3 analysis/map_cohort.py
"""
import sys
from pathlib import Path

import pandas as pd

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from zoning_conversion import carto  # noqa: E402
from zoning_filings import build  # noqa: E402

MIN_DATE = pd.Timestamp("2022-07-18", tz="UTC")


def main():
    d = build()
    d["zp_date"] = pd.to_datetime(d.zp_date, utc=True)
    d = d[d.zp_date >= MIN_DATE].copy()
    d["opa"] = d.opa.astype(str).str.split(".").str[0].str.zfill(9)
    bp = pd.concat([carto(f"""
      SELECT opa_account_num, permitissuedate, certificateofoccupancydate FROM permits
      WHERE permittype IN ('Building','Residential Building')
        AND (typeofwork ILIKE '%new construction%' OR typeofwork ILIKE '%addition%')
        AND permitissuedate >= '{y}-01-01' AND permitissuedate < '{y + 1}-01-01'""")
        for y in range(2022, pd.Timestamp.now().year + 1)])
    bp = bp[bp.opa_account_num.notna()].copy()
    bp["opa"] = bp.opa_account_num.astype(str).str.split(".").str[0].str.zfill(9)
    bp["bp_date"] = pd.to_datetime(bp.permitissuedate, utc=True)
    m = d[["permitnumber", "opa", "zp_date"]].merge(bp[["opa", "bp_date", "certificateofoccupancydate"]], on="opa")
    m = m[m.bp_date >= m.zp_date]
    first = m.groupby("permitnumber").agg(bp_date=("bp_date", "min"), co=("certificateofoccupancydate", lambda s: s.notna().any()))
    d = d.merge(first, on="permitnumber", how="left")
    d["co"] = d.co.fillna(False)
    d.to_csv(HERE / "data" / "zoning_cohort_map.csv", index=False)
    print(len(d), "projects;", d.bp_date.notna().sum(), "with a building permit;", d.co.sum(), "with a CO")


if __name__ == "__main__":
    main()

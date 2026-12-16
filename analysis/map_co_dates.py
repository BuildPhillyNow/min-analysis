"""
Completion dates for the projects on the home-page map.

zoning_cohort_map.csv records only whether a project's building permit has a certificate of occupancy (CO), not when.
The map steps through time (July 2023, July 2024, ...), so it needs the date: a project counts as completed at a step
only if its CO was issued by then. This pulls the earliest CO date on a new-construction or addition building permit
issued on or after the project's zoning permit, by parcel account or address, from the City's permits table (Carto).

Writes analysis/data/map_co_dates.csv (opa, co_date). Run from the repo root:
  python3 analysis/map_co_dates.py
"""
import sys
from pathlib import Path

import pandas as pd

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from zoning_conversion import carto  # noqa: E402

MIN_DATE = pd.Timestamp("2022-07-18", tz="UTC")


def main():
    z = pd.read_csv(HERE / "data" / "zoning_cohort_map.csv", parse_dates=["zp_date", "bp_date"], dtype={"opa": str})
    z = z[(z.units >= 10) & (z.zp_date >= MIN_DATE) & z.co.astype(bool)]
    out = []
    for r in z.itertuples():
        addr = str(r.address).replace("'", "''")
        rows = carto(f"""
          SELECT MIN(certificateofoccupancydate) AS co_date FROM permits
          WHERE permittype IN ('Building','Residential Building')
            AND (typeofwork ILIKE '%new construction%' OR typeofwork ILIKE '%addition%')
            AND (opa_account_num = '{r.opa}' OR address = '{addr}')
            AND permitissuedate >= '{r.zp_date.date()}'
            AND certificateofoccupancydate IS NOT NULL""")
        d = rows.co_date.iloc[0] if len(rows) else None
        out.append({"opa": r.opa, "address": r.address, "co_date": pd.to_datetime(d).date().isoformat() if d else ""})
    pd.DataFrame(out).to_csv(HERE / "data" / "map_co_dates.csv", index=False)
    print(pd.DataFrame(out).to_string())


if __name__ == "__main__":
    main()

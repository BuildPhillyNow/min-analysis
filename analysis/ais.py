"""City address service (AIS) lookups shared by the analysis scripts.

Permits name the parcel account the lot had when the permit was filed. When lots are merged
for a project the City retires the old account, and joining the permit to the City's current
property table (OPA) finds nothing: no location, no census tract. AIS returns the address's
current account, point and 2010 census tract. Lookups are cached in
analysis/data/ais_projects.csv so reruns need no network and give the same answer.
"""
import time
from pathlib import Path

import pandas as pd
import requests

DATA = Path(__file__).parent / "data"


def ais_accounts(addresses):
    """Current parcel account, location and census tract for each address, from the City's
    address service. Cached in analysis/data/ais_projects.csv; a miss is cached too."""
    import re
    import urllib.parse
    cache = DATA / "ais_projects.csv"
    cols = ["address", "ais_opa", "ais_lng", "ais_lat", "ais_tract"]
    have = pd.read_csv(cache, dtype={"ais_opa": str, "ais_tract": str}) if cache.exists() else pd.DataFrame(columns=cols)
    need = sorted(set(addresses) - set(have.address))
    rows = []
    for a in need:
        q = re.sub(r"^(\d+)-\d+", r"\1", str(a))   # "1600-06 N FRONT ST" -> "1600 N FRONT ST"
        row = {"address": a}
        for t in range(4):
            r = requests.get("https://api.phila.gov/ais/v1/search/" + urllib.parse.quote(q), timeout=60)
            if r.status_code == 404:
                break
            if r.status_code == 200:
                f = r.json()["features"][0]
                p = f["properties"]
                row.update(ais_opa=p.get("opa_account_num"), ais_lng=f["geometry"]["coordinates"][0],
                           ais_lat=f["geometry"]["coordinates"][1], ais_tract=p.get("census_tract_2010"))
                break
            time.sleep(2 * (t + 1))
        rows.append(row)
        time.sleep(0.15)
    if rows:
        have = pd.concat([have, pd.DataFrame(rows, columns=cols)], ignore_index=True)
        have.to_csv(cache, index=False)
    return have



def fill_tracts(d, address="address", tract="census_tract"):
    """Fill a missing OPA census tract from AIS, by address. OPA writes tract 8700 as 87;
    AIS writes it as "008700", so AIS values are divided by 100 to match."""
    d = d.copy()
    d[tract] = pd.to_numeric(d[tract], errors="coerce")
    miss = d[tract].isna() & d[address].notna()
    if miss.any():
        a = ais_accounts(d.loc[miss, address].unique()).set_index("address")
        d.loc[miss, tract] = pd.to_numeric(d.loc[miss, address].map(a.ais_tract), errors="coerce") / 100
    return d

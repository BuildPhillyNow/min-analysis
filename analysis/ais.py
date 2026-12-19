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
    address service. Cached in analysis/data/ais_projects.csv; a miss is cached too, a failed request is not."""
    import re
    import urllib.parse
    cache = DATA / "ais_projects.csv"
    cols = ["address", "ais_opa", "ais_lng", "ais_lat", "ais_tract"]
    have = pd.read_csv(cache, dtype={"ais_opa": str, "ais_tract": str}) if cache.exists() else pd.DataFrame(columns=cols)
    need = sorted(set(addresses) - set(have.address))
    from concurrent.futures import ThreadPoolExecutor

    def look(a):
        """One address: a row on a hit or a 404 (a real miss, cached), None on a failed request (not cached,
        so the next run asks again)."""
        q = re.sub(r"^(\d+)-\d+", r"\1", str(a))   # "1600-06 N FRONT ST" -> "1600 N FRONT ST"
        row = {"address": a}
        for t in range(4):
            try:
                r = requests.get("https://api.phila.gov/ais/v1/search/" + urllib.parse.quote(q), timeout=60)
            except requests.RequestException:
                time.sleep(2 * (t + 1))
                continue
            if r.status_code == 404:
                return row
            if r.status_code == 200:
                f = r.json()["features"][0]
                p = f["properties"]
                row.update(ais_opa=p.get("opa_account_num"), ais_lng=f["geometry"]["coordinates"][0],
                           ais_lat=f["geometry"]["coordinates"][1], ais_tract=p.get("census_tract_2010"))
                return row
            time.sleep(2 * (t + 1))
        return None

    with ThreadPoolExecutor(8) as ex:
        rows = [r for r in ex.map(look, need) if r is not None]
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


def fill_location(d, address="address", opa="opa_account_num", lng="lng", lat="lat"):
    """Fill a missing parcel account or map point from AIS, by address. A permit filed on a lot the City has since
    merged or split carries no account (and often no point), so a join on the account silently drops it. Rows AIS
    cannot place stay missing; callers should count them rather than drop them unseen. Adds `loc_from_ais`."""
    d = d.copy()
    miss = (d[opa].isna() | d[lng].isna() | d[lat].isna()) & d[address].notna()
    d["loc_from_ais"] = False
    if miss.any():
        a = ais_accounts(d.loc[miss, address].unique()).drop_duplicates("address").set_index("address")
        for col, src in ((opa, "ais_opa"), (lng, "ais_lng"), (lat, "ais_lat")):
            d[col] = d[col].where(d[col].notna(), d[address].map(a[src]))
        d.loc[miss, "loc_from_ais"] = d.loc[miss, opa].notna() & d.loc[miss, lng].notna()
    return d

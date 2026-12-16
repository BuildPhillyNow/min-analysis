"""Homes in zoning permits for projects of 10+ homes inside MIN's current boundary, by the calendar year of the zoning
permit and by financing: market-rate, tax credit (LIHTC), MIN-compliant, and the voluntary mixed-income bonus.

Sources, matched to the zoning-permit cohort (data/zoning_filings_cohort.csv) by house number and street:
- data/phfa_lihtc_philadelphia.csv: PHFA's 9% LIHTC awards, 2021, 2022, 2024, 2025 rounds (no 2023 round).
- data/hud_lihtc_philadelphia.csv: HUD's LIHTC database, Philadelphia rows; placed in service through 2024, so it
  covers projects zoned before about 2021 and misses newer 4% bond deals.
- data/mih_projects_2025.csv: the City's 2025 Mixed Income Housing Program Report, every MIN and bonus development.
- data/dhcd_affordable_housing_production.geojson: the City's list of affordable projects it funded, complete or
  under construction (not preservation of occupied buildings). Catches 4% bond deals, which take City gap money.
- NOT_PRIVATE in zoning_filings.py: projects read by hand.
A project is MIN-compliant if its zoning application was filed on or after July 18, 2022 (dated by permit number) and
it is privately financed. Projects whose number is too close to the date to place count as filed under the old rules
unless the City's report lists them as MIN developments."""
import json
import re
from pathlib import Path

import pandas as pd

from zoning_filings import NOT_PRIVATE

DATA = Path(__file__).parent / "data"
SUFFIX = {"STREET": "ST", "AVENUE": "AVE", "BOULEVARD": "BLVD", "ROAD": "RD", "PLACE": "PL", "DRIVE": "DR",
          "AV": "AVE", "LANE": "LN", "NORTH": "N", "SOUTH": "S", "EAST": "E", "WEST": "W"}


def keys(addr):
    """Every (house number, street) key in an address: ranges give each end, several addresses split on ';' or '&'."""
    out = set()
    for part in re.split(r";|&|\band\b", str(addr).upper()):
        part = re.sub(r"[.,]", " ", part)
        m = re.match(r"\s*(\d+)(?:\s*-\s*(\d+))?\s*(?:R\s+)?(.+)", part)
        if not m:
            continue
        words = [SUFFIX.get(w, w) for w in m.group(3).split()]
        words = [w for w in words if w not in {"PHILADELPHIA", "PA"} and not re.fullmatch(r"\d{5}(-\d{4})?", w)]
        street = " ".join(words[:3])
        lo = int(m.group(1))
        hi = m.group(2)
        nums = {lo}
        if hi:
            hi = int(hi) if len(hi) >= len(str(lo)) else int(str(lo)[: len(str(lo)) - len(hi)] + hi)
            nums |= set(range(lo, hi + 1, 2)) if hi - lo < 200 else {hi}
        out |= {(n, street) for n in nums}
    return out


def index(addrs, label):
    ix = {}
    for a, lab in zip(addrs, label):
        for k in keys(a):
            ix.setdefault(k, lab)
    return ix


def match(addr, ix):
    return next((ix[k] for k in keys(addr) if k in ix), None)


def main():
    c = pd.read_csv(DATA / "zoning_filings_cohort.csv", parse_dates=["zp_date"])
    c = c[c.in_min_current].copy()
    phfa = pd.read_csv(DATA / "phfa_lihtc_philadelphia.csv")
    phfa = phfa[phfa.stage == "awarded"]
    hud = pd.read_csv(DATA / "hud_lihtc_philadelphia.csv", dtype=str)
    # New construction only (TYPE 1): acquisition-rehab deals such as University Square, 3901 Market St, add no homes.
    hud = hud[(pd.to_numeric(hud.YR_ALLOC, errors="coerce").fillna(0) >= 2012) & (hud.TYPE == "1")]
    mih = pd.read_csv(DATA / "mih_projects_2025.csv").dropna(subset=["address"])
    # The City's list of affordable projects it funded (complete or under construction). Nearly every tax-credit deal
    # in Philadelphia, 4% bond deals included, takes City gap money, so this catches 4% deals the other lists miss.
    # Preservation of occupied buildings adds no homes and is left out.
    dh = pd.DataFrame([f["properties"] for f in json.load(open(DATA / "dhcd_affordable_housing_production.geojson"))["features"]])
    dh = dh[dh.development_type.fillna("").str.contains("New Construction|Rehab \\(unoccupied", regex=True)]
    tc = {**index(dh.address, ["City-funded affordable housing list"] * len(dh)),
          **index(phfa.address, ["PHFA 9% award"] * len(phfa)), **index(hud.PROJ_ADD, ["HUD LIHTC database"] * len(hud))}
    mihx = index(mih.address, mih.program)

    m = c.permitnumber.astype(str).str.extract(r"ZP-(\d{4})-(\d{6})").astype(float)
    filed_after = (m[0] > 2022) | ((m[0] == 2022) & (m[1] >= 9000))
    c["tax_credit"] = [match(a, tc) for a in c.address]
    c["mih_program"] = [match(a, mihx) for a in c.address]
    c["hand"] = c.address.map(NOT_PRIVATE)
    sub = c.tax_credit.notna() | c.hand.notna()
    under = c.zp_date >= pd.Timestamp("2022-07-18", tz="UTC")
    is_min = ~sub & under & (filed_after | c.mih_program.fillna("").str.contains("MIN"))
    bonus = ~sub & ~is_min & c.mih_program.fillna("").str.contains("MIHB")
    c["financing"] = "Market rate"
    c.loc[bonus, "financing"] = "Voluntary bonus"
    c.loc[is_min, "financing"] = "MIN-compliant"
    c.loc[sub, "financing"] = "Tax credit or nonprofit"
    c["year"] = c.zp_date.dt.year
    c = c[c.year >= 2016]
    cats = ["Market rate", "Voluntary bonus", "MIN-compliant", "Tax credit or nonprofit"]
    homes = c.pivot_table(index="year", columns="financing", values="units", aggfunc="sum", fill_value=0).reindex(columns=cats, fill_value=0)
    projects = c.pivot_table(index="year", columns="financing", values="units", aggfunc="size", fill_value=0).reindex(columns=cats, fill_value=0)
    print(homes.astype(int).to_string(), "\n", projects.to_string())
    c[["permitnumber", "address", "zp_date", "units", "financing", "tax_credit", "mih_program", "hand"]].to_csv(
        DATA / "financing_by_year_projects.csv", index=False)
    out = {"years": [int(y) for y in homes.index], "categories": cats,
           "homes": {k: [int(v) for v in homes[k]] for k in cats},
           "projects": {k: [int(v) for v in projects[k]] for k in cats},
           "asOf": str(c.zp_date.max().date())}
    json.dump(out, open(Path(__file__).parent / "financing_by_year.json", "w"), indent=1)


if __name__ == "__main__":
    main()

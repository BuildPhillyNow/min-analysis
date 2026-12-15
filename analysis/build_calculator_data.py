"""
Inputs for the rent calculator and the rent-gap chart.

  analysis/data/zori_min_zips.csv      Zillow ZORI (all homes plus multifamily, smoothed) for the MIN ZIPs
  analysis/data/calculator_inputs.json  outputs of BPN's pro forma: the rent a new building needs, by unit
                                        size, and how a new building's rent compares with the all-unit ZORI.
                                        The model's code is BPN's; its assumptions are listed in the file.
  City of Philadelphia 2026 Mixed Income Housing Compliance Overview, Table 1 (40% AMI gross rent limits)

Writes src/data/generated/min-calculator.json and refreshes the market and MIN-cap columns of
src/data/generated/rent-gap.json. Run from the repo root:
  python3 analysis/build_calculator_data.py
"""
import csv
import json
from pathlib import Path

HERE = Path(__file__).parent
GEN = HERE.parent / "src" / "data" / "generated"
HOODS = {"19133": "Fairhill", "19124": "Frankford", "19139": "Mantua", "19143": "Kingsessing", "19134": "Kensington",
         "19122": "West Kensington", "19104": "University City", "19125": "Olde Kensington"}

CITY_40_GROSS = {"studio": 859, "one_br": 920, "two_br": 1104, "three_br": 1276}
inp = json.load(open(HERE / "data" / "calculator_inputs.json"))
zori = {r["zip"]: float(r["zori_2026_10_31"]) for r in csv.DictReader(open(HERE / "data" / "zori_min_zips.csv"))}

calc = {
    "asOf": "December 2026", "zoriMonth": "October 2026",
    "cityGross40": CITY_40_GROSS, "utilityAllowance": 0.10,
    "breakEven": inp["breakEven"],
    "assumptions": inp["assumptions"],
    "newBuildingFactor": inp["newBuildingRentFactor"],
    # Rent a new building of each unit size would get in each ZIP, from the ZIP's all-unit ZORI.
    "newBuildingRent": {t: {z: round(zori[z] * f) for z in HOODS} for t, f in inp["newBuildingRentFactor"].items()},
    "zips": [{"zip": z, "hood": HOODS[z], "zori": round(zori[z])} for z in HOODS],
    "sources": {
        "zori": "Zillow Observed Rent Index (ZORI), all homes plus multifamily, smoothed, October 2026, by ZIP",
        "city": "City of Philadelphia, 2026 Mixed Income Housing Compliance Overview (June 3, 2026), Table 1: 40% AMI gross rent limits",
        "proForma": "BPN's pro forma, for one typical new mid-rise building",
    },
}
json.dump(calc, open(GEN / "min-calculator.json", "w"), indent=1)

rg = json.load(open(GEN / "rent-gap.json"))
rg["minRents"] = {"br0": CITY_40_GROSS["studio"], "br1": CITY_40_GROSS["one_br"], "br2": CITY_40_GROSS["two_br"], "br3": CITY_40_GROSS["three_br"]}
for z in rg["zips"]:
    z["market_allunit"] = round(zori[z["zip"]])
    z["market_2br_est"] = round(zori[z["zip"]] * inp["twoBrExistingStockFactor"])
    z["safmr_minus_min_2br"] = z["safmr"]["br2"] - CITY_40_GROSS["two_br"]
    z["market_minus_min_2br"] = z["market_2br_est"] - CITY_40_GROSS["two_br"]
rg["meta"]["minSource"] = calc["sources"]["city"]
rg["meta"]["marketSource"] = calc["sources"]["zori"] + "; the 2BR figure is an estimate from the all-unit index, which Zillow does not split by bedroom"
json.dump(rg, open(GEN / "rent-gap.json", "w"), indent=1)
print(json.dumps(calc["breakEven"]))

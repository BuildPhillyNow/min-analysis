"""Writes the files behind the counts and maps the site shows that had no download: the cleaned project list
(main measure), the project list behind the year-by-year maps and story map, the 13 Market-Frankford Line
station shares, and the neighborhood table of projects and rent shortfalls. Run from the repo root after
build_story_data.py. Outputs go to public/data/."""
import json
import shutil
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "data"
D = ROOT / "analysis" / "data"

shutil.copy(D / "zoning_filings_cohort.csv", OUT / "zoning_projects_cleaned.csv")
shutil.copy(D / "zoning_cohort_map.csv", OUT / "zoning_projects_map.csv")

js = (ROOT / "public" / "story" / "data.js").read_text()
M = json.loads(js[len("window.MIN="):].rstrip().rstrip(";"))

stations = pd.DataFrame([f["properties"] for f in M["tocStations"]["features"]]).rename(
    columns={"n": "station", "a": "homes_allowed_near_station", "b": "homes_inside_min", "sh": "share_inside_min"}
)
stations.to_csv(OUT / "toc_stations_mfl.csv", index=False)

hoods = pd.DataFrame(
    [
        {
            "neighborhood": r["name"],
            "projects_before_min": r["projectsBefore"],
            "projects_under_min": r["projectsUnder"],
            "homes_before_min": r["homesBefore"],
            "homes_under_min": r["homesUnder"],
            "zip": r["zip"],
            "share_of_zip_in_min": r["zipShare"],
            "share_in_min": r["shareInMin"],
            "monthly_shortfall_2br_to_self_finance_low_end": None,
        }
        for r in json.loads((ROOT / "src/data/generated/min-neighborhoods.json").read_text())["rows"]
    ]
)
sh = {f["properties"]["n"]: f["properties"].get("sh") for f in M["hoods"]["features"]}
hoods["monthly_shortfall_2br_to_self_finance_low_end"] = hoods["neighborhood"].map(sh)
hoods.to_csv(OUT / "neighborhoods_min.csv", index=False)
print(len(stations), len(hoods), hoods.head(3).to_string())

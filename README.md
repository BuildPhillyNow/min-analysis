# MIN overlay analysis

Source for [min-analysis.netlify.app](https://min-analysis.netlify.app), Build Philly Now's analysis of
Philadelphia's Mixed-Income Neighborhoods (/MIN) overlay, and the scripts behind every figure on it.

We publish the code and data so others can check the numbers. If you find an error, open an issue or write
to jon@buildphillynow.org.

## What the analysis asks

After MIN took effect on July 18, 2022, did housing projects of 10 or more homes become scarcer inside the
overlay than in comparable parts of the city?

| Script (`analysis/`) | Question |
|---|---|
| `zoning_filings.py` | The main measure: did zoning permits for projects of 10+ homes fall more inside MIN than in comparable areas? MIN applies at the zoning stage. Includes District 3 and 7, University City against Center City and a check of the trend before MIN. |
| `project_starts.py` | Second check: did construction starts fall more inside MIN than in comparable areas? Includes District 3 and 7, University City against Center City, the boundary test at several widths and by district, a placebo and leave-one-out checks. |
| `parcel_odds.py` | Site by site, did parcels zoned for 10+ homes become less likely to get a project inside MIN? |
| `zoning_conversion.py` | Do zoning permits issued under MIN reach a building permit as often as elsewhere? |
| `matched_control.py` | The same comparison from City building permits alone, by period and project type. |
| `export_site_data.py` | Collects the results into `src/data/generated/min-evidence.json`. No figure on the site is typed by hand. |
| `build_map_data.py` | Builds the map of MIN's boundary over time and the projects zoned under it. |
| `build_calculator_data.py` | Inputs for the rent calculator and rent-gap chart: Zillow ZORI (Oct 2026), the City's 2026 rent limits and break-even rents that are outputs of BPN's pro forma (the model's code is not published; its assumptions are, in `analysis/data/calculator_inputs.json` and on the Data page). |

Each script states its method at the top. `analysis/METHODOLOGY.md` has the current status, the corrections
made so far and the known weak points.

## What the evidence shows

- MIN has produced 19 affordable units in four years, and its payment option has raised nothing (City program reports).
- MIN applies only to zoning applications filed on or after July 18, 2022, so the main measure counts projects of 10+
  homes by zoning permit date (`analysis/zoning_filings.py`). Homes in zoning permits fell 72% inside MIN against 45% in
  comparable areas: a gap of 27 points (−5 to 53) whose 95% range includes zero.
- Since July 2022, 21 privately financed projects of 10+ homes filed under MIN have received zoning permits inside it.
- The drop is concentrated in West Philadelphia's part of MIN (District 3: projects fell 74% against 45%, a gap of
  28 points (7 to 50)), above all University City, where projects of 10+ homes zoned fell from 14 in the four years
  before MIN to 0 under it (`analysis/neighborhoods.py`). In District 7 the change matches comparable areas because building fell about as much outside MIN as inside it: an area-wide slump, not healthy building.
- Counted by construction start instead, which mixes in projects zoned before MIN, the gap is smaller: 6 points in projects
  (−11 to 22).
- Site by site, parcels zoned for 10+ homes inside MIN became about half as likely to get a project, but not near the
  boundary.

Results that cut against a MIN effect, all on the site and in `analysis/*_results.json`:

- Within 1,500 feet of the MIN boundary there is no difference between inside and outside.
- Projects that get zoning permits under MIN reach building permits at the same rate as elsewhere.
- Counting only projects with new residential construction, there is no gap.
- MIN areas boomed just before the overlay: from 2016–18 to 2018–20, projects in zoning permits rose 31% inside MIN and
  fell 15% in comparable areas, so part of the decline may be that boom ending.

Corrected December 15, 2026: the November version dropped 266 permit records whose parcel accounts the City had
retired, which overstated the gap (14 points then, 6 now). The same day the 5-point site merge (the City re-numbers lots when they are consolidated, so one
building looked like two projects; 25 duplicates merged) moved the homes gap to 27 points and the projects gap to 15. See
`analysis/METHODOLOGY.md`.

## Data

Public City of Philadelphia sources: the permits and property tables on the City's Carto SQL API, and the
zoning overlay, council district and improvement district layers on its ArcGIS services.

Two inputs are Build Philly Now's own and are not in this repository:

- `analysis/data/bpn_parcel_project.csv`, BPN's grouping of City permits into projects. The derived cohort
  the analysis uses is committed (`analysis/data/project_starts_cohort.csv`), and `project_starts.py` runs
  from it when the full export is absent.
- BPN's parcel file with zoning capacity, needed only by `parcel_odds.py`. Its results are committed.

## Run it

```bash
uv run --no-project --with shapely --with requests --with pandas --with numpy python analysis/project_starts.py
```

```bash
uv run --no-project --with pandas --with numpy python analysis/export_site_data.py
```

```bash
bun install && bun run build
```

The site is a static Next.js export.

## License

[CC BY 4.0](LICENSE). Reuse it, credit Build Philly Now.

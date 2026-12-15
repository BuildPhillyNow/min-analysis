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
| `project_starts.py` | Did project starts fall more inside MIN than in comparable areas? Includes District 3 and 7, University City against Center City, the boundary test at several widths and by district, a placebo and leave-one-out checks. |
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
- Housing project starts fell about as much inside MIN as in comparable areas. The overlay-wide gap, and the gap in each
  council district, has a 95% range that includes zero.
- University City, inside MIN, fell far more than Center City: a gap of 40 points in projects (5 to 78) against the
  Center City core.
- Site by site, parcels zoned for 10+ homes inside MIN became about half as likely to get a project, but not near the
  boundary.

Results that cut against a MIN effect, all on the site and in `analysis/*_results.json`:

- Within 1,500 feet of the MIN boundary there is no difference between inside and outside.
- Projects that get zoning permits under MIN reach building permits at the same rate as elsewhere.
- Counting only projects with new residential construction, there is no gap.
- MIN areas boomed from 2018 to 2022, so part of the decline is a return from that boom.

Corrected December 15, 2026: the November version dropped 266 permit records whose parcel accounts the City had
retired, which overstated the gap (14 points then, 6 now). See `analysis/METHODOLOGY.md`.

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

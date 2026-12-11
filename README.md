# MongoDB vs MySQL on NYC ACRIS Property Records

Code, queries, and results for the senior research project **"Comparative Performance Analysis of MongoDB and MySQL across Scaling NYC ACRIS Property Records as Data Size and Query Complexity Grow"** (CSC 450 Senior Seminar, Eastern Connecticut State University, Fall 2026).

**Research question:** How do MongoDB and MySQL compare in performance when querying NYC ACRIS property records as data size and query complexity grow?

**Author**: Sami Ilyas sam.ilyas120@gmail.com  |  **Mentor**: Dr. Dancik

## Dataset
NYC Open Data, *ACRIS - Real Property Master*: https://data.cityofnewyork.us/City-Government/ACRIS-Real-Property-Master/bnx9-e6tj/about_data
The raw CSV (over 1 million rows) is **not** included because of its size. Download it from the link above.

## Method in brief
- **Engines:** MySQL Community Server 8.4.9 (local Windows PC, AMD Ryzen 9, 32 GB RAM, 128 MB InnoDB buffer pool, MySQL Workbench) and MongoDB 8.0.39 (Atlas cloud cluster, MongoDB Compass).
- **Data:** 7 typed fields in both engines: `id`, `document_id`, `recorded_borough`, `doc_type`, `document_date`, `document_amount`, `recorded_date`.
- **Four tiers** sampled with `id MOD 100`, `MOD 10`, `MOD 2`, and the full table, with identical row counts in both engines: 10,415; 104,159; 520,798; 1,041,596.
- **Indexes (every tier, both engines):** `document_id`, `doc_type`, `recorded_borough`, `recorded_date`.
- **Queries:** Q1 filtered projection (DEED, borough 1, 2026-01-01 to 2026-06-30); Q2 count and average deed amount by borough and year; Q3 deeds above their borough-year average (MySQL: CTE and join; MongoDB: `$group`, `$push`, `$filter`).
- **Measurement:** 5 runs per query and tier; run 1 excluded as cold; mean and SD of runs 2-5. MySQL: server-side timing of a `COUNT(*)`-wrapped query and `EXPLAIN ANALYZE`. MongoDB: `explain("executionStats")` (whole milliseconds).

## Repository contents
| Folder | What is in it |
|---|---|
| `mysql/` | `01` load and prepare, `02` tiers and indexes, `03` Q1-Q3 (EXPLAIN ANALYZE), `04` benchmark procedure and summary, `05` storage sizes, `06` Q3 plan on the full tier |
| `mongodb/` | `01` import and convert, `02` tiers and indexes, `03` Q1-Q3, `04` benchmark runs, `05` storage stats, `06` run each query and save the output as JSON |
| `python/` | `make_figures.py` creates the two figures from the results |
| `results/` | CSV files with the benchmark times, rows examined vs returned, and storage |
| `figures/` | Figure 1 (storage by tier) and Figure 2 (mean time vs rows) |

**Note on the scripts:** MySQL `03`-`06` and the Q2 and Q3 pipelines in MongoDB `03` are the queries that were run for the study. Scripts marked `RECREATED` in their first line (MySQL `01`-`02`; MongoDB `01`-`06`, including the Q1 query in `03`) were rebuilt from the method described in the paper after the originals were lost, so they may differ slightly from the originals.

## How to reproduce
1. Download the ACRIS Real Property Master CSV and load it into MySQL and MongoDB.
2. Run `01` and `02` in `mysql/` and in `mongodb/` to build the typed fields, the four tiers, and the indexes.
3. Run the Q1-Q3 scripts and the benchmark scripts (`04`) to record the times and the examined and returned counts, and the storage scripts for the sizes.
4. Create the figures: `pip install -r python/requirements.txt` then `python python/make_figures.py`.

## Results (mean ms of runs 2-5)
| Query | Tier | MySQL | MongoDB |
|---|---|---|---|
| Q1 | Full | 421.1 | 254.5 |
| Q2 | Full | 414.0 | 420.5 |
| Q3 | Full | 711.8 | 713.8 |

Full results are in `results/`. Total storage at full size: MySQL 168.8 MB, MongoDB 106.5 MB (about 63%).

![Figure 1](figures/fig1_storage_by_tier.png)
![Figure 2](figures/fig2_time_vs_rows.png)

## Known limitations
MongoDB ran on a remote cluster and MySQL on a local PC; the two were timed differently; Q3 returned one fewer group in MySQL on the 1% and 10% tiers (cause not verified); one dataset and 5 runs.

## Use of AI
Generative AI (Claude, Anthropic, MongoDB Built in AI tool, VSCODE AI Tool) was used to assist in configuring, writing, and debugging SQL, MongoDB queries, and Python for graphs show above.

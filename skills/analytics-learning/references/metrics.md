# Metrics CSV for analyze.py
Columns: `date` (YYYY-MM-DD), `channel` (wondersynapse|secretfootfiles|daftarnoor|historicalmysteries), `platform` (tiktok|instagram|youtube), `video` (slug or title), `views`, `pct_viewed` (0–100), `avg_watch_s`, `skip_rate` (0–100, IG "swiped away"), `shares`, `saves`, `comments`, `follows`, then any arm columns from the autopilot-log tags: `LEN` (short|long), `HOOKTEST` (symptom|cutaway), `TYPE` (core|adjacent), `QC` (total /100), `AUTO` (qc_gate auto score).
Missing values: leave empty or "n/a" — never 0 (0 means measured zero).
Primary metrics: % viewed and skip rate (retention), shares/1k and follows/1k (spread and identity). Views alone are never the verdict.
Judge at 48 h for pilots/tests and at D7 for the table, against the same account's median of the prior 14 days.

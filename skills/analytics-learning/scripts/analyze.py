#!/usr/bin/env python3
"""Baselines, per-video deltas and A/B arm verdicts from a per-video metrics CSV.

usage: python3 analyze.py metrics.csv [--baseline-days 14] [--arm-col LEN] [--metric pct_viewed] [--out report.json]
CSV columns (see references/metrics.md): date, channel, platform, video, views, pct_viewed, avg_watch_s,
skip_rate, shares, saves, comments, follows, plus optional arm columns (LEN, HOOKTEST, TYPE, ...).
Empty cells / "n/a" are missing, never zero. Pure Python stdlib.
"""
import argparse, csv, datetime as dt, json, statistics as st, sys

NUM = ["views", "pct_viewed", "avg_watch_s", "skip_rate", "shares", "saves", "comments", "follows"]
LOWER_IS_BETTER = {"skip_rate"}


def num(v):
    if v is None:
        return None
    v = str(v).strip().replace("%", "").replace(",", "")
    if v == "" or v.lower() in ("n/a", "na", "none", "-"):
        return None
    try:
        return float(v)
    except ValueError:
        return None


def med(xs):
    xs = [x for x in xs if x is not None]
    return round(st.median(xs), 3) if xs else None


def per_k(row, k):
    v, n = row.get(k), row.get("views")
    return round(v / n * 1000, 2) if v is not None and n else None


def verdict(a, b, metric):
    na, nb = len(a), len(b)
    ma, mb = med(a), med(b)
    out = {"n": [na, nb], "median": [ma, mb]}
    if ma is None or mb is None or min(na, nb) == 0:
        out["status"] = "no-data"; return out
    better_a = (ma < mb) if metric in LOWER_IS_BETTER else (ma > mb)
    base = max(abs(min(ma, mb)), 1e-9)
    gap = abs(ma - mb) / base
    out["relative_gap"] = round(gap, 3)
    out["leader"] = "A" if better_a else "B"
    overlap = not (min(a) > max(b) or min(b) > max(a))
    if min(na, nb) < 3:
        out["status"] = "hint"
    elif min(na, nb) < 6:
        out["status"] = "lean" if gap >= 0.15 and not overlap else "hint"
    else:
        out["status"] = "decided" if gap >= 0.10 else "no-difference"
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv"); ap.add_argument("--baseline-days", type=int, default=14)
    ap.add_argument("--age-window", choices=["48h", "D7"], help="Growth V4: use only matched-age metric snapshots (48h ±6h or D7 ±24h); missing ages excluded")
    ap.add_argument("--arm-col"); ap.add_argument("--metric", default="pct_viewed"); ap.add_argument("--out")
    a = ap.parse_args()
    rows = []
    for r in csv.DictReader(open(a.csv, encoding="utf-8-sig")):
        row = {k: (r.get(k) or "").strip() for k in r}
        for k in NUM:
            row[k] = num(r.get(k))
        row["_date"] = dt.date.fromisoformat(row["date"][:10])
        row["shares_per_k"] = per_k(row, "shares"); row["saves_per_k"] = per_k(row, "saves"); row["follows_per_k"] = per_k(row, "follows")
        rows.append(row)
    input_n = len(rows)
    if a.age_window:
        center, tol = (48, 6) if a.age_window == "48h" else (168, 24)
        # Keep at most one snapshot per platform/video, closest to the target age.
        chosen = {}
        for r in rows:
            age = num(r.get("snapshot_age_hours"))
            if age is None or not center - tol <= age <= center + tol:
                continue
            if not r.get("video"):
                continue
            k = (r["channel"], r["platform"], r["video"])
            if k not in chosen or abs(age-center) < abs(num(chosen[k].get("snapshot_age_hours"))-center):
                chosen[k] = r
        rows = list(chosen.values())
    rep = {"baselines": {}, "videos": [], "tests": {}, "snapshot_filter": {"window": a.age_window, "input_rows": input_n, "included_rows": len(rows), "excluded_rows": input_n-len(rows), "note": "Without an age window, results are exploratory only unless input ages were matched externally."}}
    keys = sorted({(r["channel"], r["platform"]) for r in rows})
    for ch, pf in keys:
        grp = sorted([r for r in rows if r["channel"] == ch and r["platform"] == pf], key=lambda r: r["_date"])
        rep["baselines"][f"{ch}/{pf}"] = {m: med([r[m] for r in grp]) for m in NUM + ["shares_per_k", "saves_per_k", "follows_per_k"]}
        rep["baselines"][f"{ch}/{pf}"]["n"] = len(grp)
        for r in grp:
            prior = [p for p in grp if r["_date"] - dt.timedelta(days=a.baseline_days) <= p["_date"] < r["_date"]]
            d = {"date": r["date"], "channel": ch, "platform": pf, "video": r.get("video"), "prior_n": len(prior)}
            for m in ["views", "pct_viewed", "avg_watch_s", "skip_rate", "shares_per_k", "saves_per_k"]:
                pm = med([p[m] for p in prior])
                d[m] = r[m]
                d[m + "_vs_prior_median"] = (round(r[m] / pm, 2) if r[m] is not None and pm else None)
            rep["videos"].append(d)
        if a.arm_col:
            arms = {}
            for r in grp:
                arm = r.get(a.arm_col)
                if arm and r[a.metric] is not None:
                    arms.setdefault(arm, []).append(r[a.metric])
            if len(arms) == 2:
                (ka, va), (kb, vb) = sorted(arms.items())
                v = verdict(va, vb, a.metric); v["arms"] = [ka, kb]; v["metric"] = a.metric
                v["leader"] = {"A": ka, "B": kb}.get(v.get("leader"), None)
                rep["tests"][f"{ch}/{pf}/{a.arm_col}"] = v
            elif arms:
                rep["tests"][f"{ch}/{pf}/{a.arm_col}"] = {"status": "no-data", "arms": {k: len(v) for k, v in arms.items()},
                                                          "note": "need exactly 2 arms"}
    s = json.dumps(rep, ensure_ascii=False, indent=1, default=str)
    if a.out:
        open(a.out, "w", encoding="utf-8").write(s)
    print(json.dumps({"baselines": rep["baselines"], "tests": rep["tests"], "snapshot_filter": rep["snapshot_filter"]}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()

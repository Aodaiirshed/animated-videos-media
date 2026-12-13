# Weekly growth review — Sun 13 Dec 2026 (rows for project docs)
Project docs (channel/autopilot-log.md, topics-covered.md, used-players.md, competitor-outliers.md, 16-sahaba-log.md, growth-and-money.md) are not reachable from this scheduled run. Step 1 read the repo mirrors instead: docs/weekly-review-2026-12-06.md, docs/*pending-log-rows.md and reviews/*/brief.md + qc.json. Copy the sections below into the named docs. Historical Mysteries is left out (stopped 12 Dec).
**Data:** Windsor pull at ~11:45 UTC 13 Dec, 14 Nov–13 Dec (the Windsor trial now allows only the last 30 days): IG 124 media, TikTok 81 videos, YouTube 100 videos, plus YouTube retention curves for 5 Shorts. The per-video CSV is docs/analytics/metrics-2026-12-13.csv (YouTube rows before 26 Nov are carried over from the 6 Dec CSV). Medians and test verdicts come from analyze.py; the D7 table and QC correlation come from small scripts over that CSV, not hand arithmetic.
**Gaps:** YouTube per-video data stops at 10 Dec (lag). Daftar Noor YouTube is not in Windsor. IG gives no follows per reel. Traffic source: n/a (not pulled). Snapshots are cumulative and not age-matched, so **every comparison is exploratory** (Growth V4). Pilot baselines (12–25 Nov) are reused from 6 Dec: 10–13 Nov is now outside Windsor's window. No vidIQ credits were used, nothing was published, and the laptop was not connected.

## for channel/autopilot-log.md — pilot review (now ~2.5 weeks old; baseline = account median 12–25 Nov from the 6 Dec review)
| Pilot | Platform | Views | % viewed | Avg watch | Skip | Shares/1k | Follows/1k | Baseline (views · % · watch · skip) | Verdict |
|---|---|---|---|---|---|---|---|---|---|
| Sleep Paralysis (WS) | YouTube | 1,030 | 57.6% | 34.2 s | n/a | 2.9 | 3.9 subs | 422 · 55.2% · 22.4 s | **Beats the old format** |
| | Instagram | 429 | 27.3% | 14.0 s | 35.1% | 2.3 | n/a | 234 · 37.3% · 14.9 s · 38.3% | More reach, lower skip; lower % (51 s video) |
| | TikTok | 117 | 13.0% | 6.7 s | n/a | 0 | 0 | 449 · 19.2% · 7.1 s | Worse (TikTok reach dip) |
| Fatima al-Fihri (DN, adjacent) | Instagram | 986 | 23.3% | 13.0 s | 46.8% | 2.0 | n/a | 554 · 17.0% · 9.0 s · 54.0% | **Beats the old format on every metric** (n=1) |
| Adriano (SFF) | YouTube | 1,052 | 54.1% | 34.4 s | n/a | 0 | 1.0 subs | 1,089 · 59.0% · 23.2 s | Mixed: +48% watch time, slightly lower % |
| | Instagram | 147 | 36.1% | 20.1 s | 38.3% | 0 | n/a | 1,421 · 41.4% · 13.4 s · 30.3% | Watch time up; reach failed |
| | TikTok | 342 | 9.1% | 5.1 s | n/a | 0 | 0 | 158 · 18.4% · 6.2 s | Reach up; % lower |
Drop-off (from 6 Dec): both pilots lose most viewers at 10–30% of runtime (the context beat after the hook). That pattern still holds this week (see below).

## for channel/autopilot-log.md — D7 TABLE (posts 30 Nov–6 Dec; IG row plus TT and YT views; QC = Standard v3 creative score, (auto) = qc_gate)
| Date | Account | Hook | Length | QC (auto) | Views IG · TT · YT | % viewed IG / TT / YT | Avg watch IG | Skip IG | Shares (all) | Saves IG | Comments (all) | Follows TT / YT subs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-30 | daftarnoor | كان يستطيع أن يكذب وينجو… (Ka'b) | 56 s | 85.5 (90) | 1,489 · n/a · n/a | 38.5 / n/a / n/a | 21.7 s | 30.8% | 0 | 2 | 0 | n/a / n/a |
| 2026-11-30 | secretfootfiles | He was the next Ronaldo… (Adriano pilot) | 56 s | n/a | 147 · 342 · 1,052 | 36.1 / 9.1 / 54.09 | 20.1 s | 38.3% | 0 | 0 | 0 | 0 / 1 |
| 2026-11-30 | wondersynapse | That ear pop on a plane? It's a hidden tube in your head | 35 s | 86 (100) | 1,316 · 161 · 250 | 34.2 / 28.6 / 52.85 | 12.0 s | 32.6% | 1 | 3 | 0 | 0 / 0 |
| 2026-12-01 | daftarnoor | أطلقوا أسيرَهم… فعاد إليهم بنفسه (Thumama) | 36 s | 86 (95) | 1,652 · n/a · n/a | 48.6 / n/a / n/a | 17.4 s | 33.4% | 0 | 3 | 0 | n/a / n/a |
| 2026-12-01 | secretfootfiles | To win, they scored against themselves. | 45 s | 85 (100) | 1,543 · 407 · 1,097 | 43.9 / 24.1 / 56.21 | 19.6 s | 27.9% | 1 | 4 | 0 | 1 / 0 |
| 2026-12-01 | wondersynapse | That hic isn't your stomach. | 40 s | 85.5 (95.7) | 1,387 · 154 · 42 | 31.4 / 18.5 / 70.39 | 12.6 s | 30.5% | 1 | 2 | 2 | 1 / 0 |
| 2026-12-02 | daftarnoor | قاسَ الأرضَ كلَّها… من فوقِ تلٍّ صغير (Biruni, adj) | 54 s | 85 (90) | 3 · n/a · n/a | 12.6 / n/a / n/a | 6.7 s | 66.7% | 0 | 0 | 0 | n/a / n/a |
| 2026-12-02 | secretfootfiles | Ten seconds left. And the goalkeeper ran forward. | 47 s | 85 (100) | 928 · 433 · 1,149 | 37.0 / 14.9 / 58.8 | 17.2 s | 27.7% | 0 | 0 | 0 | 0 / 0 |
| 2026-12-02 | wondersynapse | Goosebumps are for missing fur. | 45 s | 86 (100) | 1,336 · 130 · 1,004 | 31.2 / 22.4 / 49.18 | 14.0 s | 28.6% | 0 | 1 | 1 | 0 / 0 |
| 2026-12-03 | daftarnoor | أطفأوا السراجَ عمدًا… (Abu Talha) | 38 s | 86.5 (90) | 1,456 · n/a · n/a | 30.6 / n/a / n/a | 11.6 s | 40.0% | 0 | 3 | 0 | n/a / n/a |
| 2026-12-03 | secretfootfiles | Leeds rang United to buy a defender… sold them Cantona | 43 s | 85 (95) | 2,234 · 423 · 483 | 47.8 / 15.0 / 61.0 | 20.3 s | 27.1% | 1 | 5 | 0 | 0 / 0 |
| 2026-12-03 | wondersynapse | Why can't you crack a knuckle twice? | 37 s | 86.5 (100) | 2,276 · 178 · 1,071 | 42.3 / 29.4 / 61.88 | 15.8 s | 29.8% | 3 | 0 | 8 | 0 / 0 |
| 2026-12-04 | daftarnoor | سبقك بها عُكّاشة (Ukkasha) | 41 s | 86 (95) | 4 · n/a · n/a | 28.9 / n/a / n/a | 12.0 s | 100% | 0 | 0 | 0 | n/a / n/a |
| 2026-12-04 | secretfootfiles | He won the Cup with a broken neck. | 50 s | 87 (95.7) | 1,791 · 350 · 597 | 64.3 / 12.5 / 77.94 | 32.1 s | 30.6% | 9 | 5 | 0 | 0 / 1 |
| 2026-12-04 | wondersynapse | Stand up fast, and your blood drops. | 45 s | 85.5 (95.7) | 1,450 · 153 · 2,657 | 41.4 / 24.3 / 62.56 | 18.7 s | 28.3% | 16 | 1 | 0 | 0 / 5 |
| 2026-12-05 | daftarnoor | واللهِ إنّي لأُحبُّك (Mu'adh) | 34 s | 87 (90) | 184 · n/a · n/a | 27.8 / n/a / n/a | 9.5 s | 49.4% | 0 | 1 | 0 | n/a / n/a |
| 2026-12-05 | secretfootfiles | He refused to fly. Ever again. | 46 s | 86 (95.0) | 2,059 · 449 · 1,394 | 48.9 / 20.5 / 74.63 | 22.6 s | 29.5% | 0 | 0 | 0 | 0 / 1 |
| 2026-12-05 | wondersynapse | That squiggle isn't on your eye. | 46 s | 87 (100) | 1,278 · 128 · 1,513 | 73.9 / 21.2 / 55.53 | 34.1 s | 34.6% | 2 | 3 | 0 | 0 / 1 |
| 2026-12-06 | daftarnoor | دُلّوني على السوق (Ibn Awf) | 48 s | 86.5 (90) | 8 · n/a · n/a | 20.4 / n/a / n/a | 9.7 s | 66.7% | 0 | 0 | 0 | n/a / n/a |
| 2026-12-06 | secretfootfiles | He put lids on beetroot jars… (Lambert, repeat of 28 Nov) | 49 s | 87 (95.7) | 1,810 · 424 · 187 | 31.8 / 21.9 / 43.6 | 15.5 s | 26.6% | 1 | 2 | 0 | 0 / 0 |
| 2026-12-06 | wondersynapse | Your brain sees your own tickle coming. | 36 s | 86.5 (100) | 1,451 · 149 · 1,010 | 38.7 / 30.6 / 58.73 | 14.0 s | 32.7% | 1 | 1 | 0 | 0 / 0 |
(Length from the run logs; SFF length from the TikTok duration. YT % viewed is YouTube's average percentage viewed; IG and TT % = average watch ÷ length.)

**Diagnosis (D7)**
- **Near-zero reach (distribution, not content):** Daftar Noor IG collapsed 2–8 Dec. Biruni 3, Ukkasha 4, Ibn Awf 8, Hanzala 7 and Haytham 10 views; Mu'adh 184. From 9 Dec it recovered to 1,445–1,746 per reel with normal watch time. All were posted at the same 10:00 slot as the recovered reels, so it was account-level. Check Instagram Account Status / recommendation eligibility (needs the user; no login from here).
- **Repeat topic:** SFF posted Rickie Lambert twice (28 Nov and 6 Dec). The repeat got 187 YT views and 43.6% viewed (worst v3). Its YT curve fell from 125% to 57% by 20% of runtime. The used-players mirror in the repo only starts on 1 Dec, so the daily run could not see the 28 Nov post. Fixed via the SFF learnings file, which now lists the 26–30 Nov stories.
- **High skip → first frame:** no new high-skip videos. IG skip stayed at 27–35% on WS and SFF and 30–40% on distributed DN reels.
- **Mid drop → pacing:** WS still leaks between 10% and 20% of runtime. Goosebumps fell 107% → 60% there, Head Rush 113% → 86%. SFF's new stories hold much better: Ronaldo 1998 was at 107% at 20%, 83% at half-time and 66% at the end (90.7% average viewed), and Trautmann was at 69% at half.
- **Good retention, low reach:** WS TikTok (% viewed 22–31% at 128–178 views) until 9 Dec. Since then 223–464 views. That is a platform swing, not the videos.
- **Watched but no follows:** follows are still ~0 per video everywhere. IG followers: SFF 27 → 29, DN 36 → 39, WS 12 → 15. TikTok: WS 10, footballstories 7. YouTube subs: WS 32 → 35, SFF 34 → 36. Identity/CTA is not converting yet. The spoken CTA test showed no effect (below).
- **QC vs D7 (25 scored videos at D7, all channels, IG):** QC creative 85–87 has a rank correlation of 0.14 with views and 0.22 with % viewed. qc_gate auto (90–100) has −0.11 and 0.13. **QC does not track D7 performance.** It works as a floor gate, not a predictor; the creative scores sit in a 2-point band, so they can't rank videos. If the user wants QC to predict, the rubric needs a wider spread or a measured hook/retention proxy. That's a proposal, not a change.

## for channel/autopilot-log.md — Learnings (≤15 lines, 13 Dec)
- **WS v3 holds:** IG median 1,343 views (pre-v3 233), skip 32% (37%), shares 1.6/1k this week (0 pre-v3). YouTube median 985 (318). Head Rush, 2,657 YT views with 8 shares and 5 subs, is the best WS video so far.
- **WS TikTok recovered from 9 Dec:** 223–464 views vs ~150, and % viewed 17% → 29%. It is a distribution swing, so no format verdict comes from TikTok views.
- **SFF v3 keeps rising:** IG median 1,924 views this week (pre-v3 1,163), watch 20.9 s (12.8 s). Sparwasser at 2,703 is the best SFF reel. Comments are still ~0.
- **Reveal timing (football, decided 1 Dec): unchanged.** The same-video payoff stays.
- **SFF CTA test closed:** spoken A n=3 vs none B n=4 gave 0 follows and 0 comments in both. B led IG % viewed (45% vs 39%, hint). Default from now: no spoken CTA, end on the loop line.
- **SFF comment prompt (user's emoji prompt, 10–12 Dec):** 0 comments on 3 posts → hint. Run it to 6 posts. Competitors get comments with a two-option question (proposal to the user).
- **DN v3 retention holds when distributed:** this week 38% viewed, 17.6 s watch, 32% skip (pre-v3 10.1 s, 51% skip) → decided. Reach collapsed 2–8 Dec (account-level) and recovered on 9 Dec.
- **DN short vs long:** short n=6, long n=2 usable (4 longs fell in the collapse). 36% vs 38% viewed → **hint, no verdict**. Keep alternating.
- **DN core vs adjacent:** both adjacent tests this fortnight (Biruni 2 Dec, Haytham 8 Dec) fell in the collapse. Only Fatima is readable (n=1) → **hint, no verdict**. Run adjacent #4 this week. Adjacent share is 3/16 (19%), inside the band.
- **WS HOOKTEST:** cutaway n=8 vs symptom n=5 → hint (IG favours symptom, TT favours cutaway). **WS LEN:** long 5 vs short 6 → hint (IG favours long, TT short, YT tie). One more of each arm, then close both.
- **QC vs D7:** no correlation (n=25). QC stays a gate.
- Posting times are unchanged: no format has proven itself on every platform yet.

## for channel/growth-and-money.md — monetisation (13 Dec; all YouTube views are Shorts, channels started ~10 Nov so lifetime ≈ the 90-day window)
| Channel | Subs | Lifetime views | Early tier (500 subs + 3M/90d) | YPP (1,000 + 10M/90d; 20M from 1 Feb 2027) | 7-day YT views (4–10 Dec) |
|---|---|---|---|---|---|
| WonderSynapse | 35 (32) | 39,966 | 7.0% subs · 1.3% views | 3.5% · 0.40% | 9,272 |
| SecretFootFiles | 36 (34) | 39,987 | 7.2% subs · 1.3% views | 3.6% · 0.40% | 6,546 |
| Daftar Noor | n/a (not in Windsor) | n/a | n/a | n/a | n/a |
At ~1,000–1,300 YT views a day per channel, 3M in 90 days needs about 33K a day. Subs grow ~2–3 a week. As before, the lever is one breakout per channel, not volume.

## for channel/autopilot-log.md — weekly summary (13 Dec)
- WS: IG and YouTube are steady at ~1,300 and ~1,000 a video. Head Rush is the best WS video so far. TikTok recovered from 9 Dec.
- SFF: best week yet on IG (median 1,924, Sparwasser 2,703). Lambert was posted twice. The CTA test is closed, and comments are still ~0.
- DN: IG reach collapsed 2–8 Dec (5 reels <10 views) and recovered 9 Dec. Retention is up sharply when reels are distributed.
- Changes (through the learnings files the daily runs read; no scheduled-task prompt was edited):
  - WS: (1) inside-the-body visual by ~4 s, cut the setup line (retention leak at 10–20%). (2) Close HOOKTEST/LEN after one more of each arm.
  - SFF: (1) dedupe also against the 26–30 Nov stories. (2) CTA test closed, default no spoken CTA.
  - DN: (1) run adjacent #4 this week. (2) Favour challenge → decisive-answer stories.
- Competitor scan rewritten (docs/competitor-outliers.md). View counts come only from RSS (15 Shorts per channel), because YouTube dropped them from the Shorts tab and bot-checks per-video pages. No subtitles were read.

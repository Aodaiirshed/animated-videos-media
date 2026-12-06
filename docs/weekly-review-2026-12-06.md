# Weekly growth review — Sun 6 Dec 2026 (rows for project docs)
Project docs (channel/autopilot-log.md, topics-covered.md, used-players.md, competitor-outliers.md, 16-sahaba-log.md, growth-and-money.md) are not reachable from this scheduled run, so step 1 read the repo mirrors instead: docs/weekly-review-2026-11-29.md, docs/*pending-log-rows.md and reviews/*. Copy the sections below into the named docs.
**Data:** Windsor pulled 10 Nov–6 Dec at 09:45 UTC: IG 137 media, TikTok 101 videos, YouTube 86 videos, plus TikTok and YouTube retention curves for the pilots. The per-video CSV is docs/analytics/metrics-2026-12-06.csv. Numbers come from analyze.py and two small scripts (pilot.py and a D7 table builder), not from hand arithmetic.
**Gaps:** YouTube per-video data stops at 3 Dec (lag). Daftar Noor YouTube is not in Windsor. IG gives no follows per reel. Snapshots are cumulative at capture time, not age-matched: `--age-window D7` keeps only 12 rows and `48h` keeps 3, so **every comparison below is exploratory** (Growth V4). Ramadan-planner promo reels and football "#N answered" posts are left out of the story baselines. No vidIQ credits were used and the laptop was not connected.

## for channel/autopilot-log.md — pilot review (baseline = account median 12–25 Nov)
| Pilot | Platform | Views | % viewed | Avg watch | Skip | Shares/1k | Saves/1k | Follows/1k | Baseline median | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| Sleep Paralysis (WS, 51 s) | YouTube | 1,027 | 57.5% | 34.3 s | n/a | 2.9 | n/a | 3.9 subs/1k | 422 · 55.2% · 22.4 s · 0 · 0 | **Beats old format** |
| | Instagram | 428 | 27.4% | 14.0 s | 34.9% | 2.3 | 2.3 | n/a | 234 · 37.3% · 14.9 s · 38.3% · 0 | Better reach, skip, shares and saves; lower % (longer video) |
| | TikTok | 115 | 13.2% | 6.8 s | n/a | 0 | 0 | 0 | 449 · 19.2% · 7.1 s | Worse (TikTok reach collapsed from 25 Nov) |
| Fatima al-Fihri (DN adjacent, 56 s) | Instagram | 986 | 23.3% | 13.0 s | 46.8% | 2.0 | 7.1 | n/a | 554 · 17.0% · 9.0 s · 54.0% · 0 · 1.8 | **Beats old format on every metric** (n=1) |
| Adriano "Next Ronaldo" (SFF, 56 s) | YouTube | 1,048 | 54.1% | 34.4 s | n/a | 0 | n/a | 1.0 subs/1k | 1,089 · 59.0% · 23.2 s · 0 · 1.2 | Mixed: +48% watch time, slightly lower % and subs |
| | Instagram | 146 | 36.4% | 20.3 s | 37.8% | 0 | 0 | n/a | 1,421 · 41.4% · 13.4 s · 30.3% | Watch time up; reach failed (146, ~10% of normal) |
| | TikTok | 337 | 11.3% | 6.3 s | n/a | 0 | 0 | 0 | 158 · 18.4% · 6.2 s | Reach up (TikTok resumed); % lower |
**Drop-off.**
- Adriano on TikTok: 63% left at 1 s, 34% at 3 s, 20% at 7 s, 14% at 10 s, 4% from 30 s. Adriano on YouTube: 102% at 10% of runtime, then 77% at 20%, 61% at 30%, 46% at 50%, flat at about 38% from 77–86%, and 15% at the end.
- Sleep Paralysis on YouTube: 100% at 10%, 75% at 20%, 62% at 30%, 52% at 50%, 44% at 80%, 13% at the end.
- Both pilots lose most viewers between 10% and 30% of runtime (about 5–15 s). That is the context and explanation stretch after the hook, so the hooks hold and the leak is in the pacing of the second beat.
- The best TikTok curve so far is Knuckle Crack (3 Dec): 77% at 1 s, 61% at 3 s, 36% at 8 s, 18% at 30 s.

## for channel/autopilot-log.md — D7 TABLE (posts 23–29 Nov; IG row plus TT and YT views; QC n/a = before v3 scoring)
| Date | Account | Topic / hook | Length | QC | Views IG · TT · YT | % viewed IG / YT | Avg watch IG | Skip IG | Shares (all) | Saves IG | Comments IG | Follows TT / YT subs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-11-23 | wondersynapse | Send this to the friend who never backs down (Thermopylae) | 39 s | n/a | 925 · 390 · n/a | 40.6% / n/a | 15.7 s | 30.6% | 0 | 0 | 1 | 0 / n/a |
| 2026-11-23 | wondersynapse | Send this to the friend who can't say no (foot in the door) | 37 s | n/a | 139 · 465 · n/a | 30.3% / n/a | 11.1 s | 37.0% | 0 | 0 | 0 | 0 / n/a |
| 2026-11-23 | secretfootfiles | Send this to the mate who always shares his food | n/a | n/a | 552 · n/a · 936 | n/a / 65.2% | 13.0 s | 33.6% | 0 | 0 | 2 | n/a / 1 |
| 2026-11-23 | daftarnoor | ظلّت الملائكة تُظلّه بأجنحتها | n/a | n/a | 132 · n/a · n/a | n/a / n/a | 11.1 s | 54.0% | 0 | 0 | 0 | n/a |
| 2026-11-23 | daftarnoor | مات ابنها الصغير… فلم تصرخ | n/a | n/a | 6 · n/a · n/a | n/a / n/a | 3.4 s | 60.0% | 0 | 0 | 0 | n/a |
| 2026-11-24 | wondersynapse | Send this to the friend who never loses (sumo) | 39 s | n/a | 1,682 · 113 · n/a | 49.8% / n/a | 19.3 s | 24.2% | 0 | 2 | 0 | 0 / n/a |
| 2026-11-24 | wondersynapse | …buys anything "almost sold out" (scarcity) | 39 s | n/a | 460 · 360 · n/a | 41.9% / n/a | 16.3 s | 24.4% | 0 | 0 | 0 | 2 / n/a |
| 2026-11-24 | secretfootfiles | He fell to his knees on live TV and begged his country | ~42 s | n/a | 1,458 · n/a · 1,033 | 38.2% / 55.5% | 16.0 s | 27.0% | 0 | 3 | 5 | n/a / 3 |
| 2026-11-24 | daftarnoor | «لأعطينّ الراية غدًا…» | n/a | n/a | 554 · n/a · n/a | n/a | 9.0 s | 47.8% | 0 | 1 | 0 | n/a |
| 2026-11-24 | daftarnoor | ٣٠٠ نخلة غرسها النبي ﷺ بيده | n/a | n/a | 1,436 · n/a · n/a | n/a | 14.5 s | 33.0% | 1 | 7 | 4 | n/a |
| 2026-11-25 | secretfootfiles | At 18 he tweeted "life is rubbish with no money" | ~37 s | n/a | 184 · n/a · 328 | 35.7% / 66.1% | 13.1 s | 29.2% | 0 | 0 | 1 | n/a / 0 |
| 2026-11-25 | daftarnoor | «اللهم أعِزَّ الإسلامَ بأحبِّ هذين الرجلين» | n/a | n/a | 213 | n/a | 7.4 s | 68.9% | 0 | 0 | 0 | n/a |
| 2026-11-26 | wondersynapse | Sleep paralysis (pilot) | 51 s | n/a | 428 · 115 · 1,027 | 27.4% / 57.5% | 14.0 s | 34.9% | 4 | 1 | 0 | 0 / 4 |
| 2026-11-26 | secretfootfiles | First minute. Fractured skull. Then a record | ~37 s | n/a | 1,469 · n/a · 1,228 | 40.8% / 58.3% | 15.3 s | 21.7% | 0 | 1 | 6 | n/a / 1 |
| 2026-11-26 | daftarnoor | أقدم جامعة في العالم (adjacent pilot) | 56 s | n/a | 986 | 23.3% | 13.0 s | 46.8% | 2 | 7 | 2 | n/a |
| 2026-11-26 | daftarnoor | تسعة سيوف… تكسّرت في يده | 56 s | n/a | 15 | 33.2% | 18.5 s | 42.9% | 0 | 0 | 0 | n/a |
| 2026-11-27 | wondersynapse | Brain freeze (v3) | 47 s | n/a | 1,324 · 107 · 262 | 31.0% / 46.0% | 14.6 s | 32.5% | 0 | 1 | 0 | 0 / 0 |
| 2026-11-27 | secretfootfiles | 2018 in the stands, 2022 world champion | ~41 s | n/a | 1,478 · n/a · 1,255 | 42.4% / 70.5% | 17.2 s | 33.9% | 0 | 1 | 14 | n/a / 3 |
| 2026-11-27 | daftarnoor | اهتزّ عرشُ الرحمن… لموت رجلٍ واحد | n/a | n/a | 152 | n/a | 11.7 s | 56.7% | 0 | 0 | 0 | n/a |
| 2026-11-28 | wondersynapse | Wrinkly fingers (v3) | 39 s | 85 | 1,338 · 117 · 712 | 34.9% / 39.8% | 13.6 s | 27.2% | 5 | 1 | 0 | 0 / 1 |
| 2026-11-28 | secretfootfiles | £20 a day putting lids on beetroot jars | ~39 s | n/a | 1,312 · n/a · 244 | 37.8% / 52.8% | 14.6 s | 35.2% | 0 | 1 | 1 | n/a / 0 |
| 2026-11-28 | daftarnoor | رجلٌ واحد… أمر اللهُ نبيَّه ﷺ أن يقرأ عليه (Ubayy) | n/a | n/a | 9 | n/a | 20.4 s | 40.0% | 0 | 0 | 0 | n/a |
| 2026-11-29 | wondersynapse | Funny bone (v3) | 45 s | 86 | 1,328 · 160 · 967 | 35.4% / 45.5% | 15.9 s | 26.2% | 1 | 4 | 0 | 0 / 2 |
| 2026-11-29 | secretfootfiles | His heart stopped mid-match | ~35 s | n/a | 1,680 · n/a · 991 | 42.8% / 64.0% | 15.0 s | 25.3% | 9 | 1 | 7 | n/a / 3 |
| 2026-11-29 | daftarnoor | جُلَيْبِيب — لم يفتقده أحد إلا رسول الله ﷺ | 37 s | 86.5 | 1,297 | 35.8% | 13.2 s | 45.1% | 1 | 2 | 1 | n/a |
(~ = SFF length derived from the YouTube average view duration ÷ % viewed for the same upload.)

**Diagnosis (D7)**
- **Near-zero reach (distribution, not content):** five Daftar Noor reels got under 20 IG views despite normal watch time: 23 Nov (6), 26 Nov Khalid (15), 28 Nov Ubayy (9, 20.4 s avg watch), and this week Biruni 2 Dec (3) and Ukkasha 4 Dec (4). That is 2 of the 7 v3 posts. Ubayy's 20 s average watch says the people who saw it watched it, so the video isn't the problem.
- **High skip → first frame:** Daftar Noor's 25 Nov reel (68.9%) and 27 Nov reel (56.7%) were old-format openings. Football's TikTok first second is a weak spot (Adriano 63% left at 1 s, Trautmann 65%).
- **Good retention, low reach:** WonderSynapse on TikTok. Watch is up under v3 (7.1 → 9.6 s, 19% → 22%) but views are flat at 107–175 per video, so the packaging or distribution needs work, not the video. On football IG, Adriano was watched 20.3 s but reached only 146 accounts. That is n=1 and looks like a posting/distribution miss (same pattern as the DN cases).
- **Watched but few follows:** follows are still near zero on all channels (TikTok total +2 WS this week; YouTube subs +0 to +4 per video). IG followers: DN 28 → 36, SFF 22 → 27, WS 8 → 12.
- **QC vs D7:** 20 videos now carry a v3 QC score, but only 3 have reached D7. QC sits in a 85–87 band and does not track reach. Among all 20, a QC of 85 gave 3 IG views (Biruni) and a QC of 86 gave 1,650 (Thumama); WS 86.5 got 2,269 and WS 87 got 1,270. The auto score (95–100) doesn't separate them either. **Verdict: no correlation yet. QC works as a floor gate, not a predictor.** Retest when ≥10 scored videos have D7 snapshots.

## for channel/autopilot-log.md — Learnings (≤15 lines, 6 Dec)
- **WS v3 vs old (n=10 vs 40, not age-matched):** IG views 234 → 1,328 and skip 38.3% → 30.1% (decided); IG shares and saves 0 → 1 per video; YouTube views 422 → 839 (decided); TikTok views 449 → 142 (still collapsed). v3 stays. TikTok is the open problem.
- **SFF v3 stories vs Guess the Player (n=6 vs 24):** IG avg watch 13.4 → 20.4 s and % viewed 41% → 46% (decided); views 1,421 → 1,666; skip unchanged; **IG comments 5.5 → 0 (decided, worse)**. TikTok views 158 → 400 (confounded: no TikTok posts 24–29 Nov).
- **Reveal timing (football, decided 1 Dec): same-video payoff stays.** The split-reveal "#N answered" posts drew a median ~160 IG views with ~60% skip, and the next-day answer added no reach. The only thing the old format had that v3 lacks is comments → caption comment question (change 1).
- **DN v3 vs old (n=11 vs 13):** % viewed 17% → 31%, avg watch 9.0 → 13.0 s, skip 54% → 45% (all decided); median views fell (554 → 184) only because 2 of 7 posts got <10 views. When posts are distributed they reach 1,297–1,650.
- **DN short vs long** (suppressed posts excluded): short n=4, long n=2, % viewed 33.2% vs 30.9%, views 1,376 vs 1,237 → **hint, no verdict**. Both long posts this week (Biruni, Ukkasha) were the suppressed ones, which confounds the comparison.
- **DN core vs adjacent:** adjacent n=1 usable (Fatima 986 views, 23% viewed) vs core n=5 (1,455, 36%) → **hint**. Biruni (adjacent #2) got 3 views (suppressed), so no read. Two of 11 posts were adjacent, which is inside the 10–20% band.
- **WS hook test (cutaway 5 vs symptom 3):** IG and TikTok tie. On YouTube, symptom leads on % viewed (62% vs 49%) and views (967 vs 712) → hint.
- **WS length (long 4 vs short 3):** IG long leads (38% vs 35%), TikTok short leads (34% vs 23%) → hint, keep alternating.
- **SFF CTA test (spoken A vs none B):** A n=1, B n=2, and 3 later posts ran with no arm → stalled. Resume alternating.
- Posting times unchanged: no format has proven itself across all platforms yet.

## for channel/growth-and-money.md — monetisation (6 Dec; all YouTube views are Shorts, channels started ~10 Nov so lifetime ≈ the 90-day window)
| Channel | Subs | Shorts views | Early tier (500 subs + 3M/90d) | YPP (1,000 + 10M/90d; 20M from 1 Feb 2027) | 7-day YT views (27 Nov–3 Dec) |
|---|---|---|---|---|---|
| SecretFootFiles | 34 (29) | 32,250 | 6.8% subs · 1.1% views | 3.4% · 0.32% | 6,236 |
| WonderSynapse | 32 (26) | 32,631 | 6.4% subs · 1.1% views | 3.2% · 0.33% | 4,450 |
| Daftar Noor | n/a (not in Windsor) | n/a | n/a | n/a | n/a |
To reach 3M within the window, a channel needs about 46K views a day; each is at about 650–900. As last week, the lever is one breakout per channel, not volume.

## for channel/autopilot-log.md — weekly summary (6 Dec)
- WS v3 wins on IG and YT and loses on TikTok. Knuckle Crack (2,269 IG) is the best so far.
- SFF stories beat Guess the Player on watch time but lost comments. Adriano IG reach failed (146).
- DN v3 retention is up sharply, but 2 of 7 reels got under 10 views (distribution).
- Changes made (via the learnings files, which the daily runs read; no scheduled-task prompt edited):
  - WS: habit-you-do-daily topics; keep LEN/HOOKTEST alternation.
  - SFF: caption line 2 = one opinion question; resume CTA A/B alternation.
  - DN: keep LEN alternation; next adjacent test this week.
- Competitor scan rewritten (docs/competitor-outliers.md). Subtitles were blocked by YouTube's bot check, so it is title-based this week.

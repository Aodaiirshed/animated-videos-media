# Growth V5: stop the swipe (merged to main 17 Dec 2026)

Status: the owner approved merging the v5 rules into the daily runs on 17 Dec 2026 and asked for better animation in the next videos. Length, comment-prompt, two-part and paid-image changes stay off until he decides. Full playbook: the Claude doc "Breaking the 1–2K ceiling: growth playbook v5".

## Diagnosis (docs/analytics/metrics-2026-12-13.csv; cumulative, not age-matched snapshots)
- Videos stall near 1,000 views because about half of each test audience leaves in the opening seconds. YouTube engaged ÷ views: WS 47 %, SFF 51 % (medians). Instagram skip in 3 s: WS 34 %, SFF 31 %. TikTok: 34–61 % still watching at 3 s on the two curves we have; average watch 7–8 s.
- Staying past the opening tracks views: rank corr 0.67 on YouTube (n = 90; WS 0.65, SFF 0.56) and 0.66 for a low Instagram skip rate (n = 103). Median YouTube views by stay band: <40 % → 187 (n = 21), 40–50 % → 888 (25), 50–60 % → 1,030 (37), ≥60 % → 1,230 (7).
- Length is not the lever between 35 and 56 s: since 26 Nov, Instagram median views are ~1,450–1,480 in every length band.
- Second leak: the context line after the hook (curves lose most at 10–30 % of runtime: Adriano 102 % → 61 %, Goosebumps 107 % → 60 %).
- Shares per 1,000 views: WS 0.75, SFF 0.34, DN 0.74; comments 1.05, 2.42, 0.32; follows ≈ 0.5 per 1,000.
- Look: all 21 WonderSynapse frame 0s from 27 Nov to 17 Dec sit on one dark navy-teal base (mean luma 27–63/255); SFF uses round-head stick figures; Lewandowski's frame 0 (17 Dec) measured luma 24–25.

## Competitors (free, 17 Dec; no vidIQ credits)
- Body/medical: this month's top-10 "human body" Shorts on YouTube run 8–31 s (median 19 s; all 47 found: 32 s), visual-first (see-through/layer reveals) or a viewer test ("The human body can not do these 3 things", 1.85M, 25 s). Zack D. Films' "How Stitches Work" is 31 s and ends when the question is answered.
- Football: crowded with AI-made story channels (search returns mostly "make viral football shorts with AI" tutorials); breakouts carry a device (Tifo's A-or-B series 3.4–3.6×, 442oons' verdict 5.5×).
- Arabic Islamic: question hooks naming a crisis (astoor «من للعراق؟» 6.3×); storyteller-voiced clips 12–21× their channel median.
- Arabic money: thin supply on YouTube Shorts; paradox-question titles do best nearby.

## What changed on this branch
- skills/shorts-retention/SKILL.md: new §0 (frame-0 gate, first line, no context beat, but/so, hangers every 5–7 s, end when curiosity ends, optional choice beat); research list condensed into this file.
- skills/shorts-retention/references/{wondersynapse,secretfootfiles,daftarnoor,moneytrap}.md: v5 hook formulas.
- skills/shorts-retention/scripts/script_lint.py: SOFT `context_beat` (date/age line after the hook) and SOFT `and_then`; nothing new is HARD.
- skills/cinematic-animation/SKILL.md + references: v5 visual rules (faces with ≥6 expressions, framing, lit frame 0 and per-video key colour, text diet, wow beat ~10 s, motion and sound hits, FRAME0 log line).
- skills/viral-topic-research/SKILL.md + references: tenth score column "stakes"; v5 pillars per channel.
- skills/analytics-learning/learnings/{wondersynapse,secretfootfiles,daftarnoor}.json: v5 entries (lean/hint).
- skills/registry.json budgets (topic 2,700, script 3,700) and tools/tests/test_skills.py total-run threshold 14k → 16k tokens (+~1.4k tokens per daily run; Daftar Noor was already over 14k on main).
- tools/components/v5 (17 Dec, 6396e58): `Face` (10 expressions, blink, talk, gaze, rim light), `Figure` + `poses` (body rig with clothes, same pose angles as the old stick figure, `nearArmBack` keeps faces visible), `HookTitle` (hook words readable on frame 0), `ChoiceBeat`, `Hit`/`Flash`/`SpeedLines`/`KeyLight`/`whip`/`freeze`; README with per-channel notes; skills/cinematic-animation points to it. QA previews in CastDemo.tsx (not for publishing).
- tools/tests: new fixture + check for `context_beat`. `test_skills.py --fast`: 54/55 pass; the one failure (qc_gate mirrored-text fixture) fails on main in the same environment too. `test_review_loop.sh`: all pass.

## Unchanged
Narrators and tools/narration/channels.json, the review loop and ledger, QC hard gates and channels.json durations, posting times and cadence, narration budget, manual publishing for Money Trap, Daftar Noor's religious and no-people rules, the WonderSynapse HOOKTEST arms.

## Waiting for the owner
1. (done 17 Dec) Merge the v5 rules into the daily runs.
1b. Add the v5 block to the WonderSynapse, SecretFootFiles and Money Trap daily-task prompts (frame-0 gate, v5 components, WS frame 0 off the dark navy base, SFF faces instead of faceless silhouettes, Money Trap reads its own v5 notes). Text ready in docs/growth-v5-prompt-changes.md; not applied, because scheduled-task edits need the owner's explicit OK. Until then the runs get v5 only through the skills, and each prompt still wins where it disagrees.
2. Shorter length arm (WS and Money Trap 20–30 s, SFF and DN 30–40 s): needs channels.json `duration_s`/`duration_hard_s` and the daily prompts changed — see docs/growth-v5-prompt-changes.md.
3. Replace the SFF emoji comment prompt with an A-or-B question (it was the owner's request).
4. One two-part story a week per channel, judged on follows per 1,000.
5. Paid AI hero images (price quote first; conflicts with WS "no random AI images").
6. vidIQ credits for an outlier search of small channels (standing rule: free tools only).

## Sources
- YouTube Shorts distribution in YouTube's words (OutlierKit): https://outlierkit.com/resources/youtube-shorts-algorithm/
- Engaged views explained: https://blog.youtube/inside-youtube/engaged-views-youtube-explained/
- Shorts view-count change, 31 Mar 2025: https://techcrunch.com/2025/03/26/youtube-is-changing-how-youtube-shorts-views-are-counted
- Related video on Shorts: https://support.google.com/youtube/answer/14075157
- Inauthentic content policy: https://support.google.com/youtube/answer/1311392
- YouTube Shorts deep dive (first seconds): https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/
- YouTube metric definitions: https://support.google.com/youtube/answer/12220281 and https://support.google.com/youtube/answer/9314415
- Instagram Reels skip rate (Meta): https://developers.facebook.com/blog/post/2025/12/03/instragram-api-updates/
- How TikTok recommends videos: https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you/
- TikTok AI-generated content control: https://techcrunch.com/2025/11/18/tiktok-now-lets-you-choose-how-much-ai-generated-content-you-want-to-see/
- TikTok creative best practices: https://ads.tiktok.com/resources/help/article/creative-best-practices
- Loewenstein 1994, information-gap theory of curiosity: https://doi.org/10.1037/0033-2909.116.1.75
- Parker & Stone's but/therefore rule: https://www.cheatsheet.com/entertainment/south-park-trey-parker-and-matt-stone-1-rule.html/
- Zack D. Films "How Stitches Work" breakdown: https://danielrusnok.substack.com/p/how-a-faceless-channel-engineered

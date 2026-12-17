Channel: الفخ المالي (money-trap-ar)
# EP18 — ألفانِ بخمسةٍ بالمئة… فلماذا أخذَ ستّين؟ (cashback rate capped after the first 1000) · 46.4 s · for manual upload (17 Dec 2026)
Topic: no moneytrap/gpt-topics.md and the backlog is used up, so I used GPT's next-topic pitch from the EP17 review (cashback cap; no earlier rewards episode). Repo revision 8702636.
Why: some cashback cards pay the headline rate only up to a spending limit, then a lower rate (Chase Freedom Flex: 5 % on up to $1,500 per quarter, then 1 %; U.S. Bank Cash+: 5 % on the first $2,000, "Purchases over $2,000 … will earn 1%"). Fictional terms, no issuer named in the narration; the fair line says a cap is not deception, it changes the sum.
Applied from the EP17 review (reply.md): labelled payoff blocks for a muted read («أول ألف» / «الألف الثاني», each chipped 1000, rewards chipped +50 / +10); digits only in LTR chips; short fair line (3.1 s); every hold ≤2 s (max beat gap 1.75 s); spending already planned ("كعادتِه"), and the payoff says «ولا تُنفقْ أكثرَ لتطاردَ المكافأة».

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 8.5/10) «ألفانِ بخمسةٍ بالمئة… فلماذا أخذَ ستّين؟» Frame 0: card + «5%» pill + «2000» tag, coins already pouring into a short stack beside a dashed «100» ghost stack; at «ستّين» the stack stops at 6 coins, red «60».
2) (question, 7.5/10) «لماذا توقّفت الخمسةُ بالمئة فجأة؟» Gives the mechanism away; weaker frame 0.
3) (challenge, 7/10) «كم يستردُّ سامي من ألفين؟» Interactive but needs the rate first; abstract on frame 0.

## Script by scene (final times, s)
- 0.1 hook «أَلْفانِ بخمسةٍ بالمئة… فلماذا أخذَ… ستّين؟»
- 4.0 situation «اختارَ سامي بطاقةً تُرجِعُ خمسةً بالمئة على البقالة. وفي ثلاثةِ أشهر، دفعَ بها ألفين كعادتِه… وانتظرَ مئة.»
- 11.0 reveal (24 %) «لكنْ هذه هي اللعبة: للخمسةِ بالمئة سقف. أوّلُ ألفٍ أعطاه خمسين. وبعدَ السقف، صارَ المعدّلُ واحدًا بالمئة… والألفُ الثاني أعطاه عشرةً فقط.»
- 21.0 evidence «وهذا ما تقولُه شروطُ بطاقاتٍ حقيقيّة: خمسةٌ بالمئة حتى حدٍّ معيّن، ثم واحد. وتحذّرُ هيئةُ حمايةِ المستهلكِ الماليّة الأمريكيّة من شروطٍ غامضةٍ أو مخفيّة… تحرمُ الناسَ مكافآتِهم.»
- 33.6 fair «والسقفُ ليس خِداعًا… لكنّه يغيّرُ الحساب.»
- 37.0 payoff «فاسألْ قبل أن تختار: عندَ أيِّ حدٍّ يتوقّفُ هذا المعدّل؟ ولا تُنفقْ أكثرَ لتطاردَ المكافأة.»
- 43.2 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment (16.0–17.8 s): the gold 5 % pill rides the first 1000, smashes into the striped cap wall and drops to a grey 1 % on the second, equal 1000.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 2 takes (1 regeneration).
- Take 1 (both ASR passes): «تَعِدُه» heard «تعيده», «اشترى كعادتِه» → «اشترك عادته», «فأعطاه» → «فعطاه», «مكتوبٌ» → «مكتوبا», «ستّين» → «الستين». Fix: «تُرجِعُ», «دفعَ بها ألفين كعادتِه», «والألفُ الثاني أعطاه», «وهذا ما تقولُه شروطُ», «أخذَ… ستّين».
- Tempo T = 1.17 (rubberband, formants preserved). Raw 53.25 s → 45.5 s VO. Speech-only ≈ 143 wpm; listen_check gives 130.5 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor) on the final VO: PASS, WER 0.01, no names missed; align_ar matched 99/99. Per-scene pass clean except false alarms: hook clip once heard «ستين» as «زدتين» (the full pass hears «ستين»), «الصقف» spelling variant, digits written as numerals by Whisper.
- narration_cost_usd 0.0117 (final take; 2 takes ≈ $0.024) · shared_month_spend_usd 1.626 of $6 · backend_job_id 20261217T120035-moneytrap-70f6ee26 (take 1: 20261217T115525-moneytrap-17221999).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Chase Freedom Flex page: "Activate each quarter to earn 5% cash back on up to $1,500 in combined purchases"; after that "you go back to earning 1%".
- U.S. Bank Cash+ page: "on your first $2,000 in combined eligible purchases each quarter"; "Purchases over $2,000 in the 5% categories will earn 1% cash back."
- NerdWallet (Citi Custom Cash review): "up to the first $500 spent, 1% cash back thereafter" (card closed to applications since May 2026; supporting only).
- CFPB press release (9 May 2024): "Credit card issuers impose vague or hidden conditions that keep consumers from receiving rewards"; Issue Spotlight: complaints "resulted in consumers not receiving the rewards they were promised". Goodwin's summary of the Spotlight repeats "vague or hidden conditions".
- Legitimate vs not: the cap is disclosed in the terms; the video says so («ليس خداعًا») and names no issuer as deceptive. Issuers appear only in the small source line as examples of the structure. CFPB's warning is about conditions in general, not about caps.

## QC
QC machine: PASS auto 100.0 | 46.4 s | LUFS -14.1 TP -1.9 | beats 14.2/10 s, max gap 1.75 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2), no soft warnings.
Fixed on stills before the render: «5%» was missing on frame 0 (now on from frame 0, slams on «بخمسة»); «أخذ» overlapped the «60» chip; «ترجع لك» touched the 5 % pill; the thought bubble sat on Sami's head; the terms row read 5% → → bar (now 5% ← cap ← 1%); the check covered «ليس خداعًا»; «لكنه يغيّر الحساب» overlapped Sami; the payoff 5 % pill slid under the cap bar.
Standard v3 self-score 83 (under the 85 target; no hard fail): hook 8.5, script 8.5, pacing 9, animation 8, motion 8, camera/scenes 7.5, audio 8, emotion 7.5, readability 8.5, accuracy 9.5.
Sound: voice + SFX only (58 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Loudnorm, then gain + limiter passes. Production cost: narration ≈ $0.024; everything else $0.
Playback: I checked stills, the contact sheet and the ASR passes; I didn't watch it at normal speed.

## Weak spots
- 20.7–21.1 s: the crossfade from the reveal total into the evidence sheet briefly lays a pale sheet over the «60 / 100» result.
- Evidence part 2 is mostly a sheet blurring; the coins bouncing off glass is small and low on the frame.
- Sami is small again; the blocks, wall and coin stacks carry the story.

## Questions for GPT
1. Muted at 360 px, does «1000 | wall | 1000» with +50 / +10 stacks read as "same spending, less reward" without narration?
2. Is the fair line «ليس خداعًا… لكنه يغيّر الحساب» balanced, or does the CFPB line right before it make caps sound worse than the sources say?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-17-ep18-cashback-cap.mp4

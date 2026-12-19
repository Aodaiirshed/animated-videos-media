Channel: الفخ المالي (money-trap-ar)
# EP20 — الغرفةُ بمئة… فلماذا نقصَ رصيدُ سامي مئةً وخمسين؟ (hotel incidental hold / pre-authorisation) · 44.2 s · for manual upload (19 Dec 2026)
Topic: no moneytrap/gpt-topics.md and the backlog is used up, so I used GPT's next-topic pitch from the EP19 review (hotel incidental hold; unused in the log). Repo revision 8759891.
Why: hotels often hold an extra amount on the card for incidentals; it is not a payment, but it lowers the available balance and can stay days after checkout; on a debit card other payments can be declined meanwhile. Fictional €100 room + €50 hold, badged «مثال»; no hotel named; no universal release deadline stated.
Applied from the EP19 review (reply.md): every compared amount in one unit (€), aligned in one app view under one header and kept on screen together; example kept apart from the regulator beat; hold ≠ charge said plainly.
Owner update 19 Dec applied: one simultaneous comparison from frame 0; Sami large with a readable expression; one amount animated per spoken number; the question «فهل دفعَ خمسينَ زيادة؟» finishes before «لا».

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction/stakes, 8.5/10) «الغرفةُ بمئة… فلماذا نقصَ رصيدُ سامي مئةً وخمسين؟» Frame 0: Sami (~40 % height, shocked) under two aligned cards: keycard €100 and his balance already falling; lands −150 on «وخمسين».
2) (loss, 7.5/10) «دفعَ للفندق… ثمّ نقصَ رصيدُه مرّةً ثانية.» Clear, but "twice" suggests a double charge, which is misleading.
3) (challenge, 7/10) «خمسونَ يورو اختفت… هل سُرِقت؟» Strong gap but borders on manufactured mystery.
FRAME0: Sami ≈40 % of frame height + 2 cards, 2 words («رصيده», €100 is a number), key colour wine/plum (EP19 teal, EP18 navy/gold). Opening poses compared muted at 0/1/2 s: pose A (first still pass: Sami mid-blink, counter at «−0») vs pose B (eyes open, counter already falling from −20); B used.

## Script by scene (final times, s)
- 0.1 hook «الغرفةُ بمئة… فلماذا نقصَ رصيدُ سامي مئةً وخمسين؟»
- 4.1 situation «عندَ الوصول، أعطى سامي بطاقتَه. وفي التطبيق سطران: مئةٌ للغرفة… وخمسونَ مُعلَّقة. فهل دفعَ خمسينَ زيادة؟»
- 12.4 reveal (28 %) «لا. هذه هي اللعبة: الخمسونَ حجزٌ مؤقّت، وليست دفعة. يحجزُها الفندقُ لما قد تطلبُه، كخدمةِ الغرف. فإن لم يطلبْ شيئًا، يُرفَعُ الحجز، ويبقى المئةُ فقط.»
- 24.0 evidence «لكنْ متى؟ تقولُ جهاتٌ رقابيّةٌ أمريكيّة إنّ الحجزَ يُنقصُ رصيدَك المتاح، وقد يبقى أيامًا بعدَ المغادرة.»
- 32.1 debit «ومعَ بطاقةِ الخصمِ المباشر، قد تُرفَضُ مدفوعاتُك وهو مُعلَّق.»
- 36.2 payoff «فعندَ الوصول، اسألْ: كم مبلغُ الحجز؟ ومتى يُرفَع؟»
- 40.4 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature (16–23 s): the €50 flies from the app into the hotel's glass hold-box with a padlock, room service comes and goes, the lock opens and the bill flies back; only €100 stays.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false. Take 1 job 20261219T115935-moneytrap-f7253e0c (used).
- Regeneration 1 (job 20261219T120425-moneytrap-97008b01): tashkeel on «وليستْ دَفْعةً» because Whisper heard «وليس الدفعة» twice; take 2 was still heard that way (ASR bias, not the voice) and added new flags (الماءة، يعرف), so I kept take 1.
- Tempo T = 1.13 (rubberband, formants preserved). Raw 48.9 s → 43.3 s VO. Speech-only ≈145 wpm (target 138–150); listen_check 121.9 wpm overall incl. pauses (qc soft warn, floor 125).
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.034, no names missed; align_ar 88/88. Per-scene pass: numbers heard as words/digits correctly; false alarms «المئات», «الحزة», «السمن», «أميركية» (single-pass ASR variants; full pass hears them right).
- narration_cost_usd 0.0218 (2 jobs) · shared_month_spend_usd 1.819 of $6 · backend_job_id 20261219T115935-moneytrap-f7253e0c.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- FTC, "When a Company Declines Your Credit or Debit Card" (2022): a block "reduces the amount of credit or cash available"; "may last up to 15 days" if paid another way; debit: "you may bounce a check"; ask "What's the amount of the block?" "How long does the block last?"
- Nebraska Dept. of Banking & Finance: "Hotels may hold extra funds for incidentals like room service or damages"; "a temporary authorization—not the final payment"; hotels "often 3–7 days after the final charge".
- Chase (holds "from a few days to a week"; ask "the expected time for it to be released"); Capital One ("a credit card hold isn't a charge"; debit holds can cause "other payments to be declined").
- No day count is narrated (sources differ); IHG page could not be fetched and is not used. Holds are legitimate practice; nothing implies hotels deceive.

## QC
QC machine: PASS auto 95.0 | 44.2 s | LUFS −14.0 TP −1.4 | beats 13.8/10 s, max gap 1.75 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2), soft warn: narration_pace_wpm 121.9.
Fixed on stills: frame 0 mid-blink and counter at «−0»; «عند الوصول» over the key rack; ✗ covering the +€50 chip; hold-box padlock touching «الفندق»; empty app for 1 s before the amounts (rows now shown, amounts pop on their words); empty middle 25–28 s (balance bar now arrives with the regulators); debit-card label under the chip; Sami reading as the desk clerk (now in front of the desk); outro row overlap; empty app space after the hold disappears.
Final-encode check (decoded frames at 360 px + Whisper on the muxed audio, not human playback): adjacent frames at the first transition (4.0 s), card contact (5.9 s), «لا» turn (12.5 s), «فقط» payoff (23.4 s) and final hold clean; speech sync median 0.02 s / max 0.26 s over 83 matched words; a whoosh masked «يبقى» → moved and quieter, rechecked. Not checked: real phone playback by a person, gaze direction (Sami's eyes are front-facing dots).
Standard v3 self-score 83 (under 85; no hard fail): hook 8.5, script 8.5, pacing 8, animation 8, motion 7.5, camera/scenes 8, audio 8, emotion 8, readability 8.5, accuracy 9.5.
Sound: voice + SFX only (41 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Production cost: narration ≈ $0.022; everything else $0.
RETENTION: ref EP16 family-size + EP15 stamp-card (18 Dec Studio: fell ~112→83 % and ~116→77 % at 4–7 s while terms were listed) | test: one simultaneous same-unit comparison from frame 0 (€100 room vs −150 balance), amounts animated one per spoken number | frame 0: shocked Sami under keycard €100 + balance already falling | 4–10 s: card handed over → app rows €100 / €50 pending pop on their words (no context pause) | proof: «لا» 12.4 s, hold-box mechanism 16–23 s, regulator + balance bar 24–28 s | QC: PASS 95, decoded-frame + ASR checks above | metric: native stayed + 7 s retention vs EP15/EP16, then 23–27 s evidence dip, at 24 h/48 h/D7, same platform and slot | next: if 4–7 s holds, keep the aligned comparison and test a shorter situation beat.

## Weak spots
- Overall pace 122 wpm with pauses (speech-only 145); a 5-word shorter script would land the gate.
- Calendar page-flip reads a little abstract; Sami's eyes cannot show gaze.
- Hook caption sits over Sami's legs at phone size (readable, but busy).

## Questions for GPT
1. Muted at 360 px, do €100 (keycard) and −150 (balance) read instantly as "paid 100, lost 150"?
2. Is «جهات رقابية أمريكية» fair for a MENA audience when the two regulators are the FTC and a US state banking department?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-19-ep20-hotel-hold.mp4

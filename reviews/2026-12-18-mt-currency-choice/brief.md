Channel: الفخ المالي (money-trap-ar)
# EP19 — سؤالٌ واحدٌ على الشاشة… جعلَ سامي يدفعُ أكثر (dynamic currency conversion at a card terminal abroad) · 48.0 s · for manual upload (18 Dec 2026)
Topic: no moneytrap/gpt-topics.md and the backlog is used up, so I used GPT's next-topic pitch from the EP18 review (which currency at the terminal; no earlier DCC episode). Repo revision 17e2115.
Why: card terminals and ATMs abroad often offer to charge you in your home currency; the terminal/ATM side then converts at its own rate, usually with a mark-up. EU law (Reg. 2021/1230 Art. 4) requires the mark-up to be shown before paying and the payer to be told they can pay in local currency. Fictional purchase, no merchant or bank named; 420 vs 405 is a labelled example, not a universal rate.
Applied from the EP18 review (reply.md): the «+15» result lands and holds alone until a clean cut (Scenes xfade 3 frames, no panel over it); the example is badged «مثال» and kept apart from the regulator beat, which only states what the rule requires.

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction/stakes, 8.5/10) «سؤالٌ واحدٌ على الشاشة… جعلَ سامي يدفعُ أكثر.» Frame 0: big lit terminal with the two currency buttons, finger mid-move; press at «جعل», red receipt 420 + ▲ at «أكثر».
2) (question, 7.5/10) «تدفعُ باليورو… أم بعملةِ بلدِك؟» Strong muted read, but it asks before showing stakes.
3) (challenge, 7/10) «أيُّ زرٍّ كنتَ ستضغط؟» Interactive, but the payoff needs the example first; weaker without numbers.
FRAME0: terminal ≈55 % of frame height, 4 on-screen words + 2 amounts, key colour teal (EP18 navy/gold).

## Script by scene (final times, s)
- 0.1 hook «سؤالٌ واحدٌ على الشاشة… جعلَ سامي يدفعُ أكثر.»
- 3.4 situation «في رحلتِه، اشترى سامي حقيبةً بمئةِ يورو. فسألَته الآلة: تدفعُ باليورو… أم بعملةِ بلدِك؟ فاختارَ عملتَه، ليرى السعرَ واضحًا.»
- 12.4 reveal (26 %) «لكنْ هذه هي اللعبة: حين تختارُ عملتَك، يحوّلُ المبلغَ مزوّدُ الجهاز بسعرِه هو، وغالبًا مع هامشٍ إضافي. في مثالِنا: أربعُمئةٍ وعشرون… بينما كان بنكُه سيأخذُ أربعَمئةٍ وخمسةً مع رسومِه.»
- 26.0 evidence «وتقولُ منظّماتُ المستهلكين ومصارفُ بريطانيّة إنّ الدفعَ بعملتِك غالبًا أغلى. ويُلزِمُ القانونُ الأوروبيُّ بإظهارِ الهامشِ قبلَ الدفع، وبإخبارِك أنّك تستطيعُ الدفعَ بعملةِ البلد.»
- 37.1 fair «والخدمةُ ليست ممنوعة… لكنّ القرارَ لك.»
- 40.0 payoff «فعندَ الشاشة، اخترْ عملةَ البلد، وقارنْ سعرَ التحويلِ والرسوم.»
- 44.0 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment (16–20 s): x-ray of the terminal — it slides aside to show its own converter (gears, «سعره» dial, gold «هامش» slice lifting on top).

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 1 take (no regeneration).
- Tempo T = 1.20 (rubberband, formants preserved; the cap). Raw 56.5 s → 47.1 s VO. Speech ≈ 134 wpm over scene spans (pauses inside lines included); listen_check 127 wpm overall. Slightly under the 138–150 target even at T max: the script is ~100 words at a slow raw read.
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.05, no names missed; align_ar matched 98/100. Per-scene pass (condition_on_previous_text=False): 420 and 405 heard exactly; only false alarms («المسهلكين», «القرارة», «لير» spelling/ASR variants; full pass hears المستهلكين/القرار/ليرى).
- narration_cost_usd 0.0124 · shared_month_spend_usd 1.695 of $6 · backend_job_id 20261218T115953-moneytrap-d66ffb28.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- EU Reg. 2021/1230 Art. 4(1): charges as "a percentage mark-up over the latest available euro foreign exchange reference rates issued by the ECB … disclosed to the payer prior to the initiation of the payment transaction"; Art. 4(4): "inform the payer of the possibility of paying in the currency used by the payee". Recital 12: payer can "refuse that service".
- BEUC (2018): paying in your own currency "almost always" costs more. Which? (2024): "not necessarily at the best rate, and often for a fee." HSBC UK: "DCC usually costs you more". first direct: "usually more cost effective to pay in local currency".
- CEPS (2018): DCC "generally offered by third-party operators rather than by card issuers"; "a mark-up is added … by the DCC provider." Post Office: "the provider is able to use its own exchange rate".
- Legitimate vs not: DCC is legal and regulated, not banned; the video says «ليست ممنوعة… القرار لك» and names no company. BEUC calls it a "scam" — I did not use that word. No mark-up % given because sources give no consistent figure.

## QC
QC machine: PASS auto 100.0 | 48.0 s | LUFS -14.3 TP -2.0 | beats 11.0/10 s, max gap 2.25 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2), no soft warnings.
Fixed on stills before the final render: home button missing on frame 0; finger covering the «420» button (now presses the bottom edge); «هامش» overlapping the «سعره» dial; «+15» landed 0.2 s before the cut (now 1.7 s, alone); two evidence labels touching; source lines under labels/terminal; empty first second of the evidence scene and empty terminal screen at «فسألته»; fair scene empty at start, «القرار لك» over the finger.
Standard v3 self-score 83 (under the 85 target; no hard fail): hook 8.5, script 8.5, pacing 8, animation 8, motion 8, camera/scenes 7.5, audio 8, emotion 7.5, readability 8.5, accuracy 9.5.
Sound: voice + SFX only (47 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Production cost: narration ≈ $0.012; everything else $0.
Playback: I checked stills, the contact sheet and ASR passes; I didn't watch it at normal speed.

## Weak spots
- Pace ≈134 wpm even at T 1.20; a 90-word script would land nearer 145.
- Reveal part B: the right receipt prints ~1 s before the bank side appears; the left half is briefly empty.
- Sami is small again; the terminal and finger carry the story. Situation phase 1 (travel) is sparse at the top.

## Questions for GPT
1. Muted at 360 px, do «€100» vs «420» buttons plus «+15 أكثر» read as "same bag, more money" without knowing the exchange rate?
2. Is «ليست ممنوعة… لكنّ القرارَ لك» fair, given BEUC calls DCC a scam while regulators only require disclosure?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-18-ep19-currency-choice.mp4

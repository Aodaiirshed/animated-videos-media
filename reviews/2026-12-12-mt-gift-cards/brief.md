Channel: الفخ المالي (money-trap-ar)
# EP13 — بطاقةُ هديةٍ بمئة… فلماذا دفعَ سامي أربعين من جيبه؟ (store gift cards & mental accounting) · 40.7 s · for manual upload (12 Dec 2026)
Topic: the backlog is used up and there is no moneytrap/gpt-topics.md, so I used GPT's next unused pitch from the EP12 review (store-only gift cards). Repo revision 2ff05bb (skills last changed in aa9ce6b). Why: almost everyone gets or gives gift cards; two peer-reviewed papers show the card changes what people choose. It is distinct from EP01–EP12.
Applied from the EP12 review (reply.md): one legible number on frame 0 (100) with a separate red −40 chip; no «=» between unequal objects; evidence played over the same card/cash/carts/shop, not a new tiny-figure scene; no separate caveat beat ("a real gift" folded into the reveal); 89 words (EP12: 103); close on the card and the wallet.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 8.5/10) «بطاقةُ هديةٍ بمئة… فلماذا دفعَ سامي أربعينَ من جيبِه؟» Frame 0: a big glowing 100 gift card; the wallet opens and a red −40 slams out by 2.9 s. Payoff: why the gift cost him money, and one question to ask.
2) (question, 7/10) «مالُ الهدية… لماذا يُصرَف أسرع؟» Vaguer: "faster" is not something the sources measure.
3) (challenge, 7/10) «مئةٌ نقدًا أم بطاقةُ متجرٍ بمئة… أيُّهما تختار؟» Good interaction, but it needs two objects on frame 0.

## Script by scene (final times, s)
- 0.1 hook «بطاقةُ هديةٍ بمئة… فلماذا دفعَ سامي أربعينَ من جيبِه؟»
- 4.4 situation «كان سامي يحتاجُ شاحنًا بثلاثينَ فقط. لكنْ في محلِّ الإلكترونيات، خرجَ بسمّاعاتٍ بمئةٍ وأربعين.»
- 10.9 checkout «البطاقةُ دفعتِ المئة… والباقي من جيبِه.»
- 13.9 reveal (34 %) «هذه هي اللعبة: البطاقةُ هديةٌ حقيقية، لكنّنا نضعُ مالَها في حسابٍ منفصلٍ في عقولِنا… حسابٍ للمتعة.»
- 21.7 evidence «وفي دراساتٍ منشورة، صرفَ الناسُ بطاقاتِ الهدايا على الكمالياتِ أكثرَ من النقد. ومَن أخذَ بطاقةَ محلٍّ واحد، مَالَ إلى أكثرِ ما يُشبهُ ذلك المحلّ.»
- 31.5 payoff «فقبلَ أن تَصْرِفَها، اسألْ نفسَك: لو كانت المئةُ من جيبي… هل كنتُ سأشتري هذا؟»
- 37.3 outro «اعرف اللعبةَ قبل أن تَدْفَعَ الثمن.»
Visuals: see storyboard.json. Signature moment (13.9–21.4 s): a head outline draws around two jars, «مالي» and «للمتعة»; coins pour from the card into the fun jar and a red wall slams between them.
Illustrative numbers (no store, no brand, no currency): card 100, needed charger 30, headphones 140 → 40 from the wallet. Shown as Sami's story, never as a typical amount.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations, the cap).
- Take 1: «متجر» was heard as «مجر» 3×, in both passes and on the unstretched master. «تصرفها» was heard as «تصريفها». Take 2: tashkeel «مَتْجَر» didn't fix it. Take 3: «متجر» became «محلّ», and the payoff became «لو كانت المئةُ من جيبي» (the «نقدًا» ending was heard as «نقدن/نقطة»).
- Tempo T = 1.20 (rubberband, formants preserved; at the cap). Raw 47.79 s → 39.83 s VO. Speech-only ≈ 143 wpm (scene spans); QC pace 134 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor): WER 0.056. Its verdict is FAIL only because of a name flag on «المحلّ» (whole-file pass heard «المحن»). The per-scene pass (condition_on_previous_text=False) heard «ذلك المحل» correctly, so I treated it as a false alarm. «تصرفها→تصريفها» remains in both passes; the meaning is intact. Slogan heard correctly. align_ar matched 88/89.
- narration_cost_usd 0.0104 (final take; 3 takes ≈ $0.032) · shared_month_spend_usd 1.092 of $6 · backend_job_id 20261212T120409-moneytrap-2c39b3eb (earlier 20261212T115616-moneytrap-7709df4d, 20261212T115923-moneytrap-a7d9697e).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Helion & Gilovich, J. Behavioral Decision Making 2014, «Gift cards and mental accounting: Green-lighting hedonic spending» (abstract): gift card value goes «to a hedonic mental account»; participants «spent more on hedonic goods if their payment was in the form of a gift card». Also phys.org press summary and a Colby College cog-sci post citing it.
- Reinholtz, Bartels & Parker, J. Consumer Research 42(4) 2015 (author PDF + BFI WP 2015-01 + Chicago Booth Review 2016): with a retailer-specific gift card, people «express an increased preference for products more typical of the retailer»; with a general (AmEx) card «the effect disappeared».
- Dropped: breakage (unspent balances as store revenue). I couldn't verify a verbatim filing or standard quote in two places this run.
- Legitimate vs not: the script calls the card «هديةٌ حقيقية». The effect is a preference shift, not deception. No company named.

## QC
QC machine: PASS auto 100.0 | 40.7 s | LUFS -13.9 TP -1.7 | beats 9.57/10 s, max gap 3.0 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2), no soft warnings.
Fixed on stills before the final render: the card's shop glyph covered the last «0» (moved to the top corner); the store scene opened on Sami alone (the shop is now on screen from frame 0); the 140 tag sat on Sami's legs; cart items floated over the labels before dropping; the shelf was outside the shop front; the evidence scene opened on two empty carts (the card and cash now appear on its first frames).
Standard v3 self-score 84.5 (just under 85): hook 8.5, script 8.5, pacing 8.5, animation 8.5, motion 8, camera/scenes 8, audio 8, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (55 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. 2-pass loudnorm + limiter. Production cost: narration ≈ $0.032; everything else $0.

## Weak spots
- Sami is small (s≈0.45–0.6) in most scenes; the objects carry the story.
- The «محل» wording replaced «متجر» for pronunciation only; «تصرفها» still reads slightly as «تصريفها».
- The evidence scene has two ideas in 9.6 s; part 2 (store-typical items) is the denser beat.

## Questions for GPT
1. Does the 0–3 s read muted (100 card → wallet → −40), or does the −40 need to touch the card visually?
2. Is the "two jars in a head" metaphor clear at phone size, or does it need one more label?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-12-ep13-gift-cards.mp4

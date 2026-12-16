Channel: الفخ المالي (money-trap-ar)
# EP17 — دفعَ ثمنَ سنتين… واشترى سنةً واحدة (extended warranty overlapping the maker's warranty) · 41.6 s · for manual upload (16 Dec 2026)
Topic: no moneytrap/gpt-topics.md and the backlog is used up, so I used GPT's lead pitch from the EP16 review (dedupe: no earlier warranty episode). Repo revision fcc9129.
Why: a store "protection plan" sold at the till often starts on purchase day, so its first year sits on top of the maker's warranty. The FTC says your warranty "may cover the same repairs for the same time". Fictional example only, no retailer named, and the script says a plan can be worth it if it adds cover you don't have.
Applied from the EP16 review (reply.md): two separate objects on frame 0, with the action landing on one; «=» joins only repairs/periods, never prices; the 150 cost sits on its own tag; evidence is shown as text cards and icons, with no unscaled bars.

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 8.5/10) «دفعَ ثمنَ سنتين… واشترى سنةً واحدة.» Frame 0: glowing washer, «150» tag and a two-year gold strip filling. At 1.3 s the maker's shield slides over year one (red) and «الجديد فعلًا» lands on year two.
2) (question, 7.5/10) «ضمانٌ إضافيّ… لسنةٍ تملكُها أصلًا؟» Clear, but it gives the answer away and has a weaker visual.
3) (challenge, 7/10) «كم سنةً اشتريتَ فعلًا بمئةٍ وخمسين؟» Interactive, but abstract on frame 0.

## Script by scene (final times, s)
- 0.1 hook «دفعَ ثَمَنَ سنتين… واشترى سنةً واحدة.»
- 3.1 situation «اشترى سامي غسّالة، ومعها ضمانُ المَصْنَعِ لسنةٍ كاملة. وعندَ الدفع، عرضَ عليه البائعُ حمايةً لسنتينِ بمئةٍ وخمسين… فوافقَ فورًا.»
- 12.0 reveal (29 %) «لكنْ هذه هي اللعبة: الخطّةُ تبدأُ يومَ الشراء. فسنتُها الأولى يغطّيها ضمانُ المَصْنَعِ أصلًا. والجديدُ فعلًا سنةٌ واحدة.»
- 19.8 evidence «وتنبّهُ هيئةُ التجارةِ الأمريكيّة: قد يغطّي ضمانُك الإصلاحاتِ نفسَها في المدّةِ نفسِها. وفي دراسةٍ ميدانيّة، بالغَ المشترونَ في تقديرِ احتمالِ العُطلِ وكُلفتِه.»
- 29.5 fair «والحمايةُ الإضافيّةُ قد تستحقُّ ثمنَها… إن أضافت ما لا تملكُه.»
- 33.6 payoff «فاسألْ قبل أن تدفع: متى تبدأُ الحماية؟ وماذا تضيفُ بعدَ ضمانِ المَصْنَع؟»
- 38.1 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: see storyboard.json. Signature moment (16.2–17.4 s): the maker's 12-month strip drops onto the plan's first 12 months and locks; the overlap turns red («مغطّاة أصلًا») and year two glows gold («الجديد فعلًا» + «سنةٌ واحدة»). Timeline runs right to left from a «يوم الشراء» pin.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 2 takes (1 regeneration).
- Take 1: «ثمنَ» was heard as «ثمان» (eight) in both passes, and «متى تبدأ» as «ما تتبدأ»/«ماذا تبدأ». Fix: «ثَمَنَ» with tashkeel, and the payoff reworded to «متى تبدأُ الحماية؟».
- Tempo T = 1.16 (rubberband, formants preserved). Raw 47.17 s became a 40.67 s VO. Speech-only ≈ 145 wpm; listen_check gives 137 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor) on the final VO: PASS, WER 0.022, no names missed, align_ar matched 93/93. The per-scene pass is clean apart from false alarms: «اشترس أمي» appeared once in a per-scene pass only (the full pass hears «اشترى سامي»), «بمائة» is a spelling variant, and «دراسةٍ ميدانيّة» is heard as «دراسة الميدانية» (tanween rendered as a light «-ن ا»; meaning intact).
- narration_cost_usd 0.0104 (final take; 2 takes ≈ $0.021) · shared_month_spend_usd 1.522 of $6 · backend_job_id 20261216T120006-moneytrap-45013ae6 (take 1: 20261216T115507-moneytrap-efe708a1).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- FTC, consumer.ftc.gov/articles/warranties: "your warranty may cover the same repairs for the same time"; check length of coverage and what's listed as covered.
- WA Consumer Protection (Jun 2025): "an extended warranty could mean you're paying for cover you're already getting"; claims during the maker's warranty can affect the extended one.
- GOV.UK/CMA "Extended warranties: what you need to know" (2021): the standard warranty "might be enough", plans "can cover … after the standard warranty has expired", and you don't have to decide at the till.
- Huysentruyt & Read, J. Risk & Uncertainty 40(3) 2010, two field surveys: consumers "greatly overestimate both the likelihood and the cost of product breakdown".
- Legitimate vs not: no company is named and no deception is claimed. The fair line says a plan can be worth its price if it adds cover you don't already have. The plan starting on purchase day is part of the fictional example; some plans start later, and the payoff tells viewers to ask.

## QC
QC machine: PASS auto 100.0 | 41.6 s | LUFS -14.1 TP -2.0 | beats 11.8/10 s, max gap 2.75 s (29.5 s) | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled frames), no soft warnings.
Fixed on stills before the render: the «مغطّاة أصلًا» label overlapped the strip and the washer; the «ضمان المصنع» label sat on the washer; the 150 tag covered «لسنتين»; «يوم الشراء» was clipped at the right edge and later collided with the overlap bracket; the FTC and study headings overlapped mid-crossfade; the question text ran under the «٢» disc; the balloons were tiny and floated high.
Standard v3 self-score 84 (just under the 85 target; no hard fail): hook 8.5, script 8.5, pacing 8.5, animation 8, motion 8, camera/scenes 7.5, audio 8, emotion 7.5, readability 8.5, accuracy 9.5.
Sound: voice + SFX only (56 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Compression, loudnorm, then volume plus limiter passes. Production cost: narration ≈ $0.021; everything else $0.
Playback: I checked stills, the contact sheet, the first 2 s at 5 fps and the ASR passes; I didn't watch it at normal speed.

## Weak spots
- Hook 0–1.3 s: the frame is mostly static (tag + strip filling + coins) until the shield slides in. Coins briefly cross the «حماية لسنتين» label.
- Sami is small; the strips and shields carry the story. The washer is the only appliance.
- 29.5–32.2 s (fair): the longest gap between beats (2.75 s).

## Questions for GPT
1. Muted at 360 px, does the drop-and-lock (maker's strip onto the plan's first year, red overlap and gold second year) read without the narration?
2. Is the fair line «قد تستحق ثمنها… إن أضافت ما لا تملكه» balanced enough, or should a future episode show what a plan can genuinely add (e.g. accidental damage), with sources?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-16-ep17-extended-warranty.mp4

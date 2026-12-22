Channel: SecretFootFiles
# henry-handball — "Thierry Henry handled it. The goal still counted." (22 Dec 2026)
Topic: France 1–1 Ireland (2–1 agg.), World Cup play-off 2nd leg, Stade de France (18 Nov 2009): 103', Henry handles twice, crosses, Gallas scores, referee Hansson misses it → France to the World Cup → Henry admits it → FIFA refuses a replay → 4 Jun 2015 FAI CEO John Delaney reveals FIFA paid €5m (Jan 2010) "to not proceed with a legal case"; FIFA calls it a loan, writes it off (31 Dec 2014); money into the Aviva Stadium project | pillar: controversial moment / unknown story behind a famous moment | evidence: docs/competitor-outliers.md (442oons "Gyokeres handball!" 3.6–3.7×; topical handball travels) + learnings "first 5 s shows an event" + owner object → decision test #4 | not in used-players
Scores: cur 9 emo 8 rec 9 nov 7 vis 9 prog 9 pay 9 share 9 | evid 6 | stakes 10 | total 85/100
Runner-up: Maradona's Hand of God 1986 (~76: higher recognition, but no hidden-payoff twist; novelty 3).
Hooks: 1) "Thierry Henry handled it. The goal still counted." + ball on the hand, gold ring, red touch pulse (9/10) 2) "FIFA paid Ireland five million euros. To stay quiet." (7: payoff spent on frame 0, "quiet" overclaims) 3) "One hand knocked Ireland out of the World Cup." (7: no name first) → used 1 (name-first arm A #8; object + decision on frame 0)
Growth V4/V5: skill commit 3076f9d (main at upload 019bbd3) | experiment: name-in-hook arm A #8 + owner test object → decision #4 | no spoken CTA | COMMENT-PROMPT (Henry) | CHOICE no
Applied from 2026-12-18-lehmann-note reply (no new review today): decisive object (ball + hand) largest bright element on frame 0; every board/date/amount on screen is a claim (c12); payoff = readable proof (verbatim quote card, €5,000,000, WRITTEN OFF) + consequence.
RETENTION: ref Lampard 21 Dec (same format, test #3) — kept: object first, name in line 1, decision at ~2 s, date late (board 7.5 s as a label only), loop to frame 0 | weakness fixed: Lampard's 4–10 s was a board flip (a pause for context); here 4–10 s is action (split screen: France celebrate / Irish face falls, then the rewind board's free kick drops to Henry) | test: hidden-cost payoff (money) instead of rule change | frame 0: Henry close (generic face), arm across frame, ball on the open palm, gold ring + red touch pulse, HANDBALL. (1 word), thump on frame 0, voice 0.15 s; 0.9 s touch 2 (hit), ball drops; 2.1 s cut to referee pointing to the centre, whistle, GOAL GIVEN | 4–10 s: FRA 1–1 IRL board + France celebrate (top) / Irish face shock → sad (bottom), IRELAND OUT 6.3 s; 7.3 s REWIND tactical board, free kick lands on Henry 10.8 s | timed proof: HAND ×1 12.9 s (freeze), HAND ×2 14.6 s, GOAL 17.3 s, NEVER SAW IT + inset of the hand 18.8 s, HENRY ADMITS HANDBALL 20.9 s, NO. 25.2 s, €5,000,000 30.1 s, quote card 32.0–34.3 s, WRITTEN OFF 37.0 s | QC below | metric: 10-s retention per platform at 48 h vs Lampard/Panenka/Wenger (same arm), avg view duration guardrail | next: if 10-s hold beats Lampard, keep the split-screen cost beat at 4–7 s; test a reaction face at 4 s
Opening poses compared (title/sound off, stills): A = ball on the open palm, face watching it (problem readable muted) vs B = wide side-on cross from the byline (figures small, the hand invisible at phone size) → A.
FRAME0: subject (face + arm + ball) ~48 % of height, 1 word, key colour emerald night + red/gold (Lampard amber, Panenka teal, Wenger crimson)
## Script by scene (Fenrir, 44.43 s VO, 44.93 s video)
| t | scene | line |
|---|---|---|
| 0.15 | hook | Thierry Henry handled it. The goal still counted. |
| 3.8 | cost | That goal sent France to the World Cup. Not Ireland. |
| 7.3 | rewind | Rewind. Extra time at the Stade de France. The ball drops to Henry. |
| 11.4 | touch | It's going out. His hand stops it. His hand controls it. |
| 15.6 | cross | He crosses. William Gallas scores. The referee never saw it. |
| 19.8 | admit | After the match, Henry admitted the handball. |
| 22.3 | replay | Ireland begged FIFA for a replay. FIFA said no. |
| 25.6 | secret | But in twenty-fifteen, Ireland's FA boss revealed a secret. |
| 28.6 | payoff | FIFA had paid them five million euros. He said it was a payment to not proceed with a legal case. |
| 34.9 | stadium | FIFA called it a loan, then wrote it off. The money went into Dublin's new stadium. |
| 39.6 | loop | One hand cost Ireland a World Cup. And cost FIFA five million. |
## Visual plan (src/Henr.tsx; v5 Figure/Face/HookTitle/fx; France attack screen right, Ireland's goal right; new ArmHand rig for the hand close-ups)
hook: hand + ball close, 2 touches, drop; cut to referee point, GOAL GIVEN | cost: split screen, gold divider, board, IRELAND OUT | rewind: tactical board, markers, free-kick arc to Henry, 103' | touch (signature): byline glows, hand stops ball (freeze + flash, HAND ×1), second touch (HAND ×2) | cross: wide side-on, cross, Gallas bundles in, net ripple, GOAL; referee face looks away + red inset of the hand | admit: tunnel mic, paper HENRY ADMITS HANDBALL | replay: FAI letter slides onto the desk, NO. stamp | secret: radio studio, ON AIR lights, CONFIDENTIAL envelope | payoff: envelope opens (match cut), cash rises, €5,000,000 counter, typed verbatim quote card | stadium: LOAN struck through, WRITTEN OFF; € coins fly into a generic new bowl (DUBLIN) | loop: hand, green shirt holding head (NO WORLD CUP), €5,000,000, hard cut to frame 0
## Claims (claims.json; claims_check --kind football: CLAIMS OK, 12 claims, all ≥2 sources)
- Two touches, goal stood → fourfourtwo.com/news/henry-admits-handball + goal.com explainer — confirmed
- 1–1, 2–1 agg., France through → global.espn.com 2015 + npr.org 2015-06-05 — confirmed
- 103', extra time, Stade de France, 18 Nov 2009 → sbs.com.au (Reuters 2016) + goal.com + FourFourTwo — confirmed
- Gallas scored (drawn as a close-range prod: "bundled"/"diverted"; one source says header) → FourFourTwo + goal.com — confirmed
- Referee did not see it → ESPN 2015 + ESPN 2016 + Henry quote (FourFourTwo) — confirmed
- Henry admitted the handball (paraphrase) → FourFourTwo 19 Nov 2009 + SBS/Reuters — confirmed
- Replay refused → npr.org 2009 (FIFA statement) + SBS/Reuters — confirmed
- 4 Jun 2015 reveal on RTÉ Radio 1 → rte.ie + ESPN — confirmed
- €5m, paid Jan 2010 → irishtimes.com + rte.ie + ESPN (FIFA clarified euros, not dollars) — confirmed
- Quote "It was a payment to the association to not proceed with a legal case." (Delaney, RTÉ Radio 1, 4 Jun 2015) → ESPN + irishexaminer.com — verbatim
- Loan for a stadium, written off 31 Dec 2014; €5m into the Aviva project → rte.ie (FIFA + FAI statements) + ESPN — confirmed
Accuracy 9/10. Softened: narration paraphrases Delaney (card verbatim); no "hush money"; amount said in euros (early FIFA statement said dollars); Gallas finish not called a header; Delaney not named in narration (card only); stadium drawn generic, not the Aviva.
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.1 TP -1.4 | 14.89 beats/10s, max gap 1.25 s | A/V -0.02 s | no soft warnings | mirrored-text gate skipped (wordfreq missing): every label checked by eye | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 8 camera 8 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Fixes before final: hand read as a stub (bigger, lit, drawn over the ball); 2-word title → HANDBALL.; HAND ×1 stamp on Henry's head and NO. stamp over the request text (moved); boss face read as a woman (full beard); figure labels over heads (moved); payoff opened on ~1.2 s near-empty frame (envelope opens + cash from the first frame; spliced re-render 845–1050 and 760–860 at --concurrency=1).
Weak spots: hand rig reads "thumbs-up" more than an open palm; Cross wide shot figures small on a phone; 5-frame crossfade secret → payoff briefly stacks two top labels; stadium beat is plain.
Playback audit: no real-time playback (headless). Decoded frames: qc sheet, 0–2.0 s at 10 fps, adjacent frames at the first cut (1.97–2.10), first touch (12.83–13.03), NO stamp (24.9–25.4), the splice points (25.30–25.43, 28.3–28.57, 28.7–29.7), payoff, final hold (43.7–44.8); audio by Whisper (listen_check + segment re-check) + qc_gate loudness/sync. Phone size = 216–432 px stills.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Henr_vo.wav (44.43 s), 2 takes (Gallas respelled "Gah-lass" in pron/en.json)
- Pace: 168.8 wpm (range 155–195) · subtitle sync: align.py matched 124/125 words
- Pronunciation: Thierry Henry heard "Henri" (French, correct); Gallas heard "Gallos/Gala" after the fix (close to French "ga-lass"; first take "Gallus") → accepted; Stade de France, FIFA, Ireland, Dublin as written; "secret" confirmed on a segment re-check
- Voice/music balance: px_suspense-cinematic → px_dark-mystery (secret) → px_the-epic-dramatic-movie-score-short (paid), ducked, 19.9 dB under the voice; hush on the HAND ×1 freeze; dip before the payoff line; SFX: frame-0 thump, 2nd touch, whistle, crowd ×3, rewind, touches, strike, stamps, on-air tone, counter ticks, typewriter, booms
- narration_cost_usd 0.01043 (this take; total ≈ $0.02) · shared_month_spend_usd 2.35708 · fallback_used false · backend_job_id 20261222T090003-secretfootfi-707d7dd0 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Is the hand-on-ball frame 0 readable muted as "handball" without the title, or does the thumbs-up hand shape weaken it?
2. Does the split-screen cost beat (4–7 s) hold better than Lampard's scoreboard flip, or is it too busy at phone size?
3. Is the €5m payoff earned, or does "FIFA's secret" oversell a settlement the FAI later published itself?
Distribution: vidIQ post 2451b25d-ce09-4e45-9702-93d96c80a1a9 | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC), not live at brief time | YouTube https://www.youtube.com/watch?v=gJCvNlvc-x8 completed, publishAt 13:15 IST requested, vidIQ shows no scheduledFor (same as 17–21 Dec), public time unverified | title "Thierry Henry's Handball vs Ireland: FIFA's Secret €5 Million Payment #shorts", categoryId 17, sources + "Original animation (reconstruction). Narration: AI voice."; TikTok PUBLIC, comments on, isAiGenerated; IG AI label; music Pixabay library
MP4: videos/2026-12-22/sff-henry-handball.mp4

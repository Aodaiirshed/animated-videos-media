Channel: WonderSynapse
# held-sneeze — What Happens If You Hold In a Sneeze? (2026-12-18)
Topic: sneeze reflex (irritant → trigeminal → brainstem → deep breath + diaphragm/chest squeeze → blast out nose+mouth), framed by the 2018 BMJ Case Reports stifled-sneeze throat rupture | pillar: "why does your body do this?" + v5 "real medical cases" | evidence: learnings hint "daily body moments win" (n=3) + "act on a big body part won" (lean, n=51); case widely covered (BMJ release, NPR, Live Science); no outlier scan → exploratory
Scores: cur 9 emo 8 rec 10 nov 8 vis 9 prog 8 pay 8 share 9 | evid 5 | stakes 8 | total 82/100 | Runner-up: burping (66: rec 10 but low stakes/novelty). Dropped: onion tears (3-step chain), photic sneeze (debated), knee-jerk (too close to hot-pan reflex).
Hooks: 1) "One man held in a sneeze. It tore his throat." (real case/danger, 9) 2) "Every sneeze is a blast your brainstem loads first." (fact, 7.5) 3) "Your sneeze starts in your brainstem, not your nose." (contradiction, 7) → used 1 | HOOKTEST cutaway (even date): frame 0 = x-ray window on the neck of a man pinching his nose, throat tube churning
FRAME0: subject ~85 % of height (face+neck), 4 words "HELD IN A SNEEZE" (132 px), key colour pale clinical teal/white + coral (breaks the 21-video navy frame-0 run)
Growth V4: repo rev 74d9fca (skills 6396e58) | experiment HOOKTEST cutaway; LEN natural 37.4 s | topic evidence exploratory | 0–2 s held sneeze, throat window, title words; pulse on "sneeze" | 2.3 s TORN crack + flash | payoff: force = brainstem reflex blast (answered at 47–57 %), blocked exits → torn throat | editorial hook score 8.5
Applied from 2026-12-17-dizzy-spin: frame-0 subject held steady, only the thing that changes moves (throat strain/tear); one recurring object with changing states (side cutaway: tickle → loaded → blast → blocked/torn; neck window: strained → torn → healed → open); doctor card ≥48 px (50) in the payoff slot. Standing 27 Nov rules: one mechanism, no gauges, card on screen in payoff, labels ≥60 px.
## Script by scene
|0.15|hook|One man held in a sneeze. It tore his throat.|
|4.06|gap|So how does a sneeze hit that hard?|
|6.99|trigger|It starts with a tickle. A nerve in your nose fires a signal to your brainstem.|
|11.57|load|Your brainstem takes over: a deep breath in, then your diaphragm and chest muscles squeeze hard.|
|17.68|blast|Then it bursts out through your nose and mouth, blasting the irritant away.|
|22.28|blocked|But that man pinched his nose and clamped his mouth shut.|
|25.64|rupture|The blast had nowhere to go, and it tore the back of his throat.|
|29.42|rare|Doctors called it rare. He recovered in about a week.|
|32.39|loop|A sneeze isn't a tickle. It's a blast that needs a way out.|
## Visual plan (scene code Sneeze.tsx; v5 Face rig + fx; Focus camera pattern; all story scenes new)
hook: pale lab, man pinching nose, strained face, neck x-ray window (throat churning) → strain pulse on "sneeze" → crack + TORN + flash on "tore"
gap: whip to side cutaway (head→chest), air jolts on "hard" | HOW MUCH FORCE?
trigger: dust drifts into nose, lining glows coral on "tickle", trigeminal path draws to brainstem | TICKLE → NERVE → BRAINSTEM
load: camera travels down: command lines brainstem→chest, lung inflates on "deep breath", diaphragm flattens (mint), ribs squeeze + shake | DEEP BREATH IN / DIAPHRAGM / SQUEEZE
blast (signature): flash + punch, air streams out nose+mouth, spray cone, dust blown away | BLAST, IRRITANT: OUT
blocked: whip back to the man; hand comes in, pinches; mouth clamps | NOSE: SHUT / MOUTH: SHUT
rupture (signature 2): side cutaway, exits capped coral, air rushes up, bounces, crack on back throat wall, bubbles leak into neck tissue | NOWHERE TO GO / BACK OF THROAT: TORN
rare: man calmer, tear fades, 7 day ticks fill | CASE: RARE, RECOVERED IN ~1 WEEK, doctor card
loop: same man lets a sneeze out, radial spray, window flows | A WAY OUT, doctor card, WONDERSYNAPSE
## Claims (full ledger: claims.json, claims_check OK; all "established")
- 2018 case: 34-year-old, pinched nose + closed mouth, ruptured back of throat (pharynx) → EurekAlert/BMJ release 702031 + Live Science 61424 + NPR (case report, n=1)
- Irritated nose lining starts it → Frontiers Neurosci 2025 mini review (Rui et al.) + Cleveland Clinic "Sneezing"
- Trigeminal nerve → medulla/brainstem coordinates → Frontiers 2025 + BBC Science Focus ("sneezing centre in the lateral medulla")
- Deep breath in; diaphragm + intercostals contract → Frontiers 2025 + Science Focus
- Air out through nose and mouth; clears irritants → Cleveland Clinic + Frontiers 2025 (+ NPR, Meltzer)
- Air went into soft tissue; neck popped/swelled → NPR + EurekAlert
- "Rare"; discharged after 7 days → EurekAlert ("rare") + NPR ("exceedingly rare", via AP); EurekAlert + Live Science (7 days)
- Card "Pain, swelling or trouble swallowing after a sneeze? Talk to a doctor." → EurekAlert (symptoms led to hospital) + Cleveland Clinic (holding in can harm)
Accuracy 9/10: side cutaway stylised (one lung in profile, trigeminal path simplified to one line, brainstem as a bar); front neck window shows the throat as a front-facing tube (pharynx sits behind the larynx); "pressure" deliberately not said (no second source states it). No speed numbers (sources conflict: ~100 km/h vs 40 mph vs 160 km/h).
## QC
QC machine: PASS auto 100 | LUFS -14.2 TP -1.1 | beats 14.5/10s max gap 1.75 s | 37.4 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 9 pacing 9 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 9 readability 8.5 accuracy 9 = 87/100. Renders: 2 (2nd: strain pulse on "sneeze" so 0–2 s changes before the tear; stills pass before render 1 fixed spray visibility, rare-scene overlap of week ticks with hair, hook title safe zone).
Weak spots: 0–2 s changes are small (title words, strain pulse) until the 2.3 s tear; frame-0 neck window is ~17 % of frame, face carries the read; hook title shows all 4 words on frame 0 (HookTitle pop not visible in sampled frames); trigger scene crops the back of the head at 2.4× zoom.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderSneeze_vo.wav · 36.48 s · 182.6 wpm incl. pauses (range 150–185) · listen_check PASS, Whisper small WER 0.0 %, no names/terms flagged ("trigeminal" not spoken)
- Regenerations: 1 (pauses only, text unchanged → cache hit, assembled locally; first take was 34.8 s at 191 wpm, over the pace range and under 35 s)
- Voice/music: music 19.2 dB under voice in speech, ducked; final −14.2 LUFS, TP −1.1 dB (volume +2.9 dB + alimiter) · subtitle sync: align.py matched 111/111 words
- narration_cost_usd: final run $0.00 (cache); first run's cost not recorded (its narration.json was overwritten by the rerun) · shared_month_spend_usd: n/a in final narration.json · fallback_used false · backend_job_id: n/a (local cache assembly)
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Does "HELD IN A SNEEZE" + a pinched nose + neck window read as a medical case (not a gag) muted in the first second, and is the 2.3 s TORN beat early enough?
2. Is the real-case frame (escalation via one patient) a stronger shape than pure mechanism for this channel, or does the "rare" line at 29 s undercut the stakes?
3. The side cutaway carries trigger → load → blast → rupture (6–29 s): does the blocked-face cut at 22 s break sameness enough?
Playback audit: 10-still sheet, full-res frame 0, 0–2.4 s strip, blast span 18.2–19.6 s, measured audio; no full real-time playback.
MP4: videos/2026-12-18/wonder-held-sneeze.mp4
Distribution: requested 18:00 Asia/Jerusalem (16:00 UTC) | vidIQ post 5b0e4ab3-476e-4f86-8a99-7b1ea9e24f8a: TikTok + Instagram scheduled 16:00 UTC (not yet on platform) | YouTube: vidIQ's 3 daily slots used (Daftar Noor, SFF ×2), so Metricool post 474501137 (short, public, EDUCATION, madeForKids false) scheduled 18:00 Asia/Jerusalem, status PENDING; not verified public at write time. Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, sources in YouTube description; music = Pixabay library track (license per tools/sfx).

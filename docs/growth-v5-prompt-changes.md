# Growth V5: proposed daily-task prompt edits (NOT applied; owner approval needed)

The daily prompts win over skills, so these lines decide whether v5 reaches the videos. Each edit keeps the MASTER STRATEGY v3.0, SKILLS, NARRATION, QC Standard v3, skip-check and one-post-a-day blocks intact.

## All four daily tasks (WonderSynapse, SecretFootFiles, Daftar Noor nightly, الفخ المالي)
- After the hook rule, add: "Frame 0 must pass the v5 gate in skills/shorts-retention §0 on the 0.0/1.0/2.0 s stills before narration; log FRAME0 (subject %, words, key colour) and CHOICE yes|no in brief.md."
- QC hook score: a frame 0 that fails the v5 gate caps the hook score at 7 (a hard fail, as hook <8 already is).

## WonderSynapse
- "Length 35–50 s" → "Length by LEN arm: 35–50 s on odd weeks, 22–30 s on even weeks (v5 test, 6 videos per arm)". Needs channels.json wondersynapse duration_s [22, 50], duration_hard_s [20, 56].
- "Navy/teal lab palette with cyan, coral and mint accents" → keep the accents and type, add "frame 0 lit and high-contrast; key colour varies per video; a person with a readable face shows the symptom before any cutaway".

## SecretFootFiles
- Length "35–50 s" → "35–50 s, or 28–40 s on short-arm days (v5 test)". Needs channels.json secretfootfiles duration_s [28, 50], duration_hard_s [26, 56].
- Replace stick-figure silhouettes with an original footballer rig with faces (no real likeness, crests or kit designs).
- Only if the owner agrees: the caption's emoji comment prompt becomes a two-option question ("Tevez or Cafu?" style).

## Daftar Noor
- Hook line: add "question hooks that name the crisis are preferred; context goes inside the action".
- Keep the 25–35 s vs 40–55 s arms, the no-people rule, no music and the approved narrator.

## الفخ المالي
- "5. SCRIPT: 30–50 s, ~85–105 words" → "30–50 s, or 20–30 s (~55–70 words) on short-arm days (v5 test)". Needs channels.json moneytrap duration_s [20, 50], duration_hard_s [18, 56].
- Frame 0: the price tag or receipt in close-up with «أيهما أرخص؟» or the loss in one line; Sami at ≥40 % of frame height.

## Ready-to-apply v5 blocks (17 Dec 2026; waiting for the owner's OK)
Insert each block as written; change nothing else in the prompt.

### WonderSynapse daily (trig_01FwX6VY43mG6v9f8jbGsV53): after the SKILLS block, before "0. Skip check"
V5 OPENING + ANIMATION (owner-approved 17 Dec 2026; evidence in docs/growth-v5.md). Where this block and the lines below disagree, this block wins. Voice, length, HOOKTEST arms, posting, captions and the QC block stay exactly as they are.
- Frame 0 must pass the frame-0 gate in skills/shorts-retention/SKILL.md §0. Check the 0.0, 1.0 and 2.0 s stills before narration and fix frame 0 until it passes. Log `FRAME0: subject %, words, key colour` in brief.md.
- Follow the "v5 visual rules" in skills/cinematic-animation/SKILL.md. Draw people with the v5 components: copy tools/components/v5/{Face,Cast,Hook,fx}.tsx into the kit's src/v5/ (usage in tools/components/v5/README.md). That means readable faces with expressions (Face, Figure + poses), HookTitle for the ≤4 hook words, and Hit/Flash/KeyLight/whip on impacts and reveals. No round-head stick figures or faceless mannequins in story beats.
- Look: keep the cyan, coral and mint accents, Sora-style type and HUD labels, but frame 0 is lit and high-contrast (a pale teal or clinical white base, or a KeyLight on the subject), never the dark navy base that all 21 frame 0s from 27 Nov to 17 Dec used. Vary a key colour per video. On symptom dates the person shows the symptom on a readable face before any cutaway.

### SecretFootFiles daily (trig_017vjm2u84UHwsDLL6QJrC7E): after the SKILLS block, before "SecretFootFiles daily run (fresh session)."
V5 OPENING + ANIMATION (owner-approved 17 Dec 2026; evidence in docs/growth-v5.md). Where this block and the lines below disagree, this block wins. Voice, length, posting, captions and the QC block stay exactly as they are.
- Frame 0 must pass the frame-0 gate in skills/shorts-retention/SKILL.md §0. Check the 0.0, 1.0 and 2.0 s stills before narration and fix frame 0 until it passes. Log `FRAME0: subject %, words, key colour` in brief.md.
- Follow the "v5 visual rules" in skills/cinematic-animation/SKILL.md. Draw people with the v5 components: copy tools/components/v5/{Face,Cast,Hook,fx}.tsx into the kit's src/v5/ (usage in tools/components/v5/README.md). That means readable faces with expressions (Face, Figure + poses), HookTitle for the ≤4 hook words, and Hit/Flash/KeyLight/whip on impacts and reveals.
- Look: keep black, gold and floodlight, Bebas/Oswald and grain, but players and people are drawn with the v5 Figure (a generic face with expressions; never a real likeness, crest or kit design; a shirt number only if it is true) instead of faceless backlit silhouettes or round-head stick figures, and frame 0 is floodlit (KeyLight on the subject), never near-black.

### الفخ المالي daily (trig_01HcMmLbALJCNa1uoiLXbQD7): after "2. SKILLS", before "3. TOPIC"
V5 OPENING + ANIMATION (owner-approved 17 Dec 2026; evidence in docs/growth-v5.md). Also read skills/shorts-retention/references/moneytrap.md at the script stage and skills/cinematic-animation/references/moneytrap.md at the animation stage. Where this block and other lines disagree, this block wins; brand, voice, length, sound, manual delivery and QC stay exactly as they are.
- Frame 0 must pass the frame-0 gate in skills/shorts-retention/SKILL.md §0. Check the 0.0, 1.0 and 2.0 s stills before narration and fix frame 0 until it passes. Log `FRAME0: subject %, words, key colour` in brief.md.
- Frame 0 is the price tag or receipt in close-up, lit, with the loss or «أيهما أرخص؟» in ≤4 words (HookTitle from tools/components/v5/Hook.tsx with rtl and Cairo). Sami stays the character, at ≥40 % of frame height with readable expressions; the v5 Face may play customers in the same flat style. Use Hit/Flash/KeyLight from tools/components/v5/fx.tsx on reveals (copy the files into the kit's src/v5/; usage in tools/components/v5/README.md).

Daftar Noor needs no prompt change: its router stage files already carry the v5 rules, and nothing in its prompt contradicts them.

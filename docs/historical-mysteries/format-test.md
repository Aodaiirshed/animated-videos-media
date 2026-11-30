# Historical Mysteries: format test + widened idea bank (set up 30 Nov 2026, user-approved)

## 1. FORMAT test: MYSTERY vs GUESSWHO
- **What the user approved:** alternate days, starting with GUESSWHO on Tue 1 Dec 2026. The alternation follows the last *delivered* video, so a skipped day doesn't break it: last video was MYSTERY → next is GUESSWHO, and the other way round.
- **One variable only:** both arms keep the same voice (Orus, 155–170 wpm), length (110–135 words, ~45 s), look (kit v3, amber/fog), QC bar and fact rules. Only the story structure changes.
- **Sample:** ~7 videos per arm (2 weeks). Arm column `FORMAT` = mystery|guesswho in performance-log rows and in the weekly metrics.csv (`analyze.py metrics.csv --arm-col FORMAT`). Under 3 per arm = hint, 3–5 = lean, ≥6 = decided (analytics-learning rules).
- **Metrics (YouTube Studio, per Short at D7):** viewed vs swiped away (primary), average % viewed, retention at 3 s / 50 % / last 2 s, comments per 1k views (Guess-who should pull "I got it at clue 2" replies), shares per 1k, subs gained.
- **Data gap:** this channel isn't connected to Windsor, so the verdict needs the user's Studio numbers (a screenshot or CSV per video is enough). Without them it stays a hypothesis.
- **Decision (weekly review, ~14 Dec):** if GUESSWHO wins swipe-away AND % viewed by ≥10 % with no overlap, propose a fixed mix (for example 2 Guess-who a week) to the user. If it's mixed, keep alternating one more week. If it loses, drop it. The format decision stays with the user.

## 2. GUESSWHO format spec
- **Frame 0:** a silhouette or a tight artifact close-up of the person (an object linked to them, a period map or a signature fragment), plus an on-screen "WHO AM I?" stamp. Never the face, the name or an obvious portrait in the first ~45 s.
- **Hook (≤2 s spoken):** an extraordinary but true clue about the person, e.g. "This ruler lived closer to the Moon landing than to the building of the Great Pyramid." Then "Guess who before the end."
- **Clues:** 5–7 clues, each a visual beat of 1–3 s with a counter (CLUE 1/6 …), ordered from obscure → surprising → obvious. Each clue is a checkable fact (≥2 sources in claims.json). Legends are said as legend ("Legend says…") and are never the deciding clue.
- **Escalation:** around 70 % of the runtime, "Last clue…" with the most recognisable fact. A 1-s beat of the silhouette sharpening is allowed.
- **Reveal:** in the last ~1.0–1.5 s. The name card (Cinzel, amber) and a portrait/silhouette that fits the period land on the final spoken words ("It was … Cleopatra."). The name is the LAST word spoken. No CTA after it, so the loop back to frame 0 feels natural. The reveal scene is named `reveal` (script_lint will flag `late_answer`: expected for this arm, note it in the brief).
- **Fit with the channel promise:** at least one clue must be the "something about history you probably don't know" fact, ideally a hidden-truth or myth-busting one.
- **Pack:** the title must NOT contain the name (e.g. "Guess Who: This Ruler Lived Closer to Us Than to the Pyramids"). Put the name in the description below a line break, after "Answer ↓". Pinned comment: "How many clues did you need? Be honest 👇". Tags can include the name.
- **Red lines:** no prophets or revered religious figures, no living people, nothing graphic. Portraits are original stylised silhouettes or reconstructions labelled "illustrative" (no copied paintings or photos of real people).

## 3. Topic selection: "mix freely" (user, 30 Nov)
Every day, pick the highest-scoring unused idea from history/topic-backlog.md + the bank below, across core AND adjacent pillars, for that day's format. There is no fixed percentage mix any more. Keep these guards: the same pillar no more than 2 days in a row, the same civilisation no more than 2 in a row, and every topic fact-checkable with ≥2 reliable sources. Tag each video `TOPIC` = core (unsolved/mystery pillars) | adjacent (the rest), so the weekly review can see which kind holds viewers.

## 4. Idea bank (candidates; every fact gets verified at research time, and anything unverifiable is dropped)
GUESSWHO (person + hook seed to verify):
- Cleopatra VII: lived closer in time to the Moon landing than to the building of the Great Pyramid
- Napoleon: the "tiny Napoleon" myth (height in French vs English inches; British caricature)
- Isaac Newton: spent years on alchemy, then ran the Royal Mint and hunted counterfeiters
- Marie Curie: her notebooks are still radioactive and kept in lead-lined boxes
- Julius Caesar: kidnapped by pirates, reportedly demanded they raise his ransom (Plutarch; label as ancient account)
- Hatshepsut: a female pharaoh shown with the royal false beard; her images were later defaced
- Mansa Musa: pilgrimage to Cairo said to have depressed the price of gold (contemporary accounts; label)
- Ada Lovelace: published what is often called the first computer program, in 1843
- Leonardo da Vinci: mirror-writing notebooks, and many projects left unfinished
- Genghis Khan: the burial site is still unknown
- Abraham Lincoln: a wrestler in his youth, now in a wrestling hall of fame
- Tutankhamun: died around 19, and the tomb held thousands of objects (use person-level clues)
- Harriet Tubman: led a Civil War raid (Combahee River)
- Nikola Tesla: died in debt in a New York hotel room
- Joan of Arc: led an army as a teenager, then was retried and cleared 25 years after her execution

MYSTERY, core (unsolved, identities, lost, documents):
- Somerton Man / "Tamam Shud" (2022 genealogy identification claim: check its official status)
- Man in the Iron Mask · Princes in the Tower (2023 document claims: disputed) · Amelia Earhart (latest searches)
- Genghis Khan's tomb · Library of Alexandria: what actually happened · Kaspar Hauser (DNA studies: check the latest)
- Dyatlov Pass (2021 slab-avalanche model) · Mary Celeste · Phaistos Disc · Rongorongo script

MYSTERY, adjacent ("new tech reads the past", strange events, myth vs reality, time facts):
- Herculaneum scrolls being read with AI (Vesuvius Challenge results)
- LiDAR uncovering hidden Maya cities (2024 Valeriana report) · AI-found Nazca geoglyphs (2024)
- Dancing plague of 1518 · The Great Emu War (1932) · London Beer Flood (1814) · Boston Molasses Flood (1919)
- 1816 "Year Without a Summer" (Tambora) · Tunguska event (1908)
- Myths: Vikings didn't wear horned helmets · medieval people didn't think the Earth was flat · the iron maiden is likely a later invention
- Time facts: Oxford teaching existed before the Aztec Empire was founded · woolly mammoths survived until after the pyramids
- Shackleton's Endurance found in 2022 at 3,008 m · Antikythera mechanism (the latest reconstruction studies)

## 5. Logging
performance-log row (pending-doc-rows.md until the project docs are reachable) adds `FORMAT` and `TOPIC`:
| date | slug | title | pillar | FORMAT | TOPIC | length | QC | voice | views | % viewed | viewed-vs-swiped | AVD | likes | comments | shares | subs |

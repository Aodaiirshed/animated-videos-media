# Competitor outliers — scan 2026-12-13 (YouTube Shorts, free)

Method: `yt-dlp --flat-playlist --playlist-end 80` on each `/shorts` tab still lists the newest 80 Shorts (titles and order), **but YouTube no longer returns view counts in that list** (checked with yt-dlp 2026.12.12 and 2026.12.6). Fetching each Short directly hits "sign in to confirm you're not a bot", and no login was attempted (rule). View counts therefore come from each channel's public Shorts RSS feed (`feeds/videos.xml?playlist_id=UUSH…`), which only holds **15 Shorts per channel**. So medians are 15-Short medians, not 48–80, and outliers are ≥3× that median (2–3× listed as near-outliers). **No subtitles or comments were read** (same bot check). TikTok/IG were not scanned: the laptop was not connected. No vidIQ credits were used. Historical Mysteries is left out (channel stopped 12 Dec).

## 1. Medical / human body (EN)
| Handle | Shorts listed | Views sampled | Median (15) | Outliers ≥3× |
|---|---|---|---|---|
| @Zackdfilms | 80 | 15 (10–12 Dec) | 2.82M | 0 (3 at 2.4–2.8×) |
| @theAnatomyLab | 80 | 15 (17 Nov–8 Dec) | 42K | 0 (2 at 2.7–2.8×) |
| @DoctorMike | 80 | 15 (21 Sep–9 Dec) | 2.29M | 3 |
| @nucleusmedicalmedia | 25 | 15 (feed returns 2021–2025 Shorts) | 94K | 3 |

| Channel | Short | Views | × |
|---|---|---|---|
| Nucleus | What is Stage 1 of Labor? | 21.4M | 227× (evergreen, same as last scan) |
| Nucleus | How Does An IUD Prevent Pregnancy? | 944K | 10× |
| DoctorMike | Fake it till you make it? | 10.4M | 4.5× |
| DoctorMike | It was living inside of him… | 7.4M | 3.3× |
| AnatomyLab | Look At This Unhealthy Knee / Look At These Foot Muscles! | 120K / 114K | 2.8× / 2.7× |
| Zackdfilms | How Street Gum Became Sneaker Soles / How A Man In The Middle Attack Works | 6.9M / 6.7M | 2.5× / 2.4× |

**Mechanisms**
- "Look at this ___" on a real body part (AnatomyLab's knee and foot muscles): the first frame *is* the body part, named in 3 words. Fits WonderSynapse: open on the inside view, not on the person.
- "It was living inside of him…": a body-horror reveal held back by an ellipsis. Same curiosity gap as our "That squiggle isn't on your eye."
- "How X works / became Y" (Zack): a plain process title, one object, 30–60 s. Matches our "daily body moment → what happens inside" topics; Head Rush (2,657 YT) was our best this week.
- Procedure explainers ("What is …?") stay evergreen for years (Nucleus): plain title, clean 3D, no hype.

## 2. Football mini-docs (EN)
| Handle | Shorts listed | Median (15) | Outliers ≥3× |
|---|---|---|---|
| @Offsidemannn | 80 | 26K | 0 (1 at 2.5×) |
| @Tifo | 80 | 354K | 2 (+3 at 2.6–2.9×) |
| @442oons | 80 | 120K | 3 |

| Channel | Short | Views | × |
|---|---|---|---|
| Tifo | Who's on my head? Carlos Tevez or Cafu | 1.29M | 3.6× |
| Tifo | Who's on my head? Romelu Lukaku or David De Gea | 1.20M | 3.4× |
| Tifo | Who's on my head? Raul or Kaka / Stones or Van der Sar / Ronaldo or Guardiola | 0.92–1.02M | 2.6–2.9× |
| 442oons | Interactive Gyokeres handball! Thumb up, thumb down! | 666K | 5.5× |
| 442oons | YAMAL PLAYS GTA6 | 372K | 3.1× |
| Offsideman | Real Madrid Defeat and Break Their Arsenal Curse | 66K | 2.5× |

**Mechanisms**
- **Two-option guess** is the comment engine: Tifo's numbered "Who's on my head? A or B" series fills its top 5; 442oons' "thumb up, thumb down" verdict is 5.5×. Viewers comment because answering takes one word. Our emoji prompt got 0 comments in 3 posts, so a binary "A or B?" caption question is the natural next test. That is the user's call because the emoji prompt was his request (9 Dec).
- Topical controversy (a handball, a curse broken) travels when it is days old. Our conflict stories (Cantona–Leeds, Ronaldo 1998, Baggio, Figo) are the evergreen version and our best performers.
- Series numbering ("Who's on my head?" every few days) builds return viewers.

## 3. Arabic Islamic history (AR)
| Handle | Shorts listed | Median (15) | Outliers ≥3× |
|---|---|---|---|
| @astoor | 80 | 18.7K | 1 (+2 at 2.2×) |
| @قناة_هاشتاق | 80 | 6.5K | 0 |
| @ummahtoon | 80 | 3.6K | 0 (1 at 2.3×) |

| Channel | Short | Views | × |
|---|---|---|---|
| astoor | من للعراق؟ | 118K | 6.3× |
| astoor | جبروت الحجاج بن يوسف / شتم النبي وهاجم مكة والمدينة | 40K | 2.2× |
| ummahtoon | «حاضر»… الكلمة اللي قيس بيخاف منها! \| ردّك جاهز | 8.2K | 2.3× |

**Mechanisms**
- A **question title naming a crisis** ("من للعراق؟", who will take on Iraq?) is astoor's top Short. It is the same "challenge → who answers it" shape as al-Baqillani in the last scan and as our Ja'far before al-Najashi (1,746 IG, top this week).
- Strong, morally loaded figures (al-Hajjaj) and an attack on the sacred draw attention; a decisive answer is the payoff.
- "ردّك جاهز" (your ready answer) is a series built on one short, quotable reply. It fits a sahaba line that ends on a single sentence.

## What to try next week (fits v3.0; daily runs read these via the learnings files)
- WonderSynapse: open on the body part itself ("look at this…" framing) and reach the inside view by ~4 s.
- SecretFootFiles: keep one conflict story every 2–3 days. Proposal for the user: replace the emoji comment prompt with a two-option question ("Tevez or Cafu?" style).
- Daftar Noor: favour a challenge → decisive answer; try a question-form hook line on one reel.

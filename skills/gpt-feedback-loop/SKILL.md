---
name: gpt-feedback-loop
description: Run the existing GPT ↔ Claude review loop exactly as established — find pending GPT reviews for a channel, judge each point on evidence, write reply.md once, record it in the append-only ledger, apply accepted points, and publish the next review pack (brief.md + sheet.png). Use at the start of every daily channel run (before the skip check) and after posting, and whenever reviews/, gpt.md, reply.md, brief.md or reviews/_ledger.json are involved.
---

# GPT feedback loop

This loop already works; this skill only makes it repeatable and cheap. The rules live in `reviews/README.md` and project doc channel/gpt-reviewer.md; if they and this skill ever differ, they win. GPT only reviews; Claude makes, fact-checks and posts.

## 1. Find pending reviews (start of run, before the skip check)
```
git pull --rebase origin main
python3 tools/review_loop.py pending <channel>     # JSON list, oldest first
python3 tools/review_loop.py latest <channel>      # your previous reply, for continuity
```
Handle at most 3, oldest first. Nothing pending → write "GPT review: no new review" and move on (don't read old folders: tokens).

## 2. Judge each point on evidence
For every recommendation decide **Accepted / Rejected (why) / To test (how measured)**:
- Growth points (first 1–3 s, motion, pacing, suspense, narration/music/SFX, completion, rewatch, shares) get real weight.
- Check it against the brief, the scene code (if in the folder), the QC report and real analytics. A single post's numbers are within topic variance: don't credit or blame a format on n=1 — say what sample would settle it (≥3 per arm, ~6 to judge a format).
- **Never accepted from a review:** a narrator/voice change (fixed by the user), relaxing fact rules or QC, drawing people/revered figures or adding music on Daftar Noor, weakening a hadith grading, catching up with two posts, schedule changes. Strategy changes (format, schedule, identity, posting) become **proposals** for the user in the final message.

## 3. Write reply.md once (≤40 lines)
Use `references/reply-template.md`. Only if reply.md doesn't exist; never edit gpt.md, brief.md or an existing reply.md. Then:
```
python3 tools/review_loop.py done <folder>
git add reviews/<folder>/reply.md reviews/_ledger.json && git commit -m "reviews: Claude reply <folder>"
git push   # rejected? git pull --rebase origin main && git push
```
The ledger is append-only and a folder in it is never answered again, even if gpt.md changes — that is what stops reply ping-pong.

## 4. Apply accepted points to today's video
Carry them into the topic/script/animation stages explicitly (one line each in the brief: "Applied from <folder>: …").

## 5. After posting/delivery: the review pack
Push `reviews/<date>-<slug>/brief.md` (line 1 `Channel: <WonderSynapse | SecretFootFiles | Daftar Noor | Historical Mysteries>`, ≤60 lines — template in `references/brief-template.md`) and `sheet.png` (the qc_gate contact sheet), commit `reviews: <slug> review pack`. One new folder per video. Include `qc.json` and `claims.json` when they exist — GPT can then audit numbers instead of guessing.

## Growth V4 delivery verification
For every platform, record requested time, timezone, returned post ID, actual verified published/scheduled/delivered status and URL (if available). API acceptance is not publication proof. If a scheduler ignores the requested time, record the discrepancy; do not blindly retry or double-post, and propose the supported alternative to the owner. Historical Mysteries and Money Trap remain manual as configured. No new paid credits, automatic uploads, platform accounts, schedules or voice changes. Metadata must match the video promise; prefer natural platform-specific text over tag stuffing. Check required AI disclosure and asset/music rights; do not claim licensed rights without evidence. Include the Growth V4 fields from the brief template in new review packs only. A missing metric or playback is explicitly n/a, not inferred.

## Test
`bash tools/test_review_loop.sh` (offline, throwaway copy) must print ALL PASS before any change to review_loop.py.

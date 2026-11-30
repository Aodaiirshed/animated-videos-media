# الفخ المالي (money-trap-ar) — production kit
Reuses kit v3 (kit-v3.tgz): unpack, `npm i`, drop `src/Money.tsx` in, copy moneytrap/fonts/Cairo-VF.ttf to public/fonts/Cairo-VF.ttf, register `MoneyVideo` in Root.tsx. One file per episode is fine: copy Money.tsx, keep
Bg / Tag / Sami / Head / Captions helpers, write new scene components.
Pipeline: lines.json → script_lint + arabic_lint + claims_check → narrate.py --channel moneytrap
→ moneytrap/scripts/align_ar.py medium <key> → stills → render --muted → mix voice+SFX (no music) at -14 LUFS
→ qc_gate.py --channel moneytrap → reviews/<date>-mt-<slug>/.
Manual publishing only: never auto-post, never Metricool, never vidIQ credits.

Narration: `narrate.py --channel moneytrap` (Gemini Sadaltager, the Daftar Noor voice; owner 30 Nov). Sadaltager reads ~118 wpm,
so stretch the master with ffmpeg `rubberband=tempo=T:formant=preserved` (T ≤ 1.20; EP01 used 1.18 → ~138 wpm), scale the
scene times by 1/T and re-align with align_ar.py on the stretched file. Pilot EP01 approved 30 Nov 2026 (v2).

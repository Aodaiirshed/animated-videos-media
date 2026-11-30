# الفخ المالي (money-trap-ar) — production kit
Reuses kit v3 (kit-v3.tgz): unpack, `npm i`, drop `src/Money.tsx` in, add Cairo font to public/fonts/Cairo-VF.ttf
(google/fonts ofl/cairo), register `MoneyVideo` in Root.tsx. One file per episode is fine: copy Money.tsx, keep
Bg / Tag / Sami / Head / Captions helpers, write new scene components.
Pipeline: lines.json → script_lint + arabic_lint + claims_check → narrate.py --channel moneytrap
→ moneytrap/scripts/align_ar.py medium <key> → stills → render --muted → mix voice+SFX (no music) at -14 LUFS
→ qc_gate.py --channel moneytrap → reviews/<date>-mt-<slug>/.
Manual publishing only: never auto-post, never Metricool, never vidIQ credits.

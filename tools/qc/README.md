# QC baselines and references

Gate script: `skills/video-quality-control/scripts/qc_gate.py` (see that skill's SKILL.md).

`baselines/*.json` are gate reports for already-published videos, measured on 29 Nov 2026 with the
calibrated gate. They are the regression references for `--compare`.

| channel | reference for --compare | verdict | auto | LUFS | beats/10 s | max gap |
|---|---|---|---|---|---|---|
| wondersynapse | wonder-funny-bone.json (29 Nov) | PASS | 94.0 | -14.5 | 9.1 | 3.25 s |
| secretfootfiles | SecretFootFiles_Adriano_v2.json (pilot = the prompt's quality bar) | FAIL (loudness only) | 75.6 | -15.2 | 4.7 | 4.75 s |
| (secretfootfiles, old quiz format) | guess-player-22.json (23 Nov) | PASS | 94.0 | -14.1 | 12.9 | 3.0 s |
| daftarnoor | DaftarNoor_FatimaAlFihri_v2.json (pilot) | FAIL (loudness only) | 75.0 | -15.4 | 9.7 | 3.25 s |
| historicalmysteries | hm-franklin.json (28 Nov) | PASS | 88.0 | -13.6 | 8.7 | 3.75 s |

Also stored: the four v3 pilots (all four miss the −14 LUFS target: −15.2 to −16.9 LUFS; the WonderSynapse
pilot's frame 0 has mean luma 11.6/255), brain-freeze and wrinkly-fingers.

## Beat detector calibration (29 Nov 2026)
Frames sampled at 4 fps, 108×192 grey, 12×6 tiles. A beat = ≥2 tiles changing by more than
2× their rolling 3-s median + 10, or one tile by +25, or a global change >12; the busiest tile row in the
lower half (the caption band) is masked so word-by-word captions don't count. Checked by eye against
frame strips: hm-franklin 0–8 s (new elements at ~0.75, 1.5, 2–2.5, 4.25–4.75, 8 s detected), and the
Ötzi pilot 6.25–14 s, which really is one slow push-in on the same Alps shot (flagged, correctly).
Treat the cadence gate as soft: look at the flagged span before acting.

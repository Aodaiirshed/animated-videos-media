# daftarnoor — narration
- Approved voice (do not change): gemini gemini-3.8-flash-tts **Sadaltager**, speed 1.05; fallback: ar-SA-HamedNeural, ar-JO-TaimNeural.
- Style text sent to the model (from channels.json): راوٍ عربي دافئ وطبيعي بالفصحى المبسطة، أسلوب قصصي تعليمي هادئ وجذاب. ليس مذيع أخبار، وبلا مبالغة مسرحية. وقفات قصيرة قبل اللحظات المؤثرة.
- «الله», names of Sahaba and places, case endings and numbers: listen-check each. The user found «الله» wrong with Hamed (fallback) — if the fallback is used, say so.
- الفصحى المبسطة, warm and human; not a news anchor, no theatrical exaggeration.
- Whisper small (language ar) is the checker; Arabic WER is naturally higher — judge names, not the raw WER.

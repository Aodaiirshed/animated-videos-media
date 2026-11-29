"""TTS engines. Each synth(text, cfg, style) -> (float32 mono numpy array, sample_rate).
Raises QuotaExceeded on 429 / quota errors so narrate.py can fall back. Keys come from env only."""
import os, io, json, base64, time, subprocess, tempfile, urllib.request, urllib.error
import numpy as np, soundfile as sf

MODELS = os.environ.get("NARRATION_MODELS", os.path.expanduser("~/models"))
KOKORO_BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"


class QuotaExceeded(Exception):
    pass


class EngineUnavailable(Exception):
    pass


def _ca_bundle():
    for p in ("/root/.ccr/ca-bundle.crt", os.environ.get("SSL_CERT_FILE", "")):
        if p and os.path.exists(p):
            return p
    return None


def _http_json(url, body, headers, timeout=180):
    import ssl
    ctx = ssl.create_default_context(cafile=_ca_bundle())
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", **headers})
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=ctx) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")[:400]
        if e.code == 429 or "RESOURCE_EXHAUSTED" in msg or "quota" in msg.lower():
            raise QuotaExceeded(f"{e.code}: {msg}")
        if e.code in (401, 403) or (e.code == 400 and "API key" in msg):
            raise EngineUnavailable(f"auth {e.code}: {msg}")
        raise RuntimeError(f"HTTP {e.code}: {msg}")


def _decode(data, mime=""):
    raw = base64.b64decode(data)
    if "l16" in mime or "pcm" in mime:
        a = np.frombuffer(raw, "<i2").astype(np.float32) / 32768
        sr = int(mime.split("rate=")[-1].split(";")[0]) if "rate=" in mime else 24000
        return a, sr
    a, sr = sf.read(io.BytesIO(raw), dtype="float32")
    return (a.mean(axis=1) if a.ndim > 1 else a), sr


# ---------- Gemini TTS (AI Studio API key, free tier) ----------
GEMINI_MODELS = [m for m in os.environ.get("GEMINI_TTS_MODELS", "gemini-3.8-flash-tts,gemini-3.1-flash-tts-preview,gemini-3.8-flash-lite-tts,gemini-2.5-flash-preview-tts").split(",") if m]


def synth_gemini(text, cfg, style):
    # The cloud environment's proxy injects x-goog-api-key for generativelanguage.googleapis.com.
    # A readable GEMINI_API_KEY is optional (used only if present, e.g. outside the cloud).
    key = os.environ.get("GEMINI_API_KEY")
    hdr = {"x-goog-api-key": key} if key else {}
    pace = cfg.get("speed", 1.0)
    pace_txt = "" if abs(pace - 1) < 0.03 else (" Speak a little faster than normal." if pace > 1 else " Speak at a calm, unhurried pace.")
    prompt_style = (style + pace_txt).strip()
    if cfg.get("backend") == "github":
        # Production path: the GitHub Actions backend holds the working key and the shared budget ledger.
        import gh_backend
        try:
            data, meta = gh_backend.synthesize(text, cfg["voice"], cfg["model"], prompt_style, cfg.get("_channel", "selftest"))
        except gh_backend.BudgetRefused as e:
            raise QuotaExceeded(f"github backend budget: {e}")
        except gh_backend.BackendError as e:
            raise EngineUnavailable(f"github backend: {e}")
        a, sr = sf.read(io.BytesIO(data), dtype="float32")
        cfg["_model_used"] = meta.get("model")
        cfg["_backend_meta"] = meta
        return (a.mean(axis=1) if a.ndim > 1 else a), sr
    models = [cfg["model"]] if cfg.get("model") else GEMINI_MODELS
    last = None
    for model in models:
        # generateContent works for every Gemini TTS model; style goes in as a director's note.
        body = {
            "contents": [{"parts": [{"text": f"{prompt_style}\nRead the following transcript exactly as written:\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": cfg["voice"]}}}},
        }
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        try:
            r = _http_json(url, body, hdr)
        except QuotaExceeded as e:
            last = e
            continue
        except RuntimeError as e:
            if "404" in str(e) or "not found" in str(e).lower():
                last = e
                continue
            raise
        part = r["candidates"][0]["content"]["parts"][0]["inlineData"]
        a, sr = _decode(part["data"], part.get("mimeType", "audio/L16;rate=24000").lower())
        cfg["_model_used"] = model
        cfg["_usage"] = r.get("usageMetadata", {})
        return a, sr
    if isinstance(last, QuotaExceeded):
        raise last
    raise EngineUnavailable(f"no Gemini TTS model worked: {last}")


# ---------- Google Cloud TTS Chirp 3 HD (needs billing enabled; free 1M chars/month) ----------
def synth_chirp(text, cfg, style):
    key = os.environ.get("GOOGLE_TTS_API_KEY")
    if not key or os.environ.get("CHIRP_ENABLED") != "1":
        raise EngineUnavailable("Chirp disabled (needs GOOGLE_TTS_API_KEY and CHIRP_ENABLED=1 after the user approves billing)")
    lang = "-".join(cfg["voice"].split("-")[:2])
    body = {"input": {"text": text}, "voice": {"languageCode": lang, "name": cfg["voice"]},
            "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 24000, "speakingRate": cfg.get("speed", 1.0)}}
    r = _http_json(f"https://texttospeech.googleapis.com/v1/text:synthesize?key={key}", body, {})
    return _decode(r["audioContent"])


# ---------- Kokoro (local CPU, Apache-2.0) ----------
_kokoro = None


def _kokoro_model():
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        os.makedirs(MODELS, exist_ok=True)
        paths = {}
        for alias, fn in (("kokoro.onnx", "kokoro-v1.0.onnx"), ("voices.bin", "voices-v1.0.bin")):
            p = os.path.join(MODELS, alias)
            if not os.path.exists(p):
                subprocess.run(["curl", "-sSL", "-o", p, f"{KOKORO_BASE}/{fn}"], check=True)
            paths[alias] = p
        _kokoro = Kokoro(paths["kokoro.onnx"], paths["voices.bin"])
    return _kokoro


def synth_kokoro(text, cfg, style):
    k = _kokoro_model()
    name = cfg["voice"]
    voice = name
    if ":" in name:
        voice = sum(k.get_voice_style(v.strip()) * float(w) for v, w in (p.split(":") for p in name.split(",")))
    lang = cfg.get("lang") or ("en-gb" if name.startswith("b") else "en-us")
    a, sr = k.create(text, voice=voice, speed=cfg.get("speed", 1.0), lang=lang)
    return np.asarray(a, np.float32), sr


# ---------- edge-tts (Microsoft Edge read-aloud; unofficial, free) ----------
def _fix_certifi():
    try:
        import certifi
        ca = "/root/.ccr/agent-proxy-ca.crt"
        if os.path.exists(ca):
            bundle = certifi.where()
            pem = open(ca).read()
            if pem.strip() not in open(bundle).read():
                open(bundle, "a").write("\n" + pem)
    except Exception:
        pass


def synth_edge(text, cfg, style):
    _fix_certifi()
    with tempfile.TemporaryDirectory() as td:
        mp3 = f"{td}/a.mp3"
        cmd = ["edge-tts", "--voice", cfg["voice"], f"--rate={cfg.get('rate', '+0%')}", "--text", text, "--write-media", mp3]
        if os.environ.get("HTTPS_PROXY"):
            cmd[1:1] = ["--proxy", os.environ["HTTPS_PROXY"]]
        for attempt in range(3):
            r = subprocess.run(cmd, capture_output=True, text=True)
            if r.returncode == 0 and os.path.exists(mp3) and os.path.getsize(mp3) > 1000:
                break
            time.sleep(2 * (attempt + 1))
        else:
            raise EngineUnavailable(f"edge-tts failed: {r.stderr[-300:]}")
        wav = f"{td}/a.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", "24000", wav], check=True)
        a, sr = sf.read(wav, dtype="float32")
        return a, sr


# ---------- Chatterbox Multilingual (local CPU, MIT; slow on 2 CPUs) ----------
_cbx = None


def synth_chatterbox(text, cfg, style):
    global _cbx
    try:
        import torch
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    except ImportError:
        raise EngineUnavailable("chatterbox-tts not installed (pip install chatterbox-tts, CPU torch)")
    torch.set_num_threads(max(1, os.cpu_count() or 1))
    if _cbx is None:
        _cbx = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    ref = cfg.get("ref_audio")  # optional licensed reference voice clip
    kw = {"audio_prompt_path": ref} if ref else {}
    w = _cbx.generate(text, language_id=cfg.get("lang", "ar")[:2], exaggeration=cfg.get("exaggeration", 0.5), cfg_weight=cfg.get("cfg_weight", 0.5), **kw)
    return w.squeeze(0).numpy().astype(np.float32), _cbx.sr


ENGINES = {"gemini": synth_gemini, "chirp": synth_chirp, "kokoro": synth_kokoro, "edge": synth_edge, "chatterbox": synth_chatterbox}

# Licence / cost facts used for eligibility (verified 29 Nov 2026; recheck when changing engines)
LICENSING = {
    "gemini": "Gemini API free tier: Google claims no ownership of output; free-tier inputs/outputs may be used by Google and human-reviewed (scripts are public anyway). Low daily request quota.",
    "chirp": "Google Cloud TTS: 1M Chirp 3 HD chars/month free, but billing must be enabled; usage past the free tier is charged. Disabled until the user approves.",
    "kokoro": "Kokoro-82M: Apache-2.0, commercial use OK, runs on CPU.",
    "edge": "edge-tts uses Microsoft Edge's read-aloud service without an official licence; free but unofficial and can break.",
    "chatterbox": "Chatterbox (Resemble AI): MIT, commercial use OK; adds an inaudible Perth watermark; slow on CPU.",
}


def list_gemini_tts():
    import ssl
    ctx = ssl.create_default_context(cafile=_ca_bundle())
    key = os.environ.get("GEMINI_API_KEY")
    req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models?pageSize=500", headers={"x-goog-api-key": key} if key else {})
    try:
        d = json.loads(urllib.request.urlopen(req, timeout=60, context=ctx).read())
    except urllib.error.HTTPError as e:
        return {"error": f"{e.code}: {e.read().decode(errors='replace')[:200]}"}
    return {"tts_models": [m["name"].split("/")[-1] for m in d.get("models", []) if "tts" in m["name"].lower()]}

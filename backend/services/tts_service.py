"""Expressive Neural TTS service with Gemini TTS (v1beta), edge-tts fallback, and permanent local disk cache."""

from __future__ import annotations

import asyncio
import hashlib
import importlib.util
import io
import os
import re
import wave
from pathlib import Path

CACHE_DIR = Path(__file__).resolve().parents[1] / ".tts_cache"

PERSONA_PROFILES: dict[str, dict[str, str]] = {
    "angku": {
        "voice": "id-ID-ArdiNeural",
        "rate": "-10%",
        "pitch": "-10Hz",
        "gemini_voice": "Charon",
        "gemini_style": (
            "Bacokan jo logat Minangkabau Padang nan asli (vokal 'o' lamah di akhia kato, "
            "bunyi 'ia'/'ua' alami, indak logat Jakarta/TV). Suaro niniak mamak gaek Minangkabau "
            "nan randah, barek, dalam, tanang, agak lambek, tegas tapi lambuik"
        ),
    },
    "story": {
        "voice": "id-ID-GadisNeural",
        "rate": "-6%",
        "pitch": "+0Hz",
        "gemini_voice": "Kore",
        "gemini_style": (
            "Bacokan jo logat Minangkabau Padang nan alami, tanang, agak lambek, jaleh, jo santun"
        ),
    },
    "celebrate": {
        "voice": "id-ID-ArdiNeural",
        "rate": "-8%",
        "pitch": "-6Hz",
        "gemini_voice": "Charon",
        "gemini_style": (
            "Bacokan jo logat Minangkabau Padang nan asli, suaro niniak mamak gaek nan randah, "
            "barek, tanang, agak lambek, maagiah apresiasi sakadae"
        ),
    },
}

_PHONETIC_REPLACEMENTS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bABS-SBK\b", re.IGNORECASE), "A-B-S, S-B-K"),
    (re.compile(r"\bPKBAM\b", re.IGNORECASE), "P-K-B-A-M"),
    (re.compile(r"\bKKTP\b", re.IGNORECASE), "K-K-T-P"),
    (re.compile(r"\bPDRI\b", re.IGNORECASE), "P-D-R-I"),
    (re.compile(r"\bAI\b"), "A-I"),
    (re.compile(r"\bAssalamualaikum\b", re.IGNORECASE), "Assalamu'alaikum,"),
    (re.compile(r"\bNak!", re.IGNORECASE), "Nak,"),
    (re.compile(r"\b([A-Za-z]+)\s+•\s+"), r"\1, "),
    (re.compile(r"[“”\"]"), ""),
]

# In-flight locks keyed by cache hash so concurrent identical requests never double-bill tokens
_INFLIGHT_LOCKS: dict[str, asyncio.Lock] = {}


def prepare_spoken_text(raw_text: str) -> str:
    """Tune punctuation and abbreviations for warm, natural Indonesian/Minang cadence."""
    text = re.sub(r"\s+", " ", (raw_text or "").strip())
    if not text:
        return ""
    for pattern, repl in _PHONETIC_REPLACEMENTS:
        text = pattern.sub(repl, text)
    # Add gentle breathing pauses around em-dashes and colons
    text = text.replace(" — ", ", ").replace("—", ", ").replace(": ", "... ")
    return text.strip()


def has_neural_tts() -> bool:
    return importlib.util.find_spec("edge_tts") is not None


def _get_tts_provider() -> str:
    raw = os.getenv("TTS_PROVIDER", "gemini").strip().lower()
    return raw if raw in {"gemini", "edge"} else "gemini"


def _get_gemini_tts_config(persona: str) -> tuple[str, str, str, str]:
    profile = PERSONA_PROFILES.get(persona, PERSONA_PROFILES["angku"])
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts").strip()
    voice_env = os.getenv("GEMINI_TTS_VOICE", "").strip()
    voice = voice_env if (voice_env and persona == "angku") else profile["gemini_voice"]
    style = profile["gemini_style"]
    return api_key, model, voice, style


def _has_gemini_tts() -> bool:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key.startswith("isi_"):
        return False
    return importlib.util.find_spec("google.genai") is not None


def _normalize_cache_text(spoken: str) -> str:
    """Case- and whitespace-insensitive text normalization to maximize local cache hits."""
    return re.sub(r"\s+", " ", spoken.strip().lower())


def _cache_entry(spoken: str, persona: str, provider: str) -> tuple[dict[str, str], str, Path]:
    profile = PERSONA_PROFILES.get(persona, PERSONA_PROFILES["angku"])
    norm_text = _normalize_cache_text(spoken)
    if provider == "gemini":
        _, model, voice, style = _get_gemini_tts_config(persona)
        raw_key = f"gemini|{model}|{voice}|{style}|{norm_text}"
        ext = ".wav"
    else:
        raw_key = f"edge|{profile['voice']}|{profile['rate']}|{profile['pitch']}|{norm_text}"
        ext = ".mp3"
    digest = hashlib.sha256(raw_key.encode("utf-8")).hexdigest()[:24]
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    return profile, digest, CACHE_DIR / f"{digest}{ext}"


def _wrap_pcm_as_wav(pcm_bytes: bytes, mime_type: str = "") -> bytes:
    """Wrap raw 16-bit little-endian mono PCM bytes into a playable WAV container."""
    if pcm_bytes.startswith(b"RIFF"):
        return pcm_bytes
    rate = 24000
    m = re.search(r"rate=(\d+)", mime_type or "")
    if m:
        rate = int(m.group(1))
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(rate)
        wf.writeframes(pcm_bytes)
    return buf.getvalue()


def _detect_media_type(data: bytes, path: Path | None = None) -> str:
    if data.startswith(b"RIFF"):
        return "audio/wav"
    if path is not None and path.suffix.lower() == ".wav":
        return "audio/wav"
    return "audio/mpeg"


def _synthesize_gemini_sync(spoken: str, persona: str) -> bytes | None:
    """Call Gemini TTS (v1beta) synchronously (run in worker thread)."""
    api_key, model, voice, style = _get_gemini_tts_config(persona)
    if not api_key or api_key.startswith("isi_"):
        return None
    timeout_ms = int(os.getenv("GEMINI_TTS_TIMEOUT_MS", "20000"))
    try:
        from google import genai  # type: ignore
        from google.genai import types  # type: ignore

        client = genai.Client(
            api_key=api_key,
            http_options={"timeout": max(10000, timeout_ms), "api_version": "v1beta"},
        )
        prompt = f"{style}: {spoken}"
        resp = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(
                            voice_name=voice
                        )
                    )
                ),
            ),
        )
        candidates = getattr(resp, "candidates", None) or []
        if not candidates:
            return None
        parts = getattr(candidates[0].content, "parts", None) or []
        for part in parts:
            inline = getattr(part, "inline_data", None)
            if inline and getattr(inline, "data", None):
                mime = str(getattr(inline, "mime_type", ""))
                raw_audio = inline.data
                if "wav" in mime.lower() or raw_audio.startswith(b"RIFF"):
                    return raw_audio
                return _wrap_pcm_as_wav(raw_audio, mime)
    except Exception:
        return None
    return None


def get_cached_speech(
    text: str,
    persona: str = "angku",
) -> tuple[bytes, str, str] | None:
    """Return cached (audio_bytes, media_type, provider) immediately with zero API tokens."""
    spoken = prepare_spoken_text(text)
    if not spoken:
        return None

    preferred = _get_tts_provider()
    order = ["gemini", "edge"] if preferred == "gemini" else ["edge", "gemini"]
    for prov in order:
        _, _, cached_file = _cache_entry(spoken, persona, prov)
        if cached_file.is_file() and cached_file.stat().st_size > 256:
            data = cached_file.read_bytes()
            return data, _detect_media_type(data, cached_file), prov
    return None


def get_cached_speech_bytes(text: str, persona: str = "angku") -> bytes | None:
    """Backwards-compatible helper returning cached raw audio bytes if present."""
    hit = get_cached_speech(text, persona=persona)
    return hit[0] if hit else None


async def synthesize_speech_with_meta(
    text: str,
    persona: str = "angku",
    offline_mode: bool = False,
) -> tuple[bytes | None, str, str, str]:
    """Synthesize speech with persistent disk caching and automatic edge-tts fallback.

    Returns: (audio_bytes, media_type, provider, cache_status)
    """
    spoken = prepare_spoken_text(text)
    if not spoken:
        return None, "audio/mpeg", "none", "EMPTY"

    # 1. Check permanent local disk cache FIRST (0 tokens, ~10ms)
    hit = get_cached_speech(text, persona=persona)
    if hit:
        data, media_type, prov = hit
        return data, media_type, prov, "HIT"

    if offline_mode:
        return None, "audio/mpeg", "offline", "MISS"

    preferred = _get_tts_provider()

    # 2. Try Gemini TTS first when configured & available (with in-flight lock to avoid double billing)
    if preferred == "gemini" and _has_gemini_tts():
        _, digest, cached_file = _cache_entry(spoken, persona, "gemini")
        lock = _INFLIGHT_LOCKS.setdefault(digest, asyncio.Lock())
        async with lock:
            # Re-check cache after acquiring lock in case parallel request finished first
            if cached_file.is_file() and cached_file.stat().st_size > 256:
                data = cached_file.read_bytes()
                return data, _detect_media_type(data, cached_file), "gemini", "HIT"
            wav_bytes = await asyncio.to_thread(_synthesize_gemini_sync, spoken, persona)
            if wav_bytes and len(wav_bytes) > 256:
                tmp_file = cached_file.with_suffix(".tmp.wav")
                tmp_file.write_bytes(wav_bytes)
                tmp_file.replace(cached_file)
                return wav_bytes, _detect_media_type(wav_bytes, cached_file), "gemini", "MISS"

    # 3. Fallback to free, fast edge-tts MP3 (also cached locally)
    if has_neural_tts():
        profile, digest, cached_file = _cache_entry(spoken, persona, "edge")
        lock = _INFLIGHT_LOCKS.setdefault(digest, asyncio.Lock())
        async with lock:
            if cached_file.is_file() and cached_file.stat().st_size > 256:
                data = cached_file.read_bytes()
                return data, "audio/mpeg", "edge", "HIT"
            try:
                import edge_tts

                communicate = edge_tts.Communicate(
                    spoken,
                    voice=profile["voice"],
                    rate=profile["rate"],
                    pitch=profile["pitch"],
                )
                tmp_file = cached_file.with_suffix(".tmp.mp3")
                await communicate.save(str(tmp_file))
                if tmp_file.is_file() and tmp_file.stat().st_size > 256:
                    data = tmp_file.read_bytes()
                    tmp_file.replace(cached_file)
                    tag = "edge-fallback" if preferred == "gemini" else "edge"
                    return data, "audio/mpeg", tag, "MISS"
                if tmp_file.exists():
                    tmp_file.unlink(missing_ok=True)
            except Exception:
                return None, "audio/mpeg", "error", "MISS"

    return None, "audio/mpeg", "none", "MISS"


async def synthesize_speech_bytes(
    text: str,
    persona: str = "angku",
    offline_mode: bool = False,
) -> bytes | None:
    """Backwards-compatible wrapper returning raw synthesized audio bytes."""
    data, _, _, _ = await synthesize_speech_with_meta(
        text=text, persona=persona, offline_mode=offline_mode
    )
    return data


async def stream_speech_chunks(
    text: str,
    persona: str = "angku",
    offline_mode: bool = False,
):
    """Yield edge-tts MP3 chunks progressively and persist cache on completion."""
    spoken = prepare_spoken_text(text)
    if not spoken:
        return

    hit = get_cached_speech(text, persona=persona)
    if hit:
        yield hit[0]
        return

    if offline_mode or not has_neural_tts():
        return

    profile, _, cached_file = _cache_entry(spoken, persona, "edge")
    chunks: list[bytes] = []
    try:
        import edge_tts

        communicate = edge_tts.Communicate(
            spoken,
            voice=profile["voice"],
            rate=profile["rate"],
            pitch=profile["pitch"],
        )
        async for msg in communicate.stream():
            if msg.get("type") == "audio" and msg.get("data"):
                data = msg["data"]
                chunks.append(data)
                yield data
        if chunks:
            full = b"".join(chunks)
            if len(full) > 256:
                tmp_file = cached_file.with_suffix(".tmp.mp3")
                tmp_file.write_bytes(full)
                tmp_file.replace(cached_file)
    except Exception:
        return


def get_cache_stats() -> dict[str, int | float | str]:
    """Return local TTS cache statistics (number of cached clips, size, active provider)."""
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    wav_files = list(CACHE_DIR.glob("*.wav"))
    mp3_files = list(CACHE_DIR.glob("*.mp3"))
    total_bytes = sum(f.stat().st_size for f in wav_files + mp3_files if f.is_file())
    return {
        "provider": _get_tts_provider(),
        "gemini_tts_ready": _has_gemini_tts(),
        "gemini_model": os.getenv("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts"),
        "gemini_voice": os.getenv("GEMINI_TTS_VOICE", "Charon"),
        "cached_wav_clips": len(wav_files),
        "cached_mp3_clips": len(mp3_files),
        "total_cache_mb": round(total_bytes / (1024 * 1024), 2),
    }


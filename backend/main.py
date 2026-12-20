"""FastAPI application entry point for PARESO."""

from __future__ import annotations

import json
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from backend.schemas import (
    AnalyticsSummaryRequest,
    CompanionChatRequest,
    EvaluateRequest,
    HealthResponse,
    KktpPdfRequest,
    ParentCardRequest,
    TtsRequest,
)
from backend.services import (
    companion_prompt,
    curriculum_service,
    db_service,
    pdf_service,
    tts_service,
)
from models.pareso_engine import ParesoAIEngine

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"

_engine: ParesoAIEngine | None = None


def get_engine() -> ParesoAIEngine:
    global _engine
    if _engine is None:
        _engine = ParesoAIEngine()
    return _engine


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db_service.init_active_db(seed_demo=True)
    get_engine()
    yield


app = FastAPI(
    title="PARESO API — Tutor AI Muatan Lokal Minangkabau SD",
    version="2.2.0",
    description="Local-First Hybrid AI Tutor & Co-Teacher Proyektor Guru (Tekinfo Hackathon 2026)",
    lifespan=lifespan,
)

raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
)
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> dict[str, Any]:
    eng = get_engine()
    return {
        "status": "ok",
        "model_version": str(eng.artifact.get("version", "2.2.0")),
        "rag_docs": len(eng.artifact.get("rag_docs", [])),
        "db_backend": db_service.get_db_backend(),
        "sources": eng.get_model_sources(),
    }


@app.get("/api/curriculum")
def read_curriculum(
    region: str = Query(default="padang"),
    phase: str = Query(default="fase_a"),
) -> dict[str, Any]:
    return curriculum_service.get_curriculum(region=region, phase=phase)


@app.get("/api/dictionary")
def read_dictionary(
    q: str = Query(default=""),
    kategori: str = Query(default=""),
) -> dict[str, Any]:
    return curriculum_service.get_dictionary(q=q, kategori=kategori)


@app.post("/api/evaluate")
def evaluate_utterance(req: EvaluateRequest) -> dict[str, Any]:
    eng = get_engine()
    result = eng.evaluate(
        input_text=req.input_text,
        lawan_bicara=req.lawan_bicara,
        fase=req.fase,
        offline_mode=req.offline_mode,
        use_cloud=req.use_cloud,
        region=req.region,
    )
    row_id = db_service.log_evaluation(
        sesi_id=req.sesi_id,
        nama_siswa=req.nama_siswa,
        eval_result=result,
        mode_pengguna=req.mode_pengguna,
        fase=req.fase,
        region=req.region,
    )
    result["xray"]["db_backend"] = db_service.get_db_backend()
    result["xray"]["db_logged"] = row_id is not None
    return result


@app.post("/api/session/reset")
def reset_session() -> dict[str, Any]:
    sesi_id = db_service.reset_demo_session()
    return {"status": "ok", "sesi_id": sesi_id, "db_backend": db_service.get_db_backend()}


@app.post("/api/kktp/pdf")
def export_kktp_pdf(req: KktpPdfRequest) -> Response:
    pdf_bytes = pdf_service.generate_kktp_pdf(req)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="Laporan_KKTP_PARESO.pdf"'},
    )


@app.post("/api/parent-card")
def create_parent_card(req: ParentCardRequest) -> dict[str, Any]:
    return pdf_service.build_parent_card(req)


@app.get("/api/metrics")
def read_metrics() -> dict[str, Any]:
    with (MODELS_DIR / "model_metrics.json").open("r", encoding="utf-8") as f:
        training_metrics = json.load(f)
    with (MODELS_DIR / "evaluation_report.json").open("r", encoding="utf-8") as f:
        evaluation_report = json.load(f)
    return {
        "training_metrics": training_metrics,
        "evaluation_report": evaluation_report,
    }


@app.post("/api/analytics/summary")
def analytics_summary(req: AnalyticsSummaryRequest) -> dict[str, Any]:
    if req.siswa:
        rows = [
            {
                "skor": s.skor,
                "predikat": s.predikat.upper(),
                "jenis_pelanggaran": s.jenis_pelanggaran,
                "target_kato": s.target_kato,
            }
            for s in req.siswa
        ]
    else:
        report = db_service.get_session_kktp_report(req.sesi_id)
        evals = report.get("evaluasi", []) if report else []
        rows = [
            {
                "skor": int(e.get("skor_kesantunan", 0)),
                "predikat": str(e.get("predikat_kktp", "BSH")).upper(),
                "jenis_pelanggaran": str(e.get("jenis_pelanggaran", "sesuai_adab")),
                "target_kato": str(e.get("target_kato", "kato_mandaki")),
            }
            for e in evals
        ]

    dist = {"SB": 0, "BSH": 0, "MB": 0, "BB": 0}
    violations: dict[str, int] = {}
    valid_scores: list[int] = []
    for r in rows:
        p = r["predikat"]
        if p in dist:
            dist[p] += 1
        if p != "N/A":
            valid_scores.append(r["skor"])
        v = r["jenis_pelanggaran"]
        if v not in {"sesuai_adab", "input_di_luar_konteks", ""}:
            violations[v] = violations.get(v, 0) + 1

    total = len(rows)
    total_vio = sum(violations.values())
    violation_percentages = {
        k: round((v / total_vio) * 100, 1) if total_vio else 0.0 for k, v in violations.items()
    }
    return {
        "total_siswa": total,
        "rata_rata_skor": round(sum(valid_scores) / len(valid_scores), 1) if valid_scores else 0.0,
        "distribusi_kktp": dist,
        "jumlah_pelanggaran": violations,
        "persentase_pelanggaran": violation_percentages,
    }


@app.post("/api/companion/chat")
def companion_chat(req: CompanionChatRequest) -> dict[str, Any]:
    """Hybrid optional Gemini companion endpoint with instant local_fallback signal."""
    msg = (req.message or "").strip()
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if req.offline_mode or not msg or not api_key or api_key.startswith("isi_"):
        return {
            "source": "local_fallback",
            "use_local_router": True,
            "reply": "",
            "avatar_state": "idle",
        }

    try:
        from google import genai  # type: ignore
        from google.genai import types  # type: ignore

        client = genai.Client(api_key=api_key, http_options={"timeout": 15000})
        system_instruction = companion_prompt.build_companion_system_instruction(
            user_call=req.user_call
        )
        user_message = companion_prompt.build_companion_user_message(
            message=msg,
            current_chapter=req.current_chapter,
            current_region=req.current_region,
            phase=req.phase,
            user_call=req.user_call,
        )
        model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        gen_config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=0.52,
            response_mime_type="application/json",
            max_output_tokens=320,
        )
        resp = client.models.generate_content(
            model=model_name,
            contents=user_message,
            config=gen_config,
        )
        raw_out = resp.text or ""
        # 1-pass automatic Minangkabau purity rewrite if Gemini leaked >=2 Indonesian words
        leaks = companion_prompt.find_indonesian_leaks(raw_out)
        if len(leaks) >= 2:
            try:
                rewrite_prompt = companion_prompt.build_minang_rewrite_prompt(
                    raw_out, leaks, user_call=req.user_call
                )
                rw_resp = client.models.generate_content(
                    model=model_name,
                    contents=rewrite_prompt,
                    config=gen_config,
                )
                if (rw_resp.text or "").strip():
                    raw_out = rw_resp.text or raw_out
            except Exception:
                pass
        parsed = companion_prompt.parse_companion_response(raw_out)
        return {
            "source": "gemini_cloud",
            "use_local_router": False,
            "intent": parsed["intent"],
            "reply": parsed["reply"],
            "avatar_state": parsed["avatar_state"],
            "segments": parsed["segments"],
            "suggestions": parsed["suggestions"],
        }
    except Exception:
        return {
            "source": "local_fallback",
            "use_local_router": True,
            "reply": "",
            "avatar_state": "idle",
        }


@app.post("/api/tts")
async def synthesize_tts(req: TtsRequest) -> Response:
    """Sintesis suara neural (Gemini TTS v1beta / fallback edge-tts) dengan cache lokal permanen."""
    audio_bytes, media_type, provider, cache_status = await tts_service.synthesize_speech_with_meta(
        text=req.text,
        persona=req.persona,
        offline_mode=req.offline_mode,
    )
    if not audio_bytes:
        return Response(status_code=204)
    return Response(
        content=audio_bytes,
        media_type=media_type,
        headers={
            "Cache-Control": "public, max-age=86400",
            "X-TTS-Provider": provider,
            "X-TTS-Cache": cache_status,
        },
    )


@app.get("/api/tts/stream")
async def stream_tts(
    text: str = Query(..., min_length=1, max_length=600),
    persona: str = Query(default="angku"),
    offline_mode: bool = Query(default=False),
) -> Response:
    """Utamakan cache disk (0 token, ~15ms), lalu Gemini TTS (WAV) atau streaming edge-tts (MP3)."""
    hit = tts_service.get_cached_speech(text=text, persona=persona)
    if hit:
        cached_bytes, media_type, provider = hit
        return Response(
            content=cached_bytes,
            media_type=media_type,
            headers={
                "Cache-Control": "public, max-age=86400",
                "X-TTS-Provider": provider,
                "X-TTS-Cache": "HIT",
            },
        )
    if offline_mode:
        return Response(status_code=204)
    if os.getenv("TTS_PROVIDER", "gemini").strip().lower() == "gemini" and tts_service._has_gemini_tts():
        audio_bytes, media_type, provider, cache_status = await tts_service.synthesize_speech_with_meta(
            text=text,
            persona=persona,
            offline_mode=offline_mode,
        )
        if not audio_bytes:
            return Response(status_code=204)
        return Response(
            content=audio_bytes,
            media_type=media_type,
            headers={
                "Cache-Control": "public, max-age=86400",
                "X-TTS-Provider": provider,
                "X-TTS-Cache": cache_status,
            },
        )
    if not tts_service.has_neural_tts():
        return Response(status_code=204)
    return StreamingResponse(
        tts_service.stream_speech_chunks(
            text=text,
            persona=persona,
            offline_mode=offline_mode,
        ),
        media_type="audio/mpeg",
        headers={
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "X-TTS-Provider": "edge",
            "X-TTS-Cache": "STREAM",
        },
    )


@app.get("/api/tts/cache")
def tts_cache_stats() -> dict[str, Any]:
    """Ringkasan cache audio lokal dan provider TTS aktif."""
    return tts_service.get_cache_stats()

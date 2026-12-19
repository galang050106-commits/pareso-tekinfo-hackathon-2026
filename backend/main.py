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

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from backend.schemas import (
    AnalyticsSummaryRequest,
    EvaluateRequest,
    HealthResponse,
    KktpPdfRequest,
    ParentCardRequest,
)
from backend.services import curriculum_service, db_service, pdf_service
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

"""FastAPI application entry point for PARESO."""

from __future__ import annotations

import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, Query, Response
from fastapi.middleware.cors import CORSMiddleware

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from backend.schemas import EvaluateRequest, HealthResponse, KktpPdfRequest, ParentCardRequest
from backend.services import curriculum_service, db_service, pdf_service
from models.pareso_engine import ParesoAIEngine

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

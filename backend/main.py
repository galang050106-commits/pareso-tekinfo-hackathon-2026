"""FastAPI application entry point for PARESO."""

from __future__ import annotations

import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from backend.schemas import HealthResponse
from backend.services import curriculum_service, db_service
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

"""Modular regional curriculum and 30-term Minangkabau dictionary service."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATASETS_DIR = BASE_DIR / "datasets"


@lru_cache(maxsize=8)
def _load_dataset(filename: str) -> dict[str, Any]:
    with (DATASETS_DIR / filename).open("r", encoding="utf-8") as f:
        return json.load(f)


def get_curriculum(region: str = "padang", phase: str = "fase_a") -> dict[str, Any]:
    """Return regional curriculum metadata, phase 7-step flow, Kato rules, and Sumbang Duo Baleh."""
    kurikulum = _load_dataset("kurikulum_modular_daerah.json")
    kato = _load_dataset("kato_nan_ampek_rules.json")
    sumbang = _load_dataset("sumbang_duo_baleh.json")
    normalizer = _load_dataset("minang_dialect_normalizer.json")

    regions = {r["id"]: r for r in kurikulum.get("regions", [])}
    phases = {p["id"]: p for p in kurikulum.get("phases", [])}

    region_key = region.strip().lower() if region else "padang"
    if region_key not in regions:
        region_key = "padang"

    phase_key = phase.strip().lower() if phase else "fase_a"
    if phase_key not in phases:
        phase_key = "fase_a"

    dialect_info = normalizer.get("regional_dialect_variants", {}).get(region_key, {})
    region_info = {**regions[region_key], "dialect_info": dialect_info}

    return {
        "region_info": region_info,
        "phase_info": phases[phase_key],
        "available_regions": list(regions.values()),
        "available_phases": [{"id": p["id"], "nama": p["nama"]} for p in kurikulum.get("phases", [])],
        "kato_rules": kato.get("rules", []),
        "sumbang_items": sumbang.get("items", []),
    }


def get_dictionary(q: str = "", kategori: str = "") -> dict[str, Any]:
    """Return 30-term Minang dictionary (with optional search/category filter) and Sumbang Duo Baleh."""
    kamus = _load_dataset("kamus_mini_30_istilah.json")
    sumbang = _load_dataset("sumbang_duo_baleh.json")
    terms: list[dict[str, Any]] = kamus.get("terms", [])

    if q.strip():
        needle = q.strip().lower()
        terms = [
            t
            for t in terms
            if needle in t["istilah_minang"].lower()
            or needle in t["arti_indonesia"].lower()
            or needle in t["contoh_kalimat"].lower()
        ]
    if kategori.strip() and kategori.strip().lower() != "semua":
        cat = kategori.strip().lower()
        terms = [t for t in terms if t["kategori"].lower() == cat]

    return {
        "total": len(terms),
        "terms": terms,
        "sumbang_items": sumbang.get("items", []),
    }

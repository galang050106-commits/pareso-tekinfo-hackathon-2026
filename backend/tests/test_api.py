"""Comprehensive pytest suite for all 9 PARESO FastAPI endpoints and edge cases."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from backend.main import app
from backend.services import db_service


@pytest.fixture(scope="module")
def client() -> TestClient:
    with TestClient(app) as tc:
        yield tc


def test_health_endpoint(client: TestClient) -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["rag_docs"] == 16
    assert data["db_backend"] in {"mysql", "sqlite"}
    assert "local_custom_model" in data["sources"]


@pytest.mark.parametrize(
    ("region", "phase"),
    [
        ("padang", "fase_a"),
        ("tanah_datar", "fase_b"),
        ("umum_sumbar", "fase_c"),
    ],
)
def test_curriculum_modular_regions_and_phases(client: TestClient, region: str, phase: str) -> None:
    resp = client.get(f"/api/curriculum?region={region}&phase={phase}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["region_info"]["id"] == region
    assert data["phase_info"]["id"] == phase
    assert "sesi_7_langkah" in data["phase_info"]
    assert len(data["kato_rules"]) == 4
    assert len(data["sumbang_items"]) == 12


def test_dictionary_30_terms_and_filter(client: TestClient) -> None:
    resp = client.get("/api/dictionary")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 30
    assert len(data["terms"]) == 30
    assert len(data["sumbang_items"]) == 12

    filtered = client.get("/api/dictionary?q=Mamak")
    assert filtered.status_code == 200
    assert filtered.json()["total"] >= 1


def test_evaluate_demo_uji_1_and_uji_2_offline(client: TestClient) -> None:
    # Uji 1: kata ganti kasar ke Mamak
    r1 = client.post(
        "/api/evaluate",
        json={
            "input_text": "Eh waang, makan lah dulu?",
            "lawan_bicara": "Mamak",
            "fase": "fase_a",
            "region": "padang",
            "offline_mode": True,
            "use_cloud": False,
        },
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["kesantunan"] == "melanggar_adab"
    assert d1["jenis_pelanggaran"] == "kata_ganti_kasar"
    assert d1["target_kato"] == "kato_mandaki"
    assert d1["xray"]["region"] == "padang"
    assert d1["xray"]["latency_ms"] < 200

    # Uji 2: tanpa kata kasar, nada memerintah ke Mamak
    r2 = client.post(
        "/api/evaluate",
        json={
            "input_text": "Mamak, ambiakkan buku ambo tu capek!",
            "lawan_bicara": "Mamak",
            "fase": "fase_b",
            "region": "tanah_datar",
            "offline_mode": True,
        },
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["kesantunan"] == "melanggar_adab"
    assert d2["jenis_pelanggaran"] == "nada_memerintah"
    assert d2["xray"]["region"] == "tanah_datar"


def test_evaluate_normalizer_preserves_apa_kabar_and_guards_ood(client: TestClient) -> None:
    r_apa = client.post(
        "/api/evaluate",
        json={"input_text": "apa kabar mamak", "lawan_bicara": "Mamak", "fase": "fase_a"},
    )
    assert r_apa.status_code == 200
    assert r_apa.json()["xray"]["input_normalized"] == "apa kabar mamak"

    for bad_input in ["", "   ", "asdfghjkl 12345", "??? 999 !!!"]:
        r_ood = client.post(
            "/api/evaluate",
            json={"input_text": bad_input, "lawan_bicara": "Mamak", "fase": "fase_a"},
        )
        assert r_ood.status_code == 200
        assert r_ood.json()["kesantunan"] == "perlu_klarifikasi"
        assert r_ood.json()["jenis_pelanggaran"] == "input_di_luar_konteks"


def test_kktp_pdf_export_and_parent_card(client: TestClient) -> None:
    pdf_resp = client.post(
        "/api/kktp/pdf",
        json={
            "sekolah": "SDN 01 Padang",
            "kelas": "Kelas 2 (Fase A)",
            "daerah": "Kota Padang (Mulok Keminangkabauan)",
            "topik": "Kato Mandaki kepada Mamak",
            "siswa": [
                {
                    "nama": "Budi",
                    "lawan_bicara": "Mamak",
                    "kalimat": "Assalamualaikum Mak, makan lah dulu Mak.",
                    "target_kato": "Kato Mandaki",
                    "jenis_pelanggaran": "sesuai_adab",
                    "skor": 96,
                    "predikat": "SB",
                },
                {
                    "nama": "Andi",
                    "lawan_bicara": "Mamak",
                    "kalimat": "Eh waang, makan lah dulu?",
                    "target_kato": "Kato Mandaki",
                    "jenis_pelanggaran": "kata_ganti_kasar",
                    "skor": 30,
                    "predikat": "BB",
                },
            ],
        },
    )
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"].startswith("application/pdf")
    assert pdf_resp.content.startswith(b"%PDF-")

    card_resp = client.post(
        "/api/parent-card",
        json={"region": "tanah_datar", "phase": "fase_c", "topik": "Kato Malereng Urang Sumando"},
    )
    assert card_resp.status_code == 200
    card = card_resp.json()
    assert len(card["kosakata"]) == 3
    assert len(card["pertanyaan_pemantik"]) == 2


def test_metrics_analytics_and_session_reset(client: TestClient) -> None:
    m_resp = client.get("/api/metrics")
    assert m_resp.status_code == 200
    m = m_resp.json()
    assert m["training_metrics"]["training_samples"] == 136
    assert m["evaluation_report"]["total_cases"] == 30

    a_resp = client.post("/api/analytics/summary", json={})
    assert a_resp.status_code == 200
    assert a_resp.json()["total_siswa"] >= 1

    r_resp = client.post("/api/session/reset")
    assert r_resp.status_code == 200
    assert r_resp.json()["status"] == "ok"


def test_sqlite_fallback_when_db_engine_sqlite(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DB_ENGINE", "sqlite")
    backend_name = db_service.init_active_db(seed_demo=True)
    assert backend_name == "sqlite"
    assert db_service.get_db_backend() == "sqlite"
    # Restore auto mode after test
    monkeypatch.delenv("DB_ENGINE", raising=False)
    db_service.init_active_db(seed_demo=True)


def test_companion_chat_offline_fallback(client: TestClient) -> None:
    resp = client.post(
        "/api/companion/chat",
        json={
            "message": "Angku ceritakan sejarah Bukittinggi",
            "current_chapter": "bab_1",
            "current_region": "bukittinggi",
            "phase": "fase_b",
            "offline_mode": True,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["source"] == "local_fallback"
    assert data["use_local_router"] is True


def test_tts_endpoint_offline_graceful(client: TestClient) -> None:
    resp = client.post(
        "/api/tts",
        json={
            "text": "Salamaik datang, Nak! Mari balaja Kato Nan Ampek.",
            "persona": "angku",
            "offline_mode": True,
        },
    )
    assert resp.status_code in {200, 204}

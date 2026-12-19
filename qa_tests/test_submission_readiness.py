"""QA Submission Readiness Test Suite — PARESO v2.0 (Zona Salwa).

Jalankan dari root repo:
    py -m pytest qa_tests/test_submission_readiness.py -v

Untuk mode ketat (saat cek final setelah MP3 direkam & frontend/public tersedia):
    $env:PARESO_STRICT_MEDIA="1"; py -m pytest qa_tests/test_submission_readiness.py -v
"""

from __future__ import annotations

import json
import os
import unittest
from pathlib import Path

from pptx import Presentation

BASE_DIR = Path(__file__).resolve().parents[1]

REQUIRED_ANGKU_EXPR = [
    "sapa.png",
    "dengar.png",
    "pikir.png",
    "bicara.png",
    "senang.png",
    "petunjuk.png",
    "rayakan.png",
]

REQUIRED_ANGKU_ALL = REQUIRED_ANGKU_EXPR + ["angku_pareso.png"]

REQUIRED_DATASETS = [
    "kato_nan_ampek_rules.json",
    "sumbang_duo_baleh.json",
    "kamus_mini_30_istilah.json",
    "minang_dialect_normalizer.json",
    "kurikulum_modular_daerah.json",
    "training_corpus_adab.json",
    "test_cases_evaluasi.json",
]

PASAL_18_HEADINGS = [
    "1. Latar Belakang dan Tujuan Produk",
    "2. Deskripsi dan Fitur Utama Produk",
    "3. Teknologi dan Tools yang Digunakan",
    "4. Arsitektur atau Alur Kerja Sistem",
    "5. Implementasi Kecerdasan Buatan",
    "6. Hasil Pengembangan dan Pengujian",
    "7. Sumber, Aset, dan Referensi Pihak Ketiga",
]

CORE_12_MP3 = [
    "kato_nan_ampek.mp3",
    "kato_mandaki.mp3",
    "kato_malereng.mp3",
    "kato_manurun.mp3",
    "kato_mandata.mp3",
    "sumbang_duo_baleh.mp3",
    "raso_jo_pareso.mp3",
    "mamak.mp3",
    "urang_sumando.mp3",
    "ambo.mp3",
    "tumpang_lalu.mp3",
    "tarimo_kasih.mp3",
]


class TestSubmissionReadiness(unittest.TestCase):
    """Memastikan seluruh artefak inti, aset visual, dataset, model, dan dokumentasi siap."""

    def test_angku_pareso_pngs_exist_and_nonempty(self) -> None:
        angku_dir = BASE_DIR / "assets_studio" / "angku"
        self.assertTrue(angku_dir.is_dir(), f"Folder tidak ditemukan: {angku_dir}")
        for fname in REQUIRED_ANGKU_ALL:
            fpath = angku_dir / fname
            self.assertTrue(fpath.is_file(), f"PNG wajib tidak ada: {fpath}")
            self.assertGreater(fpath.stat().st_size, 1024, f"PNG terlalu kecil/korup: {fpath}")

        # Jika frontend/public sudah ada (setelah PR #1 Ihqfal), pastikan 7 PNG juga sudah disalin
        fe_angku = BASE_DIR / "frontend" / "public" / "assets" / "angku"
        if (BASE_DIR / "frontend" / "public").is_dir() and os.getenv("PARESO_STRICT_MEDIA") == "1":
            for fname in REQUIRED_ANGKU_EXPR:
                fpath = fe_angku / fname
                self.assertTrue(fpath.is_file(), f"PNG belum disalin ke frontend/public: {fpath}")
                self.assertGreater(fpath.stat().st_size, 1024)

    def test_audio_guide_validator_and_optional_strict_mp3(self) -> None:
        audio_dir = BASE_DIR / "assets_studio" / "audio"
        self.assertTrue((audio_dir / "PANDUAN_REKAMAN_MP3.md").is_file())
        self.assertTrue((audio_dir / "validate_audio_assets.py").is_file())

        if os.getenv("PARESO_STRICT_MEDIA") == "1":
            fe_audio = BASE_DIR / "frontend" / "public" / "audio"
            target_dir = fe_audio if fe_audio.is_dir() else audio_dir
            present = [f for f in CORE_12_MP3 if (target_dir / f).is_file() and (target_dir / f).stat().st_size > 1024]
            self.assertGreaterEqual(len(present), 10, f"Minimal 10 MP3 inti wajib tersedia di {target_dir}")

    def test_datasets_complete_and_valid_json(self) -> None:
        ds_dir = BASE_DIR / "datasets"
        for fname in REQUIRED_DATASETS:
            fpath = ds_dir / fname
            self.assertTrue(fpath.is_file(), f"Dataset tidak ada: {fpath}")
            data = json.loads(fpath.read_text(encoding="utf-8"))
            self.assertIsNotNone(data)

        kamus = json.loads((ds_dir / "kamus_mini_30_istilah.json").read_text(encoding="utf-8"))
        self.assertEqual(len(kamus["terms"]), 30)
        for term in kamus["terms"]:
            self.assertTrue(term["audio_key"].endswith(".mp3"))

    def test_model_artifacts_and_evaluation_100_percent(self) -> None:
        models_dir = BASE_DIR / "models"
        self.assertTrue((models_dir / "pareso_engine.py").is_file())
        self.assertTrue((models_dir / "pareso_model.joblib").is_file())

        report = json.loads((models_dir / "evaluation_report.json").read_text(encoding="utf-8"))
        self.assertEqual(report["total_cases"], 30)
        self.assertEqual(report["accuracy_normalizer"], 1.0)
        self.assertEqual(report["accuracy_target_kato"], 1.0)
        self.assertEqual(report["accuracy_kesantunan_overall"], 1.0)
        self.assertEqual(report["accuracy_violation_overall"], 1.0)
        self.assertEqual(report["failures"], [])

    def test_database_schemas_present(self) -> None:
        db_dir = BASE_DIR / "database"
        self.assertTrue((db_dir / "mysql_schema.sql").is_file())
        self.assertTrue((db_dir / "mysql_db.py").is_file())
        self.assertTrue((db_dir / "schema.sql").is_file())
        self.assertTrue((db_dir / "db.py").is_file())

    def test_readme_contains_mandatory_pasal_17_sections(self) -> None:
        readme = (BASE_DIR / "README.md").read_text(encoding="utf-8")
        for keyword in ["PARESO", "FastAPI", ".env", "ParesoAIEngine", "Atribusi"]:
            self.assertIn(keyword, readme, f"README.md belum memuat bagian wajib: {keyword}")

    def test_dokumentasi_7_headings_pasal_18(self) -> None:
        docs_dir = BASE_DIR / "docs"
        doc_candidates = list(docs_dir.glob("Dokumentasi_*.md"))
        self.assertTrue(doc_candidates, "File docs/Dokumentasi_*.md tidak ditemukan")
        doc_text = doc_candidates[0].read_text(encoding="utf-8")
        for heading in PASAL_18_HEADINGS:
            self.assertIn(heading, doc_text, f"Judul wajib Pasal 18 tidak ada: {heading}")
        self.assertIn("83,78%", doc_text)
        self.assertIn("100%", doc_text)

    def test_pitch_deck_and_qa_bank_ready(self) -> None:
        docs_dir = BASE_DIR / "docs"
        pptx_candidates = list(docs_dir.glob("Presentasi_*.pptx"))
        self.assertTrue(pptx_candidates, "File docs/Presentasi_*.pptx tidak ditemukan")
        prs = Presentation(str(pptx_candidates[0]))
        self.assertGreaterEqual(len(prs.slides), 8)
        self.assertLessEqual(len(prs.slides), 10)

        qa_path = docs_dir / "Bank_TanyaJawab_Juri.md"
        self.assertTrue(qa_path.is_file())
        qa_text = qa_path.read_text(encoding="utf-8")
        for topic in ["83,78%", "Ollama", "internet putus", "LKAAM", "ChatGPT"]:
            self.assertIn(topic, qa_text, f"Topik Q&A wajib tidak ditemukan: {topic}")


if __name__ == "__main__":
    unittest.main(verbosity=2)

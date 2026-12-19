"""QA Submission Readiness Test Suite — PARESO v2.0 (Zona Salwa).

Dapat dijalankan dengan:
    py qa_tests/test_submission_readiness.py
atau:
    pytest qa_tests/test_submission_readiness.py
"""

from __future__ import annotations

import json
import unittest
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[1]

REQUIRED_ANGKU_FILES = [
    "sapa.png",
    "dengar.png",
    "pikir.png",
    "bicara.png",
    "senang.png",
    "petunjuk.png",
    "rayakan.png",
]

REQUIRED_DATASETS = [
    "kato_nan_ampek_rules.json",
    "sumbang_duo_baleh.json",
    "kamus_mini_30_istilah.json",
    "minang_dialect_normalizer.json",
    "kurikulum_modular_daerah.json",
    "training_corpus_adab.json",
    "test_cases_evaluasi.json",
]


class TestSubmissionReadiness(unittest.TestCase):
    """Memastikan seluruh artefak inti, aset visual, dataset, model, dan dokumentasi siap."""

    def test_angku_pareso_7_png_exist_and_nonempty(self) -> None:
        angku_dir = BASE_DIR / "assets_studio" / "angku"
        self.assertTrue(angku_dir.is_dir(), f"Folder tidak ditemukan: {angku_dir}")
        for fname in REQUIRED_ANGKU_FILES:
            fpath = angku_dir / fname
            self.assertTrue(fpath.is_file(), f"PNG wajib tidak ada: {fpath}")
            self.assertGreater(fpath.stat().st_size, 1024, f"PNG terlalu kecil/korup: {fpath}")

    def test_audio_guide_and_validator_exist(self) -> None:
        audio_dir = BASE_DIR / "assets_studio" / "audio"
        self.assertTrue((audio_dir / "PANDUAN_REKAMAN_MP3.md").is_file())
        self.assertTrue((audio_dir / "validate_audio_assets.py").is_file())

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

    def test_docs_qa_bank_exists(self) -> None:
        self.assertTrue((BASE_DIR / "docs" / "Bank_TanyaJawab_Juri.md").is_file())


if __name__ == "__main__":
    unittest.main(verbosity=2)


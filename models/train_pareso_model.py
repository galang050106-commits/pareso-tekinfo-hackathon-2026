"""Training script for PARESO local hybrid adab classifier and RAG index."""

from __future__ import annotations

import json
import re
import time
from pathlib import Path
from typing import Any

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import FeatureUnion, Pipeline

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
MODELS_DIR = Path(__file__).resolve().parent


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def normalize_minang_text(text: str, normalizer_cfg: dict[str, Any]) -> tuple[str, list[dict[str, str]]]:
    """Normalize STT transcription artifacts and dialect tokens safely on word boundaries."""
    cleaned = re.sub(r"\s+", " ", text.strip().lower())
    changes: list[dict[str, str]] = []

    # 1. Phrase rules (longest match first)
    for rule in normalizer_cfg.get("phrase_normalization_rules", []):
        canonical = rule["canonical"]
        for variant in sorted(rule.get("pattern_variants", []), key=len, reverse=True):
            pattern = re.compile(rf"(?<!\w){re.escape(variant.lower())}(?!\w)")
            if pattern.search(cleaned):
                new_text = pattern.sub(canonical, cleaned)
                if new_text != cleaned:
                    changes.append({"from": variant, "to": canonical, "reason": rule.get("reason", "phrase")})
                    cleaned = new_text

    # 2. Token / word-level STT correction map (skip ambiguous 'mak' if already 'mamak')
    stt_map: dict[str, str] = normalizer_cfg.get("stt_correction_map", {})
    for src in sorted(stt_map.keys(), key=len, reverse=True):
        dst = stt_map[src]
        if src == dst:
            continue
        pattern = re.compile(rf"(?<!\w){re.escape(src.lower())}(?!\w)")
        if pattern.search(cleaned):
            new_text = pattern.sub(dst, cleaned)
            if new_text != cleaned:
                changes.append({"from": src, "to": dst, "reason": "stt_correction_map"})
                cleaned = new_text

    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned, changes


def build_feature_text(normalized_text: str, lawan_bicara: str, target_kato: str) -> str:
    """Combine normalized utterance with structured social context tokens."""
    speaker_tok = f"__speaker_{re.sub(r'[^a-z0-9]+', '_', lawan_bicara.lower()).strip('_')}"
    kato_tok = f"__kato_{re.sub(r'[^a-z0-9]+', '_', target_kato.lower()).strip('_')}"

    # Explicit structural cues (imperative punctuation / polite openers) for ML generalization
    cues: list[str] = []
    if "!" in normalized_text:
        cues.append("__cue_excl")
    if any(w in normalized_text for w in ["capek", "sekarang", "kini juo", "diam lah", "minggir", "angkuak", "angkek"]):
        cues.append("__cue_urgent_cmd")
    if any(w in normalized_text for w in ["maaf", "permisi", "izin", "tumpang lalu", "assalamualaikum", "tarimo kasih", "makasih", "tolong", "buliah", "mohon", "silahkan"]):
        cues.append("__cue_polite_marker")
    harsh_set = ["waang", "ang", "ekau", "aden", "den", "woi", "bodo", "bangang", "gilo"]
    if target_kato in {"kato_mandaki", "kato_malereng", "kato_manurun"}:
        harsh_set.append("kau")
    if any(re.search(rf"(?<!\w){re.escape(k)}(?!\w)", normalized_text) for k in harsh_set):
        cues.append("__cue_harsh_pronoun")

    return " ".join([normalized_text, speaker_tok, kato_tok, *cues])


def make_text_pipeline() -> Pipeline:
    """Dual word + character n-gram TF-IDF + calibrated LogisticRegression."""
    features = FeatureUnion(
        [
            ("word", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, token_pattern=r"(?u)\b\w+\b|[!?]")),
            ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True)),
        ]
    )
    return Pipeline(
        [
            ("features", features),
            ("clf", LogisticRegression(C=6.0, max_iter=2000, class_weight="balanced", random_state=42)),
        ]
    )


def build_rag_documents(kato_data: dict[str, Any], sumbang_data: dict[str, Any]) -> list[dict[str, str]]:
    """Flatten Kato Nan Ampek and Sumbang Duo Baleh into grounded RAG chunks."""
    docs: list[dict[str, str]] = []
    for rule in kato_data.get("rules", []):
        content = " ".join(
            [
                rule["nama"],
                rule["makna"],
                " ".join(rule.get("lawan_bicara", [])),
                " ".join(rule.get("prinsip_tutur", [])),
                " ".join(rule.get("contoh_santun", [])),
            ]
        )
        docs.append(
            {
                "id": rule["id"],
                "type": "kato_nan_ampek",
                "title": rule["nama"],
                "citation": rule.get("rujukan_rag", rule["nama"]),
                "summary": rule["makna"],
                "search_text": content.lower(),
            }
        )

    for item in sumbang_data.get("items", []):
        content = " ".join(
            [
                item["nama"],
                item["arti"],
                item["penjelasan_sd"],
                item.get("contoh_pelanggaran_sd", ""),
                item.get("nasihat_santun", ""),
            ]
        )
        docs.append(
            {
                "id": item["id"],
                "type": "sumbang_duo_baleh",
                "title": item["nama"],
                "citation": f"{item['nama']} — Pedoman Sumbang Duo Baleh SD",
                "summary": item["nasihat_santun"],
                "search_text": content.lower(),
            }
        )
    return docs


def main() -> None:
    t0 = time.perf_counter()

    normalizer_cfg = load_json(DATASETS_DIR / "minang_dialect_normalizer.json")
    corpus = load_json(DATASETS_DIR / "training_corpus_adab.json")
    kato_data = load_json(DATASETS_DIR / "kato_nan_ampek_rules.json")
    sumbang_data = load_json(DATASETS_DIR / "sumbang_duo_baleh.json")

    samples = corpus["samples"]
    X: list[str] = []
    y_kesantunan: list[str] = []
    y_pelanggaran: list[str] = []

    for row in samples:
        norm_text, _ = normalize_minang_text(row["text"], normalizer_cfg)
        X.append(build_feature_text(norm_text, row["lawan_bicara"], row["target_kato"]))
        y_kesantunan.append(row["kesantunan"])
        y_pelanggaran.append(row["jenis_pelanggaran"])

    # Cross-validation metrics on training corpus
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    kesantunan_cv = cross_val_score(make_text_pipeline(), X, y_kesantunan, cv=cv, scoring="accuracy")
    pelanggaran_cv = cross_val_score(make_text_pipeline(), X, y_pelanggaran, cv=cv, scoring="accuracy")

    # Fit final models on full curated corpus
    kesantunan_clf = make_text_pipeline()
    kesantunan_clf.fit(X, y_kesantunan)

    pelanggaran_clf = make_text_pipeline()
    pelanggaran_clf.fit(X, y_pelanggaran)

    # Fit RAG TF-IDF retriever
    rag_docs = build_rag_documents(kato_data, sumbang_data)
    rag_vectorizer = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
    rag_matrix = rag_vectorizer.fit_transform([d["search_text"] for d in rag_docs])

    train_time_ms = round((time.perf_counter() - t0) * 1000, 2)

    model_sources = {
        "local_custom_model": {
            "name": "PARESO Local Hybrid Adab Classifier & RAG Index",
            "trained_by": "Tim PARESO (Tekinfo Hackathon 2026)",
            "framework": "scikit-learn (BSD-3-Clause): TfidfVectorizer (word 1-2 & char_wb 3-5) + LogisticRegression + cosine_similarity",
            "training_data": "datasets/training_corpus_adab.json (136 sampel terkurasi tim)",
        },
        "cloud_optional_model": {
            "name": "Google Gemini API (gemini-2.5-flash)",
            "provider": "Google LLC (via official google-genai SDK)",
            "usage": "Opsional saat online untuk pengayaan umpan balik pedagogis yang dikunci oleh hasil RAG lokal.",
        },
        "cultural_and_regulatory_references": [
            "A.A. Navis — Alam Takambang Jadi Guru (Literatur Adat Minangkabau)",
            "Pedoman Adat Kato Nan Ampek & Sumbang Duo Baleh (LKAAM / Bundo Kanduang)",
            "Permendikdasmen No. 13 Tahun 2025 (Alokasi Muatan Lokal SD)",
            "Pergub Sumatera Barat No. 36 Tahun 2022 (Mulok KeMinangkabauan)",
            "Perwali Padang No. 6 Tahun 2024 (Mulok Keminangkabauan PAUD & Dikdas)",
            "Perbup Tanah Datar No. 13 Tahun 2026 (Mulok ABS-SBK)",
        ],
    }

    artifact = {
        "version": "2.2.0",
        "trained_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "sources": model_sources,
        "kesantunan_clf": kesantunan_clf,
        "pelanggaran_clf": pelanggaran_clf,
        "rag_vectorizer": rag_vectorizer,
        "rag_matrix": rag_matrix,
        "rag_docs": rag_docs,
    }

    model_path = MODELS_DIR / "pareso_model.joblib"
    joblib.dump(artifact, model_path)

    metrics = {
        "model_file": str(model_path.name),
        "training_samples": len(samples),
        "rag_documents": len(rag_docs),
        "train_time_ms": train_time_ms,
        "cv_5fold_kesantunan_accuracy": round(float(kesantunan_cv.mean()), 4),
        "cv_5fold_pelanggaran_accuracy": round(float(pelanggaran_cv.mean()), 4),
        "classes_kesantunan": list(kesantunan_clf.classes_),
        "classes_pelanggaran": list(pelanggaran_clf.classes_),
        "sources": model_sources,
    }
    with (MODELS_DIR / "model_metrics.json").open("w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2, ensure_ascii=False)

    print("Training complete:", json.dumps(metrics, ensure_ascii=False))


if __name__ == "__main__":
    main()

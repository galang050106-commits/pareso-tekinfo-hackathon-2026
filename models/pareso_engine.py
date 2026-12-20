"""Hybrid inference engine (Local ML + Adab Guardrail + RAG + Optional Gemini Cloud + X-Ray AI).

Model & Data Sources (Pasal 14 Attribution):
- Local ML Model: Trained by Tim PARESO using scikit-learn (BSD-3-Clause) on datasets/training_corpus_adab.json.
- Cloud LLM (Optional): Google Gemini API (gemini-2.5-flash) via official google-genai SDK.
- Cultural References: Alam Takambang Jadi Guru (A.A. Navis), Kato Nan Ampek & Sumbang Duo Baleh,
  Permendikdasmen No. 13/2025, Pergub Sumbar No. 36/2022, Perwali Padang No. 6/2024, Perbup Tanah Datar No. 13/2026.
"""

from __future__ import annotations

import json
import os
import re
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

try:
    from models.train_pareso_model import build_feature_text, load_json, normalize_minang_text
except ImportError:
    from train_pareso_model import build_feature_text, load_json, normalize_minang_text

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
MODELS_DIR = Path(__file__).resolve().parent

SPEAKER_TO_KATO: dict[str, str] = {
    "mamak": "kato_mandaki",
    "amak": "kato_mandaki",
    "bundo": "kato_mandaki",
    "apak": "kato_mandaki",
    "guru": "kato_mandaki",
    "uda": "kato_mandaki",
    "uni": "kato_mandaki",
    "angku": "kato_mandaki",
    "urang sumando": "kato_malereng",
    "datuak": "kato_malereng",
    "bundo kanduang": "kato_malereng",
    "mintuo": "kato_malereng",
    "niniak mamak": "kato_malereng",
    "adiak": "kato_manurun",
    "adik": "kato_manurun",
    "kamanakan": "kato_manurun",
    "anak": "kato_manurun",
    "kawan sabayo": "kato_mandata",
    "kawan": "kato_mandata",
    "teman": "kato_mandata",
}

HARSH_GENERAL = {"waang", "ang", "ekau", "aden", "den", "woi", "bodo", "bangang", "gilo", "kanciang"}
HARSH_TO_ELDER_OR_YOUNGER = HARSH_GENERAL | {"kau"}
POLITE_OPENERS = {"maaf", "permisi", "izin", "tumpang lalu", "assalamualaikum", "tarimo kasih", "makasih", "mohon", "silahkan"}
IMPERATIVE_MARKERS = {"capek", "sekarang", "kini juo", "diam lah", "minggir", "ambiakkan", "bukak", "pindahkan", "agiah", "gorengkan", "buekkan", "angkek"}


class ParesoAIEngine:
    """Local-first hybrid AI tutor and cultural guardrail engine for PARESO."""

    def __init__(self, model_path: Path | None = None) -> None:
        self.model_path = model_path or (MODELS_DIR / "pareso_model.joblib")
        self.artifact = joblib.load(self.model_path)
        self.normalizer_cfg = load_json(DATASETS_DIR / "minang_dialect_normalizer.json")
        self.kato_rules = {r["id"]: r for r in load_json(DATASETS_DIR / "kato_nan_ampek_rules.json")["rules"]}
        self.sumbang_items = load_json(DATASETS_DIR / "sumbang_duo_baleh.json")["items"]

    def get_model_sources(self) -> dict[str, Any]:
        """Return model provenance, third-party attributions, and cultural references."""
        return self.artifact.get("sources", {})

    def resolve_kato(self, lawan_bicara: str) -> str:
        key = lawan_bicara.strip().lower()
        for k in sorted(SPEAKER_TO_KATO.keys(), key=len, reverse=True):
            if k in key:
                return SPEAKER_TO_KATO[k]
        return "kato_mandaki"

    def retrieve_rag(self, query_text: str, target_kato: str, top_k: int = 2) -> list[dict[str, Any]]:
        vec = self.artifact["rag_vectorizer"].transform([query_text.lower()])
        sims = cosine_similarity(vec, self.artifact["rag_matrix"]).flatten()

        ranked: list[tuple[float, dict[str, str]]] = []
        for idx, doc in enumerate(self.artifact["rag_docs"]):
            score = float(sims[idx])
            if doc["id"] == target_kato:
                score += 0.35
            ranked.append((score, doc))

        ranked.sort(key=lambda x: x[0], reverse=True)
        results: list[dict[str, Any]] = []
        for score, doc in ranked[:top_k]:
            results.append(
                {
                    "id": doc["id"],
                    "title": doc["title"],
                    "citation": doc["citation"],
                    "summary": doc["summary"],
                    "similarity": round(min(score, 0.99), 3),
                }
            )
        return results

    def _apply_guardrail(
        self,
        normalized_text: str,
        target_kato: str,
        ml_kesantunan: str,
        ml_pelanggaran: str,
        kesantunan_probs: dict[str, float],
        pelanggaran_probs: dict[str, float],
    ) -> tuple[str, str, str]:
        """Combine ML probabilities with explicit cultural safety constraints."""
        tokens = set(re.findall(r"\b\w+\b", normalized_text))
        harsh_vocab = HARSH_GENERAL if target_kato == "kato_mandata" else HARSH_TO_ELDER_OR_YOUNGER
        has_harsh = bool(tokens & harsh_vocab)
        has_polite = any(p in normalized_text for p in POLITE_OPENERS)
        has_imperative = any(m in normalized_text for m in IMPERATIVE_MARKERS) or "!" in normalized_text

        final_kesantunan = ml_kesantunan
        final_pelanggaran = ml_pelanggaran
        guardrail_note = "ML Classifier + RAG"

        # 1. Explicit harsh pronoun check for elder / respected / younger rules
        if has_harsh:
            final_kesantunan = "melanggar_adab"
            final_pelanggaran = "kata_ganti_kasar"
            guardrail_note = "ML + Guardrail Kata Ganti/Kasar"
        # 2. Direct imperative without polite marker
        elif has_imperative and not has_polite:
            if target_kato in {"kato_mandaki", "kato_malereng", "kato_manurun"}:
                if final_kesantunan == "santun":
                    final_kesantunan = "melanggar_adab"
            elif target_kato == "kato_mandata":
                final_kesantunan = "kurang_santun"
            if final_pelanggaran == "sesuai_adab":
                final_pelanggaran = "nada_memerintah"
            guardrail_note = "ML Semantic + Guardrail Nada Memerintah"
        # 3. Direct un-metaphorical criticism in Kato Malereng
        elif target_kato == "kato_malereng" and any(w in normalized_text for w in ["salah", "kurang masuk akal", "kurang garam", "kurang cocok", "lamo bana"]) and not has_polite:
            final_kesantunan = "kurang_santun"
            final_pelanggaran = "kurang_kiasan"
            guardrail_note = "ML Semantic + Guardrail Kiasan Malereng"

        return final_kesantunan, final_pelanggaran, guardrail_note

    def _is_out_of_domain(self, normalized_text: str) -> tuple[bool, str]:
        """Detect empty, pure punctuation/numbers, or obvious gibberish/keyboard mashing."""
        if not normalized_text:
            return True, "Input kosong."
        alpha_words = re.findall(r"[a-z]{2,}", normalized_text)
        if not alpha_words:
            return True, "Tidak ada kata bermakna (hanya angka/tanda baca)."
        # Detect keyboard mashing (5+ consecutive consonants in any word)
        for w in alpha_words:
            if re.search(r"[bcdfghjklmnpqrstvwxyz]{5,}", w):
                return True, f"Kata '{w}' terdeteksi tidak valid / acak."
        # Very short gibberish token with no vowels
        if len(alpha_words) == 1 and not re.search(r"[aeiou]", alpha_words[0]):
            return True, "Input terlalu singkat atau tidak membentuk kata."
        return False, ""

    def _build_pedagogical_feedback(
        self,
        fase: str,
        lawan_bicara: str,
        target_kato: str,
        kesantunan: str,
        jenis_pelanggaran: str,
        rag_sources: list[dict[str, Any]] | None = None,
    ) -> tuple[str, str, str]:
        """Generate adaptive feedback, suggested polite sentence, and character expression."""
        rule = self.kato_rules[target_kato]
        kato_name = rule["nama"]
        contoh = rule["contoh_santun"][0]

        if kesantunan == "santun":
            expression = "happy" if fase == "fase_a" else "celebrating"
            if fase == "fase_a":
                msg = f"Rancak bana! Ucapanmu ka {lawan_bicara} lah santun dan sasuai {kato_name}."
            elif fase == "fase_b":
                msg = f"Hebat! Pilihan kato dan nada ucapanmu ka {lawan_bicara} lah manunjuakkan adab {kato_name}."
            else:
                msg = f"Luar biasa! Kamu berhasil menerapkan kehalusan {kato_name} jo menjaga marwah {lawan_bicara}."
            return msg, contoh, expression

        expression = "confused"
        if jenis_pelanggaran == "kata_ganti_kasar":
            msg = (
                f"Eits, hati-hati nak! Kapado {lawan_bicara}, kito wajib mamakai {kato_name}. "
                f"Hindari kato ganti atau sapaan kasar seperti 'waang/kau/aden', ganti jo 'Ambo' atau '{lawan_bicara}'."
            )
        elif jenis_pelanggaran == "nada_memerintah":
            msg = (
                f"Walaupun indak ado kato kasar, nada ucapanmu ka {lawan_bicara} masih tadanga manyuruah. "
                f"Manuruik {kato_name}, awali jo 'Maaf/Izin/Tolong' supayo labiah santun."
            )
        elif jenis_pelanggaran == "kurang_kiasan":
            msg = (
                f"Kapado {lawan_bicara}, kito mamakai {kato_name} nan bakias jo haluih. "
                f"Sampaian pandapek sacaro lambuik jo pengantar mintak maaf supayo indak manyingguang."
            )
        elif jenis_pelanggaran == "sumbang_perilaku":
            sumbang_hint = ""
            if rag_sources:
                for src in rag_sources:
                    if src["id"].startswith("sumbang_"):
                        sumbang_hint = f" ({src['title']}: {src['summary']})"
                        break
            msg = (
                f"Paratian adab parilaku dalam Sumbang Duo Baleh yo nak!{sumbang_hint or ' Jago sikap duduak, jalan, makan, jo gerak-gerik kito.'}"
            )
        else:
            msg = (
                f"Tutur kato ka {lawan_bicara} paralu dipahaluih manuruik {kato_name} jo Sumbang Kato "
                f"supayo lawan bicara maraso dihormati."
            )
        return msg, contoh, expression

    def _try_gemini_enrichment(
        self,
        normalized_text: str,
        fase: str,
        region: str,
        lawan_bicara: str,
        target_kato: str,
        kesantunan: str,
        jenis_pelanggaran: str,
        rag_sources: list[dict[str, Any]],
    ) -> str | None:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key or api_key.startswith("isi_"):
            return None
        try:
            from google import genai  # type: ignore

            client = genai.Client(api_key=api_key, http_options={"timeout": 15000})
            rag_context = "\n".join(f"- {s['citation']}: {s['summary']}" for s in rag_sources)
            regional_info = self.normalizer_cfg.get("regional_dialect_variants", {}).get(region, {})
            regional_label = regional_info.get("label", region)
            prompt = (
                "Kamu adalah Angku Pareso, tutor AI ramah anak SD untuk Muatan Lokal Minangkabau.\n"
                f"Jenjang: {fase}\nProfil Daerah: {regional_label}\nLawan bicara: {lawan_bicara}\nAturan aktif: {target_kato}\n"
                f"Hasil evaluasi sistem: kesantunan={kesantunan}, pelanggaran={jenis_pelanggaran}\n"
                f"Rujukan RAG:\n{rag_context}\n"
                f"Kalimat siswa: \"{normalized_text}\"\n"
                "Berikan 2 kalimat umpan balik pedagogis yang hangat dalam campuran Indonesia-Minang santun "
                "dan 1 contoh kalimat perbaikan yang sesuai rujukan RAG di atas."
            )
            model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
            resp = client.models.generate_content(model=model_name, contents=prompt)
            text = (resp.text or "").strip()
            return text or None
        except Exception:
            return None

    def evaluate(
        self,
        input_text: str,
        lawan_bicara: str = "Mamak",
        fase: str = "fase_a",
        offline_mode: bool = False,
        use_cloud: bool = False,
        region: str = "padang",
    ) -> dict[str, Any]:
        t0 = time.perf_counter()

        region_key = (region or "padang").strip().lower()
        regional_variants = self.normalizer_cfg.get("regional_dialect_variants", {})
        if region_key not in regional_variants:
            region_key = "padang"
        regional_profile = regional_variants.get(region_key, {})

        normalized_text, norm_changes = normalize_minang_text(input_text, self.normalizer_cfg)
        target_kato = self.resolve_kato(lawan_bicara)

        is_ood, ood_reason = self._is_out_of_domain(normalized_text)
        if is_ood:
            latency_ms = round((time.perf_counter() - t0) * 1000, 2)
            return {
                "kesantunan": "perlu_klarifikasi",
                "jenis_pelanggaran": "input_di_luar_konteks",
                "skor_kesantunan": 0,
                "target_kato": target_kato,
                "nama_kato": self.kato_rules[target_kato]["nama"],
                "ekspresi_karakter": "confused",
                "umpan_balik": "Maaf nak, Angku Pareso alun manangkok maksud kalimatnyo. Cuba ulangi jo kalimat Minang atau Indonesia nan jaleh yo!",
                "contoh_kalimat_santun": self.kato_rules[target_kato]["contoh_santun"][0],
                "xray": {
                    "input_raw": input_text,
                    "input_normalized": normalized_text,
                    "normalizer_changes": norm_changes,
                    "lawan_bicara": lawan_bicara,
                    "target_kato": target_kato,
                    "region": region_key,
                    "regional_profile": regional_profile.get("label", region_key),
                    "guardrail_note": f"Out-of-Domain Guard: {ood_reason}",
                    "ml_kesantunan_probs": {},
                    "ml_pelanggaran_probs": {},
                    "rag_sources": [],
                    "model_sources": self.get_model_sources(),
                    "inference_path": "Input Guard (<1ms)",
                    "latency_ms": latency_ms,
                },
            }

        feat_text = build_feature_text(normalized_text, lawan_bicara, target_kato)

        kesantunan_clf = self.artifact["kesantunan_clf"]
        pelanggaran_clf = self.artifact["pelanggaran_clf"]

        k_probs_arr = kesantunan_clf.predict_proba([feat_text])[0]
        p_probs_arr = pelanggaran_clf.predict_proba([feat_text])[0]

        k_probs = {str(c): round(float(p), 3) for c, p in zip(kesantunan_clf.classes_, k_probs_arr)}
        p_probs = {str(c): round(float(p), 3) for c, p in zip(pelanggaran_clf.classes_, p_probs_arr)}

        ml_kesantunan = str(kesantunan_clf.classes_[int(np.argmax(k_probs_arr))])
        ml_pelanggaran = str(pelanggaran_clf.classes_[int(np.argmax(p_probs_arr))])

        kesantunan, jenis_pelanggaran, guardrail_note = self._apply_guardrail(
            normalized_text, target_kato, ml_kesantunan, ml_pelanggaran, k_probs, p_probs
        )

        rag_sources = self.retrieve_rag(f"{normalized_text} {lawan_bicara} {jenis_pelanggaran}", target_kato, top_k=2)
        feedback, contoh_santun, expression = self._build_pedagogical_feedback(
            fase, lawan_bicara, target_kato, kesantunan, jenis_pelanggaran, rag_sources
        )

        inference_path = "Offline Fallback (Local ML + RAG)" if offline_mode else "Local ML + RAG (<50ms)"
        if use_cloud and not offline_mode:
            cloud_text = self._try_gemini_enrichment(
                normalized_text, fase, region_key, lawan_bicara, target_kato, kesantunan, jenis_pelanggaran, rag_sources
            )
            if cloud_text:
                feedback = cloud_text
                inference_path = "Cloud Hybrid (Gemini 2.5 Flash + Local RAG)"
            else:
                inference_path = "Offline Fallback (API Unavailable -> Local ML + RAG)"

        score_map = {"santun": 95, "kurang_santun": 62, "melanggar_adab": 30}
        base_score = score_map.get(kesantunan, 50)
        if kesantunan == "santun":
            base_score = int(min(100, 82 + 18 * k_probs.get("santun", 0.8)))

        latency_ms = round((time.perf_counter() - t0) * 1000, 2)

        return {
            "kesantunan": kesantunan,
            "jenis_pelanggaran": jenis_pelanggaran,
            "skor_kesantunan": base_score,
            "target_kato": target_kato,
            "nama_kato": self.kato_rules[target_kato]["nama"],
            "ekspresi_karakter": expression,
            "umpan_balik": feedback,
            "contoh_kalimat_santun": contoh_santun,
            "xray": {
                "input_raw": input_text,
                "input_normalized": normalized_text,
                "normalizer_changes": norm_changes,
                "lawan_bicara": lawan_bicara,
                "target_kato": target_kato,
                "region": region_key,
                "regional_profile": regional_profile.get("label", region_key),
                "guardrail_note": guardrail_note,
                "ml_kesantunan_probs": k_probs,
                "ml_pelanggaran_probs": p_probs,
                "rag_sources": rag_sources,
                "model_sources": self.get_model_sources(),
                "inference_path": inference_path,
                "latency_ms": latency_ms,
            },
        }

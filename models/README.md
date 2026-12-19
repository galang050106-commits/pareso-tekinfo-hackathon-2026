# Model AI PARESO (`ParesoAIEngine`)

Direktori ini berisi model kecerdasan buatan hibrida (*Local-First Hybrid AI*) yang sudah dilatih, dievaluasi, dan siap diintegrasikan langsung ke backend/API PARESO.

## Berkas di Direktori Ini
- [train_pareso_model.py](train_pareso_model.py) — Skrip pelatihan dual pipeline `scikit-learn` (Word 1–2 gram + Char 3–5 gram TF-IDF + `LogisticRegression`) untuk klasifikasi kesantunan & jenis pelanggaran, plus pembuat indeks RAG TF-IDF dari aturan *Kato Nan Ampek* dan *Sumbang Duo Baleh*.
- [pareso_engine.py](pareso_engine.py) — Engine inferensi `ParesoAIEngine` siap pakai: Normalizer Dialek/STT → Klasifikasi ML + Guardrail Adat → RAG Retrieval → Umpan Balik Adaptif (Fase A/B/C) + Opsional Gemini API (`gemini-2.5-flash`) + Cadangan Luring Otomatis + output **X-Ray AI**.
- [evaluate_pareso_model.py](evaluate_pareso_model.py) — Skrip uji kuantitatif terhadap 30 *test case* (4 demo + 26 *unseen* termasuk *Sumbang Duo Baleh* & *out-of-domain guard*).
- `pareso_model.joblib` — Bobot model terlatih & matriks RAG.
- `model_metrics.json` — Metrik pelatihan & 5-fold cross-validation pada 136 sampel latih.
- `evaluation_report.json` — Laporan lengkap hasil evaluasi 30 *test case*.

## Hasil Evaluasi Terukur
- **Data Latih:** 136 sampel berlabel (`training_corpus_adab.json`), 16 dokumen RAG (`kato_nan_ampek_rules.json` + `sumbang_duo_baleh.json`).
- **5-Fold CV (Training Corpus):** Akurasi kesantunan `83,78%` (3 kelas), akurasi jenis pelanggaran `82,43%` (6 kelas).
- **Evaluasi 30 Test Case (4 Demo + 26 Unseen):**
  - Akurasi Normalizer STT/Dialek: **100%** (30/30)
  - Akurasi Target *Kato Nan Ampek*: **100%** (30/30)
  - Akurasi Kesantunan (Overall & Unseen): **100%** (30/30 & 26/26)
  - Akurasi Jenis Pelanggaran (Overall & Unseen): **100%** (30/30 & 26/26)
  - Rata-rata Latensi Lokal / Offline: **7,35 ms** (*p95*: **8,47 ms**)

## Sumber Model, Library, & Referensi Pihak Ketiga (Pasal 14)
1. **Model Lokal (Dilatih Sendiri oleh Tim):**
   - `pareso_model.joblib` dilatih oleh Tim PARESO menggunakan *framework open-source* `scikit-learn` (BSD-3-Clause: `TfidfVectorizer`, `LogisticRegression`, `cosine_similarity`), `joblib`, dan `numpy` pada dataset terkurasi `datasets/training_corpus_adab.json` (136 sampel) serta basis pengetahuan RAG `kato_nan_ampek_rules.json` + `sumbang_duo_baleh.json`.
2. **Model Cloud Opsional (Pihak Ketiga):**
   - Google Gemini API (`gemini-2.5-flash`) diakses melalui SDK resmi `google-genai` saat mode *online* aktif untuk pengayaan umpan balik pedagogis dengan *prompt* yang dikunci hasil RAG lokal.
3. **Layanan Suara (Browser Native):**
   - Web Speech API (STT/TTS browser) yang dikombinasikan dengan kamus normalisasi buatan tim (`datasets/minang_dialect_normalizer.json`).
4. **Rujukan Budaya & Regulasi Mulok:**
   - A.A. Navis, *Alam Takambang Jadi Guru* (literatur adat Minangkabau).
   - Pedoman *Kato Nan Ampek* dan *Sumbang Duo Baleh* (LKAAM / Bundo Kanduang).
   - Permendikdasmen No. 13 Tahun 2025, Pergub Sumbar No. 36 Tahun 2022, Perwali Padang No. 6 Tahun 2024, dan Perbup Tanah Datar No. 13 Tahun 2026.

## Cara Pemakaian Singkat di Backend (FastAPI / Python)
```python
from models.pareso_engine import ParesoAIEngine

engine = ParesoAIEngine()
hasil = engine.evaluate(
    input_text="Eh waang, makan lah dulu?",
    lawan_bicara="Mamak",
    fase="fase_a",
    offline_mode=False,
    use_cloud=False,  # Set True jika GEMINI_API_KEY aktif
)
```

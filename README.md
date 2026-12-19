# PARESO — Tutor AI Adaptif Muatan Lokal Minangkabau untuk SD

> *"Raso untuk membimbing, Pareso untuk memeriksa."*

**PARESO** adalah asisten AI interaktif dan *co-teacher* proyektor guru untuk pembelajaran Muatan Lokal (Mulok) Minangkabau Sekolah Dasar (Kelas 1–6 / Fase A–C). Proyek ini dikembangkan oleh Tim PARESO (Galang, Afdhal, Ihqfal, Salwa) untuk **Tekinfo Hackathon 2026** (Kategori *Non-Game Development*).

## Struktur Repositori
- `datasets/` — Dataset terkurasi *Kato Nan Ampek*, *Sumbang Duo Baleh*, Kamus Mini 30 istilah, Normalizer dialek/STT `id-ID`, Kurikulum Modular Daerah (Padang, Tanah Datar, Umum Sumbar), korpus latih (136 sampel), dan 30 *test case*.
- `models/` — Pipeline pelatihan dan mesin AI hibrida (`ParesoAIEngine`: `scikit-learn` TF-IDF + `LogisticRegression` + RAG + Guardrail Adat + Gemini API opsional + Offline Fallback + *X-Ray AI*).
- `database/` — Skema dan konektor database **MySQL XAMPP** (`mysql_schema.sql`, `mysql_db.py`, `pareso_mysql_dump.sql`) beserta cadangan SQLite (`schema.sql`, `db.py`).

## Branch Tim
- `main` — Branch rilis stabil siap demo.
- `develop` — Branch integrasi pengujian bersama sebelum masuk `main`.
- `galang` — Galang (Backend FastAPI, integrasi `ParesoAIEngine`, database MySQL, generator Laporan KKTP PDF).
- `afdhal` — Afdhal (Karakter *Angku Pareso* 7 ekspresi, Pola 7 Langkah, Mode Siswa, Kamus Mini, Speech I/O).
- `ihqfal` — Ihqfal (Mode Guru Proyektor, Panel *X-Ray AI*, Rekap KKTP, Kartu Obrolan Kampuang).
- `salwa` — Salwa (Aset visual & audio Minang, QA, `Dokumentasi_NamaTim.pdf`, `Presentasi_NamaTim`, video cadangan).

## Cara Menjalankan Pengujian Model AI & Inisialisasi Database
```powershell
py -m pip install scikit-learn joblib numpy google-genai reportlab pymysql
py models/evaluate_pareso_model.py
py database/mysql_db.py
```

## Implementasi AI Singkat
PARESO menggunakan pendekatan **Local-First Hybrid AI**:
1. **Minang Dialect & STT Normalizer** untuk memperbaiki salah dengar Web Speech API (`id-ID`).
2. **Dual Classifier Lokal (`scikit-learn`) + Guardrail Adat** untuk menilai kesantunan (*Kato Nan Ampek* & *Sumbang Duo Baleh*), termasuk mendeteksi nada memerintah tanpa kata kasar, dengan latensi rata-rata `<10 ms` (100% tahan *offline*).
3. **Grounded RAG & Panel X-Ray AI** yang menampilkan kutipan rujukan budaya dan probabilitas model secara transparan.
4. **Pengayaan Opsional Cloud** (`gemini-2.5-flash` via `google-genai`) yang dikunci oleh hasil RAG lokal.


# PARESO — Tutor AI Adaptif Muatan Lokal Minangkabau untuk SD

> *"Raso untuk membimbing, Pareso untuk memeriksa."*

**PARESO** adalah asisten AI interaktif dan *co-teacher* proyektor guru berbasis *Local-First Hybrid AI* untuk pembelajaran **Muatan Lokal (Mulok) budaya dan etika tutur Minangkabau Sekolah Dasar (Kelas 1–6 / Fase A–C)**. Proyek ini dikembangkan oleh **Tim PARESO** (Galang, Afdhal, Ihqfal, Salwa) untuk **Tekinfo Hackathon 2026 — Kategori Non-Game Development**.

---

## 1. Deskripsi Proyek & Nilai Utama
Pembelajaran Mulok Minangkabau di sekolah dasar menghadapi tiga tantangan nyata: siswa SD tidak membawa ponsel pribadi ke kelas, alokasi jam Mulok terbatas (maksimal 2 JP/minggu atau 72 JP/tahun sesuai Permendikdasmen No. 13 Tahun 2025), serta perbedaan regulasi daerah di Sumatera Barat.

PARESO menyelesaikan masalah ini melalui:
- **Mode Guru (Proyektor Kelas):** Tampilan kontras tinggi yang mudah dibaca dari bangku belakang, input cepat lisan/tulisan, serta **Laporan Penilaian Kelas (KKTP)** siap cetak PDF.
- **Mode Siswa (Interaktif 7 Langkah):** Dipandu karakter 2D **Angku Pareso** (7 ekspresi interaktif), materi dwibahasa Minang–Indonesia adaptif Fase A/B/C, **Kamus Mini 30 Istilah Adat**, dan kuis **Sumbang Duo Baleh**.
- **Panel *X-Ray AI* & Ketahanan Offline:** Menampilkan proses normalisasi dialek, penilaian *Kato Nan Ampek*, kutipan sumber RAG, latensi, serta saklar **Simulasi Offline** yang tetap berjalan tanpa internet.
- **Mode Orang Tua (*Obrolan Kampuang*):** Ringkasan materi harian dan pertanyaan pemantik diskusi keluarga di rumah.

---

## 2. Teknologi yang Digunakan
- **AI & Machine Learning:** Python, `scikit-learn` (`TfidfVectorizer` + `LogisticRegression` + RAG `cosine_similarity`), `joblib`, `numpy`, serta integrasi opsional Google Gemini API (`gemini-2.5-flash` via `google-genai`).
- **Backend & PDF:** FastAPI, Uvicorn, `reportlab` (generator Laporan KKTP PDF).
- **Database:** MySQL XAMPP (`pymysql`) dengan *auto-fallback* otomatis ke SQLite (`database/pareso.db`).
- **Frontend & Speech:** Vite, React, Tailwind CSS v4, `lucide-react`, `jspdf` (*fallback* cetak PDF), Web Speech API (`id-ID` STT/TTS), serta aset MP3 kosakata inti Minang.

---

## 3. Struktur Repositori & Pembagian Branch Tim
- `datasets/` — 7 dataset terkurasi (*Kato Nan Ampek*, *Sumbang Duo Baleh*, Kamus Mini 30 istilah, Normalizer dialek/STT `id-ID`, Kurikulum Modular Daerah, 136 sampel latih, dan 30 *test case*).
- `models/` — Pipeline pelatihan, evaluasi, dan mesin AI hibrida (`ParesoAIEngine`).
- `database/` — Skema dan konektor MySQL XAMPP (`mysql_schema.sql`, `mysql_db.py`, `pareso_mysql_dump.sql`) serta cadangan SQLite (`schema.sql`, `db.py`).
- `assets_studio/` — 7 ekspresi PNG *Angku Pareso* (`angku/`) dan panduan + validator audio MP3 (`audio/`).
- `docs/` — Dokumentasi karya, materi presentasi, dan bank tanya-jawab juri.
- `qa_tests/` — Pengujian kesiapan *submission* dan integrasi sistem.
- `backend/`, `frontend/`, `app_siswa/` — Modul aplikasi inti yang dikembangkan paralel di branch `galang`, `ihqfal`, dan `afdhal` lalu digabungkan ke `develop`.

### Pembagian Branch
| Branch | Anggota | Fokus Modul |
| :--- | :--- | :--- |
| `main` | Semua | Rilis stabil siap demo |
| `develop` | Semua | Integrasi & pengujian bersama |
| `galang` | Galang | `backend/`, `database/`, `models/`, `datasets/` |
| `afdhal` | Afdhal | `app_siswa/` (Karakter 7 ekspresi, 7 langkah, Mode Siswa, Speech I/O) |
| `ihqfal` | Ihqfal | `frontend/` (Mode Guru Proyektor, X-Ray AI, KKTP PDF, Kartu Obrolan Kampuang) |
| `salwa` | Salwa | `assets_studio/`, `docs/`, `qa_tests/`, `README.md` |

---

## 4. Cara Instalasi, Konfigurasi `.env`, & Menjalankan

### Prasyarat
- Python 3.10+
- Node.js 18+ (untuk modul frontend/app_siswa setelah integrasi)
- MySQL XAMPP (opsional; jika mati, sistem otomatis memakai SQLite `database/pareso.db`)

### Instalasi Dependensi Python
```powershell
py -m pip install scikit-learn joblib numpy google-genai reportlab pymysql fastapi uvicorn pytest
```

### Konfigurasi Environment (`.env`)
Salin `.env.example` menjadi `.env` (jika tersedia pada integrasi backend) dan isi sesuai kebutuhan:
```env
GEMINI_API_KEY=isi_api_key_opsional_disini
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=pareso_db
```
> **Catatan:** `GEMINI_API_KEY` bersifat opsional. Jika kosong atau saat mode *offline*, PARESO tetap berjalan penuh menggunakan jalur lokal (`scikit-learn` + RAG + Guardrail Adat).

### Menjalankan Pengujian AI, Database, & Validasi Aset (Saat Ini Tersedia di Repo)
```powershell
# 1. Uji evaluasi model AI (30 test case)
py models/evaluate_pareso_model.py

# 2. Inisialisasi / verifikasi database
py database/mysql_db.py

# 3. Validasi aset visual Angku Pareso & audio MP3
py assets_studio/audio/validate_audio_assets.py
```

### Menjalankan Aplikasi Full-Stack (Setelah Integrasi `backend/` & `frontend/` di `develop`)
```powershell
# Terminal 1 — Backend FastAPI (:8000)
uvicorn backend.main:app --reload --port 8000

# Terminal 2 — Frontend Vite (:5173)
cd frontend
npm install
npm run dev
```

---

## 5. Ringkasan Implementasi AI & Atribusi (Pasal 14)

PARESO menerapkan arsitektur **Local-First Hybrid AI** 4 lapis:
1. **Minang Dialect & STT Normalizer:** Memperbaiki kesalahan transkripsi Web Speech API (`id-ID`) serta memetakan variasi dialek daerah (`padang`, `tanah_datar`, `umum_sumbar`).
2. **Dual Local Classifier (`scikit-learn`) + Guardrail Adat:** Menilai kesantunan (`santun`, `kurang_santun`, `melanggar_adab`) dan jenis pelanggaran (termasuk deteksi nada memerintah tanpa kata kasar) berdasarkan aturan *Kato Nan Ampek* dan *Sumbang Duo Baleh*.
3. **Grounded RAG & Panel *X-Ray AI*:** Mengambil rujukan dari 16 dokumen adat terkurasi (`kato_nan_ampek_rules.json` dan `sumbang_duo_baleh.json`) dan menampilkannya beserta skor probabilitas secara transparan.
4. **3-Layer Fallback & Cloud Enrichment:** Jalur lokal (`avg 7,35 ms`, `p95 8,47 ms` pada evaluasi 30 *test case* dengan akurasi `100%`; *5-fold CV* `83,78%` kesantunan & `82,43%` jenis pelanggaran), diperkaya opsional oleh `gemini-2.5-flash` yang dikunci oleh hasil RAG lokal.

### Atribusi Pihak Ketiga & Referensi Budaya
- **Model & Library:** `scikit-learn` (BSD-3-Clause), `google-genai` (`gemini-2.5-flash` oleh Google LLC), `FastAPI`, `ReportLab`, `React`, `Tailwind CSS`, `Web Speech API`.
- **Referensi Budaya & Regulasi:** A.A. Navis (*Alam Takambang Jadi Guru*), Pedoman *Kato Nan Ampek* & *Sumbang Duo Baleh* (LKAAM / Bundo Kanduang), Permendikdasmen No. 13 Tahun 2025, Pergub Sumbar No. 36 Tahun 2022, Perwali Padang No. 6 Tahun 2024, serta Perbup Tanah Datar No. 13 Tahun 2026.

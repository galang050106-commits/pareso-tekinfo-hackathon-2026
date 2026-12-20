# PARESO: Buku Digital Interaktif Adat & Tutur Minangkabau

> *"Raso untuk membimbing, Pareso untuk memeriksa."*

**PARESO** adalah wadah buku digital interaktif (*Living AI E-Book*) untuk pembelajaran **Muatan Lokal (PKBAM) Adat & Tutur Santun Minangkabau tingkat Sekolah Dasar (Fase A–C)**, dikembangkan oleh **Tim PARESO** (Galang, Afdhal, Ihqfal, Salwa) untuk **Tekinfo Hackathon 2026 — Kategori Non-Game Development**.

---

## 1. Masalah & Solusi

### Masalah
Banyak anak SD kini semakin jarang membiasakan tutur kata santun berbahasa daerah dan kurang mengenal budaya lokalnya karena buku ajar konvensional masih bersifat pasif satu arah. Di sisi lain, guru dan orang tua kesulitan mendampingi serta menilai latihan bertutur anak secara langsung dan terstruktur.

### Solusi
**PARESO** menghadirkan wadah buku digital interaktif yang tetap berjalan lancar dalam mode *offline*:
- **E-Book Interaktif 4 Bab:** Membahas asal-usul Minangkabau & peta budaya 4 daerah (Bab 1), etika bertutur *Kato Nan Ampek* & Lab Tutur (Bab 2), cerita bergambar & kuis *Sumbang Duo Baleh* (Bab 3), serta seni *Talempong*, *Tari Indang*, dan lencana capaian (Bab 4).
- **Pemandu Karakter Angku Pareso (2.5D & Suara):** Karakter pemandu ber-7 ekspresi adat dengan audio narasi MP3 terkurasi, dialog kontekstual, serta dukungan opsional suara neural TTS.
- **Mode Proyektor Guru & Transparansi Penilaian:** Evaluasi kalimat siswa berbasis `ParesoAIEngine` yang dilengkapi penjelasan alasan keputusan secara transparan (*X-Ray AI*), ringkasan metrik pengujian, dan ekspor laporan hasil belajar siap cetak (PDF).

---

## 2. Teknologi yang Digunakan

- **Frontend:** React, Vite, Tailwind CSS v4, Motion, Lucide React, `jsPDF`, Web Speech API (`id-ID`).
- **Backend & PDF:** Python, FastAPI, Uvicorn, `reportlab` (generator laporan PDF).
- **AI & Audio:** `ParesoAIEngine` (`scikit-learn` TF-IDF + Logistic Regression + RAG *cosine similarity* + normalizer dialek Minang), serta integrasi opsional Google Gemini API (chat & TTS dengan *disk cache* lokal).
- **Database:** MySQL XAMPP (`pymysql`) dengan *auto-fallback* otomatis ke SQLite (`database/pareso.db`).

---

## 3. Struktur Repositori

- `frontend/` — Aplikasi web utama (E-Book Interaktif, Karakter Angku Pareso 2.5D, Ruang Proyektor Guru, Panel Transparansi AI).
- `backend/` — API `FastAPI` (`/api/health`, `/api/evaluate`, `/api/companion/chat`, `/api/tts`, `/api/kktp/pdf`, `/api/metrics`).
- `models/` — `ParesoAIEngine` beserta skrip pelatihan dan laporan evaluasi.
- `datasets/` — 7 dataset terkurasi (*Kato Nan Ampek*, *Sumbang Duo Baleh*, Kamus Mini 30 istilah, normalizer dialek, kurikulum daerah, korpus latih, dan kasus uji).
- `database/` — Skema dan konektor MySQL XAMPP & SQLite.
- `assets_studio/` & `docs/` — Aset visual Angku Pareso, audio MP3, dokumentasi karya, dan materi presentasi.
- `qa_tests/` — Pengujian otomatis kesiapan API dan *submission*.

---

## 4. Cara Menjalankan

### Prasyarat
- Python 3.10+
- Node.js 18+
- MySQL XAMPP *(opsional; otomatis memakai SQLite jika tidak aktif)*

### Konfigurasi `.env` *(Opsional)*
Jika ingin mengaktifkan respons dan suara Gemini AI secara langsung, buat file `.env` di root proyek (file `.env` sudah masuk `.gitignore` agar kredensial asli tidak ikut terunggah):
```env
GEMINI_API_KEY=isi_api_key_opsional_disini
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=pareso_db
```
> **Catatan:** Tanpa `.env` atau saat internet terputus, seluruh fitur inti (E-Book 4 Bab, audio MP3 lokal, evaluasi tutur `ParesoAIEngine`, dan ekspor PDF) tetap berjalan penuh 100%.

### Menjalankan Aplikasi (2 Terminal)

**Terminal 1 — Backend FastAPI (`http://localhost:8000`):**
```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --port 8000
```

**Terminal 2 — Frontend Vite (`http://localhost:5173`):**
```powershell
cd frontend
npm install
npm run dev
```

### Pengujian Otomatis
```powershell
.\.venv\Scripts\python.exe -m pytest backend/tests/test_api.py qa_tests/test_submission_readiness.py -v
```

---

## 5. Atribusi & Lisensi Aset
- Seluruh kode sumber, dataset kurikulum PKBAM terkurasi, serta ilustrasi dan rekaman audio internal dikembangkan oleh **Tim PARESO** untuk **Tekinfo Hackathon 2026**.
- Ikon antarmuka menggunakan `lucide-react` (lisensi ISC) dan tipografi menggunakan `@fontsource/fraunces` serta `@fontsource/plus-jakarta-sans` (SIL Open Font License).

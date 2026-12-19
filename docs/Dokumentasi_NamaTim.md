# Dokumentasi Karya — PARESO v2.0
**Tutor AI & *Co-Teacher* Adaptif Muatan Lokal Minangkabau untuk Sekolah Dasar**

> *"Raso untuk membimbing, Pareso untuk memeriksa."*  
> **Kompetisi:** Tekinfo Hackathon 2026 • Kategori **Non-Game Development**  
> **Tim Penyusun:** Tim PARESO (Galang, Afdhal, Ihqfal, Salwa)  
> **Repositori:** `https://github.com/galang050106-commits/pareso-tekinfo-hackathon-2026`  
> *(Catatan ekspor PDF: ganti `NamaTim` pada nama berkas menjadi nama tim resmi di portal saat finalisasi.)*

---

## 1. Latar Belakang dan Tujuan Produk

Pembelajaran Muatan Lokal (Mulok) budaya Minangkabau di sekolah dasar (SD) berperan vital dalam menjaga bahasa ibu, tata krama (*adab*), dan jati diri generasi muda. Secara nasional, **Permendikdasmen No. 13 Tahun 2025** menetapkan alokasi Mulok SD maksimal **2 JP per minggu (72 JP per tahun)**. Di Sumatera Barat, penamaan dan penekanan materi Mulok juga beragam antarwilayah, mulai dari **Pergub Sumbar No. 36 Tahun 2022** (*Mulok KeMinangkabauan*), **Perwali Padang No. 6 Tahun 2024** (*Mulok Keminangkabauan* untuk PAUD & Dikdas), hingga **Perbup Tanah Datar No. 13 Tahun 2026** (*Mulok ABS-SBK*).

Dalam praktik pembelajaran di SD, terdapat empat kendala nyata di lapangan:
1. **Siswa SD tidak membawa ponsel pribadi ke kelas**, sehingga aplikasi berbasis gawai pribadi siswa tidak realistis diterapkan di ruang kelas.
2. **Terbatasnya waktu tatap muka guru** (2 JP/minggu) untuk melatih praktik etika bertutur kata satu per satu secara lisan.
3. **Kesenjangan dialek dan kesalahan transkripsi suara (*Speech-to-Text*)**: layanan STT standar (`id-ID`) sering salah menangkap kosakata Minang (misalnya `"waang"` terbaca `"uang"` atau `"mamak"` terbaca `"mama"`).
4. **Risiko halusinasi AI umum**: model bahasa generik tanpa *grounding* adat Minangkabau rawan memberikan contoh tutur kata yang keliru secara kultural.

### Tujuan Produk PARESO
- **Membantu guru mengajar di depan kelas** melalui **Mode Proyektor** kontras tinggi, input cepat jawaban lisan/tulisan siswa, dan generasi otomatis **Laporan Penilaian Kelas (KKTP) PDF**.
- **Melatih adab bertutur secara langsung** dengan menjadikan **Kato Nan Ampek** (*Mandaki, Malereng, Manurun, Mandata*) dan **Sumbang Duo Baleh** sebagai inti logika evaluasi AI, bukan sekadar hiasan antarmuka.
- **Menjaga relevansi lintas daerah dan jenjang SD** lewat **Kurikulum Modular Daerah** (`padang`, `tanah_datar`, `umum_sumbar`) dan penyesuaian adaptif **Fase A, B, dan C** (Kelas 1–6 SD).
- **Menghadirkan AI hemat, transparan, dan tahan gangguan internet** melalui arsitektur *Local-First Hybrid AI* yang tetap beroperasi mulus secara luring (*offline*).

---

## 2. Deskripsi dan Fitur Utama Produk

**PARESO** (*"Raso untuk membimbing, Pareso untuk memeriksa"*) adalah aplikasi web interaktif yang memadukan karakter tutor 2D **Angku Pareso** dengan panel pemeriksa **X-Ray AI** dan sistem penilaian kelas guru.

### Fitur Utama Berdasarkan Mode Pengguna
1. **Mode Guru — Proyektor Kelas (Prioritas Utama P0):**
   - Antarmuka kontras tinggi bernuansa Marawa (`#7A1C1C`, `#C59B27`, `#111827`) agar terbaca jelas dari bangku belakang.
   - Pemilih **Profil Daerah** (`padang`, `tanah_datar`, `umum_sumbar`) dan **Jenjang** (`fase_a`, `fase_b`, `fase_c`).
   - Input nama siswa, lawan bicara (*Mamak, Guru, Amak, Urang Sumando, Datuak, Adiak, Kawan Sabayo*), input teks/suara, dan **4 tombol sampel demo 1-klik**.
   - Tabel rekap **KKTP** *real-time* (`>=85` **SB**, `70–84` **BSH**, `50–69` **MB**, `<50` **BB**) beserta cetak **Laporan KKTP PDF** 1-klik.
2. **Mode Siswa — Latihan Interaktif 7 Langkah (Prioritas Utama P0):**
   - Dipandu karakter 2D **Angku Pareso** melalui **Pola 7 Langkah Sesi** (*Pembukaan → Tujuan & Kosakata → Penjelasan → Praktik AI → Kuis Singkat → Umpan Balik → Rangkuman*).
   - **7 ekspresi interaktif** (`sapa.png`, `dengar.png`, `pikir.png`, `bicara.png`, `senang.png`, `petunjuk.png`, `rayakan.png`) yang berubah sinkron dengan mikrofon, pemrosesan AI, audio, dan skor evaluasi.
   - Tampilan adaptif: **Fase A** (huruf ekstra besar + pilihan cepat), **Fase B** (pilihan + teks), **Fase C** (kalimat bebas).
   - Toggle dwibahasa **Minang ↔ Indonesia**, **Kamus Mini 30 Istilah Adat** dengan audio MP3 asli + TTS *fallback*, serta kuis **Sumbang Duo Baleh**.
3. **Panel *X-Ray AI* (*Pareso Inspector*) (Prioritas Utama P0):**
   - Menampilkan 4 bukti transparansi AI secara *real-time*: (1) teks mentah vs normalisasi dialek/STT, (2) deteksi relasi & aturan *Kato Nan Ampek* + probabilitas ML, (3) kutipan rujukan RAG + skor kemiripan (*similarity*), dan (4) jalur inferensi, latensi (`ms`), serta saklar **Simulasi Offline**.
4. **Mode Orang Tua — *Kartu Obrolan Kampuang* (Pelengkap P1):**
   - Tanpa login rumit, menghasilkan kartu ringkasan sesi kelas berisi 3 kosakata kunci dan 2 pertanyaan pemantik diskusi keluarga di rumah.

---

## 3. Teknologi dan Tools yang Digunakan

| Lapisan | Teknologi & Tools | Peran dalam Sistem |
| :--- | :--- | :--- |
| **Frontend (Single-Vite)** | React, Vite, Tailwind CSS v4, `lucide-react`, `jspdf` | Antarmuka proyektor guru, mode siswa 7 langkah, X-Ray AI, dan *fallback* cetak PDF sisi klien. |
| **Speech & Audio** | Browser Web Speech API (`id-ID` STT/TTS) + Rekaman MP3 Asli | Input suara lisan dan pelafalan kosakata Minang autentik dengan *fallback* TTS otomatis. |
| **Backend API** | Python 3, FastAPI, Uvicorn, Pydantic | Layanan REST API (`/api/health`, `/api/curriculum`, `/api/dictionary`, `/api/evaluate`, `/api/kktp/pdf`, `/api/parent-card`, `/api/metrics`, `/api/analytics/summary`). |
| **Kecerdasan Buatan** | `scikit-learn` (`TfidfVectorizer`, `LogisticRegression`, `cosine_similarity`), `joblib`, `numpy`, `google-genai` (`gemini-2.5-flash`) | Normalizer dialek, klasifikasi kesantunan lokal, guardrail adat, RAG 16 dokumen, dan pengayaan cloud selektif. |
| **Database** | MySQL XAMPP (`pymysql`) + SQLite (`sqlite3`) | Penyimpanan 6 tabel relasional (`pareso_db`) dengan *auto-fallback* otomatis ke `database/pareso.db`. |
| **Generator PDF & QA** | ReportLab, `pytest`, `httpx`, Pillow, `python-pptx` | Generasi Laporan KKTP PDF resmi, ekstraksi/validasi aset visual & audio, serta uji otomatis. |

---

## 4. Arsitektur atau Alur Kerja Sistem

PARESO menggunakan arsitektur **Single-Vite Frontend + FastAPI Backend + Local-First Hybrid AI** dengan **ketahanan 5 lapis (*Zero-Crash Guarantee*)**:

```text
[Frontend React Single-Vite :5173]
   ├── Mode Guru Proyektor + X-Ray AI + Kartu Obrolan Kampuang
   ├── Mode Siswa (7 Langkah + Angku Pareso 7 Ekspresi + Kamus 30 Istilah)
   └── Web Speech API (id-ID) + MP3 Player + Local Mock/jsPDF Fallback
          │  (REST JSON via HTTP)
          ▼
[Backend FastAPI :8000]
   ├── curriculum_service.py  <──> datasets/ (7 JSON Terkurasi)
   ├── pdf_service.py (ReportLab -> Laporan_KKTP_PARESO.pdf)
   ├── db_service.py          <──> MySQL XAMPP (pareso_db) ──[offline]──> SQLite (pareso.db)
   └── ParesoAIEngine (4 Lapis)
          ├── Lapis 1: Minang Dialect & STT Normalizer
          ├── Lapis 2: Dual ML Classifier + Cultural Guardrail
          ├── Lapis 3: RAG Retriever (16 Dokumen) + Adaptive Fase A/B/C
          └── Lapis 4: Local ML (<10 ms) <──[opsional online]──> Gemini 2.5 Flash
```

### Alur Kerja Evaluasi Tutur (`POST /api/evaluate`)
1. Pengguna (guru atau siswa) mengirim `input_text`, `lawan_bicara`, `fase`, `region`, serta status `offline_mode` / `use_cloud`.
2. **Lapis 1** memperbaiki typo transkripsi STT (`id-ID`) dan menyeragamkan varian dialek daerah sesuai `region`.
3. **Out-of-Domain Guard** menyaring input kosong, *gibberish*, atau pertanyaan di luar konteks Mulok Minangkabau.
4. **Lapis 2 & 3** memetakan `lawan_bicara` ke target *Kato Nan Ampek*, menjalankan dua model `scikit-learn` (kesantunan & jenis pelanggaran), menerapkan **Guardrail Adat** (termasuk deteksi nada memerintah tanpa kata kasar), serta menarik kutipan rujukan RAG teratas.
5. **Lapis 4** memperkaya umpan balik dengan `gemini-2.5-flash` hanya jika `use_cloud=true`, `offline_mode=false`, dan `GEMINI_API_KEY` tersedia; jika gagal atau *offline*, sistem langsung mengembalikan respons lokal terkurasi tanpa error.
6. Hasil dicatat ke database (`evaluasi_tutur`) dan dikirim ke UI untuk memperbarui ekspresi *Angku Pareso*, tabel KKTP, dan panel *X-Ray AI*.

---

## 5. Implementasi Kecerdasan Buatan

### A. Mengapa Memilih *Local-First Hybrid AI* (Bukan Ollama atau *Pure Cloud Wrapper*)
Model LLM lokal penuh seperti Ollama berukuran besar dan rawan melambat pada laptop presentasi ketika berjalan bersamaan dengan proyektor, server web, dan database. Di sisi lain, membungkus API cloud secara langsung (*pure LLM wrapper*) rentan terhadap halusinasi aturan adat Minangkabau dan kegagalan koneksi internet di sekolah dasar.

Oleh karena itu, PARESO mengombinasikan **model lokal ultra-ringan (`pareso_model.joblib`, ~706 KB)** dengan **Guardrail Adat**, **Grounded RAG (16 dokumen)**, dan **Gemini API selektif**.

### B. Penjelasan Jujur Metrik Evaluasi (`model_metrics.json` & `evaluation_report.json`)
Agar transparan secara ilmiah sesuai etika kompetisi (Pasal 28), kami membedakan dua level pengukuran secara eksplisit:
1. **Model Machine Learning Murni (5-Fold Cross-Validation pada 136 sampel latih di `datasets/training_corpus_adab.json`):**
   - Model `TfidfVectorizer` (word 1–2 gram + char_wb 3–5 gram) + `LogisticRegression` (`class_weight='balanced'`) mencapai akurasi *5-fold CV* sebesar **`83,78%`** untuk klasifikasi kesantunan (3 kelas) dan **`82,43%`** untuk klasifikasi jenis pelanggaran (6 kelas).
2. **Sistem Pipeline Hybrid End-to-End (30 *Test Case* di `datasets/test_cases_evaluasi.json`: 4 skenario demo + 23 kalimat *unseen* + 3 uji *out-of-domain*):**
   - Ketika model ML digabungkan dengan **Minang Dialect & STT Normalizer**, **Cultural Guardrail** (pengecekan kata ganti kasar, penanda imperatif tanpa pembuka santun, dan kritik langsung pada *Kato Malereng*), serta **RAG Retriever**, keseluruhan pipeline mencapai:
     - Akurasi Normalizer STT/Dialek: **`100%` (30/30)**
     - Akurasi Target *Kato Nan Ampek*: **`100%` (30/30)**
     - Akurasi Kesantunan (*overall* & *unseen*): **`100%` (30/30 & 26/26)**
     - Akurasi Jenis Pelanggaran (*overall* & *unseen*): **`100%` (30/30 & 26/26)**
     - Rata-rata latensi jalur lokal/offline: **`7,35 ms`** (*p95*: **`8,47 ms`**)

Perbedaan antara `83,78%`/`82,43%` (ML murni pada lipatan validasi) dan `100%` (pipeline hybrid pada 30 *test case*) menunjukkan peran nyata lapisan **Normalizer** dan **Cultural Guardrail** dalam menutup kasus tepi (*edge cases*) dan variasi STT.

---

## 6. Hasil Pengembangan dan Pengujian

### A. Hasil Pengujian Terverifikasi Saat Ini
- **Evaluasi Model AI (`py models/evaluate_pareso_model.py`):** `30/30` *test case* lulus (`failures: []`), rata-rata latensi `7,35 ms`.
- **Pengujian Kesiapan Aset & Artefak (`py -m pytest qa_tests/test_submission_readiness.py -v`):** seluruh berkas dataset (7 JSON + 30 istilah kamus), 8 aset PNG *Angku Pareso* (`7 ekspresi + full-body`), skema database MySQL/SQLite, dan dokumentasi terverifikasi.

### B. Dokumentasi Visual Hasil Pengembangan *(Diisi setelah Final Merge `main` pukul 07:30 WIB)*
- `[SLOT SCREENSHOT 1: Mode Guru Proyektor + Tabel KKTP Live (Zoom 100%, 1280px)]`
- `[SLOT SCREENSHOT 2: Panel X-Ray AI pada Uji 1 (Salah Sapa Mamak) atau Uji 2 (Nada Memerintah)]`
- `[SLOT SCREENSHOT 3: Mode Siswa Fase A (Angku Pareso + Pola 7 Langkah) & Kamus Mini 30 Istilah]`
- `[SLOT SCREENSHOT 4: Mode Siswa Fase C (Kato Malereng ke Urang Sumando) & Kuis Sumbang Duo Baleh]`
- `[SLOT SCREENSHOT 5: Laporan KKTP PDF Asli & Kartu Obrolan Kampuang]`
- `[SLOT SCREENSHOT 6: Panel X-Ray AI saat Saklar Simulasi Offline Aktif]`

---

## 7. Sumber, Aset, dan Referensi Pihak Ketiga

Sesuai **Pasal 14** Peraturan Teknis Tekinfo Hackathon 2026, seluruh sumber budaya, regulasi, pustaka perangkat lunak, model AI, dan aset media dicantumkan secara terbuka:

### A. Referensi Budaya Minangkabau & Regulasi Pendidikan
1. A.A. Navis — *Alam Takambang Jadi Guru* (literatur adat dan falsafah Minangkabau).
2. Pedoman Adat *Kato Nan Ampek* dan *Sumbang Duo Baleh* (LKAAM / Bundo Kanduang Sumatera Barat).
3. **Permendikdasmen No. 13 Tahun 2025** (Alokasi Muatan Lokal SD maksimal 2 JP/minggu atau 72 JP/tahun).
4. **Pergub Sumatera Barat No. 36 Tahun 2022** (*Mulok KeMinangkabauan*).
5. **Perwali Padang No. 6 Tahun 2024** (*Mulok Keminangkabauan* PAUD & Dikdas).
6. **Perbup Tanah Datar No. 13 Tahun 2026** (*Mulok ABS-SBK*).

### B. Pustaka Perangkat Lunak & Layanan AI Pihak Ketiga
1. **`scikit-learn`** (BSD-3-Clause) — pelatihan klasifikasi teks TF-IDF + LogisticRegression & pencocokan vektor RAG.
2. **Google Gemini API (`gemini-2.5-flash`)** melalui SDK resmi **`google-genai`** (Google LLC) — pengayaan umpan balik pedagogis opsional saat *online*.
3. **FastAPI & Uvicorn** — kerangka kerja backend REST API Python.
4. **React, Vite, Tailwind CSS v4, & `lucide-react`** — kerangka kerja antarmuka pengguna frontend.
5. **ReportLab & `jsPDF`** — generator dokumen Laporan KKTP PDF (sisi server & cadangan sisi klien).
6. **MySQL (XAMPP) / `PyMySQL` & SQLite** — sistem manajemen basis data relasional dan *auto-fallback* luring.
7. **Browser Web Speech API** — pengenalan suara (*Speech-to-Text*) dan sintesis suara (*Text-to-Speech*) `id-ID`.

### C. Aset Orisinal Tim PARESO
1. Seluruh 7 dataset JSON terkurasi pada direktori `datasets/` (136 sampel latih, 30 *test case*, 30 istilah kamus mini, normalizer dialek/STT, dan kurikulum modular daerah).
2. Ilustrasi karakter 2D *Angku Pareso* (7 ekspresi interaktif + gambar utuh) pada `assets_studio/angku/` dan `frontend/public/assets/angku/`.
3. Rekaman audio pelafalan kosakata inti bahasa Minangkabau (`.mp3`) oleh tim pada `assets_studio/audio/` dan `frontend/public/audio/`.

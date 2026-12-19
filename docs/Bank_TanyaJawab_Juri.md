# Bank Tanya-Jawab Juri — PARESO v2.0
**Tekinfo Hackathon 2026 • Kategori Non-Game Development (Sesi Q&A 5 Menit)**

Dokumen ini berisi daftar pertanyaan kritis yang paling mungkin diajukan dewan juri beserta jawaban ringkas, berbasis data terverifikasi dari `PRD_FINAL_PARESO_v2.md`, `models/model_metrics.json`, dan `models/evaluation_report.json`.

---

## A. Implementasi AI & Teknis (Bobot 25% — Tie-Breaker #1)

### 1. Apa bedanya PARESO dengan membungkus ChatGPT / Gemini API biasa (*AI Wrapper*)?
**Jawaban Singkat:**
PARESO memakai arsitektur **Local-First Hybrid AI 4 lapis**, bukan sekadar *prompt* ke LLM cloud:
1. **Minang Dialect & STT Normalizer** memperbaiki salah transkripsi suara Web Speech API (`id-ID`) sebelum masuk ke model.
2. **Dual ML Classifier lokal (`scikit-learn` TF-IDF + LogisticRegression) + Cultural Guardrail** menilai kesantunan dan jenis pelanggaran *Kato Nan Ampek* & *Sumbang Duo Baleh* secara lokal dalam **rata-rata `7,35 ms`** (*p95* `8,47 ms`) dengan **akurasi `100%` pada 30 *test case*** (termasuk 26 kasus *unseen*).
3. **Grounded RAG (16 dokumen terkurasi)** mengunci rujukan adat agar Gemini (`gemini-2.5-flash`, yang hanya opsional saat *online*) tidak berhalusinasi.
4. **3-Layer Fallback:** Saat internet mati atau *offline mode* aktif, aplikasi tetap berjalan normal 100%.

### 2. Bagaimana jika kalimat siswa tidak pakai kata kasar, tapi nadanya memerintah orang tua/Mamak?
**Jawaban Singkat:**
Itu sudah ditangani oleh lapisan **ML Semantic + Cultural Guardrail (`nada_memerintah`)** (terbukti di skenario Demo Uji 2: *"Mamak, ambiakkan buku ambo tu capek!"*). Guardrail mendeteksi penanda imperatif tanpa kata pembuka santun (`maaf`, `permisi`, `tolong`/`izin`) terhadap lawan bicara *Kato Mandaki* / *Kato Malereng* / *Kato Manurun*, sehingga tetap diklasifikasikan `melanggar_adab` (`nada_memerintah`).

### 3. Mengapa akurasi 5-fold cross-validation 83,78% / 82,43%, sedangkan di 30 test case 100%?
**Jawaban Singkat:**
- *5-fold CV* (`83,78%` kesantunan; `82,43%` jenis pelanggaran) mengukur kinerja **model ML murni** pada 136 sampel latih yang dibagi 5 lipatan kecil.
- Pada `evaluation_report.json` (30 *test case*, termasuk 26 *unseen* dan 3 *out-of-domain guard*), **keseluruhan pipeline hybrid** (Normalizer + ML + Cultural Guardrail + RAG) bekerja bersama, sehingga kesalahan pada kasus tepi langsung tertangkap oleh guardrail adat dan menghasilkan **30/30 (`100%`)**.

### 4. Kenapa tidak memakai Ollama (LLM lokal penuh) di laptop?
**Jawaban Singkat:**
Ollama berukuran besar dan berisiko lambat atau kehabisan RAM/GPU saat dijalankan paralel bersama Vite, FastAPI, MySQL, dan proyektor di laptop presentasi. Karena itu, PARESO memilih **Local-First Hybrid AI** berbasis `scikit-learn` (`pareso_model.joblib`, ~706 KB) + Cultural Guardrail + RAG yang berjalan sangat ringan dengan rata-rata latensi **`7,35 ms`** (*p95* `8,47 ms`), lalu memakai `gemini-2.5-flash` secara selektif saat online untuk pengayaan narasi yang dikunci RAG.

### 5. Bagaimana pembuktian kalau AI tidak ngarang di hadapan juri?
**Jawaban Singkat:**
Lewat **Panel *X-Ray AI* (*Pareso Inspector*)** di UI. Juri bisa melihat langsung:
- Input mentah vs hasil normalisasi + chip koreksi STT,
- `target_kato`, catatan guardrail, dan probabilitas kelas ML,
- Kutipan sumber RAG beserta skor `similarity`,
- `inference_path` dan `latency_ms` secara *real-time*, termasuk saat saklar **Simulasi Offline** diaktifkan.

---

## B. Kesesuaian Tema & Akurasi Budaya Minangkabau (Bobot 20% — Tie-Breaker #2)

### 6. Apakah budaya Minangkabau di aplikasi ini cuma tempelan gambar Rumah Gadang saja?
**Jawaban Singkat:**
Tidak. *Kato Nan Ampek* (*Mandaki, Malereng, Manurun, Mandata*) dan *Sumbang Duo Baleh* adalah **inti logika penilaian AI**, bukan sekadar dekorasi UI. Selain itu, ada **Kurikulum Modular Daerah** yang membedakan penekanan regulasi *Mulok Keminangkabauan* Kota Padang (*Perwali Padang No. 6/2024*), *Mulok ABS-SBK* Tanah Datar (*Perbup Tanah Datar No. 13/2026*), dan *Umum Sumbar* (*Pergub Sumbar No. 36/2022*).

### 7. Apakah materi budaya sudah divalidasi LKAAM / pemangku adat secara resmi?
**Jawaban Singkat:**
Untuk tahap prototipe 24 jam hackathon, basis pengetahuan disusun dari rujukan terbuka yang jelas (*Alam Takambang Jadi Guru* karya A.A. Navis serta pedoman *Kato Nan Ampek* & *Sumbang Duo Baleh* LKAAM / Bundo Kanduang dan buku ajar Mulok SD). Sementara **validasi dan kurasi resmi bersama Dinas Pendidikan, KAN, Bundo Kanduang, dan LKAAM** ditempatkan secara jujur sebagai *roadmap* implementasi pasca-hackathon sebelum uji coba di SD Sumatera Barat.

---

## C. Fungsionalitas, Realisme SD & Bisnis/Dampak (Bobot 20% & 15%)

### 8. Siswa SD kan tidak boleh membawa HP ke sekolah. Bagaimana cara pakainya di kelas?
**Jawaban Singkat:**
Justru itu alasan **Mode Guru (Proyektor Kelas)** menjadi prioritas P0 kami. Satu laptop guru yang terhubung ke **proyektor kelas** sudah cukup untuk seluruh kelas: teks dibuat besar kontras tinggi agar terbaca dari bangku belakang, guru bisa menginput jawaban lisan siswa cepat lewat mikrofon/tombol, dan otomatis mencetak **Laporan Penilaian Kelas (KKTP) PDF** di akhir sesi. Siswa tetap bisa berlatih di rumah lewat **Mode Siswa** dan didampingi orang tua lewat **Kartu *Obrolan Kampuang***.

### 9. Bagaimana jika internet putus atau XAMPP / MySQL di ruang kelas bermasalah?
**Jawaban Singkat:**
PARESO memiliki **ketahanan 5 lapis (*Zero-Crash Guarantee*)**:
1. Internet putus / Gemini cloud timeout → otomatis ke **Local ML + RAG** (`7,35 ms`, akurasi 100% pada 30 *test case*).
2. MySQL XAMPP mati → backend otomatis *fallback* ke **SQLite** (`database/pareso.db`).
3. File MP3 kosakata belum tersedia → browser memakai **Web Speech `speechSynthesis` (`id-ID`)**.
4. Backend PDF gagal → frontend punya cadangan **`jspdf`**.
5. Backend tidak terjangkau saat dev → frontend memiliki **mock fallback lokal**.

### 10. Berapa biaya operasionalnya jika dipakai oleh SD di Sumatera Barat?
**Jawaban Singkat:**
Selama lomba dan demo biayanya **Rp0** (memanfaatkan pemrosesan lokal + kuota gratis). Sebagai ilustrasi skala sekolah (asumsi 1 SD menjalankan 40 sesi proyektor/bulan dengan 60–70% pemrosesan lokal dan kurs Rp16.000/USD di luar pajak), estimasinya hanya sekitar **Rp3.043/sekolah/bulan** pada layanan utama atau **Rp261/sekolah/bulan** pada layanan cadangan.

---

## D. Pertanyaan Jebakan (*Edge Cases*)

### 11. Apa yang terjadi kalau siswa mengetik pertanyaan di luar topik, misalnya soal matematika atau bahasa Inggris?
**Jawaban Singkat:**
PARESO memiliki **_Out-of-Domain Guard_** (`_is_out_of_domain` di `ParesoAIEngine` — sudah diuji di `test_cases_evaluasi.json` pada 3 kasus *out-of-domain*). Input kosong, *gibberish*, atau topik di luar pembelajaran Mulok Minangkabau langsung diarahkan kembali dengan sopan ke sesi latihan *Kato Nan Ampek* dan *Sumbang Duo Baleh*.


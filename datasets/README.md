# Datasets PARESO (Persiapan Pra-Kompetisi — Pasal 12A)

Seluruh berkas di direktori ini merupakan **dataset terstruktur dan referensi budaya Minangkabau** yang disiapkan sebelum *kick-off* sesuai **Pasal 12A ayat 6** Peraturan Teknis Tekinfo Hackathon 2026.

## Daftar Berkas
1. `kato_nan_ampek_rules.json` — Basis pengetahuan RAG untuk *Kato Mandaki*, *Kato Malereng*, *Kato Manurun*, dan *Kato Mandata*.
2. `sumbang_duo_baleh.json` — 12 aturan tata krama *Sumbang Duo Baleh* untuk jenjang SD.
3. `kamus_mini_30_istilah.json` — 30 istilah adat & tutur Minangkabau beserta pelafalan dan contoh kalimat santun.
4. `minang_dialect_normalizer.json` — Kamus koreksi kesalahan STT `id-ID` dan varian dialek daerah (Kota Padang, Tanah Datar, Umum Sumbar).
5. `kurikulum_modular_daerah.json` — Pemetaan regulasi daerah (Padang, Tanah Datar, Sumbar) dan skenario 7 langkah sesi untuk Fase A, B, dan C.
6. `training_corpus_adab.json` — 136 sampel kalimat berlabel (`santun`, `kurang_santun`, `melanggar_adab` serta 6 kelas jenis pelanggaran termasuk `sumbang_perilaku` untuk *Sumbang Duo Baleh*).
7. `test_cases_evaluasi.json` — 30 *test case* standar (4 skenario demo + 23 kalimat *unseen* termasuk *Sumbang Duo Baleh* + 3 uji *out-of-domain guard*) untuk pengujian kuantitatif akurasi dan latensi.

## Sumber & Atribusi Dataset (Pasal 14)
- **Penyusun & Kurasi:** Tim PARESO (Tekinfo Hackathon 2026) — seluruh korpus latih, pemetaan normalizer STT, dan skenario uji disusun khusus untuk kebutuhan pembelajaran SD.
- **Referensi Budaya & Regulasi:** A.A. Navis (*Alam Takambang Jadi Guru*), Pedoman *Kato Nan Ampek* & *Sumbang Duo Baleh* (LKAAM / Bundo Kanduang), Permendikdasmen No. 13 Tahun 2025, Pergub Sumbar No. 36 Tahun 2022, Perwali Padang No. 6 Tahun 2024, serta Perbup Tanah Datar No. 13 Tahun 2026.


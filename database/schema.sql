-- Skema Database Lokal PARESO (SQLite)
-- Mendukung arsitektur Local-First Hybrid AI yang tahan offline di lingkungan SD.

PRAGMA foreign_keys = ON;

-- 1. Referensi Kurikulum Modular Daerah
CREATE TABLE IF NOT EXISTS daerah_kurikulum (
    id TEXT PRIMARY KEY,
    nama_daerah TEXT NOT NULL,
    nama_mapel TEXT NOT NULL,
    regulasi TEXT NOT NULL,
    penekanan_lokal TEXT NOT NULL
);

-- 2. Referensi Kamus Mini (30 Istilah Adat & Tutur)
CREATE TABLE IF NOT EXISTS kamus_adat (
    id INTEGER PRIMARY KEY,
    istilah_minang TEXT NOT NULL,
    arti_indonesia TEXT NOT NULL,
    pelafalan TEXT NOT NULL,
    kategori TEXT NOT NULL,
    contoh_kalimat TEXT NOT NULL,
    audio_key TEXT NOT NULL
);

-- 3. Referensi Aturan Adat (Kato Nan Ampek & Sumbang Duo Baleh)
CREATE TABLE IF NOT EXISTS aturan_adat (
    id TEXT PRIMARY KEY,
    jenis TEXT NOT NULL CHECK (jenis IN ('kato_nan_ampek', 'sumbang_duo_baleh')),
    nama TEXT NOT NULL,
    ringkasan TEXT NOT NULL,
    rujukan TEXT NOT NULL
);

-- 4. Sesi Kelas Guru (Proyektor)
CREATE TABLE IF NOT EXISTS sesi_kelas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sekolah TEXT NOT NULL,
    nama_guru TEXT NOT NULL DEFAULT 'Guru Mulok',
    kelas TEXT NOT NULL,
    fase TEXT NOT NULL CHECK (fase IN ('fase_a', 'fase_b', 'fase_c')),
    daerah_id TEXT NOT NULL,
    topik TEXT NOT NULL,
    catatan_guru TEXT NOT NULL DEFAULT '',
    is_demo_seed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (daerah_id) REFERENCES daerah_kurikulum(id)
);

-- 5. Log Evaluasi Tutur Siswa & Jejak X-Ray AI (Untuk KKTP & Analitik)
CREATE TABLE IF NOT EXISTS evaluasi_tutur (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sesi_id INTEGER NOT NULL,
    mode_pengguna TEXT NOT NULL DEFAULT 'guru' CHECK (mode_pengguna IN ('guru', 'siswa')),
    fase TEXT NOT NULL DEFAULT 'fase_a' CHECK (fase IN ('fase_a', 'fase_b', 'fase_c')),
    nama_siswa TEXT NOT NULL DEFAULT 'Siswa Kelas',
    lawan_bicara TEXT NOT NULL,
    input_raw TEXT NOT NULL,
    input_normalized TEXT NOT NULL,
    target_kato TEXT NOT NULL,
    kesantunan TEXT NOT NULL,
    jenis_pelanggaran TEXT NOT NULL,
    skor_kesantunan INTEGER NOT NULL,
    predikat_kktp TEXT NOT NULL CHECK (predikat_kktp IN ('SB', 'BSH', 'MB', 'BB', 'N/A')),
    umpan_balik TEXT NOT NULL,
    inference_path TEXT NOT NULL,
    latency_ms REAL NOT NULL,
    rag_citation TEXT NOT NULL DEFAULT '',
    xray_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (sesi_id) REFERENCES sesi_kelas(id) ON DELETE CASCADE
);

-- 6. Kartu Obrolan Kampuang (Pendamping Orang Tua di Rumah)
CREATE TABLE IF NOT EXISTS kartu_obrolan_kampuang (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sesi_id INTEGER NOT NULL,
    judul TEXT NOT NULL,
    ringkasan TEXT NOT NULL,
    kosakata_json TEXT NOT NULL,
    pertanyaan_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (sesi_id) REFERENCES sesi_kelas(id) ON DELETE CASCADE
);

-- Indeks untuk query cepat saat demo & rekap KKTP
CREATE INDEX IF NOT EXISTS idx_evaluasi_sesi ON evaluasi_tutur(sesi_id);
CREATE INDEX IF NOT EXISTS idx_evaluasi_kato ON evaluasi_tutur(target_kato, jenis_pelanggaran);
CREATE INDEX IF NOT EXISTS idx_kamus_kategori ON kamus_adat(kategori);


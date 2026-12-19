-- Skema Database MySQL / MariaDB (XAMPP) untuk PARESO
-- Kompatibel dengan MariaDB 10.4+ (XAMPP) & MySQL 8.0+

CREATE DATABASE IF NOT EXISTS `pareso_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `pareso_db`;

-- 1. Referensi Kurikulum Modular Daerah
CREATE TABLE IF NOT EXISTS `daerah_kurikulum` (
    `id` VARCHAR(50) NOT NULL PRIMARY KEY,
    `nama_daerah` VARCHAR(120) NOT NULL,
    `nama_mapel` VARCHAR(180) NOT NULL,
    `regulasi` VARCHAR(180) NOT NULL,
    `penekanan_lokal` TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Referensi Kamus Mini (30 Istilah Adat & Tutur)
CREATE TABLE IF NOT EXISTS `kamus_adat` (
    `id` INT NOT NULL PRIMARY KEY,
    `istilah_minang` VARCHAR(120) NOT NULL,
    `arti_indonesia` TEXT NOT NULL,
    `pelafalan` VARCHAR(150) NOT NULL,
    `kategori` VARCHAR(80) NOT NULL,
    `contoh_kalimat` TEXT NOT NULL,
    `audio_key` VARCHAR(120) NOT NULL,
    INDEX `idx_kamus_kategori` (`kategori`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Referensi Aturan Adat (Kato Nan Ampek & Sumbang Duo Baleh)
CREATE TABLE IF NOT EXISTS `aturan_adat` (
    `id` VARCHAR(60) NOT NULL PRIMARY KEY,
    `jenis` ENUM('kato_nan_ampek', 'sumbang_duo_baleh') NOT NULL,
    `nama` VARCHAR(120) NOT NULL,
    `ringkasan` TEXT NOT NULL,
    `rujukan` VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Sesi Kelas Guru (Proyektor)
CREATE TABLE IF NOT EXISTS `sesi_kelas` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `sekolah` VARCHAR(150) NOT NULL,
    `nama_guru` VARCHAR(120) NOT NULL DEFAULT 'Guru Mulok',
    `kelas` VARCHAR(80) NOT NULL,
    `fase` ENUM('fase_a', 'fase_b', 'fase_c') NOT NULL,
    `daerah_id` VARCHAR(50) NOT NULL,
    `topik` VARCHAR(200) NOT NULL,
    `catatan_guru` TEXT NOT NULL,
    `is_demo_seed` TINYINT(1) NOT NULL DEFAULT 0,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_sesi_daerah` FOREIGN KEY (`daerah_id`) REFERENCES `daerah_kurikulum`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Log Evaluasi Tutur Siswa & Jejak X-Ray AI (Untuk KKTP & Analitik)
CREATE TABLE IF NOT EXISTS `evaluasi_tutur` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `sesi_id` INT NOT NULL,
    `mode_pengguna` ENUM('guru', 'siswa') NOT NULL DEFAULT 'guru',
    `fase` ENUM('fase_a', 'fase_b', 'fase_c') NOT NULL DEFAULT 'fase_a',
    `nama_siswa` VARCHAR(120) NOT NULL DEFAULT 'Siswa Kelas',
    `lawan_bicara` VARCHAR(80) NOT NULL,
    `input_raw` TEXT NOT NULL,
    `input_normalized` TEXT NOT NULL,
    `target_kato` VARCHAR(60) NOT NULL,
    `kesantunan` VARCHAR(60) NOT NULL,
    `jenis_pelanggaran` VARCHAR(60) NOT NULL,
    `skor_kesantunan` INT NOT NULL,
    `predikat_kktp` ENUM('SB', 'BSH', 'MB', 'BB', 'N/A') NOT NULL,
    `umpan_balik` TEXT NOT NULL,
    `inference_path` VARCHAR(120) NOT NULL,
    `latency_ms` DOUBLE NOT NULL,
    `rag_citation` VARCHAR(255) NOT NULL DEFAULT '',
    `xray_json` LONGTEXT NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_evaluasi_sesi` (`sesi_id`),
    INDEX `idx_evaluasi_kato` (`target_kato`, `jenis_pelanggaran`),
    CONSTRAINT `fk_evaluasi_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Kartu Obrolan Kampuang (Pendamping Orang Tua di Rumah)
CREATE TABLE IF NOT EXISTS `kartu_obrolan_kampuang` (
    `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    `sesi_id` INT NOT NULL,
    `judul` VARCHAR(180) NOT NULL,
    `ringkasan` TEXT NOT NULL,
    `kosakata_json` TEXT NOT NULL,
    `pertanyaan_json` TEXT NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_kartu_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


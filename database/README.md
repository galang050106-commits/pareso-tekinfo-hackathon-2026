# Database PARESO (`pareso_db` — MySQL XAMPP & Cadangan SQLite)

Direktori ini menyediakan database relasional **MySQL/MariaDB (XAMPP)** beserta skema SQL dan file ekspor siap import untuk seluruh anggota tim.

## Berkas di Direktori Ini
- `mysql_schema.sql` — Skema DDL MySQL/MariaDB (`InnoDB`, `utf8mb4`) untuk 6 tabel (`daerah_kurikulum`, `kamus_adat`, `aturan_adat`, `sesi_kelas`, `evaluasi_tutur`, `kartu_obrolan_kampuang`).
- `mysql_db.py` — Konektor & seeder otomatis berbasis `pymysql` (membaca `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
- `pareso_mysql_dump.sql` — File ekspor lengkap (struktur + seluruh data awal) siap import lewat **phpMyAdmin** atau CLI MySQL.
- `schema.sql` & `db.py` — Cadangan SQLite otomatis (*fallback* apabila laptop juri/demo tidak menyalakan XAMPP).

---

## Cara Membagikan ke Teman Tim

### Cara 1 (Paling Aman untuk Kerja Paralel — Import Lokal via GitHub + phpMyAdmin)
1. Masukkan folder `database/` (`mysql_schema.sql`, `mysql_db.py`, `pareso_mysql_dump.sql`) ke repositori GitHub tim.
2. Di laptop teman: nyalakan **MySQL** di XAMPP Control Panel.
3. Buka **`http://localhost/phpmyadmin`** → klik tab **Import** → pilih file `database/pareso_mysql_dump.sql` → klik **Go**.
   *(Database `pareso_db` berisi 6 tabel + semua data awal langsung jadi!)*
4. Atau cukup jalankan `py database/mysql_db.py` setelah `py -m pip install pymysql`.

### Cara 2 (Opsional — 1 Database Bersama via Wi-Fi Lokal)
Jika ingin semua laptop terhubung ke 1 MySQL di laptop Galang:
1. Cek IP laptop Galang (`ipconfig`, misal `192.168.1.15`).
2. Buat user MySQL jaringan di `phpMyAdmin` → **User accounts** (atau jalankan di SQL tab):
   ```sql
   CREATE USER IF NOT EXISTS 'pareso_tim'@'%' IDENTIFIED BY 'pareso2026';
   GRANT ALL PRIVILEGES ON pareso_db.* TO 'pareso_tim'@'%';
   FLUSH PRIVILEGES;
   ```
3. Teman tinggal mengisi `.env` di laptop mereka:
   ```env
   DB_HOST=192.168.1.15
   DB_PORT=3306
   DB_USER=pareso_tim
   DB_PASSWORD=pareso2026
   DB_NAME=pareso_db
   ```
   *(Catatan: Untuk demo di panggung, **Cara 1 (XAMPP lokal di laptop demo)** jauh lebih aman dari gangguan Wi-Fi!)*

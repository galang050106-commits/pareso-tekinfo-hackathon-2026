# Panduan Rekaman & Penamaan Audio MP3 — PARESO v2.0

Panduan ini dibuat berdasarkan sumber kontrak data [`datasets/kamus_mini_30_istilah.json`](../../datasets/kamus_mini_30_istilah.json) agar seluruh file audio kosakata inti Minangkabau langsung sinkron dengan Mode Siswa (Kamus Mini & *Speech Output* Afdhal) tanpa mengubah nama `audio_key`.

## 1. Spesifikasi Teknis Rekaman
- **Folder simpan sementara (zona Salwa):** `assets_studio/audio/` *(lalu salin ke `frontend/public/audio/` setelah PR #1 Ihqfal di-merge ke `develop`)*
- **Format & Ekstensi:** `.mp3` (huruf kecil semua, persis sama dengan kolom `audio_key`)
- **Sample Rate / Bitrate:** `44.1 kHz`, Mono, `128 kbps` (ringan untuk *bundle* aplikasi & mode *offline*)
- **Durasi & Kebersihan:** 1–3 detik per istilah, ramah anak, bebas noise AC/ruangan; potong jeda hening di awal/akhir menggunakan **Audacity**, lalu jalankan *Normalize* (`-1 dB`) agar volume seragam dengan Web Speech API (`id-ID`)
- **Jaring Pengaman (Fallback):** Apabila file `.mp3` belum tersedia, frontend otomatis memakai Web Speech `speechSynthesis` (`id-ID`) sebagai cadangan.

---

## 2. Daftar Wajib 30 File Audio (`audio_key`)

| No | Nama File Wajib (`audio_key`) | Istilah Minang | Panduan Pelafalan | Kategori |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `kato_nan_ampek.mp3` | Kato Nan Ampek | `ka-to nan am-pek` | Adab Tutur |
| 2 | `kato_mandaki.mp3` | Kato Mandaki | `ka-to man-da-ki` | Adab Tutur |
| 3 | `kato_malereng.mp3` | Kato Malereng | `ka-to ma-le-reng` | Adab Tutur |
| 4 | `kato_manurun.mp3` | Kato Manurun | `ka-to ma-nu-run` | Adab Tutur |
| 5 | `kato_mandata.mp3` | Kato Mandata | `ka-to man-da-ta` | Adab Tutur |
| 6 | `sumbang_duo_baleh.mp3` | Sumbang Duo Baleh | `sum-bang du-o ba-leh` | Tata Krama |
| 7 | `raso_jo_pareso.mp3` | Raso jo Pareso | `ra-so jo pa-re-so` | Nilai Budaya |
| 8 | `mamak.mp3` | Mamak | `ma-mak` | Kekerabatan |
| 9 | `kamanakan.mp3` | Kamanakan | `ka-ma-na-kan` | Kekerabatan |
| 10 | `urang_sumando.mp3` | Urang Sumando | `u-rang su-man-do` | Kekerabatan |
| 11 | `bundo_kanduang.mp3` | Bundo Kanduang | `bun-do kan-duang` | Kekerabatan |
| 12 | `amak.mp3` | Amak / Mandeh | `a-mak / man-deh` | Kekerabatan |
| 13 | `apak.mp3` | Apak / Abak | `a-pak / a-bak` | Kekerabatan |
| 14 | `uda.mp3` | Uda | `u-da` | Kekerabatan |
| 15 | `uni.mp3` | Uni | `u-ni` | Kekerabatan |
| 16 | `adiak.mp3` | Adiak | `a-diak` | Kekerabatan |
| 17 | `ambo.mp3` | Ambo | `am-bo` | Kata Ganti |
| 18 | `awak.mp3` | Awak | `a-wak` | Kata Ganti |
| 19 | `waang.mp3` | Waang | `wa-ang` | Kata Ganti (Waspada) |
| 20 | `sanak.mp3` | Sanak | `sa-nak` | Kata Sapaan |
| 21 | `angku.mp3` | Angku | `ang-ku` | Kata Sapaan |
| 22 | `surau.mp3` | Surau | `su-rau` | Budaya & Tempat |
| 23 | `rumah_gadang.mp3` | Rumah Gadang | `ru-mah ga-dang` | Budaya & Tempat |
| 24 | `nagari.mp3` | Nagari | `na-ga-ri` | Budaya & Tempat |
| 25 | `makan_bajamba.mp3` | Makan Bajamba | `ma-kan ba-jam-ba` | Tradisi |
| 26 | `abs_sbk.mp3` | ABS-SBK | `a-be-es es-be-ka` | Nilai Budaya |
| 27 | `alam_takambang.mp3` | Alam Takambang Jadi Guru | `a-lam ta-kam-bang ja-di gu-ru` | Nilai Budaya |
| 28 | `tumpang_lalu.mp3` | Tumpang Lalu | `tum-pang la-lu` | Ungkapan Santun |
| 29 | `tarimo_kasih.mp3` | Tarimo Kasih / Makasih | `ta-ri-mo ka-sih` | Ungkapan Santun |
| 30 | `elok_laku.mp3` | Elok Laku | `e-lok la-ku` | Nilai Budaya |

---

## 3. Minimal 12 MP3 Inti Wajib + Bonus (Sesuai Panduan Salwa)
Minimal **12 MP3 inti wajib** yang paling sering dipakai saat Demo 5 Menit:
1. `kato_nan_ampek.mp3`
2. `kato_mandaki.mp3`
3. `kato_malereng.mp3`
4. `kato_manurun.mp3`
5. `kato_mandata.mp3`
6. `sumbang_duo_baleh.mp3`
7. `raso_jo_pareso.mp3`
8. `mamak.mp3`
9. `urang_sumando.mp3`
10. `ambo.mp3`
11. `tumpang_lalu.mp3`
12. `tarimo_kasih.mp3`

*(Bonus jika sempat: `amak.mp3`, `apak.mp3`, `uda.mp3`, `uni.mp3`, `adiak.mp3`, `bundo_kanduang.mp3`, `waang.mp3`, `surau.mp3`, `rumah_gadang.mp3` — dan idealnya seluruh 30 istilah pada tabel di atas.)*

---

## 4. Cara Validasi Otomatis
Jalankan script validator dari root repositori setelah menyimpan file `.mp3` ke `assets_studio/audio/`:

```powershell
py assets_studio/audio/validate_audio_assets.py
```

Script akan mengecek seluruh 30 `audio_key` dari `datasets/kamus_mini_30_istilah.json`, mendeteksi typo nama file, file kosong (`0 byte`), dan menghitung progres kelengkapan aset audio & visual *Angku Pareso*.


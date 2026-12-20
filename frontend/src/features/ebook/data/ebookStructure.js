// Struktur navigasi resmi E-Book PARESO v3.0 (Cover -> TOC / Daftar Gambar / Daftar Tabel -> Bab 1-4 -> Penutup)

export const EBOOK_TOC = [
  {
    id: "bab_1",
    nomor: "Bab 1",
    judul: "Asal Usul Minangkabau & Peta 4 Kota",
    subjudul: "Kisah Rumah Gadang, cerita 'Manang Kabau', dan menjelajahi 4 daerah di Sumatera Barat.",
    targetPage: "bab_1",
    badge: "Cerita & Peta",
    tone: "pine",
  },
  {
    id: "bab_2",
    nomor: "Bab 2",
    judul: "Berbicara Sopan Sesuai Lawan Bicara",
    subjudul: "Belajar menyapa guru, orang tua, adik, dan teman dengan ramah sesuai Kato Nan Ampek.",
    targetPage: "bab_2",
    badge: "Latihan Tutur",
    tone: "gold",
  },
  {
    id: "bab_3",
    nomor: "Bab 3",
    judul: "12 Aturan Sikap Baik Anak Minang",
    subjudul: "Membedakan sikap sopan dan hal yang sebaiknya dihindari lewat cerita bergambar serta kuis.",
    targetPage: "bab_3",
    badge: "Cerita & Kuis",
    tone: "crimson",
  },
  {
    id: "bab_4",
    nomor: "Bab 4",
    judul: "Musik Talempong, Tari & Penghargaan",
    subjudul: "Bermain musik Talempong, berlatih Tari Indang, dan mengumpulkan lencana sahabat budaya.",
    targetPage: "bab_4",
    badge: "Musik & Lencana",
    tone: "sage",
  },
];

export const EBOOK_FIGURES = [
  {
    id: "fig_angku",
    kode: "Gambar 1.1",
    judul: "Pemandu Karakter Angku Pareso (7 Ekspresi Adat)",
    lokasi: "Seluruh Halaman (Panggung 2.5D)",
    targetPage: "toc",
    deskripsi:
      "Karakter pemandu ramah anak SD yang ekspresinya berubah otomatis saat menyapa, mendengar suara, berpikir, dan merayakan pencapaian.",
    explainKey: "abs_sbk",
  },
  {
    id: "fig_peta_sumbar",
    kode: "Gambar 1.2",
    judul: "Peta Dinamis 4 Daerah Inti & Rantau Minangkabau",
    lokasi: "Bab 1 • Peta Interaktif",
    targetPage: "bab_1",
    regionId: "bukittinggi",
    deskripsi:
      "Peta interaktif Sumatera Barat yang menghubungkan Kota Padang, Pariaman, Bukittinggi (Luhak Agam), dan Payakumbuh (Luhak Limo Puluah Koto).",
    explainKey: "luhak",
  },
  {
    id: "fig_tambo",
    kode: "Gambar 1.3",
    judul: "Jejak Sejarah Tambo, Prasasti Kedukan Bukit & Menhir Mahat",
    lokasi: "Bab 1 • Lini Masa Sejarah",
    targetPage: "bab_1",
    regionId: "payakumbuh",
    deskripsi:
      "Alur waktu interaktif dari kedatangan rute sungai hingga kisah diplomasi damai Manang Kabau.",
    explainKey: "tambo",
  },
  {
    id: "fig_kato",
    kode: "Gambar 2.1",
    judul: "Diagram Lawan Bicara Kato Nan Ampek & Adab Bajalan",
    lokasi: "Bab 2 • Lab Tutur AI",
    targetPage: "bab_2",
    deskripsi:
      "Panduan visual kapan memakai Kato Mandaki (Mamak/Guru), Kato Malereng (Urang Sumando), Kato Manurun (Adik), dan Kato Mandata (Teman).",
    explainKey: "kato_mandaki",
  },
  {
    id: "fig_sumbang",
    kode: "Gambar 3.1",
    judul: "Cerita Bergambar Adab Kurenah & Sumbang Duo Baleh",
    lokasi: "Bab 3 • Cerita & Quiz",
    targetPage: "bab_3",
    deskripsi:
      "Ilustrasi alur sikap sopan di rumah dan sekolah yang tetap berjalan lengkap meski koneksi internet dimatikan.",
    explainKey: "sumbang_duo_baleh",
  },
  {
    id: "fig_talempong",
    kode: "Gambar 4.1",
    judul: "Talempong Pacik Interaktif & Tari Indang Surau",
    lokasi: "Bab 4 • Studio Musik & Seni",
    targetPage: "bab_4",
    deskripsi:
      "Alat musik tradisional perunggu Minangkabau yang bisa dibunyikan langsung di layar serta gerakan kompak Tari Dindin Badindin.",
    explainKey: "tari_indang",
  },
];

export const KATO_LIVE_TABLE_ROWS = [
  {
    kato: "Kato Mandaki",
    lawan: "Mamak, Guru, Amak, Apak, Datuak",
    ciri: "Kata ganti 'Ambo', sapaan hormat ('Mak / Buk'), nada lembut penuh permohonan.",
    contoh: "Assalamualaikum Mak, buliah ambo batanyo sabanta?",
    audioKey: "kato_mandaki.mp3",
    explain:
      "Kato Mandaki dipakai dari yang lebih muda kepada yang lebih tua atau guru. Hindari kata kasar seperti 'waang' atau nada memerintah.",
  },
  {
    kato: "Kato Malereng",
    lawan: "Urang Sumando, Bundo Kanduang, Ninik Mamak",
    ciri: "Bahasa kias, lembut, penuh tenggang rasa agar tidak menyinggung kehormatan.",
    contoh: "Maaf Uda Sumando, kok ado wakatu lapang, elok kito basamo-samo manyusun tampek.",
    audioKey: "kato_malereng.mp3",
    explain:
      "Kato Malereng mengajarkan empati tinggi kepada kerabat yang disegani seperti Urang Sumando dengan kalimat halus tidak langsung memerintah.",
  },
  {
    kato: "Kato Manurun",
    lawan: "Adiak, Anak Kecil",
    ciri: "Membimbing dengan kasih sayang, sabar, dan memberi teladan yang baik.",
    contoh: "Ndak baa do Diak, mari Uda bantu merapikan bukunya pelan-pelan.",
    audio_key: "kato_manurun.mp3",
    audioKey: "kato_manurun.mp3",
    explain:
      "Kato Manurun membimbing adik atau yang lebih muda dengan hangat dan penuh kasih, bukan membentak.",
  },
  {
    kato: "Kato Mandata",
    lawan: "Kawan Sabayo (Teman Sebaya)",
    ciri: "Akrab memakai 'Sanak' atau 'Awak', tetap jujur, sportif, dan saling menghormati.",
    contoh: "Sanak, awak baco carito Luhak Nan Tigo basamo-samo yuk!",
    audioKey: "kato_mandata.mp3",
    explain:
      "Walau berbicara dengan teman sebaya, Kato Mandata tetap menjaga sopan santun tanpa ejekan dan kata kasar.",
  },
];

export const PAGE_NAV_ITEMS = [
  { id: "toc", label: "Daftar Isi" },
  { id: "images", label: "Daftar Gambar" },
  { id: "tables", label: "Daftar Tabel" },
  { id: "bab_1", label: "Bab 1 · Peta & Sejarah" },
  { id: "bab_2", label: "Bab 2 · Adab & AI Tutur" },
  { id: "bab_3", label: "Bab 3 · Sumbang & Kuis" },
  { id: "bab_4", label: "Bab 4 · Seni & Rapor" },
  { id: "closing", label: "Penutup Buku" },
];


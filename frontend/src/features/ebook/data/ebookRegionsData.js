/**
 * Data Peta Dinamis 4 Daerah Minangkabau + Tabel Hidup Kato Nan Ampek + Daftar Gambar/Tabel.
 * Menjadi pelengkap interaktif untuk Bab 1–4 E-Book PKBAM PARESO.
 */

export const MINANG_MAP_REGIONS = [
  {
    id: "padang",
    nama: "Kota Padang",
    julukan: "Kota Bingkuang & Pesisir Rantau",
    koordinat: { x: 24, y: 66 },
    warna: "#7A1C1C",
    sejarah:
      "Kota Padang berkembang sebagai pelabuhan niaga penting di wilayah Rantau Barat Minangkabau sejak abad ke-16 hingga menjadi ibu kota Sumatera Barat.",
    budaya:
      "Budaya pesisir yang terbuka, ramah, dan menjunjung musyawarah serta sopan santun bertutur di sekolah dan keluarga.",
    tradisi:
      "Serak Gulo (tradisi syukur warga pesisir) dan tradisi makan bajamba saat menyambut tamu atau acara nagari.",
    adat: "Adat Basandi Syarak, Syarak Basandi Kitabullah (ABS-SBK) yang menjaga etika pergaulan di kota pelabuhan.",
    senjata: "Karih (keris Minang) yang dipakai penghulu dalam pakaian adat sebagai lambang kehormatan, bukan untuk melukai.",
    makanan_oleh_oleh: ["Randang Daging", "Balado Ikan", "Keripik Balado", "Es Tebak"],
    lagu: {
      judul: "Padang Kota Tercinta",
      lirik_singkat: "Pantai Air Manis ombak berdebur, ramah masyarakatnya menjaga tutur.",
    },
    bangunan_ikonik: {
      nama: "Jembatan Siti Nurbaya & Museum Adityawarman",
      deskripsi:
        "Museum Adityawarman berbentuk Rumah Gadang megah yang menyimpan sejarah dan benda adat Minangkabau.",
    },
    storytelling_angku:
      "Salamaik datang di Kota Padang, Nak! Dari Pantai Air Manis sampai Museum Adityawarman nan bagonjong megah, urang Padang terkenal ramah manyapo tamu jo kato santun.",
    mini_quiz: {
      pertanyaan: "Apa nama museum berbentuk Rumah Gadang megah di Kota Padang?",
      pilihan: ["Museum Adityawarman", "Jam Gadang", "Istano Basa"],
      jawaban_benar: "Museum Adityawarman",
      penjelasan_angku:
        "Rancak bana! Museum Adityawarman menyimpan banyak peninggalan sejarah dan adat Minangkabau.",
    },
  },
  {
    id: "pariaman",
    nama: "Pariaman",
    julukan: "Kota Tabuik & Rantau Pasisia",
    koordinat: { x: 20, y: 40 },
    warna: "#B45309",
    sejarah:
      "Pariaman merupakan gerbang perdagangan maritim kuno di pesisir barat Sumatera yang mempertemukan pedagang Minang dari darat dan pelaut Nusantara.",
    budaya:
      "Masyarakat pesisir yang gemar bergotong royong membuat kerajinan kayu serta menjaga tradisi kesenian maritim.",
    tradisi:
      "Hoyak Tabuik — perayaan budaya tahunan masyarakat Pariaman yang menampilkan kerja sama seluruh warga mengarak menara hias penuh warna.",
    adat: "Tradisi Bajapuik dalam adat pernikahan serta penghormatan tinggi kepada ninik mamak dan ulama.",
    senjata: "Sumpitan & Ruduih, pusaka tradisional pesisir yang kini menjadi koleksi budaya dan pertunjukan silat.",
    makanan_oleh_oleh: ["Sala Lauak", "Gulai Kepala Ikan", "Nasi Sek"],
    lagu: {
      judul: "Tak Tontong",
      lirik_singkat: "Gandang tasa bertalu riang, anak nagari kompak bergotong royong.",
    },
    bangunan_ikonik: {
      nama: "Pantai Gandoriah & Tugu Tabuik",
      deskripsi:
        "Kawasan tepi pantai tempat masyarakat dan anak-anak berkumpul menyaksikan festival budaya Hoyak Tabuik.",
    },
    storytelling_angku:
      "Wah, kito sampai di Pariaman, Nak! Di tepi Pantai Gandoriah ado tradisi Hoyak Tabuik jo makanan gurih banamo Sala Lauak. Hebatnyo, warga bikin Tabuik basamo-samo penuh gotong royong!",
    mini_quiz: {
      pertanyaan: "Apa nama jajanan gorengan ikan yang paling terkenal dari Pariaman?",
      pilihan: ["Sala Lauak", "Nasi Kapau", "Bika Ambon"],
      jawaban_benar: "Sala Lauak",
      penjelasan_angku:
        "Batua, Nak! Sala Lauak berbentuk bulat keemasan dan dibuat dari tepung beras serta ikan yang gurih.",
    },
  },
  {
    id: "bukittinggi",
    nama: "Bukittinggi",
    julukan: "Kota Jam Gadang & Luhak Agam",
    koordinat: { x: 48, y: 34 },
    warna: "#7A1C1C",
    sejarah:
      "Berada di jantung Luhak Agam yang sejuk di dataran tinggi Darek. Kota ini pernah menjadi ibu kota sementara Indonesia (PDRI) dan tempat lahir tokoh bangsa seperti Bung Hatta.",
    budaya:
      "Kehidupan intelektual, kesenian randai, silat, serta tata krama berbicara halus sesuai buku PKBAM SD Bukittinggi.",
    tradisi:
      "Makan Bajamba bersama di balai adat serta pertunjukan Tambua Tansa menyambut hari besar.",
    adat: "Luhak Agam terkenal dengan semboyan 'Alam Takambang Jadi Guru' dan kehalusan tutur Kato Mandaki serta Kato Malereng.",
    senjata: "Kurambik (kerambit), senjata beladiri silek Minang berukuran kecil yang hanya dipakai untuk mempertahankan diri.",
    makanan_oleh_oleh: ["Nasi Kapau", "Karupuak Sanjai", "Bika Talago"],
    lagu: {
      judul: "Kampuang Nan Jauah di Mato",
      lirik_singkat: "Kampuang nan jauh di mato, gunuang sansai bakuliliang (Gunung Merapi & Singgalang).",
    },
    bangunan_ikonik: {
      nama: "Jam Gadang & Ngarai Sianok",
      deskripsi:
        "Menara jam bersejarah setinggi 26 meter dengan atap gonjong Rumah Gadang di pusat kota yang menghadap lembah hijau Ngarai Sianok.",
    },
    storytelling_angku:
      "Salamaik datang di Kota Wisata Bukittinggi, Nak! Liat menara Jam Gadang nan beratap gonjong itu—di kota sejuk ko jugo lahir buku PKBAM SD yang sedang awak baco hari ko!",
    mini_quiz: {
      pertanyaan: "Berbentuk apakah atap puncak menara Jam Gadang di Bukittinggi?",
      pilihan: ["Gonjong Rumah Gadang", "Kubah Bawang", "Limas Jawa"],
      jawaban_benar: "Gonjong Rumah Gadang",
      penjelasan_angku:
        "Elok bana! Atap gonjong Rumah Gadang melambangkan kebanggaan budaya Minangkabau.",
    },
  },
  {
    id: "payakumbuh",
    nama: "Payakumbuh",
    julukan: "Luhak Limo Puluah Koto & Lembah Harau",
    koordinat: { x: 74, y: 38 },
    warna: "#1D7B51",
    sejarah:
      "Wilayah timur dari Luhak Nan Tigo (Luhak Limo Puluah Koto) yang menyimpan peninggalan batu megalitik kuno di Nagari Mahat sekaligus sentra ekonomi pertanian Minangkabau.",
    budaya:
      "Masyarakatnya rukun, lembut tutur bahasanya, tekun bertani dan memasak kuliner tradisional Minang.",
    tradisi:
      "Pacu Itiak (lomba itik terbang tradisional yang unik) dan Alek Nagari memanen hasil bumi bersama.",
    adat: "Luhak Limo Puluah Koto dikenal dengan pepatah ketenangan, kekompakan kaum, dan keramahan menerima tamu.",
    senjata: "Piarit & Tuai (alat tradisi adat dan pertanian), serta pusaka keris penghulu.",
    makanan_oleh_oleh: ["Batiah", "Galamai", "Randang Tumbuk / Telur"],
    lagu: {
      judul: "Barek Samo Dipikua",
      lirik_singkat: "Lembah Harau tebing menjulang, warga bersatu menjaga alam.",
    },
    bangunan_ikonik: {
      nama: "Lembah Harau & Jembatan Kelok Sembilan",
      deskripsi:
        "Tebing batu granit raksasa yang asri di Lembah Harau serta jembatan layang indah Kelok Sembilan di perbatasan Luhak Limo Puluah.",
    },
    storytelling_angku:
      "Ayo jalan-jalan ka Payakumbuh jo Luhak Limo Puluah Koto, Nak! Di siko ado tebing tinggi Lembah Harau, jembatan Kelok Sambilan, jo jajanan manis banamo Galamai.",
    mini_quiz: {
      pertanyaan: "Tradisi lomba hewan unik yang hanya ada di Payakumbuh dan Lima Puluh Kota adalah...",
      pilihan: ["Pacu Itiak", "Hoyak Tabuik", "Lomba Perahu Naga"],
      jawaban_benar: "Pacu Itiak",
      penjelasan_angku:
        "Batua bana! Pacu Itiak adalah tradisi unik anak nagari melatih itik terbang menuju garis finis.",
    },
  },
];

export const KATO_LIVE_TABLE = [
  {
    id: "kato_mandaki",
    nama: "Kato Mandaki",
    untuk_siapa: "Orang lebih tua (Amak, Apak, Mamak, Guru, Niniak)",
    ciri_tutur: "Suara lembut, pakai 'Ambo' & panggilan hormat ('Mak', 'Bu'), tidak memerintah.",
    contoh_minang: "Tumpang lalu Mak, ambo izin pai mangaji ka surau.",
    contoh_indonesia: "Permisi Paman, saya izin pergi mengaji ke surau.",
    audio_key: "kato_mandaki.mp3",
  },
  {
    id: "kato_manurun",
    nama: "Kato Manurun",
    untuk_siapa: "Adik atau anak yang lebih kecil (Adiak, Kamanakan)",
    ciri_tutur: "Nada menyayangi, membimbing sabar, tidak membentak atau mengejek.",
    contoh_minang: "Ndak baa do Diak, hati-hati yo, mari kito lap basamo.",
    contoh_indonesia: "Tidak apa-apa Dik, hati-hati ya, mari kita bersihkan bersama.",
    audio_key: "kato_manurun.mp3",
  },
  {
    id: "kato_mandata",
    nama: "Kato Mandata",
    untuk_siapa: "Teman sebaya (Kawan Sabayo, Sanak)",
    ciri_tutur: "Akrab namun tetap sopan, pakai 'Awak'/'Sanak', hindari kata kasar 'waang'.",
    contoh_minang: "Sanak, awak baco carito Luhak Nan Tigo basamo-samo yuk!",
    contoh_indonesia: "Teman, kita baca cerita Luhak Nan Tigo bersama-sama yuk!",
    audio_key: "kato_mandata.mp3",
  },
  {
    id: "kato_malereng",
    nama: "Kato Malereng",
    untuk_siapa: "Orang disegani / hubungan kerabat khusus (Urang Sumando, Bundo Kanduang, Datuak)",
    ciri_tutur: "Halus berkias, tidak menyinggung, mengajak dengan sopan dan penuh tenggang rasa.",
    contoh_minang: "Maaf Uda Sumando, kok ado wakatu lapang, elok kito manyusun tampek acara.",
    contoh_indonesia: "Maaf Uda Sumando, jika ada waktu luang, mari kita menata tempat acara.",
    audio_key: "kato_malereng.mp3",
  },
];

export const EBOOK_FIGURES = [
  {
    id: "fig-1",
    nomor: "Gambar 1.1",
    judul: "Peta Interaktif 4 Daerah Ranah Minang (Darek & Rantau)",
    bab: "Bab 1 · Halaman 3",
    targetStep: { kind: "chapter", chapterId: "bab_1", pageIndex: 2 },
    deskripsi: "Peta interaktif Padang, Pariaman, Bukittinggi, dan Payakumbuh beserta ikon budaya.",
  },
  {
    id: "fig-2",
    nomor: "Gambar 1.2",
    judul: "Ilustrasi Luhak Nan Tigo & Kisah Damai Manang Kabau",
    bab: "Bab 1 · Halaman 1–2",
    targetStep: { kind: "chapter", chapterId: "bab_1", pageIndex: 0 },
    deskripsi: "Visual perjalanan nenek moyang dari Darek menuju Rantau Nan Duo.",
  },
  {
    id: "fig-3",
    nomor: "Gambar 2.1",
    judul: "7 Ekspresi Pendamping Angku Pareso",
    bab: "Bab 2 · Lab Tutur AI",
    targetStep: { kind: "chapter", chapterId: "bab_2", pageIndex: 3 },
    deskripsi: "Pose menyapa, mendengar, berpikir, berbicara, senang, petunjuk, dan merayakan.",
  },
  {
    id: "fig-4",
    nomor: "Gambar 4.1",
    judul: "Formasi Duduk Kompak Tari Indang (Dindin Badindin)",
    bab: "Bab 4 · Halaman 3",
    targetStep: { kind: "chapter", chapterId: "bab_4", pageIndex: 2 },
    deskripsi: "Pemutar video edukasi Tari Indang & panduan gerakan kompak tanpa internet.",
  },
];

export const EBOOK_TABLES = [
  {
    id: "tbl-1",
    nomor: "Tabel 1.1",
    judul: "Matriks Budaya 4 Daerah Terkenal Minangkabau",
    bab: "Bab 1 · Halaman 3",
    targetStep: { kind: "chapter", chapterId: "bab_1", pageIndex: 2 },
    ringkasan: "Perbandingan makanan, bangunan ikonik, senjata, tradisi, dan lagu 4 kota.",
  },
  {
    id: "tbl-2",
    nomor: "Tabel 2.1",
    judul: "Tabel Hidup Kato Nan Ampek (4 Tingkatan Adab Tutur)",
    bab: "Bab 2 · Lab Interaktif",
    targetStep: { kind: "chapter", chapterId: "bab_2", pageIndex: 3 },
    ringkasan: "Klik setiap baris untuk mendengar suara Angku Pareso dan contoh kalimatnya.",
  },
  {
    id: "tbl-3",
    nomor: "Tabel 3.1",
    judul: "Kamus Mini 30 Istilah Adat & Tutur Minangkabau",
    bab: "Bab 2 · Kamus Suara",
    targetStep: { kind: "dictionary" },
    ringkasan: "30 kosakata Minang–Indonesia lengkap dengan pelafalan dan pemutar suara.",
  },
  {
    id: "tbl-4",
    nomor: "Tabel 4.1",
    judul: "Ringkasan Sumbang Duo Baleh & Skor Kuis Anak",
    bab: "Bab 3 · Game Quiz",
    targetStep: { kind: "chapter", chapterId: "bab_3", pageIndex: 2 },
    ringkasan: "12 tata krama adab pergaulan Minangkabau dalam bentuk permainan interaktif.",
  },
];

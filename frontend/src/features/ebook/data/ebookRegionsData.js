// Terverifikasi dari dokumen PDF Asal-Usul Minangkabau, Buku PKBAM SD Revisi 2023 (buku_pkbam_interaktif.json),
// serta 07_BLUEPRINT_EBOOK_AI_PARESO.md (4 Daerah: Padang, Pariaman, Bukittinggi, Payakumbuh).

export const EBOOK_REGIONS_4 = [
  {
    id: "padang",
    nama: "Kota Padang",
    julukan: "Kota Bingkuang & Pintu Gerbang Rantau Pesisir",
    koordinat_peta: { x: 26, y: 74 },
    tema_warna: "#14453D",
    sejarah:
      "Kota Padang berkembang sebagai bandar niaga utama di kawasan Rantau di Mudiak (pesisir barat Minangkabau). Masyarakat pesisir memadukan tradisi adat Minangkabau dengan keterbukaan pelabuhan sejak masa kesultanan hingga era modern.",
    budaya:
      "Budaya masyarakat Padang akrab dengan kebersamaan pantai, musyawarah nagari perkotaan, dan tata krama tutur yang lembut namun lugas.",
    tradisi:
      "Serak Gulo dan tradisi Makan Bajamba saat perayaan besar keagamaan serta alek nagari.",
    adat:
      "Menjunjung tinggi Perwali Padang No. 6 Tahun 2024 tentang Mulok Keminangkabauan serta sopan santun Kato Mandaki kepada guru dan orang tua.",
    senjata: "Karih (Keris Pusaka Minang) dan Ruduih",
    makanan_oleh_oleh: ["Randang Padang", "Sate Padang", "Karupuak Balado", "Lamang Tapai"],
    lagu: {
      judul: "Dayuang Palinggam",
      lirik_singkat: "Dayuang sampan ka pulau, hati sanang basamo kawan di tapian laut...",
    },
    bangunan_ikonik: {
      nama: "Museum Adityawarman & Jembatan Siti Nurbaya",
      deskripsi:
        "Museum Adityawarman berbentuk Rumah Gadang Baganjong menyimpan benda sejarah Minangkabau dan Mentawai di jantung Kota Padang.",
    },
    storytelling_angku:
      "Dari pesisir pantai barat Padang ko, kito caliak baa urang Minang manjago sopan santun jo keterbukaan di kota palabuahan.",
    mini_quiz: {
      pertanyaan:
        "Museum di Kota Padang yang bangunannya berbentuk Rumah Gadang Baganjong adalah?",
      pilihan: ["Museum Adityawarman", "Jam Gadang", "Istano Basa Pagaruyung"],
      jawaban_benar: "Museum Adityawarman",
      penjelasan_angku:
        "Rancak bana! Museum Adityawarman menjadi pusat pelestarian sejarah Minangkabau di Kota Padang.",
    },
  },
  {
    id: "pariaman",
    nama: "Pariaman & Padang Pariaman",
    julukan: "Kota Tabuik & Rantau Pesisir Barat",
    koordinat_peta: { x: 20, y: 54 },
    tema_warna: "#8B2621",
    sejarah:
      "Dalam catatan Tambo dan Hikayat Raja-raja Pasai, kawasan pesisir Periaman (Pariaman) merupakan gerbang maritim penting di barat Minangkabau dan dikenal erat dalam perjalanan budaya pesisir Sumatera Barat.",
    budaya:
      "Masyarakat Pariaman kuat memegang tradisi surau, gotong royong nelayan, serta kesenian gandang tasa yang semarak.",
    tradisi:
      "Hoyak Tabuik — perhelatan budaya tahunan setiap 1–10 Muharram yang ditutup dengan pelarungan Tabuik ke laut sambil diiringi tabuhan Gandang Tasa.",
    adat:
      "Kuatnya rasa basamo di kampuang jo rantau serta tradisi basapa dan pengajian surau di Ulakan.",
    senjata: "Piarik dan Tombak Pesisir",
    makanan_oleh_oleh: ["Sala Lauak", "Nasi Sek (Seratus)", "Gulai Kapalo Ikan", "Kipang Kacang"],
    lagu: {
      judul: "Oi Kampuang Pariaman / Gandang Tasa",
      lirik_singkat: "Riak galombang di pantai Pariaman, tabuh gandang basahut-sahutan...",
    },
    bangunan_ikonik: {
      nama: "Pantai Gandoriah & Tugu Tabuik",
      deskripsi:
        "Pantai bersejarah tempat puncak tradisi budaya Hoyak Tabuik dengan panorama gugusan pulau kecil yang indah.",
    },
    storytelling_angku:
      "Iko Kota Pariaman, Nak! Di tapian lauik ko terkenal tradisi Hoyak Tabuik jo tabuhan Gandang Tasa sarato makanan khas Sala Lauak nan renyah.",
    mini_quiz: {
      pertanyaan: "Tradisi budaya tahunan terkenal yang diiringi tabuhan Gandang Tasa di Pariaman adalah?",
      pilihan: ["Hoyak Tabuik", "Pacu Jawi", "Tari Piring Lampu"],
      jawaban_benar: "Hoyak Tabuik",
      penjelasan_angku:
        "Batua! Hoyak Tabuik adolah warisan budaya pesisir Pariaman nan manunjuakan kekompakan warga.",
    },
  },
  {
    id: "bukittinggi",
    nama: "Kota Bukittinggi",
    julukan: "Kota Jam Gadang & Kota Perjuangan (Darek Luhak Agam)",
    koordinat_peta: { x: 47, y: 38 },
    tema_warna: "#C48F28",
    sejarah:
      "Terletak di dataran tinggi Darek (Luhak Agam), Bukittinggi pernah menjadi pusat pemerintahan darurat Republik Indonesia (PDRI 1948) dan kota kelahiran tokoh proklamator Bung Hatta.",
    budaya:
      "Masyarakatnya menghormati adat salingka nagari di Luhak Agam, ramah menyambut tamu, dan cermat berdagang di Pasar Ateh.",
    tradisi:
      "Tari Silek Agam, musik Saluang jo Bansi, serta Makan Bajamba di Kurai Limo Jorong.",
    adat:
      "Menerapkan pendidikan karakter PKBAM (Pendidikan Karakter Budaya Alam Minangkabau) di sekolah dasar dengan prinsip Kato Nan Ampek.",
    senjata: "Kurambik (Kerambit) dan Sewah Minang",
    makanan_oleh_oleh: ["Nasi Kapau", "Karupuak Sanjai Balado", "Bika Talago", "Karak Kaliang"],
    lagu: {
      judul: "Kampuang Nan Jauah Di Mato",
      lirik_singkat:
        "Kampuang nan jauh di mato, gunuang sansai bakuliliang, nan suko bagotong-royong...",
    },
    bangunan_ikonik: {
      nama: "Jam Gadang & Ngarai Sianok",
      deskripsi:
        "Menara jam bersejarah dibangun tahun 1926 beratap gonjong yang menghadap gagahnya Gunung Singgalang dan Marapi.",
    },
    storytelling_angku:
      "Bukittinggi di dataran tinggi sajuak ko manyimpan jejak sejarah Jam Gadang, jasa Bung Hatta, jo keindahan Ngarai Sianok.",
    mini_quiz: {
      pertanyaan:
        "Apa nama menara jam bersejarah beratap gonjong di tengah Kota Bukittinggi?",
      pilihan: ["Jam Gadang", "Tugu Pahlawan", "Menara Siger"],
      jawaban_benar: "Jam Gadang",
      penjelasan_angku:
        "Hebat! Jam Gadang dibangun tahun 1926 dan beratap gonjong sebagai identitas adat Minangkabau.",
    },
  },
  {
    id: "payakumbuh",
    nama: "Payakumbuh & Lima Puluh Kota",
    julukan: "Luhak Nan Bungsu & Kota Randang",
    koordinat_peta: { x: 69, y: 31 },
    tema_warna: "#1D7B51",
    sejarah:
      "Kawasan Lima Puluh Kota dan Payakumbuh adalah Luhak Nan Bungsu dalam Tambo. Bukti arkeologis di Nagari Mahat (Suliki Gunung Mas) menemukan peninggalan megalitikum menhir berusia ribuan tahun di sepanjang aliran sungai menuju pesisir timur.",
    budaya:
      "Terkenal dalam pepatah Tambo 'Buminya sejuk, airnya jernih, ikannya jinak' yang mencerminkan kerukunan, ketenangan, dan kegemaran bergotong royong.",
    tradisi:
      "Pacu Itiak (lomba itik terbang khas Payakumbuh), tradisi batagak pangulu, dan mengolah aneka randang kampung.",
    adat:
      "Menjaga musyawarah mufakat ('Bulek aia dek pambuluah, bulek kato dek mufakaik') dan penghormatan pada jejak sejarah nenek moyang di Mahat.",
    senjata: "Ladiang dan Keris Nagari",
    makanan_oleh_oleh: ["Randang Telur", "Galamai", "Batiah", "Martabak Kubang"],
    lagu: {
      judul: "Bareh Solok & Kelok Sembilan",
      lirik_singkat: "Lembah Harau tabiangnyo tinggi, aia tajun janiah mananangkan hati...",
    },
    bangunan_ikonik: {
      nama: "Lembah Harau & Jembatan Layang Kelok Sembilan",
      deskripsi:
        "Lembah diapit tebing batu raksasa yang asri dan situs cagar budaya Menhir Mahat dari masa prasejarah.",
    },
    storytelling_angku:
      "Iko Payakumbuh jo Lima Puluh Kota, Nak! Di Nagari Mahat ado batu menhir kuno bukti niniak muyang kito lahia di Luhak Nan Bungsu nan janiah aianyo.",
    mini_quiz: {
      pertanyaan:
        "Permainan tradisi unik khas Payakumbuh yang terkenal dan penuh keceriaan adalah?",
      pilihan: ["Pacu Itiak", "Karapan Sapi", "Lompat Batu"],
      jawaban_benar: "Pacu Itiak",
      penjelasan_angku:
        "Batua bana! Pacu Itiak adolah tradisi unik Payakumbuh nan maajak warga bakumpua jo basorak rami!",
    },
  },
];

// Ringkasan Sejarah Terkurasi dari PDF 356591093-Asal-Usul-Minangkabau.pdf
export const ASAL_USUL_TIMELINE = [
  {
    id: "kedatangan",
    era: "2.500–2.000 Tahun Lalu & Megalitikum",
    judul: "Rute Sungai & Menhir Nagari Mahat",
    ringkas:
      "Nenek moyang Melayu Muda berlayar menyusuri Sungai Kampar, Siak, dan Inderagiri hingga menetap di dataran tinggi Darek (Lima Puluh Kota, Agam, Tanah Datar). Peninggalan menhir di Nagari Mahat membuktikan peradaban tua tersebut.",
  },
  {
    id: "luhak_rantau",
    era: "Luhak Nan Tigo & Rantau Nan Duo",
    judul: "Wilayah Inti (Darek) dan Daerah Pintu Gerbang (Rantau)",
    ringkas:
      "Konfederasi Luhak Nan Tigo terdiri atas Tanah Datar (Luhak Nan Tuo), Agam (Luhak Nan Tangah), dan Lima Puluh Kota (Luhak Nan Bungsu), sedangkan wilayah perluasan perdagangan disebut Rantau di Hilia (timur) dan Rantau di Mudiak (barat: Tiku, Pariaman, Padang, Painan).",
  },
  {
    id: "manang_kabau",
    era: "Tambo & Prasasti Sejarah",
    judul: "Asal Nama 'Minangkabau' (682 M – 1405 M)",
    ringkas:
      "Menurut Tambo, nama Minangkabau berasal dari ucapan 'Manang Kabau' saat adu kerbau cerdik menghindari peperangan. Catatan sejarah juga menyebut 'Minānga' di Prasasti Kedukan Bukit (682 M), 'Minangkabwa' di Nagarakretagama (1365), dan 'Mi-nang-ge-bu' dalam Tawarikh Ming (1405).",
  },
];

// Materi Terkurasi dari buku_pkbam_interaktif.json (PKBAM SD Revisi 2023 Kota Bukittinggi)
export const PKBAM_CHAPTERS = [
  {
    id: "bab_1",
    nomor: 1,
    judul: "Asal Usul Minangkabau",
    subjudul: "Cerita Sejarah, Tambo, & Peta 4 Daerah",
    sumber: "PDF Asal Usul Minangkabau & Buku PKBAM 2023",
    ekspresi_awal: "idle",
  },
  {
    id: "bab_2",
    nomor: 2,
    judul: "Adab Diri & Kato Nan Ampek",
    subjudul: "Adab Batanyo, Bapakaian, Bajalan + Lab AI PARESO",
    sumber: "PKBAM SD Revisi 2023 (Materi 1, 2, 4) + Kato Nan Ampek",
    ekspresi_awal: "confused",
    materi_pkbam: [
      {
        kode: "Materi 1",
        judul: "Adab Batanyo jo Manjawek",
        teks_minang:
          "Kok batanyo ka urang tuo atau guru, gunoan suaro nan lambuik jo kato 'Ambo' atau 'Maaf'. Jan batanyo untuak manyingguang parasaan urang lain.",
        teks_indonesia:
          "Saat bertanya atau menjawab, gunakan suara yang lembut dan sopan. Hindari pertanyaan yang menyinggung dan jawablah dengan tepat serta jujur.",
        aturan_inti: [
          "Bertanya dengan bahasa sopan dan tidak bermaksud menguji orang lain.",
          "Menghindari pertanyaan yang dapat menyinggung perasaan.",
          "Menjawab pertanyaan dengan santun, tepat, dan seperlunya.",
        ],
        pepatah: {
          minang: "Nan elok samo dipakai, nan buruak samo dibuang.",
          makna: "Kebiasaan baik bersama diamalkan, sedangkan kebiasaan buruk ditinggalkan.",
        },
        audio_key: "kato_mandaki.mp3",
      },
      {
        kode: "Materi 2",
        judul: "Adab Bapakaian",
        teks_minang:
          "Pakaian manunjuakan budi jo kasopanan anak Minang. Bapakaianlah nan barasiah, rapi, indak ketat, sasuai tampek ka sakolah atau ka surau.",
        teks_indonesia:
          "Berpakaian bersih, rapi, tidak ketat, dan menutup aurat menjaga kehormatan diri (selaras Sumbang Pakai) sesuai tempatnya tanpa sifat sombong.",
        aturan_inti: [
          "Menutup aurat, bersih, rapi, dan sesuai umur.",
          "Tidak ketat dan tidak dipakai untuk berbangga/sombong.",
          "Sesuai tempat (sekolah, surau, maupun di rumah).",
        ],
        pepatah: {
          minang: "Adaik dipakai baru, jikok kain dipakai usang.",
          makna: "Kain lama-lama usang, tetapi adat sopan santun terus bernilai sepanjang masa.",
        },
        audio_key: "surau.mp3",
      },
      {
        kode: "Materi 4",
        judul: "Adab Bajalan",
        teks_minang:
          "Kalau bajalan di sabalah kida jo langkah nan tanang. Kok nio malampaui urang nan labiah tuo, ucapkanlah 'Tumpang lalu, Mak' sambia agak manunduak.",
        teks_indonesia:
          "Berjalanlah di sebelah kiri dengan tenang, tidak makan/minum sambil berjalan atau menutupi jalan, dan ucapkan 'Tumpang lalu' bila melewati orang yang lebih tua.",
        aturan_inti: [
          "Berjalan di sebelah kiri dengan langkah tenang.",
          "Ucapkan 'Tumpang lalu' bila melewati orang tua/guru.",
          "Tidak bercanda berlebihan atau menutupi jalan umum.",
        ],
        pepatah: {
          minang: "Bajalan paliharo kaki, bakato paliharo lidah.",
          makna: "Hati-hati melangkah di jalan dan menjaga ucapan agar tidak menyakiti.",
        },
        audio_key: "tumpang_lalu.mp3",
      },
    ],
  },
  {
    id: "bab_3",
    nomor: 3,
    judul: "Sumbang Duo Baleh & Adab Sosial",
    subjudul: "Adab Kurenah, Bagaua, Video Cerita & Game Kuis",
    sumber: "PKBAM SD Revisi 2023 (Materi 3 & 5) + Sumbang Duo Baleh",
    ekspresi_awal: "happy",
    materi_pkbam: [
      {
        kode: "Materi 3",
        judul: "Adab Kurenah (Perilaku Sehari-hari)",
        teks_minang:
          "Kurenah artinyo tingkah laku kito sahari-hari. Anak nan elok laku bapamitan ka urang tuo sabalum sakolah, suko manolong, jo capek minta maaf kok salah.",
        teks_indonesia:
          "Anak berbudi baik selalu berpamitan sebelum sekolah, suka berbagi, segera meminta maaf jika salah, serta tidak menyontek atau mengganggu adik.",
        aturan_inti: [
          "Berpamitan kepada Amak dan Apak sebelum berangkat sekolah.",
          "Jujur (tidak menyontek) dan segera meminta maaf bila salah.",
          "Menghormati yang tua dan menyayangi yang lebih kecil.",
        ],
        pepatah: {
          minang: "Nan tuo dihormati, nan ketek disayangi; Samo gadang baok bakawan.",
          makna: "Hormati yang tua, sayangi yang kecil, dan berkawan baik dengan sebaya.",
        },
        audio_key: "elok_laku.mp3",
      },
      {
        kode: "Materi 5",
        judul: "Adab Bagaua (Pergaulan Sebaya)",
        teks_minang:
          "Dalam bagaua jo kawan, kito musti saling maingekan dalam kabaikan, saling manolong, jo mangecek nan elok tanpa mengejek.",
        teks_indonesia:
          "Dalam bergaul, anak menjaga batasan sopan santun pergaulan, memakai Kato Mandata yang lembut kepada teman sebaya, dan saling menolong.",
        aturan_inti: [
          "Saling menolong dan mengingatkan dalam kebaikan.",
          "Menggunakan Kato Mandata yang santun tanpa mengejek.",
          "Menjaga batasan pergaulan sesuai nilai adat ABS-SBK.",
        ],
        pepatah: {
          minang: "Nan baiak inyolah budi, nan indah inyolah baso.",
          makna: "Harta yang paling mulia dari seseorang adalah budi pekerti dan tutur kata halus.",
        },
        audio_key: "kato_mandata.mp3",
      },
    ],
    cerita_offline_slides: [
      {
        judul: "Adegan 1 • Pamit Pagi di Rumah Gadang",
        naskah:
          "Siti dan Budi berpamitan mencium tangan Amak dan Apak sebelum ke sekolah. Saat melewati Mamak di surambi, keduanya membungkuk sambil berkata 'Tumpang lalu, Mak.'",
        nilai: "Adab Bajalan & Kato Mandaki",
        audio_key: "tumpang_lalu.mp3",
      },
      {
        judul: "Adegan 2 • Duduk Rapi Saat Musyawarah Kelas",
        naskah:
          "Di kelas, semua siswa menerapkan Sumbang Duduak dan Adab Batanyo: mengacungkan tangan dulu sebelum bertanya agar suasana belajar tertib dan nyaman.",
        nilai: "Sumbang Duduak & Adab Batanyo",
        audio_key: "sumbang_duo_baleh.mp3",
      },
      {
        judul: "Adegan 3 • Mengajak Teman Bermain dengan Jujur",
        naskah:
          "Saat istirahat, Budi mengajak teman sebaya bermain tanpa mengejek dan membantu adik kelas yang terjatuh dengan Kato Manurun yang lembut.",
        nilai: "Adab Bagaua & Kato Manurun",
        audio_key: "elok_laku.mp3",
      },
    ],
  },
  {
    id: "bab_4",
    nomor: 4,
    judul: "Seni Tradisi, Jejak Bintang & Orang Tua",
    subjudul: "Kampuang Nan Jauah di Mato, Mancik-mancik, Tari Indang & Rapor",
    sumber: "PKBAM SD Revisi 2023 (Materi 6, 7, 8) + Kartu Obrolan Kampuang",
    ekspresi_awal: "celebrating",
    materi_pkbam: [
      {
        kode: "Materi 6",
        judul: "Lagu Kampuang Nan Jauah di Mato",
        teks_minang:
          "Lagu ciptaan Oslan Husein ko mancaritokan rindu parantau ka kampuang halaman sarato kawan lamo nan suko bagotong-royong.",
        teks_indonesia:
          "Mengajarkan rasa cinta kampung halaman, persaudaraan, dan kerukunan saling membantu saat senang maupun susah.",
        lirik: [
          "Kampuang nan jauh di mato, gunuang sansai bakuliliang",
          "Den takana jo kawan-kawan nan lamo, sangkek den basuliang-suliang",
          "Panduduaknyo nan elok, nan suko bagotong-royong",
        ],
        pepatah: {
          minang: "Satinggi-tinggi tabang bangau, baliak nyo ka kubangan juo.",
          makna: "Sejauh-jauhnya pergi merantau, pada akhirnya selalu ingat kampung halaman.",
        },
        audio_key: "nagari.mp3",
      },
      {
        kode: "Materi 7",
        judul: "Permainan Tradisional Mancik-mancik",
        teks_minang:
          "Mancik-mancik dimainkan minimal 3 urang. Anak-anak baraja taliti, jujur, sabar menunggu giliran, jo kompak di halaman tanpa gawai.",
        teks_indonesia:
          "Satu anak menjadi penjaga sementara teman bersembunyi; saat ditemukan, keduanya berlomba menyentuh patokan sambil berseru 'mancik-mancik' dengan sportif.",
        aturan_inti: [
          "Minimal 3 pemain: 1 penjaga dan 2 pemain bersembunyi.",
          "Berlomba menyentuh patokan sambil menyebut nama + 'mancik-mancik'.",
          "Melatih kejujuran, kerja sama, dan sportivitas tanpa gawai.",
        ],
        pepatah: {
          minang: "Baraja ka nan manang, mancontoh ka nan sudah.",
          makna: "Belajar dari keberhasilan dan memperbaiki diri dari pengalaman sebelumnya.",
        },
        audio_key: "kato_mandata.mp3",
      },
      {
        kode: "Materi 8",
        judul: "Tari Indang (Tari Dindin Badindin)",
        teks_minang:
          "Tari Indang bamulo dari surau. Kito duduak basamo, menepuk kompak ikuti irama, manyebarkan nilai agamo jo persatuan.",
        teks_indonesia:
          "'Indang' berarti rebana kecil. Tari ini dilakukan berkelompok dengan duduk rapi dan gerakan tangan kompak sebagai lambang persatuan ABS-SBK.",
        aturan_inti: [
          "Duduk bersila berbaris rapi bersama teman-teman.",
          "Menepuk tangan dan ketuk lantai serentak mengikuti irama Dindin Badindin.",
          "Mengayunkan tangan kiri-kanan secara kompak.",
        ],
        pepatah: {
          minang: "Barek samo dipikua, ringan samo dijinjiang.",
          makna: "Pekerjaan berat menjadi ringan apabila dikerjakan bersama dengan kompak.",
        },
        audio_key: "abs_sbk.mp3",
      },
    ],
  },
];


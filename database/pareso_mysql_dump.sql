-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: pareso_db
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `pareso_db`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `pareso_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `pareso_db`;

--
-- Table structure for table `aturan_adat`
--

DROP TABLE IF EXISTS `aturan_adat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `aturan_adat` (
  `id` varchar(60) NOT NULL,
  `jenis` enum('kato_nan_ampek','sumbang_duo_baleh') NOT NULL,
  `nama` varchar(120) NOT NULL,
  `ringkasan` text NOT NULL,
  `rujukan` varchar(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `aturan_adat`
--

LOCK TABLES `aturan_adat` WRITE;
/*!40000 ALTER TABLE `aturan_adat` DISABLE KEYS */;
INSERT INTO `aturan_adat` VALUES ('kato_malereng','kato_nan_ampek','Kato Malereng','Tutur kata berkias, halus, dan penuh tenggang rasa kepada kerabat karena perkawinan, tokoh adat, atau orang yang disegani.','Kato Malereng (Pola Tutur kepada yang Disegani & Urang Sumando — Adat Basandi Syarak, Syarak Basandi Kitabullah)'),('kato_mandaki','kato_nan_ampek','Kato Mandaki','Tutur kata dari yang lebih muda kepada yang lebih tua atau yang dihormati secara adat/keluarga.','Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)'),('kato_mandata','kato_nan_ampek','Kato Mandata','Tutur kata antar teman sebaya atau sesama rekan yang akrab namun tetap saling menghargai.','Kato Mandata (Pola Tutur Teman Sebaya yang Saling Menghormati — Mulok Minangkabauan SD)'),('kato_manurun','kato_nan_ampek','Kato Manurun','Tutur kata yang lembut, membimbing, dan penuh kasih sayang dari yang lebih tua kepada yang lebih muda.','Kato Manurun (Pola Tutur Membimbing kepada yang Lebih Muda — Mulok Minangkabauan SD)'),('sumbang_caliak','sumbang_duo_baleh','Sumbang Caliak','Jaga pandangan dengan teduh dan rendah hati, terutama saat mendengar nasihat.','Sumbang Caliak — Pedoman Sumbang Duo Baleh SD'),('sumbang_duduak','sumbang_duo_baleh','Sumbang Duduak','Duduklah dengan tegak dan sopan; anak Minang menjaga sikap duduk di hadapan guru dan orang tua.','Sumbang Duduak — Pedoman Sumbang Duo Baleh SD'),('sumbang_gaua','sumbang_duo_baleh','Sumbang Gaua','Jadilah sahabat yang saling menjaga kehormatan dan saling mengajak pada kebaikan.','Sumbang Gaua — Pedoman Sumbang Duo Baleh SD'),('sumbang_jalan','sumbang_duo_baleh','Sumbang Jalan','Ucapkan \'permisi\' atau \'tumpang lalu\' sambil menunduk sedikit saat melewati orang yang lebih tua.','Sumbang Jalan — Pedoman Sumbang Duo Baleh SD'),('sumbang_jawek','sumbang_duo_baleh','Sumbang Jawek','Menjawab dengan wajah ramah dan kata yang jelas menunjukkan kita menghargai orang yang bertanya.','Sumbang Jawek — Pedoman Sumbang Duo Baleh SD'),('sumbang_karajo','sumbang_duo_baleh','Sumbang Karajo','Bareng-bareng piket dengan ikhlas membuat pekerjaan berat terasa ringan.','Sumbang Karajo — Pedoman Sumbang Duo Baleh SD'),('sumbang_kato','sumbang_duo_baleh','Sumbang Kato','Gunakan sapaan hormat dan tunggu giliran berbicara agar ucapan terasa sejuk didengar.','Sumbang Kato — Pedoman Sumbang Duo Baleh SD'),('sumbang_kurenah','sumbang_duo_baleh','Sumbang Kurenah','Jaga gerak-gerik dan ekspresi wajah agar tidak membuat orang lain salah paham atau tersinggung.','Sumbang Kurenah — Pedoman Sumbang Duo Baleh SD'),('sumbang_makan','sumbang_duo_baleh','Sumbang Makan','Duduklah saat makan, gunakan tangan kanan, dan persilakan orang tua atau tamu makan lebih dulu.','Sumbang Makan — Pedoman Sumbang Duo Baleh SD'),('sumbang_pakai','sumbang_duo_baleh','Sumbang Pakai','Pakaian rapi mencerminkan kehormatan diri dan penghargaan kepada tempat kita berada.','Sumbang Pakai — Pedoman Sumbang Duo Baleh SD'),('sumbang_tagak','sumbang_duo_baleh','Sumbang Tagak','Saat berbicara dengan yang lebih tua sambil berdiri, rapatkan tangan dengan tenang dan tidak menghalangi jalan.','Sumbang Tagak — Pedoman Sumbang Duo Baleh SD'),('sumbang_tanyo','sumbang_duo_baleh','Sumbang Tanyo','Angkat tangan, ucapkan maaf atau izin, lalu sampaikan pertanyaan dengan jelas dan santun.','Sumbang Tanyo — Pedoman Sumbang Duo Baleh SD');
/*!40000 ALTER TABLE `aturan_adat` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `daerah_kurikulum`
--

DROP TABLE IF EXISTS `daerah_kurikulum`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `daerah_kurikulum` (
  `id` varchar(50) NOT NULL,
  `nama_daerah` varchar(120) NOT NULL,
  `nama_mapel` varchar(180) NOT NULL,
  `regulasi` varchar(180) NOT NULL,
  `penekanan_lokal` text NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `daerah_kurikulum`
--

LOCK TABLES `daerah_kurikulum` WRITE;
/*!40000 ALTER TABLE `daerah_kurikulum` DISABLE KEYS */;
INSERT INTO `daerah_kurikulum` VALUES ('padang','Kota Padang','Mulok Keminangkabauan','Perwali Padang No. 6 Tahun 2024','Etika tutur perkotaan, pengenalan kosakata Minang–Indonesia sehari-hari, dan sopan santun di sekolah serta keluarga.'),('tanah_datar','Kabupaten Tanah Datar','Mulok ABS-SBK (Adat Basandi Syarak, Syarak Basandi Kitabullah)','Perbup Tanah Datar No. 13 Tahun 2026','Penghayatan Kato Malereng, Sumbang Duo Baleh, adat nagari Luhak Nan Tuo, dan tata krama di surau/rumah gadang.'),('umum_sumbar','Umum Sumatera Barat','Mulok KeMinangkabauan','Pergub Sumbar No. 36 Tahun 2022 & Permendikdasmen No. 13 Tahun 2025','Fondasi literasi budaya Minangkabau standar untuk sekolah dasar lintas kabupaten/kota dan diaspora.');
/*!40000 ALTER TABLE `daerah_kurikulum` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `evaluasi_tutur`
--

DROP TABLE IF EXISTS `evaluasi_tutur`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `evaluasi_tutur` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sesi_id` int(11) NOT NULL,
  `mode_pengguna` enum('guru','siswa') NOT NULL DEFAULT 'guru',
  `fase` enum('fase_a','fase_b','fase_c') NOT NULL DEFAULT 'fase_a',
  `nama_siswa` varchar(120) NOT NULL DEFAULT 'Siswa Kelas',
  `lawan_bicara` varchar(80) NOT NULL,
  `input_raw` text NOT NULL,
  `input_normalized` text NOT NULL,
  `target_kato` varchar(60) NOT NULL,
  `kesantunan` varchar(60) NOT NULL,
  `jenis_pelanggaran` varchar(60) NOT NULL,
  `skor_kesantunan` int(11) NOT NULL,
  `predikat_kktp` enum('SB','BSH','MB','BB','N/A') NOT NULL,
  `umpan_balik` text NOT NULL,
  `inference_path` varchar(120) NOT NULL,
  `latency_ms` double NOT NULL,
  `rag_citation` varchar(255) NOT NULL DEFAULT '',
  `xray_json` longtext NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_evaluasi_sesi` (`sesi_id`),
  KEY `idx_evaluasi_kato` (`target_kato`,`jenis_pelanggaran`),
  CONSTRAINT `fk_evaluasi_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `evaluasi_tutur`
--

LOCK TABLES `evaluasi_tutur` WRITE;
/*!40000 ALTER TABLE `evaluasi_tutur` DISABLE KEYS */;
INSERT INTO `evaluasi_tutur` VALUES (1,1,'guru','fase_a','Budi','Mamak','Assalamualaikum Mak, makan lah dulu Mak.','assalamualaikum mamak, makan lah dulu mamak.','kato_mandaki','santun','sesuai_adab',96,'SB','Rancak bana! Ucapanmu ka Mamak lah santun dan sasuai Kato Mandaki.','Local ML + RAG (<50ms)',5.4,'Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)','{\"input_raw\": \"Assalamualaikum Mak, makan lah dulu Mak.\", \"input_normalized\": \"assalamualaikum mamak, makan lah dulu mamak.\", \"normalizer_changes\": [{\"from\": \"mak\", \"to\": \"mamak\", \"reason\": \"stt_correction_map\"}], \"lawan_bicara\": \"Mamak\", \"target_kato\": \"kato_mandaki\", \"guardrail_note\": \"ML Classifier + RAG\", \"ml_kesantunan_probs\": {\"kurang_santun\": 0.03, \"melanggar_adab\": 0.02, \"santun\": 0.95}, \"ml_pelanggaran_probs\": {\"kata_ganti_kasar\": 0.01, \"nada_memerintah\": 0.02, \"sesuai_adab\": 0.95}, \"rag_sources\": [{\"id\": \"kato_mandaki\", \"title\": \"Kato Mandaki\", \"citation\": \"Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)\", \"summary\": \"Tutur kata dari yang lebih muda kepada yang lebih tua atau yang dihormati secara adat/keluarga.\", \"similarity\": 0.56}], \"inference_path\": \"Local ML + RAG (<50ms)\", \"latency_ms\": 5.4}','2026-12-19 15:47:26'),(2,1,'guru','fase_a','Andi','Mamak','Eh waang, makan lah dulu?','eh waang, makan lah dulu?','kato_mandaki','melanggar_adab','kata_ganti_kasar',30,'BB','Eits, hati-hati nak! Kapado Mamak, kito wajib mamakai Kato Mandaki. Hindari kato ganti atau sapaan kasar seperti \'waang/kau/aden\', ganti jo \'Ambo\' atau \'Mamak\'.','Local ML + RAG (<50ms)',6.1,'Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)','{\"input_raw\": \"Eh waang, makan lah dulu?\", \"input_normalized\": \"eh waang, makan lah dulu?\", \"normalizer_changes\": [], \"lawan_bicara\": \"Mamak\", \"target_kato\": \"kato_mandaki\", \"guardrail_note\": \"ML + Guardrail Kata Ganti/Kasar\", \"ml_kesantunan_probs\": {\"kurang_santun\": 0.02, \"melanggar_adab\": 0.93, \"santun\": 0.05}, \"ml_pelanggaran_probs\": {\"kata_ganti_kasar\": 0.93, \"nada_memerintah\": 0.02, \"sesuai_adab\": 0.03}, \"rag_sources\": [{\"id\": \"kato_mandaki\", \"title\": \"Kato Mandaki\", \"citation\": \"Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)\", \"summary\": \"Tutur kata dari yang lebih muda kepada yang lebih tua atau yang dihormati secara adat/keluarga.\", \"similarity\": 0.53}], \"inference_path\": \"Local ML + RAG (<50ms)\", \"latency_ms\": 6.1}','2026-12-19 15:47:26'),(3,1,'guru','fase_b','Sari','Mamak','Mamak, ambiakkan buku ambo tu capek!','mamak, ambiakkan buku ambo tu capek!','kato_mandaki','melanggar_adab','nada_memerintah',30,'BB','Walaupun indak ado kato kasar, nada ucapanmu ka Mamak masih tadanga manyuruah. Manuruik Kato Mandaki, awali jo \'Maaf/Izin/Tolong\' supayo labiah santun.','Local ML + RAG (<50ms)',5.8,'Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)','{\"input_raw\": \"Mamak, ambiakkan buku ambo tu capek!\", \"input_normalized\": \"mamak, ambiakkan buku ambo tu capek!\", \"normalizer_changes\": [], \"lawan_bicara\": \"Mamak\", \"target_kato\": \"kato_mandaki\", \"guardrail_note\": \"ML Semantic + Guardrail Nada Memerintah\", \"ml_kesantunan_probs\": {\"kurang_santun\": 0.06, \"melanggar_adab\": 0.9, \"santun\": 0.04}, \"ml_pelanggaran_probs\": {\"kata_ganti_kasar\": 0.02, \"nada_memerintah\": 0.92, \"sesuai_adab\": 0.03}, \"rag_sources\": [{\"id\": \"kato_mandaki\", \"title\": \"Kato Mandaki\", \"citation\": \"Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)\", \"summary\": \"Tutur kata dari yang lebih muda kepada yang lebih tua atau yang dihormati secara adat/keluarga.\", \"similarity\": 0.51}], \"inference_path\": \"Local ML + RAG (<50ms)\", \"latency_ms\": 5.8}','2026-12-19 15:47:26');
/*!40000 ALTER TABLE `evaluasi_tutur` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kamus_adat`
--

DROP TABLE IF EXISTS `kamus_adat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kamus_adat` (
  `id` int(11) NOT NULL,
  `istilah_minang` varchar(120) NOT NULL,
  `arti_indonesia` text NOT NULL,
  `pelafalan` varchar(150) NOT NULL,
  `kategori` varchar(80) NOT NULL,
  `contoh_kalimat` text NOT NULL,
  `audio_key` varchar(120) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_kamus_kategori` (`kategori`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kamus_adat`
--

LOCK TABLES `kamus_adat` WRITE;
/*!40000 ALTER TABLE `kamus_adat` DISABLE KEYS */;
INSERT INTO `kamus_adat` VALUES (1,'Kato Nan Ampek','Empat aturan bertutur kata dalam adat Minangkabau (Mandaki, Malereng, Manurun, Mandata).','ka-to nan am-pek','Adab Tutur','Kito paralu baraja Kato Nan Ampek supayo pandai basopan santun.','kato_nan_ampek.mp3'),(2,'Kato Mandaki','Bahasa yang sopan dan hormat dari yang lebih muda kepada yang lebih tua atau guru.','ka-to man-da-ki','Adab Tutur','Kapado Mamak jo Ibu Guru, kito mamakai Kato Mandaki.','kato_mandaki.mp3'),(3,'Kato Malereng','Bahasa berkias dan penuh tenggang rasa kepada orang yang disegani atau Urang Sumando.','ka-to ma-le-reng','Adab Tutur','Kato Malereng dipakai supayo indak maningguang parasaan Urang Sumando.','kato_malereng.mp3'),(4,'Kato Manurun','Bahasa yang lembut dan membimbing dari yang lebih tua kepada anak atau adik.','ka-to ma-nu-run','Adab Tutur','Uda manasihati adiak jo Kato Manurun nan lambuik.','kato_manurun.mp3'),(5,'Kato Mandata','Bahasa akrab namun tetap saling menghormati antar teman sebaya.','ka-to man-da-ta','Adab Tutur','Jo kawan sakelas, kito mamakai Kato Mandata nan elok.','kato_mandata.mp3'),(6,'Sumbang Duo Baleh','Dua belas larangan tata krama (duduk, berdiri, jalan, berkata, makan, dll.) untuk menjaga kehormatan.','sum-bang du-o ba-leh','Tata Krama','Anak nan babudi mangarati jo aturan Sumbang Duo Baleh.','sumbang_duo_baleh.mp3'),(7,'Raso jo Pareso','Perasaan empati (raso) dan pertimbangan akal/etika (pareso) sebelum bertindak atau berkata.','ra-so jo pa-re-so','Nilai Budaya','Sabalum mangecek, pakailah raso jo pareso supayo indak manyakiti urang.','raso_jo_pareso.mp3'),(8,'Mamak','Saudara laki-laki dari ibu (paman) yang berperan membimbing kemenakan.','ma-mak','Kekerabatan','Ambo maminta izin ka Mamak sabalum pai baraja kelompok.','mamak.mp3'),(9,'Kamanakan','Keponakan (anak dari saudara perempuan) yang dibimbing oleh Mamak.','ka-ma-na-kan','Kekerabatan','Kamanakan nan elok taruih mandanga nasihat Mamaknyo.','kamanakan.mp3'),(10,'Urang Sumando','Laki-laki yang masuk ke dalam keluarga istri melalui pernikahan (ipar/menantu).','u-rang su-man-do','Kekerabatan','Urang Sumando dihormati jo Kato Malereng di rumah gadang.','urang_sumando.mp3'),(11,'Bundo Kanduang','Ibu/perempuan dewasa yang menjadi panutan kebijaksanaan dan penjaga adat keluarga.','bun-do kan-duang','Kekerabatan','Bundo Kanduang mangajaan sopan santun sajak ketek.','bundo_kanduang.mp3'),(12,'Amak / Mandeh','Ibu kandung.','a-mak / man-deh','Kekerabatan','Amak, buliah ambo mambantu manyapu halaman?','amak.mp3'),(13,'Apak / Abak','Ayah kandung.','a-pak / a-bak','Kekerabatan','Assalamualaikum Pak, ambo lah pulang sakolah.','apak.mp3'),(14,'Uda','Panggilan hormat untuk kakak laki-laki atau laki-laki yang sedikit lebih tua.','u-da','Kekerabatan','Uda, tolong ajari ambo soal matematika ko.','uda.mp3'),(15,'Uni','Panggilan hormat untuk kakak perempuan atau perempuan yang sedikit lebih tua.','u-ni','Kekerabatan','Makasih banyak Uni, lah manolong ambo mambaco.','uni.mp3'),(16,'Adiak','Adik (saudara atau teman yang lebih muda).','a-diak','Kekerabatan','Adiak, mari kito simpan mainan ko ka tampeknyo.','adiak.mp3'),(17,'Ambo','Saya (kata ganti diri yang halus dan sopan untuk semua situasi, terutama ke yang lebih tua).','am-bo','Kata Ganti','Namo ambo Budi, murid kelas ampek SD.','ambo.mp3'),(18,'Awak','Kita atau saya (netral/akrab antar teman sebaya atau keluarga dekat).','a-wak','Kata Ganti','Kawan, awak sakalompok jo sanak yo.','awak.mp3'),(19,'Waang','Kamu (khusus laki-laki, bersifat kasar jika dipakai ke orang lebih tua; dilarang untuk Kato Mandaki).','wa-ang','Kata Ganti (Waspada)','Jan mamakai kato \'waang\' kapado Mamak, guru, atau urang nan labiah tuo.','waang.mp3'),(20,'Sanak','Saudara, kerabat, atau sapaan akrab yang sopan kepada teman/orang lain.','sa-nak','Kata Sapaan','Sanak, baa kaba hari ko? Sehat-sehat sajo kan?','sanak.mp3'),(21,'Angku','Panggilan hormat untuk kakek, guru agama, atau tokoh yang dituakan.','ang-ku','Kata Sapaan','Tarimo kasih Angku untuak carito jo nasihatnyo hari ko.','angku.mp3'),(22,'Surau','Tempat ibadah sekaligus pusat belajar agama, mengaji, dan adat bagi anak-anak Minangkabau.','su-rau','Budaya & Tempat','Sore hari anak-anak pai mangaji jo baraja silek di surau.','surau.mp3'),(23,'Rumah Gadang','Rumah adat tradisional Minangkabau beratap gonjong yang menjadi pusat musyawarah keluarga besar.','ru-mah ga-dang','Budaya & Tempat','Atok Rumah Gadang babantuak tanduak kabau nan disabuik gonjong.','rumah_gadang.mp3'),(24,'Nagari','Kesatuan wilayah adat dan pemerintahan terendah di Sumatera Barat setingkat desa/kelurahan adat.','na-ga-ri','Budaya & Tempat','Masiang-masiang nagari punyo tradisi makan bajamba nan elok.','nagari.mp3'),(25,'Makan Bajamba','Tradisi makan bersama dalam satu wadah besar dengan tata krama saling mendahulukan dan kebersamaan.','ma-kan ba-jam-ba','Tradisi','Wakatu makan bajamba, kito indak buliah mandahului urang tuo maambiak lauak.','makan_bajamba.mp3'),(26,'ABS-SBK','Adat Basandi Syarak, Syarak Basandi Kitabullah — falsafah hidup masyarakat Minangkabau.','a-be-es es-be-ka','Nilai Budaya','Falsafah ABS-SBK mangajaan adat taruih sajalan jo ajaran agamo.','abs_sbk.mp3'),(27,'Alam Takambang Jadi Guru','Falsafah belajar dari fenomena alam dan kehidupan sekitar sebagai sumber ilmu dan kebijaksanaan.','a-lam ta-kam-bang ja-di gu-ru','Nilai Budaya','Pituah Alam Takambang Jadi Guru maajak kito taruih baraja dari alam.','alam_takambang.mp3'),(28,'Tumpang Lalu','Ungkapan permisi yang santun saat berjalan melewati orang yang lebih tua atau sedang duduk.','tum-pang la-lu','Ungkapan Santun','Tumpang lalu Mak, ambo lalu ka balakang sabanta.','tumpang_lalu.mp3'),(29,'Tarimo Kasih / Makasih','Ungkapan terima kasih atas bantuan atau kebaikan orang lain.','ta-ri-mo ka-sih','Ungkapan Santun','Tarimo kasih banyak Buk Guru untuak bimbingannyo hari ko.','tarimo_kasih.mp3'),(30,'Elok Laku','Berperilaku baik, berbudi pekerti luhur, dan menjaga sopan santun di mana saja.','e-lok la-ku','Nilai Budaya','Anak nan elok laku disayangi guru, urang tuo, jo kawan-kawan.','elok_laku.mp3');
/*!40000 ALTER TABLE `kamus_adat` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `kartu_obrolan_kampuang`
--

DROP TABLE IF EXISTS `kartu_obrolan_kampuang`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `kartu_obrolan_kampuang` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sesi_id` int(11) NOT NULL,
  `judul` varchar(180) NOT NULL,
  `ringkasan` text NOT NULL,
  `kosakata_json` text NOT NULL,
  `pertanyaan_json` text NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_kartu_sesi` (`sesi_id`),
  CONSTRAINT `fk_kartu_sesi` FOREIGN KEY (`sesi_id`) REFERENCES `sesi_kelas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `kartu_obrolan_kampuang`
--

LOCK TABLES `kartu_obrolan_kampuang` WRITE;
/*!40000 ALTER TABLE `kartu_obrolan_kampuang` DISABLE KEYS */;
INSERT INTO `kartu_obrolan_kampuang` VALUES (1,1,'Obrolan Kampuang — Praktik Kato Mandaki','Hari ini di kelas, anak belajar menyapa Mamak dan orang yang lebih tua dengan hormat menggunakan Kato Mandaki.','[\"Mamak\", \"Ambo\", \"Tumpang Lalu\"]','[\"Nak, kalau ingin mengajak Mamak atau Apak makan, kata sapaan apa yang paling santun dipakai?\", \"Mengapa kita memakai kata \'Ambo\' dan menghindari \'waang\' saat berbicara dengan orang yang lebih tua?\"]','2026-12-19 15:47:26');
/*!40000 ALTER TABLE `kartu_obrolan_kampuang` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sesi_kelas`
--

DROP TABLE IF EXISTS `sesi_kelas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sesi_kelas` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `sekolah` varchar(150) NOT NULL,
  `nama_guru` varchar(120) NOT NULL DEFAULT 'Guru Mulok',
  `kelas` varchar(80) NOT NULL,
  `fase` enum('fase_a','fase_b','fase_c') NOT NULL,
  `daerah_id` varchar(50) NOT NULL,
  `topik` varchar(200) NOT NULL,
  `catatan_guru` text NOT NULL,
  `is_demo_seed` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_sesi_daerah` (`daerah_id`),
  CONSTRAINT `fk_sesi_daerah` FOREIGN KEY (`daerah_id`) REFERENCES `daerah_kurikulum` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sesi_kelas`
--

LOCK TABLES `sesi_kelas` WRITE;
/*!40000 ALTER TABLE `sesi_kelas` DISABLE KEYS */;
INSERT INTO `sesi_kelas` VALUES (1,'SDN 01 Padang','Ibu Rina, S.Pd.','Kelas 2 (Fase A)','fase_a','padang','Praktik Kato Mandaki kepada Mamak & Guru','Sebagian siswa perlu dibiasakan mengganti kata \'waang\' dengan sapaan \'Mamak\' dan kata diri \'Ambo\'.',1,'2026-12-19 15:47:26');
/*!40000 ALTER TABLE `sesi_kelas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'pareso_db'
--

--
-- Dumping routines for database 'pareso_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-19 15:47:28

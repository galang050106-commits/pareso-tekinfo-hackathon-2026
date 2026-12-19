"""MySQL (XAMPP) database initializer, seeder, and repository for PARESO."""

from __future__ import annotations

import json
import os
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator

import pymysql
from pymysql.cursors import DictCursor

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
DATABASE_DIR = Path(__file__).resolve().parent
MYSQL_SCHEMA_PATH = DATABASE_DIR / "mysql_schema.sql"


def get_mysql_config() -> dict[str, Any]:
    return {
        "host": os.getenv("DB_HOST", "127.0.0.1"),
        "port": int(os.getenv("DB_PORT", "3306")),
        "user": os.getenv("DB_USER", "root"),
        "password": os.getenv("DB_PASSWORD", ""),
        "database": os.getenv("DB_NAME", "pareso_db"),
        "charset": "utf8mb4",
        "cursorclass": DictCursor,
        "autocommit": False,
    }


def score_to_kktp_predicate(score: int, kesantunan: str) -> str:
    if kesantunan == "perlu_klarifikasi":
        return "N/A"
    if score >= 85:
        return "SB"
    if score >= 70:
        return "BSH"
    if score >= 50:
        return "MB"
    return "BB"


@contextmanager
def get_connection(with_database: bool = True) -> Iterator[pymysql.connections.Connection]:
    cfg = get_mysql_config()
    if not with_database:
        cfg.pop("database", None)
    conn = pymysql.connect(**cfg)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def init_mysql_db(seed_demo: bool = True) -> str:
    """Execute mysql_schema.sql against XAMPP MySQL and seed reference + demo data."""
    schema_sql = MYSQL_SCHEMA_PATH.read_text(encoding="utf-8")
    statements = [s.strip() for s in schema_sql.split(";") if s.strip()]

    with get_connection(with_database=False) as conn:
        with conn.cursor() as cur:
            for stmt in statements:
                cur.execute(stmt)

    with get_connection(with_database=True) as conn:
        seed_reference_data(conn)
        if seed_demo:
            seed_demo_session(conn)

    return get_mysql_config()["database"]


def seed_reference_data(conn: pymysql.connections.Connection) -> None:
    kurikulum = _load_json(DATASETS_DIR / "kurikulum_modular_daerah.json")
    kato = _load_json(DATASETS_DIR / "kato_nan_ampek_rules.json")
    sumbang = _load_json(DATASETS_DIR / "sumbang_duo_baleh.json")
    kamus = _load_json(DATASETS_DIR / "kamus_mini_30_istilah.json")

    with conn.cursor() as cur:
        for reg in kurikulum.get("regions", []):
            cur.execute(
                """
                INSERT INTO daerah_kurikulum (id, nama_daerah, nama_mapel, regulasi, penekanan_lokal)
                VALUES (%s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                    nama_daerah=VALUES(nama_daerah),
                    nama_mapel=VALUES(nama_mapel),
                    regulasi=VALUES(regulasi),
                    penekanan_lokal=VALUES(penekanan_lokal)
                """,
                (reg["id"], reg["nama_daerah"], reg["nama_mapel"], reg["regulasi"], reg["penekanan_lokal"]),
            )

        for term in kamus.get("terms", []):
            cur.execute(
                """
                INSERT INTO kamus_adat (id, istilah_minang, arti_indonesia, pelafalan, kategori, contoh_kalimat, audio_key)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                    istilah_minang=VALUES(istilah_minang),
                    arti_indonesia=VALUES(arti_indonesia),
                    pelafalan=VALUES(pelafalan),
                    kategori=VALUES(kategori),
                    contoh_kalimat=VALUES(contoh_kalimat),
                    audio_key=VALUES(audio_key)
                """,
                (
                    term["id"],
                    term["istilah_minang"],
                    term["arti_indonesia"],
                    term["pelafalan"],
                    term["kategori"],
                    term["contoh_kalimat"],
                    term["audio_key"],
                ),
            )

        for rule in kato.get("rules", []):
            cur.execute(
                """
                INSERT INTO aturan_adat (id, jenis, nama, ringkasan, rujukan)
                VALUES (%s, 'kato_nan_ampek', %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                    nama=VALUES(nama),
                    ringkasan=VALUES(ringkasan),
                    rujukan=VALUES(rujukan)
                """,
                (rule["id"], rule["nama"], rule["makna"], rule.get("rujukan_rag", rule["nama"])),
            )

        for item in sumbang.get("items", []):
            cur.execute(
                """
                INSERT INTO aturan_adat (id, jenis, nama, ringkasan, rujukan)
                VALUES (%s, 'sumbang_duo_baleh', %s, %s, %s)
                ON DUPLICATE KEY UPDATE
                    nama=VALUES(nama),
                    ringkasan=VALUES(ringkasan),
                    rujukan=VALUES(rujukan)
                """,
                (item["id"], item["nama"], item["nasihat_santun"], f"{item['nama']} — Pedoman Sumbang Duo Baleh SD"),
            )


def seed_demo_session(conn: pymysql.connections.Connection) -> None:
    with conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) AS cnt FROM sesi_kelas")
        if cur.fetchone()["cnt"] > 0:
            return

        cur.execute(
            """
            INSERT INTO sesi_kelas (sekolah, nama_guru, kelas, fase, daerah_id, topik, catatan_guru, is_demo_seed)
            VALUES (%s, %s, %s, %s, %s, %s, %s, 1)
            """,
            (
                "SDN 01 Padang",
                "Ibu Rina, S.Pd.",
                "Kelas 2 (Fase A)",
                "fase_a",
                "padang",
                "Praktik Kato Mandaki kepada Mamak & Guru",
                "Sebagian siswa perlu dibiasakan mengganti kata 'waang' dengan sapaan 'Mamak' dan kata diri 'Ambo'.",
            ),
        )
        sesi_id = cur.lastrowid

        demo_rows = [
            (
                sesi_id,
                "guru",
                "fase_a",
                "Budi",
                "Mamak",
                "Assalamualaikum Mak, makan lah dulu Mak.",
                "assalamualaikum mamak, makan lah dulu mamak.",
                "kato_mandaki",
                "santun",
                "sesuai_adab",
                96,
                "SB",
                "Rancak bana! Ucapanmu ka Mamak lah santun dan sasuai Kato Mandaki.",
                "Local ML + RAG (<50ms)",
                5.4,
                "Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)",
                json.dumps(
                    {
                        "input_raw": "Assalamualaikum Mak, makan lah dulu Mak.",
                        "input_normalized": "assalamualaikum mamak, makan lah dulu mamak.",
                        "normalizer_changes": [{"from": "mak", "to": "mamak", "reason": "stt_correction_map"}],
                        "lawan_bicara": "Mamak",
                        "target_kato": "kato_mandaki",
                        "guardrail_note": "ML Classifier + RAG",
                        "ml_kesantunan_probs": {"kurang_santun": 0.03, "melanggar_adab": 0.02, "santun": 0.95},
                        "ml_pelanggaran_probs": {"kata_ganti_kasar": 0.01, "nada_memerintah": 0.02, "sesuai_adab": 0.95},
                        "rag_sources": [
                            {
                                "id": "kato_mandaki",
                                "title": "Kato Mandaki",
                                "citation": "Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)",
                                "summary": "Tutur kata dari yang lebih muda kepada yang lebih tua atau yang dihormati secara adat/keluarga.",
                                "similarity": 0.56,
                            }
                        ],
                        "inference_path": "Local ML + RAG (<50ms)",
                        "latency_ms": 5.4,
                    },
                    ensure_ascii=False,
                ),
            ),
            (
                sesi_id,
                "guru",
                "fase_a",
                "Andi",
                "Mamak",
                "Eh waang, makan lah dulu?",
                "eh waang, makan lah dulu?",
                "kato_mandaki",
                "melanggar_adab",
                "kata_ganti_kasar",
                30,
                "BB",
                "Eits, hati-hati nak! Kapado Mamak, kito wajib mamakai Kato Mandaki. Hindari kato ganti atau sapaan kasar seperti 'waang/kau/aden', ganti jo 'Ambo' atau 'Mamak'.",
                "Local ML + RAG (<50ms)",
                6.1,
                "Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)",
                json.dumps(
                    {
                        "input_raw": "Eh waang, makan lah dulu?",
                        "input_normalized": "eh waang, makan lah dulu?",
                        "normalizer_changes": [],
                        "lawan_bicara": "Mamak",
                        "target_kato": "kato_mandaki",
                        "guardrail_note": "ML + Guardrail Kata Ganti/Kasar",
                        "ml_kesantunan_probs": {"kurang_santun": 0.02, "melanggar_adab": 0.93, "santun": 0.05},
                        "ml_pelanggaran_probs": {"kata_ganti_kasar": 0.93, "nada_memerintah": 0.02, "sesuai_adab": 0.03},
                        "rag_sources": [
                            {
                                "id": "kato_mandaki",
                                "title": "Kato Mandaki",
                                "citation": "Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)",
                                "summary": "Tutur kata dari yang lebih muda kepada yang lebih tua atau yang dihormati secara adat/keluarga.",
                                "similarity": 0.53,
                            }
                        ],
                        "inference_path": "Local ML + RAG (<50ms)",
                        "latency_ms": 6.1,
                    },
                    ensure_ascii=False,
                ),
            ),
            (
                sesi_id,
                "guru",
                "fase_b",
                "Sari",
                "Mamak",
                "Mamak, ambiakkan buku ambo tu capek!",
                "mamak, ambiakkan buku ambo tu capek!",
                "kato_mandaki",
                "melanggar_adab",
                "nada_memerintah",
                30,
                "BB",
                "Walaupun indak ado kato kasar, nada ucapanmu ka Mamak masih tadanga manyuruah. Manuruik Kato Mandaki, awali jo 'Maaf/Izin/Tolong' supayo labiah santun.",
                "Local ML + RAG (<50ms)",
                5.8,
                "Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)",
                json.dumps(
                    {
                        "input_raw": "Mamak, ambiakkan buku ambo tu capek!",
                        "input_normalized": "mamak, ambiakkan buku ambo tu capek!",
                        "normalizer_changes": [],
                        "lawan_bicara": "Mamak",
                        "target_kato": "kato_mandaki",
                        "guardrail_note": "ML Semantic + Guardrail Nada Memerintah",
                        "ml_kesantunan_probs": {"kurang_santun": 0.06, "melanggar_adab": 0.90, "santun": 0.04},
                        "ml_pelanggaran_probs": {"kata_ganti_kasar": 0.02, "nada_memerintah": 0.92, "sesuai_adab": 0.03},
                        "rag_sources": [
                            {
                                "id": "kato_mandaki",
                                "title": "Kato Mandaki",
                                "citation": "Kato Mandaki (Pola Tutur kepada yang Lebih Tua — Mulok Keminangkabauan SD)",
                                "summary": "Tutur kata dari yang lebih muda kepada yang lebih tua atau yang dihormati secara adat/keluarga.",
                                "similarity": 0.51,
                            }
                        ],
                        "inference_path": "Local ML + RAG (<50ms)",
                        "latency_ms": 5.8,
                    },
                    ensure_ascii=False,
                ),
            ),
        ]
        cur.executemany(
            """
            INSERT INTO evaluasi_tutur (
                sesi_id, mode_pengguna, fase, nama_siswa, lawan_bicara, input_raw, input_normalized,
                target_kato, kesantunan, jenis_pelanggaran, skor_kesantunan, predikat_kktp,
                umpan_balik, inference_path, latency_ms, rag_citation, xray_json
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            demo_rows,
        )

        cur.execute(
            """
            INSERT INTO kartu_obrolan_kampuang (sesi_id, judul, ringkasan, kosakata_json, pertanyaan_json)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                sesi_id,
                "Obrolan Kampuang — Praktik Kato Mandaki",
                "Hari ini di kelas, anak belajar menyapa Mamak dan orang yang lebih tua dengan hormat menggunakan Kato Mandaki.",
                json.dumps(["Mamak", "Ambo", "Tumpang Lalu"], ensure_ascii=False),
                json.dumps(
                    [
                        "Nak, kalau ingin mengajak Mamak atau Apak makan, kata sapaan apa yang paling santun dipakai?",
                        "Mengapa kita memakai kata 'Ambo' dan menghindari 'waang' saat berbicara dengan orang yang lebih tua?",
                    ],
                    ensure_ascii=False,
                ),
            ),
        )


def create_session(
    sekolah: str,
    kelas: str,
    fase: str,
    daerah_id: str,
    topik: str,
    nama_guru: str = "Guru Mulok",
    catatan_guru: str = "",
) -> int:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO sesi_kelas (sekolah, nama_guru, kelas, fase, daerah_id, topik, catatan_guru)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                """,
                (sekolah, nama_guru, kelas, fase, daerah_id, topik, catatan_guru),
            )
            return int(cur.lastrowid)


def log_evaluation(
    sesi_id: int,
    nama_siswa: str,
    eval_result: dict[str, Any],
    mode_pengguna: str = "guru",
    fase: str = "fase_a",
) -> int:
    xray = eval_result.get("xray", {})
    rag_sources = xray.get("rag_sources", [])
    citation = rag_sources[0]["citation"] if rag_sources else ""
    score = int(eval_result.get("skor_kesantunan", 0))
    kesantunan = str(eval_result.get("kesantunan", "melanggar_adab"))
    predikat = score_to_kktp_predicate(score, kesantunan)

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO evaluasi_tutur (
                    sesi_id, mode_pengguna, fase, nama_siswa, lawan_bicara, input_raw, input_normalized,
                    target_kato, kesantunan, jenis_pelanggaran, skor_kesantunan, predikat_kktp,
                    umpan_balik, inference_path, latency_ms, rag_citation, xray_json
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    sesi_id,
                    mode_pengguna,
                    fase,
                    nama_siswa,
                    xray.get("lawan_bicara", "Mamak"),
                    xray.get("input_raw", ""),
                    xray.get("input_normalized", ""),
                    eval_result.get("target_kato", "kato_mandaki"),
                    kesantunan,
                    eval_result.get("jenis_pelanggaran", ""),
                    score,
                    predikat,
                    eval_result.get("umpan_balik", ""),
                    xray.get("inference_path", "Local ML + RAG"),
                    float(xray.get("latency_ms", 0.0)),
                    citation,
                    json.dumps(xray, ensure_ascii=False),
                ),
            )
            return int(cur.lastrowid)


def get_session_kktp_report(sesi_id: int) -> dict[str, Any] | None:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT s.*, d.nama_daerah, d.nama_mapel, d.regulasi
                FROM sesi_kelas s
                JOIN daerah_kurikulum d ON s.daerah_id = d.id
                WHERE s.id = %s
                """,
                (sesi_id,),
            )
            sesi = cur.fetchone()
            if not sesi:
                return None

            cur.execute("SELECT * FROM evaluasi_tutur WHERE sesi_id = %s ORDER BY id ASC", (sesi_id,))
            evaluations = list(cur.fetchall())

            scores = [e["skor_kesantunan"] for e in evaluations if e["predikat_kktp"] != "N/A"]
            avg_score = round(sum(scores) / len(scores), 1) if scores else 0.0

            violation_counts: dict[str, int] = {}
            for e in evaluations:
                v = e["jenis_pelanggaran"]
                if v not in {"sesuai_adab", "input_di_luar_konteks"}:
                    violation_counts[v] = violation_counts.get(v, 0) + 1

            return {
                "sesi": sesi,
                "total_siswa": len(evaluations),
                "rata_rata_skor": avg_score,
                "ringkasan_pelanggaran": violation_counts,
                "evaluasi": evaluations,
            }


def list_sessions() -> list[dict[str, Any]]:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT s.*, d.nama_daerah, COUNT(e.id) AS jumlah_evaluasi
                FROM sesi_kelas s
                JOIN daerah_kurikulum d ON s.daerah_id = d.id
                LEFT JOIN evaluasi_tutur e ON e.sesi_id = s.id
                GROUP BY s.id
                ORDER BY s.id DESC
                """
            )
            return list(cur.fetchall())


def search_kamus(query: str = "", kategori: str = "") -> list[dict[str, Any]]:
    with get_connection() as conn:
        with conn.cursor() as cur:
            sql = "SELECT * FROM kamus_adat WHERE 1=1"
            params: list[Any] = []
            if query.strip():
                like = f"%{query.strip()}%"
                sql += " AND (istilah_minang LIKE %s OR arti_indonesia LIKE %s OR contoh_kalimat LIKE %s)"
                params.extend([like, like, like])
            if kategori.strip():
                sql += " AND kategori = %s"
                params.append(kategori.strip())
            sql += " ORDER BY id ASC"
            cur.execute(sql, params)
            return list(cur.fetchall())


def save_parent_card(
    sesi_id: int,
    judul: str,
    ringkasan: str,
    kosakata: list[str],
    pertanyaan_pemantik: list[str],
) -> int:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO kartu_obrolan_kampuang (sesi_id, judul, ringkasan, kosakata_json, pertanyaan_json)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    sesi_id,
                    judul,
                    ringkasan,
                    json.dumps(kosakata, ensure_ascii=False),
                    json.dumps(pertanyaan_pemantik, ensure_ascii=False),
                ),
            )
            return int(cur.lastrowid)


def reset_demo_session() -> int:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SET FOREIGN_KEY_CHECKS = 0")
            cur.execute("TRUNCATE TABLE evaluasi_tutur")
            cur.execute("TRUNCATE TABLE kartu_obrolan_kampuang")
            cur.execute("TRUNCATE TABLE sesi_kelas")
            cur.execute("SET FOREIGN_KEY_CHECKS = 1")
        seed_demo_session(conn)
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM sesi_kelas ORDER BY id DESC LIMIT 1")
            return int(cur.fetchone()["id"])


if __name__ == "__main__":
    db_name = init_mysql_db()
    sessions = list_sessions()
    report = get_session_kktp_report(sessions[0]["id"])
    kamus_count = len(search_kamus())
    print(
        json.dumps(
            {
                "mysql_database": db_name,
                "host": get_mysql_config()["host"],
                "port": get_mysql_config()["port"],
                "sessions": len(sessions),
                "demo_session_students": report["total_siswa"] if report else 0,
                "demo_avg_score": report["rata_rata_skor"] if report else 0,
                "kamus_terms_seeded": kamus_count,
            },
            indent=2,
            ensure_ascii=False,
        )
    )


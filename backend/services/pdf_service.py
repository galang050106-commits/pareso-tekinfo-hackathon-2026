"""ReportLab A4 KKTP PDF generator and Kartu Obrolan Kampuang builder for PARESO."""

from __future__ import annotations

import io
import re
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from backend.schemas import KktpPdfRequest, ParentCardRequest
from backend.services import curriculum_service, db_service

MAROON = colors.HexColor("#7A1C1C")
GOLD = colors.HexColor("#C59B27")
CREAM = colors.HexColor("#FBF8F1")
ROW_ALT = colors.HexColor("#FAF5EA")
BORDER = colors.HexColor("#D8CBB8")
TEXT_DARK = colors.HexColor("#1F2937")
TEXT_MUTED = colors.HexColor("#4B5563")


def sanitize_pdf_text(text: str) -> str:
    """Replace non-Latin/smart punctuation with clean WinAnsi-safe equivalents for Helvetica."""
    if not text:
        return ""
    replacements = {
        "\u2014": "-",
        "\u2013": "-",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2194": "<->",
        "\u2192": "->",
        "\u2022": "*",
        "\u00a0": " ",
    }
    cleaned = str(text)
    for src, dst in replacements.items():
        cleaned = cleaned.replace(src, dst)
    # Strip any remaining characters outside basic Latin-1 so ReportLab never renders boxes
    cleaned = cleaned.encode("latin-1", errors="ignore").decode("latin-1")
    return re.sub(r"\s+", " ", cleaned).strip()


def _escape_xml(text: str) -> str:
    safe = sanitize_pdf_text(text)
    return safe.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _resolve_rows(req: KktpPdfRequest) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Use supplied student rows or fall back to active DB session rows."""
    meta = {
        "sekolah": req.sekolah,
        "nama_guru": req.nama_guru,
        "kelas": req.kelas,
        "daerah": req.daerah,
        "regulasi": req.regulasi,
        "tanggal": req.tanggal,
        "topik": req.topik,
        "catatan_guru": req.catatan_guru,
    }
    if req.siswa:
        rows = [
            {
                "nama": s.nama,
                "lawan_bicara": s.lawan_bicara,
                "kalimat": s.kalimat,
                "target_kato": s.target_kato,
                "jenis_pelanggaran": s.jenis_pelanggaran,
                "skor": s.skor,
                "predikat": s.predikat,
            }
            for s in req.siswa
        ]
        return meta, rows

    report = db_service.get_session_kktp_report(req.sesi_id)
    if not report:
        return meta, []

    sesi = report["sesi"]
    meta["sekolah"] = sesi.get("sekolah", meta["sekolah"])
    meta["nama_guru"] = sesi.get("nama_guru", meta["nama_guru"])
    meta["kelas"] = sesi.get("kelas", meta["kelas"])
    meta["daerah"] = f"{sesi.get('nama_daerah', '')} ({sesi.get('nama_mapel', '')})".strip() or meta["daerah"]
    meta["regulasi"] = sesi.get("regulasi", meta["regulasi"])
    meta["topik"] = sesi.get("topik", meta["topik"])
    if not meta["catatan_guru"]:
        meta["catatan_guru"] = sesi.get("catatan_guru", "")

    rows = [
        {
            "nama": e.get("nama_siswa", "Siswa"),
            "lawan_bicara": e.get("lawan_bicara", "Mamak"),
            "kalimat": e.get("input_raw", ""),
            "target_kato": e.get("target_kato", "kato_mandaki").replace("_", " ").title(),
            "jenis_pelanggaran": e.get("jenis_pelanggaran", "sesuai_adab"),
            "skor": int(e.get("skor_kesantunan", 0)),
            "predikat": e.get("predikat_kktp", "BSH"),
        }
        for e in report.get("evaluasi", [])
    ]
    return meta, rows


def generate_kktp_pdf(req: KktpPdfRequest) -> bytes:
    """Render an A4 KKTP classroom assessment PDF and return raw PDF bytes."""
    meta, rows = _resolve_rows(req)

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
        title="Laporan Penilaian KKTP PARESO",
        author="PARESO Co-Teacher AI",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "ParesoTitle", parent=styles["Heading1"], fontSize=16, leading=19, textColor=MAROON, spaceAfter=2
    )
    subtitle_style = ParagraphStyle(
        "ParesoSubtitle", parent=styles["Normal"], fontSize=9.5, leading=12, textColor=TEXT_MUTED, spaceAfter=6
    )
    section_style = ParagraphStyle(
        "ParesoSection", parent=styles["Heading2"], fontSize=11, leading=14, textColor=MAROON, spaceBefore=8, spaceAfter=4
    )
    cell_style = ParagraphStyle(
        "ParesoCell", parent=styles["Normal"], fontSize=8.3, leading=10.5, textColor=TEXT_DARK
    )
    cell_bold = ParagraphStyle(
        "ParesoCellBold", parent=cell_style, fontName="Helvetica-Bold"
    )
    footer_style = ParagraphStyle(
        "ParesoFooter", parent=styles["Normal"], fontSize=7.8, leading=10, textColor=TEXT_MUTED
    )

    story: list[Any] = []

    # Marawa Header Accent
    story.append(HRFlowable(width="100%", thickness=3.5, color=MAROON, spaceAfter=4))
    story.append(Paragraph("LAPORAN PENILAIAN KELAS (KKTP) - PARESO", title_style))
    story.append(
        Paragraph(
            "Asisten AI Adaptif Muatan Lokal Minangkabau Sekolah Dasar | Raso untuk membimbing, Pareso untuk memeriksa.",
            subtitle_style,
        )
    )
    story.append(HRFlowable(width="100%", thickness=1.5, color=GOLD, spaceAfter=8))

    # Session Metadata Table
    meta_rows = [
        [Paragraph("<b>Sekolah / Guru</b>", cell_style), Paragraph(_escape_xml(f"{meta['sekolah']} ({meta['nama_guru']})"), cell_style)],
        [Paragraph("<b>Kelas & Jenjang</b>", cell_style), Paragraph(_escape_xml(meta["kelas"]), cell_style)],
        [Paragraph("<b>Profil Daerah</b>", cell_style), Paragraph(_escape_xml(f"{meta['daerah']} - {meta['regulasi']}"), cell_style)],
        [Paragraph("<b>Topik & Tanggal</b>", cell_style), Paragraph(_escape_xml(f"{meta['topik']} ({meta['tanggal']})"), cell_style)],
    ]
    meta_table = Table(meta_rows, colWidths=[42 * mm, 138 * mm])
    meta_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), CREAM),
                ("BACKGROUND", (1, 0), (1, -1), colors.white),
                ("BOX", (0, 0), (-1, -1), 0.75, BORDER),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(meta_table)
    story.append(Spacer(1, 6))

    # Student Scores Table
    story.append(Paragraph("1. Rekapitulasi Praktik Etika Tutur Siswa", section_style))

    header_row = [
        Paragraph("<b>No</b>", ParagraphStyle("H", parent=cell_bold, textColor=colors.white)),
        Paragraph("<b>Nama Siswa</b>", ParagraphStyle("H", parent=cell_bold, textColor=colors.white)),
        Paragraph("<b>Kalimat & Lawan Bicara</b>", ParagraphStyle("H", parent=cell_bold, textColor=colors.white)),
        Paragraph("<b>Target Kato</b>", ParagraphStyle("H", parent=cell_bold, textColor=colors.white)),
        Paragraph("<b>Skor</b>", ParagraphStyle("H", parent=cell_bold, textColor=colors.white)),
        Paragraph("<b>KKTP</b>", ParagraphStyle("H", parent=cell_bold, textColor=colors.white)),
    ]
    table_data: list[list[Any]] = [header_row]

    valid_scores: list[int] = []
    pred_counts = {"SB": 0, "BSH": 0, "MB": 0, "BB": 0}
    violation_counts: dict[str, int] = {}

    for idx, row in enumerate(rows, start=1):
        pred = sanitize_pdf_text(row.get("predikat", "BSH")).upper()
        if pred in pred_counts:
            pred_counts[pred] += 1
        skor = int(row.get("skor", 0))
        if pred != "N/A":
            valid_scores.append(skor)
        vio = row.get("jenis_pelanggaran", "sesuai_adab")
        if vio not in {"sesuai_adab", "input_di_luar_konteks", ""}:
            violation_counts[vio] = violation_counts.get(vio, 0) + 1

        utterance_text = f"<i>\"{_escape_xml(row.get('kalimat', '-'))}\"</i><br/><font size='7.5' color='#555555'>Lawan bicara: {_escape_xml(row.get('lawan_bicara', '-'))}</font>"
        table_data.append(
            [
                Paragraph(str(idx), cell_style),
                Paragraph(_escape_xml(row.get("nama", "Siswa")), cell_bold),
                Paragraph(utterance_text, cell_style),
                Paragraph(_escape_xml(row.get("target_kato", "Kato Mandaki")), cell_style),
                Paragraph(str(skor), cell_bold),
                Paragraph(pred, cell_bold),
            ]
        )

    if not rows:
        table_data.append([Paragraph("-", cell_style), Paragraph("Belum ada data", cell_style), Paragraph("-", cell_style), Paragraph("-", cell_style), Paragraph("0", cell_style), Paragraph("-", cell_style)])

    score_table = Table(table_data, colWidths=[10 * mm, 28 * mm, 76 * mm, 32 * mm, 16 * mm, 18 * mm], repeatRows=1)
    t_style = [
        ("BACKGROUND", (0, 0), (-1, 0), MAROON),
        ("BOX", (0, 0), (-1, -1), 0.75, BORDER),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
    ]
    for r_idx in range(1, len(table_data)):
        if r_idx % 2 == 0:
            t_style.append(("BACKGROUND", (0, r_idx), (-1, r_idx), ROW_ALT))
    score_table.setStyle(TableStyle(t_style))
    story.append(score_table)
    story.append(Spacer(1, 6))

    # Summary & Recommendation
    avg_score = round(sum(valid_scores) / len(valid_scores), 1) if valid_scores else 0.0
    if violation_counts:
        top_vio = sorted(violation_counts.items(), key=lambda x: x[1], reverse=True)
        vio_summary = ", ".join(f"{k.replace('_', ' ')} ({v}x)" for k, v in top_vio)
    else:
        vio_summary = "Tidak ada pelanggaran adab tutur tercatat."

    auto_note = meta["catatan_guru"] or (
        "Siswa disarankan terus berlatih menggunakan sapaan hormat (Mamak/Amak/Guru) dan kata ganti diri 'Ambo' pada Kato Mandaki serta membiasakan permohonan santun tanpa nada perintah."
    )

    story.append(Paragraph("2. Ringkasan Ketercapaian & Tindak Lanjut", section_style))
    summary_rows = [
        [Paragraph("<b>Rata-rata Skor Kelas</b>", cell_style), Paragraph(f"{avg_score} / 100 (Total {len(rows)} peserta)", cell_style)],
        [
            Paragraph("<b>Distribusi Predikat KKTP</b>", cell_style),
            Paragraph(
                f"Sangat Baik (SB): {pred_counts['SB']} | Berkembang Sesuai Harapan (BSH): {pred_counts['BSH']} | Mulai Berkembang (MB): {pred_counts['MB']} | Belum Berkembang (BB): {pred_counts['BB']}",
                cell_style,
            ),
        ],
        [Paragraph("<b>Temuan Adab Terbanyak</b>", cell_style), Paragraph(_escape_xml(vio_summary), cell_style)],
        [Paragraph("<b>Catatan & Rekomendasi Guru</b>", cell_style), Paragraph(_escape_xml(auto_note), cell_style)],
    ]
    summary_table = Table(summary_rows, colWidths=[48 * mm, 132 * mm])
    summary_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), CREAM),
                ("BOX", (0, 0), (-1, -1), 0.75, BORDER),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(summary_table)
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=0.75, color=BORDER, spaceAfter=4))
    story.append(
        Paragraph(
            "Dihasilkan otomatis oleh PARESO (Local-First Hybrid AI) | Rujukan: Kato Nan Ampek, Sumbang Duo Baleh, dan Kurikulum Mulok SD Sumatera Barat.",
            footer_style,
        )
    )

    doc.build(story)
    return buffer.getvalue()


def build_parent_card(req: ParentCardRequest) -> dict[str, Any]:
    """Generate Kartu Obrolan Kampuang summary & prompts for parents at home."""
    curr = curriculum_service.get_curriculum(region=req.region, phase=req.phase)
    phase_info = curr["phase_info"]
    region_info = curr["region_info"]
    sesi_steps = phase_info.get("sesi_7_langkah", {})

    kosakata = sesi_steps.get("2_tujuan_kosakata", {}).get("kosakata_kunci", ["Mamak", "Ambo", "Tumpang Lalu"])[:3]
    kompetensi = phase_info.get("kompetensi", "Melatih adab bertutur santun sesuai Kato Nan Ampek.")

    judul = f"Obrolan Kampuang - {req.topik}"
    ringkasan = (
        f"Pada pembelajaran {region_info.get('nama_mapel', 'Mulok Minangkabau')} ({phase_info.get('nama', req.phase)}) "
        f"di {region_info.get('nama_daerah', 'Sumatera Barat')}, anak berlatih: {kompetensi}"
    )

    if req.phase == "fase_c":
        pertanyaan = [
            "Nak, bagaimana cara halus berbicara dengan Urang Sumando atau orang yang disegani memakai Kato Malereng?",
            "Perilaku Sumbang Duo Baleh apa saja yang perlu kita jaga saat bertamu atau berkumpul bersama keluarga?",
        ]
    elif req.phase == "fase_b":
        pertanyaan = [
            "Nak, apa bedanya cara kita berbicara kepada Guru (Kato Mandaki) dan kepada Adik (Kato Manurun)?",
            "Contoh kata santun apa yang bisa kita pakai di rumah hari ini?",
        ]
    else:
        pertanyaan = [
            "Nak, kalau ingin mengajak Mamak atau Apak makan, kata sapaan apa yang paling santun dipakai?",
            "Mengapa kita memakai kata 'Ambo' dan menghindari kata 'waang' saat berbicara dengan orang yang lebih tua?",
        ]

    card_id = db_service.save_parent_card(
        sesi_id=req.sesi_id,
        judul=judul,
        ringkasan=ringkasan,
        kosakata=kosakata,
        pertanyaan_pemantik=pertanyaan,
    )

    return {
        "card_id": card_id,
        "judul": judul,
        "daerah": region_info.get("nama_daerah", req.region),
        "jenjang": phase_info.get("nama", req.phase),
        "ringkasan": ringkasan,
        "kosakata": kosakata,
        "pertanyaan_pemantik": pertanyaan,
    }

"""Pydantic v2 request and response schemas for PARESO FastAPI backend."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class EvaluateRequest(BaseModel):
    input_text: str = Field(..., description="Kalimat lisan atau tulisan siswa.")
    lawan_bicara: str = Field(default="Mamak", description="Peran lawan bicara dalam dialog adat.")
    fase: str = Field(default="fase_a", description="Jenjang kelas SD: fase_a, fase_b, atau fase_c.")
    region: str = Field(default="padang", description="Profil daerah kurikulum: padang, tanah_datar, umum_sumbar.")
    offline_mode: bool = Field(default=False, description="Aktifkan mode cadangan luring penuh.")
    use_cloud: bool = Field(default=False, description="Gunakan pengayaan Gemini API bila tersedia.")
    sesi_id: int | None = Field(default=None, description="ID sesi kelas opsional.")
    nama_siswa: str = Field(default="Siswa Kelas", description="Nama siswa untuk rekap KKTP.")
    mode_pengguna: str = Field(default="guru", description="Asal mode: guru atau siswa.")


class KktpStudentRow(BaseModel):
    nama: str = Field(default="Siswa")
    lawan_bicara: str = Field(default="Mamak")
    kalimat: str = Field(default="")
    target_kato: str = Field(default="Kato Mandaki")
    jenis_pelanggaran: str = Field(default="sesuai_adab")
    skor: int = Field(default=80, ge=0, le=100)
    predikat: str = Field(default="BSH")


class KktpPdfRequest(BaseModel):
    sekolah: str = Field(default="SDN 01 Padang")
    nama_guru: str = Field(default="Guru Mulok")
    kelas: str = Field(default="Kelas 2 (Fase A)")
    daerah: str = Field(default="Kota Padang (Mulok Keminangkabauan)")
    regulasi: str = Field(default="Perwali Padang No. 6 Tahun 2024")
    tanggal: str = Field(default="2026-12-19")
    topik: str = Field(default="Etika Tutur Kato Nan Ampek")
    catatan_guru: str = Field(default="")
    sesi_id: int | None = Field(default=None)
    siswa: list[KktpStudentRow] = Field(default_factory=list)


class ParentCardRequest(BaseModel):
    region: str = Field(default="padang")
    phase: str = Field(default="fase_a")
    topik: str = Field(default="Kato Mandaki kepada Mamak & Guru")
    sesi_id: int | None = Field(default=None)
    siswa: list[KktpStudentRow] = Field(default_factory=list)


class AnalyticsSummaryRequest(BaseModel):
    sesi_id: int | None = Field(default=None)
    siswa: list[KktpStudentRow] = Field(default_factory=list)


class CompanionChatRequest(BaseModel):
    message: str = Field(..., description="Pertanyaan atau perintah bebas siswa kepada Angku Pareso.")
    current_chapter: str = Field(default="cover", description="Halaman/bab aktif di E-Book.")
    current_region: str = Field(default="padang", description="Kota/daerah aktif pada peta atau profil.")
    phase: str = Field(default="fase_b", description="Jenjang kelas SD: fase_a, fase_b, fase_c.")
    user_call: str = Field(default="nak", description="Panggilan singkat user (nak, cu, atau akhiran nama custom).")
    offline_mode: bool = Field(default=False, description="Aktifkan mode luring tanpa pemanggilan cloud.")


class TtsRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1200, description="Naskah yang akan disuarakan.")
    persona: str = Field(
        default="angku",
        description="Gaya intonasi suara: angku (hangat/tenang), story (Ibu Guru/cerita), celebrate (bangga).",
    )
    offline_mode: bool = Field(default=False, description="Jika True, lewati sintesis neural daring.")


class HealthResponse(BaseModel):
    status: str
    model_version: str
    rag_docs: int
    db_backend: str
    sources: dict[str, Any]

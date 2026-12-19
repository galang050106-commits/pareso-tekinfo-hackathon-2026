"""Validator aset audio MP3 dan ekspresi PNG Angku Pareso terhadap kontrak PRD PARESO v2.0."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
KAMUS_PATH = BASE_DIR / "datasets" / "kamus_mini_30_istilah.json"
AUDIO_DIR = BASE_DIR / "assets_studio" / "audio"
ANGKU_DIR = BASE_DIR / "assets_studio" / "angku"

REQUIRED_ANGKU_PNG = [
    "sapa.png",
    "dengar.png",
    "pikir.png",
    "bicara.png",
    "senang.png",
    "petunjuk.png",
    "rayakan.png",
    "angku_pareso.png",
]

CORE_12_MP3 = [
    "kato_nan_ampek.mp3",
    "kato_mandaki.mp3",
    "kato_malereng.mp3",
    "kato_manurun.mp3",
    "kato_mandata.mp3",
    "sumbang_duo_baleh.mp3",
    "raso_jo_pareso.mp3",
    "mamak.mp3",
    "urang_sumando.mp3",
    "ambo.mp3",
    "tumpang_lalu.mp3",
    "tarimo_kasih.mp3",
]


def validate_angku_pngs(angku_dir: Path = ANGKU_DIR) -> tuple[list[str], list[str]]:
    """Return (present_files, missing_or_empty_files) for Angku Pareso PNGs."""
    present: list[str] = []
    missing: list[str] = []
    for fname in REQUIRED_ANGKU_PNG:
        fpath = angku_dir / fname
        if fpath.is_file() and fpath.stat().st_size > 0:
            present.append(fname)
        else:
            missing.append(fname)
    return present, missing


def validate_audio_mp3s(
    kamus_path: Path = KAMUS_PATH, audio_dir: Path = AUDIO_DIR
) -> dict[str, list[str]]:
    """Validate MP3 files in audio_dir against audio_key entries in kamus_mini_30_istilah.json."""
    data = json.loads(kamus_path.read_text(encoding="utf-8"))
    expected_keys = [term["audio_key"] for term in data.get("terms", [])]
    expected_set = set(expected_keys)

    present: list[str] = []
    missing: list[str] = []
    empty: list[str] = []

    for key in expected_keys:
        fpath = audio_dir / key
        if not fpath.is_file():
            missing.append(key)
        elif fpath.stat().st_size == 0:
            empty.append(key)
        else:
            present.append(key)

    unexpected: list[str] = []
    if audio_dir.is_dir():
        for fpath in sorted(audio_dir.iterdir()):
            if fpath.is_file() and fpath.suffix.lower() == ".mp3" and fpath.name not in expected_set:
                unexpected.append(fpath.name)

    core_missing = [k for k in CORE_12_MP3 if k not in present]

    return {
        "expected": expected_keys,
        "present": present,
        "missing": missing,
        "empty": empty,
        "unexpected": unexpected,
        "core_missing": core_missing,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Validasi aset visual & audio PARESO.")
    parser.add_argument(
        "--strict-core",
        action="store_true",
        help="Kembalikan exit code 1 apabila 12 MP3 inti wajib belum lengkap.",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Kembalikan exit code 1 apabila ada dari 30 MP3 yang belum lengkap.",
    )
    args = parser.parse_args()

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    png_ok, png_missing = validate_angku_pngs()
    audio_res = validate_audio_mp3s()

    print("=== Validasi Aset Visual Angku Pareso ===")
    print(f"Lengkap: {len(png_ok)}/{len(REQUIRED_ANGKU_PNG)}")
    if png_missing:
        print("Belum ada/kosong:", ", ".join(png_missing))

    print("\n=== Validasi Aset Audio MP3 (Kamus Mini 30 Istilah) ===")
    total = len(audio_res["expected"])
    core_ok = len(CORE_12_MP3) - len(audio_res["core_missing"])
    print(f"MP3 Inti Wajib (12): {core_ok}/{len(CORE_12_MP3)}")
    print(f"Total Kamus Mini (30): {len(audio_res['present'])}/{total}")
    if audio_res["empty"]:
        print("File kosong (0 byte):", ", ".join(audio_res["empty"]))
    if audio_res["unexpected"]:
        print("Nama file .mp3 tidak sesuai kontrak audio_key:", ", ".join(audio_res["unexpected"]))
    if audio_res["core_missing"]:
        print("12 MP3 inti belum ada:", ", ".join(audio_res["core_missing"]))

    if png_missing or audio_res["empty"] or audio_res["unexpected"]:
        return 1
    if args.strict_core and audio_res["core_missing"]:
        return 1
    if args.strict and audio_res["missing"]:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

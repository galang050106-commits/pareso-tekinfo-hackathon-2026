"""Validator aset audio MP3 dan ekspresi PNG Angku Pareso terhadap kontrak PRD PARESO v2.0."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
KAMUS_PATH = BASE_DIR / "datasets" / "kamus_mini_30_istilah.json"
AUDIO_DIR = BASE_DIR / "assets_studio" / "audio" / "mp3"
ANGKU_DIR = BASE_DIR / "assets_studio" / "angku"

REQUIRED_ANGKU_PNG = [
    "sapa.png",
    "dengar.png",
    "pikir.png",
    "bicara.png",
    "senang.png",
    "petunjuk.png",
    "rayakan.png",
]


def validate_angku_pngs(angku_dir: Path = ANGKU_DIR) -> tuple[list[str], list[str]]:
    """Return (present_files, missing_or_empty_files) for the 7 Angku Pareso PNGs."""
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
            if fpath.is_file() and fpath.name not in expected_set:
                unexpected.append(fpath.name)

    return {
        "expected": expected_keys,
        "present": present,
        "missing": missing,
        "empty": empty,
        "unexpected": unexpected,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Validasi aset visual & audio PARESO.")
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Kembalikan exit code 1 apabila ada MP3 yang belum lengkap atau kosong.",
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
    print(f"Tersedia: {len(audio_res['present'])}/{total}")
    if audio_res["empty"]:
        print("File kosong (0 byte):", ", ".join(audio_res["empty"]))
    if audio_res["unexpected"]:
        print("Nama file tidak sesuai kontrak audio_key:", ", ".join(audio_res["unexpected"]))
    if audio_res["missing"]:
        print(f"Belum direkam ({len(audio_res['missing'])}):", ", ".join(audio_res["missing"]))

    if png_missing or audio_res["empty"] or audio_res["unexpected"]:
        return 1
    if args.strict and audio_res["missing"]:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())


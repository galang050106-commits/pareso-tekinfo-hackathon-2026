"""Generate warm, expressive offline Neural MP3 audio assets for PARESO v3.0.

Generates:
1. 30 mandatory Kamus Mini MP3s -> assets_studio/audio/ & frontend/public/audio/
2. E-Book greetings, hotspots, regional legends, Kato explanations & story slides -> frontend/public/audio/ebook/
3. Lookup manifest -> frontend/src/features/ebook/data/audioManifest.json
"""

from __future__ import annotations

import asyncio
import hashlib
import json
import shutil
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BASE_DIR))

import edge_tts  # noqa: E402

from backend.services.tts_service import PERSONA_PROFILES, prepare_spoken_text  # noqa: E402

KAMUS_PATH = BASE_DIR / "datasets" / "kamus_mini_30_istilah.json"
COMPANION_PACK_PATH = (
    BASE_DIR / "frontend" / "src" / "features" / "ebook" / "data" / "companion_character_pack.json"
)
ASSETS_AUDIO_DIR = BASE_DIR / "assets_studio" / "audio"
PUBLIC_AUDIO_DIR = BASE_DIR / "frontend" / "public" / "audio"
PUBLIC_EBOOK_DIR = PUBLIC_AUDIO_DIR / "ebook"
MANIFEST_PATH = (
    BASE_DIR / "frontend" / "src" / "features" / "ebook" / "data" / "audioManifest.json"
)


def text_digest(text: str) -> str:
    clean = " ".join((text or "").strip().split())
    return hashlib.sha1(clean.encode("utf-8")).hexdigest()[:16]


async def synth_one(
    sem: asyncio.Semaphore,
    spoken_raw: str,
    dest: Path,
    persona: str = "angku",
) -> None:
    if dest.is_file() and dest.stat().st_size > 1024:
        return
    spoken = prepare_spoken_text(spoken_raw)
    if not spoken:
        return
    profile = PERSONA_PROFILES.get(persona, PERSONA_PROFILES["angku"])
    dest.parent.mkdir(parents=True, exist_ok=True)
    async with sem:
        comm = edge_tts.Communicate(
            spoken,
            voice=profile["voice"],
            rate=profile["rate"],
            pitch=profile["pitch"],
        )
        await comm.save(str(dest))


async def build_all() -> None:
    ASSETS_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_EBOOK_DIR.mkdir(parents=True, exist_ok=True)

    sem = asyncio.Semaphore(5)
    tasks: list[asyncio.Future] = []
    manifest: dict[str, str] = {}

    def register(text: str, rel_url: str, dest_path: Path, persona: str = "angku") -> None:
        manifest[text_digest(text)] = rel_url
        tasks.append(asyncio.ensure_future(synth_one(sem, text, dest_path, persona)))

    # 1. 30 Kamus Mini istilah (required by validate_audio_assets.py & MiniDictionaryDrawer)
    kamus = json.loads(KAMUS_PATH.read_text(encoding="utf-8"))
    for term in kamus.get("terms", []):
        audio_key = term["audio_key"]
        text = f"{term['istilah_minang']}. {term.get('contoh_kalimat') or term['arti_indonesia']}"
        fe_dest = PUBLIC_AUDIO_DIR / audio_key
        register(text, f"/audio/{audio_key}", fe_dest, persona="angku")

    # 2. Companion greetings (sanitize ':' -> '_' for Windows filenames)
    pack = json.loads(COMPANION_PACK_PATH.read_text(encoding="utf-8"))
    for key, obj in pack.get("chapter_greetings", {}).items():
        text = obj.get("text", "")
        if text:
            safe_key = key.replace(":", "_")
            fname = f"greet_{safe_key}.mp3"
            register(text, f"/audio/ebook/{fname}", PUBLIC_EBOOK_DIR / fname, persona="angku")

    # 2b. Revisit greetings (matched verbatim to useCompanionController.js)
    revisit_clips = {
        "revisit_cover": "Halaman muko buku ko kembali dibuka. Pegang niat elok sabalum manyimak isinyo.",
        "revisit_1": "Halaman ko paralu disimak elok-elok, sebab dasar adat indak cukup dibaco sakali.",
        "revisit_2": "Kembali ka halaman ko rancak, asal dipahami maknanyo bukan cuma dihafal.",
        "revisit_3": "Di siko ado nilai luhur nan patuik ditimbang ulang dengan pikiran janiah.",
    }
    for key, text in revisit_clips.items():
        fname = f"{key}.mp3"
        register(text, f"/audio/ebook/{fname}", PUBLIC_EBOOK_DIR / fname, persona="angku")

    # 3. TOC phase greetings
    phase_greetings = {
        "phase_fase_a": "Salamaik datang, Nak! Mari kito baraja adab batanyo jo bakato lambuik untuak kelas 1 sampai 2 SD.",
        "phase_fase_b": "Salamaik datang, Nak! Pilih bab pelajaran Keminangkabauan kelas 3 jo 4 hari ko.",
        "phase_fase_c": "Salamaik datang, Anak Hebat kelas 5 jo 6! Mari dalami Kato Nan Ampek jo Sumbang Duo Baleh.",
    }
    for key, text in phase_greetings.items():
        fname = f"{key}.mp3"
        register(text, f"/audio/ebook/{fname}", PUBLIC_EBOOK_DIR / fname, persona="angku")

    # 4. Interactive E-Book static scripts
    ebook_clips = [
        (
            "hotspot_gonjong",
            "Atok gonjong Rumah Gadang maingekan kito untuak manyalasaikan masalah jo akal budi sarato damai!",
            "angku",
        ),
        (
            "hotspot_rangkiang",
            "Rangkiang ko bukti urang Minangkabau sajak dulu mamikiakan kasejahteraan basamo jo sikap hemat!",
            "angku",
        ),
        (
            "hotspot_mahat",
            "Dari alam sarato nagari nan asri ko lahia falsafah baraja sepanjang hayat: Alam Takambang Jadi Guru.",
            "angku",
        ),
        (
            "region_padang",
            "Dari pesisir pantai barat Padang ko, kito caliak baa urang Minang manjago sopan santun jo keterbukaan di kota palabuahan.",
            "angku",
        ),
        (
            "region_pariaman",
            "Iko Kota Pariaman, Nak! Di tapian lauik ko terkenal tradisi Hoyak Tabuik jo tabuhan Gandang Tasa sarato makanan khas Sala Lauak nan renyah.",
            "angku",
        ),
        (
            "region_bukittinggi",
            "Bukittinggi di dataran tinggi sajuak ko manyimpan jejak sejarah Jam Gadang, jasa Bung Hatta, jo keindahan Ngarai Sianok.",
            "angku",
        ),
        (
            "region_payakumbuh",
            "Iko Payakumbuh jo Lima Puluh Kota, Nak! Di Nagari Mahat ado batu menhir kuno bukti niniak muyang kito lahia di Luhak Nan Bungsu nan janiah aianyo.",
            "angku",
        ),
        (
            "quiz_win_padang",
            "Rancak bana! Museum Adityawarman menjadi pusat pelestarian sejarah Minangkabau di Kota Padang.",
            "celebrate",
        ),
        (
            "quiz_win_pariaman",
            "Batua! Hoyak Tabuik adolah warisan budaya pesisir Pariaman nan manunjuakan kekompakan warga.",
            "celebrate",
        ),
        (
            "quiz_win_bukittinggi",
            "Hebat! Jam Gadang dibangun tahun 1926 dan beratap gonjong sebagai identitas adat Minangkabau.",
            "celebrate",
        ),
        (
            "quiz_win_payakumbuh",
            "Batua bana! Pacu Itiak adolah tradisi unik Payakumbuh nan maajak warga bakumpua jo basorak rami!",
            "celebrate",
        ),
        (
            "story_slide_1",
            "Siti dan Budi berpamitan mencium tangan Amak dan Apak sebelum ke sekolah. Saat melewati Mamak di surambi, keduanya membungkuk sambil berkata 'Tumpang lalu, Mak.'",
            "angku",
        ),
        (
            "story_slide_2",
            "Di kelas, semua siswa menerapkan Sumbang Duduak dan Adab Batanyo: mengacungkan tangan dulu sebelum bertanya agar suasana belajar tertib dan nyaman.",
            "angku",
        ),
        (
            "story_slide_3",
            "Saat istirahat, Budi mengajak teman sebaya bermain tanpa mengejek dan membantu adik kelas yang terjatuh dengan Kato Manurun yang lembut.",
            "angku",
        ),
        (
            "ranji_win",
            "Batua bana, Nak! Suku di Minangkabau diwariskan manuruik garih katurunan ibu atau Amak, yaitu sistem matrilineal!",
            "celebrate",
        ),
        (
            "kato_row_mandaki",
            "Kato Mandaki dipakai dari yang lebih muda kepada yang lebih tua atau guru. Hindari kata kasar seperti 'waang' atau nada memerintah. Contoh: \"Assalamualaikum Mak, buliah ambo batanyo sabanta?\"",
            "angku",
        ),
        (
            "kato_row_malereng",
            "Kato Malereng mengajarkan empati tinggi kepada kerabat yang disegani seperti Urang Sumando dengan kalimat halus tidak langsung memerintah. Contoh: \"Maaf Uda Sumando, kok ado wakatu lapang, elok kito basamo-samo manyusun tampek.\"",
            "angku",
        ),
        (
            "kato_row_manurun",
            "Kato Manurun membimbing adik atau yang lebih muda dengan hangat dan penuh kasih, bukan membentak. Contoh: \"Ndak baa do Diak, mari Uda bantu merapikan bukunya pelan-pelan.\"",
            "angku",
        ),
        (
            "kato_row_mandata",
            "Walau berbicara dengan teman sebaya, Kato Mandata tetap menjaga sopan santun tanpa ejekan dan kata kasar. Contoh: \"Sanak, awak baco carito Luhak Nan Tigo basamo-samo yuk!\"",
            "angku",
        ),
        (
            "falsafah_alam",
            "Belajar hal baik dari alam sekitar dan kehidupan sehari-hari. Contoh di sekolah: Merawat tanaman sekolah dan menjaga kebersihan kelas.",
            "angku",
        ),
        (
            "falsafah_adat",
            "Kebiasaan adat Minang selalu sejalan dengan ajaran agama yang mulia. Contoh di sekolah: Mengucap salam saat datang serta jujur dan amanah.",
            "angku",
        ),
        (
            "falsafah_raso",
            "Menggunakan perasaan peduli (raso) dan pikiran jernih (pareso) sebelum berbicara. Contoh di sekolah: Memilih kata yang baik agar teman dan guru merasa senang.",
            "angku",
        ),
    ]
    for clip_id, text, persona in ebook_clips:
        fname = f"{clip_id}.mp3"
        register(text, f"/audio/ebook/{fname}", PUBLIC_EBOOK_DIR / fname, persona=persona)

    await asyncio.gather(*tasks)

    # Mirror the 30 Kamus MP3 files into assets_studio/audio/ so validate_audio_assets.py --strict passes 30/30
    for term in kamus.get("terms", []):
        src = PUBLIC_AUDIO_DIR / term["audio_key"]
        dst = ASSETS_AUDIO_DIR / term["audio_key"]
        if src.is_file():
            shutil.copy2(src, dst)

    MANIFEST_PATH.write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(f"Generated {len(manifest)} expressive neural audio clips cleanly.")


if __name__ == "__main__":
    asyncio.run(build_all())


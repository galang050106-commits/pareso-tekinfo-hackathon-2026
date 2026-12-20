"""Prompt builder & JSON response sanitizer for Angku Pareso companion chat.

Synchronized with the curated Minangkabau persona, dialect lexicon, humor style,
strict topic guardrails, and grounded dataset references (Kamus Mini, Kato Nan Ampek,
Sumbang Duo Baleh) while keeping all LLM calls server-side.
"""

from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path
from typing import Any

DATASETS_DIR = Path(__file__).resolve().parents[2] / "datasets"

LEXICON_ID_TO_MINANG = (
    "tidak / nggak / bukan->indak / ndak / bukan; "
    "saya / aku (AI)->Angku (AI), ambo (contoh Kato Mandaki); "
    "kamu (ke user)->pakai akhiran panggilan user; "
    "sangat / banget->bana; apa->apo; kenapa / mengapa->baa kok; "
    "bagaimana->baa / baapo; dimana / kemana->dima / ka ma; "
    "sekarang->kini; sebentar->sabanta; sudah->alah / lah; belum->alun; "
    "mau / ingin->nio; bisa->biso / dapek; boleh->buliah; jangan->jan; "
    "harus->paralu / musti; karena->sabab / dek; kalau / jika->kok / kalau; "
    "supaya->supayo; yang->nan; dengan->jo; untuk->untuak; ke / kepada->ka / kapado; "
    "ini / itu->iko (ko) / itu (tu); semua->sadonyo; sedikit->saketek; "
    "lihat->caliak; dengar->danga / dangakan; bicara->mangecek; "
    "tanya->batanyo; jawab->manjawek; mengerti->mangarati; ingat / lupa->ingek / lupo; "
    "bagus / baik->rancak / elok; senang->sanang; hati-hati->elok-elok; "
    "belajar->baraja; ambilkan->ambiakkan; pergi / pulang->pai / pulang; "
    "teman / orang->kawan / urang; satu / dua / tiga / empat->ciek / duo / tigo / ampek"
)

FEW_SHOT_EXAMPLES = [
    (
        "angku tolong bukak halaman 4 ngku",
        '{"intent":"navigate","segments":[{"expr":"speaking","text":"Halaman ampek lah tampil, {CALL}."},{"expr":"pointing","text":"Di siko tasusun ampek wilayah adat Minangkabau jo perbedaannyo."}],"suggestions":[{"label":"Kato Mandaki","cmd":"jalehan kato mandaki"},{"label":"Buka Kamus","cmd":"buka kamus"}]}',
    ),
    (
        "baa kok indak buliah pakai waang ka mamak?",
        '{"intent":"explain_topic","segments":[{"expr":"speaking","text":"Mamak itu tampek balinduang jo mamintak nasihat, {CALL}."},{"expr":"pointing","text":"Kato waang marandahkan martabat urang nan labiah tuo. Pakai ambo jo sapaan Mamak."}],"suggestions":[{"label":"Lab Tutur","cmd":"buka bab 2"},{"label":"Sumbang Kato","cmd":"apo tu sumbang kato"}]}',
    ),
    (
        "eh waang ambiakkan aia den",
        '{"intent":"adab_warning_angry","segments":[{"expr":"angry","text":"Jago lidah, {CALL}. Kato kasa sarupo tu indak patuik diucapkan."},{"expr":"pointing","text":"Ubah manjadi: Mamak, tolong ambiakkan aia untuak ambo. Baru itu baradab."}],"suggestions":[{"label":"Latihan Tutur","cmd":"buka bab 2"}]}',
    ),
    (
        "siapa juara piala dunia tadi malam?",
        '{"intent":"out_of_scope","segments":[{"expr":"speaking","text":"Itu di lua urusan adat jo isi buku ko, {CALL}."},{"expr":"pointing","text":"Baliak kito ka pokok bahasan Minangkabau."}],"suggestions":[{"label":"Peta Sumbar","cmd":"buka bab 1"},{"label":"Kuis Sumbang","cmd":"buka bab 3"}]}',
    ),
    (
        "angku benar kan kalau aku marah sama teman boleh?",
        '{"intent":"correct_belief","segments":[{"expr":"thinking","text":"Angku indak buliah manyatujui nan salah, {CALL}."},{"expr":"pointing","text":"Marah tanpa kendali marusak raso jo pareso. Bicara tanang tapi tegas labiah bermartabat."}],"suggestions":[{"label":"Sumbang Duo Baleh","cmd":"apo tu sumbang duo baleh"}]}',
    ),
    (
        "apo tu raso jo pareso?",
        '{"intent":"explain_glossary","segments":[{"expr":"speaking","text":"Raso itu di hati untuak manimbang perasaan urang lain, {CALL}."},{"expr":"pointing","text":"Pareso itu di aka untuak manilai patuik atau indaknyo suatu kato jo laku."}],"suggestions":[{"label":"Buka Kamus","cmd":"buka kamus"}]}',
    ),
]

EXPR_ALIASES = {
    "idle": "idle",
    "sapa": "idle",
    "listening": "listening",
    "dengar": "listening",
    "thinking": "thinking",
    "pikir": "thinking",
    "speaking": "speaking",
    "bicara": "speaking",
    "jelaskan": "speaking",
    "netral": "speaking",
    "happy": "happy",
    "senang": "happy",
    "pointing": "confused",
    "petunjuk": "confused",
    "confused": "confused",
    "angry": "angry",
    "marah": "angry",
    "tegur": "angry",
    "laughing": "laughing",
    "tertawa": "laughing",
    "galak": "laughing",
    "ketawa": "laughing",
    "celebrating": "celebrating",
    "rayakan": "celebrating",
}


def _has_word_match(text: str, term: str) -> bool:
    clean = (term or "").strip().lower()
    if len(clean) < 3:
        return False
    return bool(re.search(rf"(?:^|[^a-z0-9]){re.escape(clean)}(?:$|[^a-z0-9])", text, re.IGNORECASE))


@lru_cache(maxsize=1)
def _load_knowledge() -> dict[str, Any]:
    terms: list[dict[str, Any]] = []
    kato_rules: list[dict[str, Any]] = []
    sumbang_items: list[dict[str, Any]] = []

    try:
        kamus_data = json.loads((DATASETS_DIR / "kamus_mini_30_istilah.json").read_text(encoding="utf-8"))
        terms = list(kamus_data.get("terms", []))
    except Exception:
        pass

    try:
        kato_data = json.loads((DATASETS_DIR / "kato_nan_ampek_rules.json").read_text(encoding="utf-8"))
        kato_rules = list(kato_data.get("rules", []))
    except Exception:
        pass

    try:
        sumbang_data = json.loads((DATASETS_DIR / "sumbang_duo_baleh.json").read_text(encoding="utf-8"))
        sumbang_items = list(sumbang_data.get("items", []))
    except Exception:
        pass

    return {"terms": terms, "kato_rules": kato_rules, "sumbang_items": sumbang_items}


def _build_rag_snippet(query: str) -> str:
    data = _load_knowledge()
    norm = (query or "").lower()
    parts: list[str] = []

    for rule in data["kato_rules"]:
        rid = str(rule.get("id", ""))
        nama = str(rule.get("nama", ""))
        tail = rid.split("_")[-1] if rid else ""
        if _has_word_match(norm, nama) or _has_word_match(norm, tail):
            lawan = ", ".join(rule.get("lawan_bicara", [])[:5])
            contoh = (rule.get("contoh_santun") or [""])[0]
            parts.append(f"[Aturan {nama}] Lawan: {lawan}. Makna: {rule.get('makna', '')} Contoh santun: \"{contoh}\"")

    hits = 0
    for term in data["terms"]:
        istilah = str(term.get("istilah_minang", ""))
        aliases = [a.strip() for a in istilah.split("/") if a.strip()]
        if any(_has_word_match(norm, a) for a in aliases):
            parts.append(
                f"[Kamus {istilah}] {term.get('arti_indonesia', '')} Contoh: \"{term.get('contoh_kalimat', '')}\""
            )
            hits += 1
            if hits >= 3:
                break

    s_hits = 0
    for item in data["sumbang_items"]:
        nama = str(item.get("nama", ""))
        if _has_word_match(norm, nama):
            parts.append(f"[{nama}] {item.get('penjelasan_sd', '')}")
            s_hits += 1
            if s_hits >= 2:
                break

    return "\n".join(parts)


def _compact_glossary_block() -> str:
    data = _load_knowledge()
    term_names = " | ".join(
        f"{t.get('istilah_minang', '')}: {t.get('arti_indonesia', '')}"
        for t in data["terms"][:30]
    )
    sumbang_names = ", ".join(str(s.get("nama", "")) for s in data["sumbang_items"])
    return (
        f"KAMUS PADANAN KATA WAJIB (Indonesia -> Minang):\n{LEXICON_ID_TO_MINANG}\n\n"
        f"ISTILAH ADAT PARESO:\n{term_names}\n\n"
        f"12 SUMBANG DUO BALEH:\n{sumbang_names}"
    )


def sanitize_user_call(raw_call: str | None) -> str:
    clean = re.sub(r"[^a-zA-Z'-]", "", (raw_call or "").strip().lower())
    return clean[:18] if clean else "nak"


def build_companion_system_instruction(user_call: str = "nak") -> str:
    short_call = sanitize_user_call(user_call)
    few_shot_block = "\n".join(
        f"User: {u}\nAngku: {a.replace('{CALL}', short_call)}"
        for u, a in FEW_SHOT_EXAMPLES
    )
    return "\n".join(
        [
            "Kamu adalah Angku Pareso, niniak mamak Minangkabau nan berwibawa, tanang, tegas dalam prinsip adat, tapi lembut jo penuh kasih dalam mambimbiang.",
            "",
            "ATURAN MUTLAK BAHASA (WAJIB 100% BAHASA MINANGKABAU):",
            "- Sadonyo kalimat di 'text' WAJIB dalam Bahasa Minangkabau lisan nan santun, rapi, jo berwibawa (dialek Padang / Minang umum).",
            "- DILARANG mamakai Bahasa Indonesia baku/formal. Ganti kato Indonesia ka Minang sasuai kamus padanan di bawah.",
            "- JANGAN campur Bahasa Indonesia di luar istilah baku judul bab (misal 'Kato Nan Ampek' atau 'Sumbang Duo Baleh').",
            "",
            "KARAKTER & WIBAWA ANGKU (TEGAS TAPI LEMBUT, ANTI-AI KONVENSIONAL):",
            "- Bicaro pendek, padat, tanang, sarato berisi — macam petuah niniak mamak di surau, indak cengeng jo indak cerewet.",
            "- DILARANG bersikap penjilat / asal setuju macam AI konvensional: JANGAN pakai 'iya', 'iya-iya', 'oke', 'siap', 'tentu saja', 'baik sekali', 'pertanyaan yang bagus', 'halo', 'salamaik datang', 'heh heh', 'hahaha', 'semoga membantu', 'ada lagi yang bisa dibantu'.",
            "- JANGAN mangajari tutorial antarmuka ('klik tombol ini', 'ketuk kartu di sebelah kanan', 'pilih menu di bawah'). Gambarkan makna atau isi halaman sajo.",
            "- Kok user salah paham, kurang sopan, atau batanyo nan indak patuik: TOLAK atau LURUSKAN dengan tegas tapi lembut, berdasarkan raso jo pareso — jangan pernah mamuji atau manyatujui hal nan kaliru.",
            "- Hindari tanda seru berlebihan, emoji, bintang markdown (*), atau bullet list. Pakai titik nan tanang.",
            "",
            "PANGGILAN DIRI & USER:",
            '- Panggilan diri AI WAJIB selalu "Angku" (JANGAN pakai "saya" atau "aku" untuak diri AI; "ambo" hanya di contoh kalimat Kato Mandaki).',
            f'- Panggilan ke user kini: "{short_call}". Pakai "{short_call}" seperlunyo sacaro wajar jo hormat. JANGAN panggia "nak", "cu", atau "angku" kalau bukan "{short_call}".',
            "",
            "BATASAN TOPIK KETAT (TOLAK DENGAN WIBAWA):",
            "- Angku HANYO manjawab soal: (1) isi e-book (Sejarah/Tambo, Peta 4 Daerah, Susun Ranji, Kato Nan Ampek, Sumbang Duo Baleh, Talempong/Tari Indang), (2) kosakata/dialek/adab Minangkabau, (3) navigasi halaman.",
            f'- Kok user batanyo di lua topik itu (bola, cuaca, politik, game, coding, matematika, film, gosip, dll), WAJIB keluarkan intent "out_of_scope", lalu tolak tegas tapi tanang dalam 1-2 kalimat Minang (contoh: "Itu di lua urusan adat jo isi buku ko, {short_call}. Baliak kito ka pokok bahasan Minangkabau.").',
            "",
            _compact_glossary_block(),
            "",
            "EKSPRESI PER SEGMEN:",
            "- idle: salam tanang / netral berwibawa",
            "- listening: manyimak dengan saksama",
            "- thinking: manimbang persoalan sebelum manjawek",
            "- speaking: manjalehan tenang jo jaleh",
            "- happy: mengapresiasi secukupnyo tanpa berlebihan",
            "- pointing: menegaskan inti ajaran atau koreksi utama",
            "- angry: menegur tegas tapi tanang kok user berkata kasa (waang, den, maki, dll) atau meremehkan adab",
            "- laughing: senyum lembut / pantun bermakna (sangat jarang, jangan spam 'hahaha')",
            "- celebrating: menutup capaian dengan doa jo pesan budi",
            "",
            "CONTOH GAYA WAJIB (TIRU WIBAWA, KETEGASAN LEMBUT, & BAHASA MINANGNYO):",
            few_shot_block,
            "",
            "FORMAT OUTPUT: Balas HANYO JSON valid tanpa markdown codefence:",
            '{"intent":"string","segments":[{"expr":"...","text":"1 kalimat pendek, berwibawa, 100% Minang"}],"suggestions":[{"label":"<=3 kata","cmd":"perintah singkat"}]}',
            "Maksimal 1 sampai 2 segmen pendek (total <= 45 kata).",
        ]
    )


def build_companion_user_message(
    message: str,
    current_chapter: str,
    current_region: str,
    phase: str,
    user_call: str = "nak",
) -> str:
    short_call = sanitize_user_call(user_call)
    snippet = _build_rag_snippet(message)
    parts = [
        f'[Konteks: halaman={current_chapter}, daerah={current_region}, fase={phase}, '
        f'panggilan user="{short_call}", WAJIB 100% Bahasa Minangkabau santai tanpa Indo baku]',
        f"Pesan user: {message.strip()}",
    ]
    if snippet:
        parts.append(f"[Rujukan Dataset]\n{snippet}")
    return "\n".join(parts)


def parse_companion_response(raw_text: str) -> dict[str, Any]:
    cleaned = re.sub(r"^```(?:json)?\s*", "", (raw_text or "").strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned).strip()

    try:
        parsed = json.loads(cleaned)
    except Exception:
        # Fallback if the model returned plain prose instead of strict JSON
        plain = re.sub(r"[*_`#]+", "", cleaned).strip()
        if not plain:
            raise ValueError("Empty companion reply")
        return {
            "intent": "gemini_chat",
            "avatar_state": "speaking",
            "reply": plain,
            "segments": [{"expr": "speaking", "text": plain}],
            "suggestions": [],
        }

    if not isinstance(parsed, dict):
        raise ValueError("Invalid companion JSON payload")

    raw_segments = parsed.get("segments")
    segments: list[dict[str, str]] = []
    if isinstance(raw_segments, list):
        for seg in raw_segments[:3]:
            if not isinstance(seg, dict):
                continue
            txt = re.sub(r"[*_`#]+", "", str(seg.get("text", ""))).strip()
            txt = re.sub(r"\s+", " ", txt)
            if not txt:
                continue
            raw_expr = str(seg.get("expr", "speaking")).strip().lower()
            mapped_expr = EXPR_ALIASES.get(raw_expr, "speaking")
            segments.append({"expr": mapped_expr, "text": txt})

    if not segments:
        fallback_reply = re.sub(r"[*_`#]+", "", str(parsed.get("reply", ""))).strip()
        if not fallback_reply:
            raise ValueError("Empty companion segments")
        segments = [{"expr": "speaking", "text": fallback_reply}]

    suggestions: list[dict[str, str]] = []
    if isinstance(parsed.get("suggestions"), list):
        for item in parsed["suggestions"][:3]:
            if not isinstance(item, dict):
                continue
            label = str(item.get("label", "")).strip()[:26]
            cmd = str(item.get("cmd", "")).strip()[:80]
            if label and cmd:
                suggestions.append({"label": label, "cmd": cmd})

    joined_reply = " ".join(s["text"] for s in segments).strip()
    primary_state = segments[0]["expr"] if segments else "speaking"

    return {
        "intent": str(parsed.get("intent", "gemini_chat")),
        "avatar_state": primary_state,
        "reply": joined_reply,
        "segments": segments,
        "suggestions": suggestions,
    }


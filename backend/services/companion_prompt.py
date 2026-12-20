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
    "adalah / merupakan->iyolah / adolah / tu; "
    "yang->nan; dengan->jo; dan->jo / sarato; untuk->untuak; ke / kepada->ka / kapado; "
    "dari / sejak->dari / sajak; di sini / di situ / di sana->di siko / di sinan; "
    "ini / itu->iko (ko) / itu (tu); juga->juo; lagi->lai; masih->masiah; "
    "hanya / saja->hanyo / sajo / se; sangat / banget->bana; terlalu->talampau; "
    "sudah->alah / lah; belum->alun; akan->ka; sedang->sadang; "
    "bisa / dapat->biso / dapek; boleh->buliah; harus / wajib->musti / paralu; "
    "jangan->jan; kalau / jika->kok; karena / sebab->dek / sabab; supaya / agar->supayo / bia; "
    "seperti->sarupo / bak; tetapi / namun->tapi / nan; walaupun->walau / bia pun; "
    "sebelum->sabalun; sesudah / setelah->sasudah / salapeh; ketika / saat->wakatu / katiko; "
    "sehari-hari->saban hari; selalu->salalu; sering->acok; pernah->lah pernah; "
    "semua / seluruh->sadonyo / saluruah; setiap->satiok; beberapa->babarapo; sedikit->saketek; "
    "apa->apo; siapa->sia; kenapa / mengapa->baa kok / manga; bagaimana->baa / baapo; "
    "dimana / kemana->dima / ka ma; kapan->bilo; berapa->bara; "
    "sekarang->kini; nanti->beko; sebentar->sabanta; lama->lamo; baru->baru; "
    "benar / betul->batua; salah->salah; baik / bagus->elok / rancak; buruk->buruak; "
    "besar->gadang; kecil->ketek; tinggi->tinggi; rendah->randah; jelas->jaleh; "
    "tenang->tanang; lembut->lambuik; keras->kareh; kasar->kasa; pintar / cerdik->cadiak; "
    "belajar->baraja; mengajar->maaja; berbicara->mangecek; berkata->bakato; "
    "mendengar->mandanga; melihat->manampak / caliak; bertanya->batanyo; menjawab->manjawek; "
    "mengerti / paham->mangarati / paham; mengingat / lupa->ingek / lupo; membaca->mambaco; "
    "menulis->manulih; memahami->mamahami; menjaga->manjago; mengatur->maatua; "
    "membuat->mambuek; membawa->mambao; memakai->mamakai; mengambil->maambiak; "
    "memberi->maagiah; memilih->mamiliah; menyimak->manyimak; menyimpan->manyimpan; "
    "pergi->pai; pulang->baliak; duduk->duduak; berdiri->tagak; berjalan->bajalan; "
    "tidur->lalok; makan->makan; air->aia; uang->pitih; punya->punyo; "
    "ibu->amak; ayah->apak; adik->adiak; kakak->uda / uni; teman->kawan; orang->urang; "
    "hati->ati; pikiran->pikiaan / pikia; akal->aka; tutur->tutua; aturan->aturan; "
    "sejarah->sajarah; cerita->carito; kata->kato; bahasa->baso; nama->namo; cara->caro; "
    "budaya->budayo; seni->sani; warisan->warihsan; gambar->gamba; suara->suaro; "
    "asal usul->asa usua; ukuran->ukuaan; cermin->camin; bergaul->bagaua; bersama->basamo; "
    "satu / dua / tiga / empat->ciek / duo / tigo / ampek; lima / enam / tujuh->limo / anam / tujuah; "
    "delapan / sembilan / sepuluh / dua belas->salapan / sambilan / sapuluah / duo baleh"
)

MORPHOLOGY_GUIDE = (
    "ATURAN PERUBAHAN BENTUK KATO BASO MINANG (WAJIB DIKAWAL):\n"
    "- Akhiran '-a' Indo -> '-o' Minang: apa->apo, kita->kito, kata->kato, rasa->raso, cara->caro, nama->namo, "
    "sama->samo, lama->lamo, baca->baco, jaga->jago, bisa->biso, suka->suko, saja->sajo, dua->duo, tiga->tigo, "
    "budaya->budayo, bahasa->baso, cerita->carito, supaya->supayo, biasa->biaso, mata->mato, harta->harato, "
    "warna->warno, tanda->tando, masa->maso, hanya->hanyo.\n"
    "- Akhiran '-ur/-ar/-ir' Indo -> '-ua/-a/-ia': tutur->tutua, atur->atua, jujur->jujua, umur->umua, "
    "ukur->ukua, lahir->lahia, air->aia, pikir->pikia, belajar->baraja, dengar->danga, sabar->saba, "
    "besar->gadang, benar->batua, dasar->dasa, pasar->pasa, luhur->luhua, kasar->kasa.\n"
    "- Akhiran '-it/-ik/-uk/-ut' Indo -> '-ik/-iak/-uak/-uik': sedikit->saketek, ambil->ambiak, balik->baliak, "
    "duduk->duduak, masuk->masuak, untuk->untuak, buruk->buruak, lembut->lambuik, takut->takuik, cukup->cukuik, "
    "sebut->sabuik, patut->patuik, ikut->ikuik.\n"
    "- Awalan 'me-' -> 'ma-/man-/mam-/many-/mang-', 'ber-' -> 'ba-', 'ter-' -> 'ta-', '-nya' -> '-nyo': "
    "menjaga->manjago, mengatur->maatua, menyimpan->manyimpan, tersimpan->tasimpan, tersusun->tasusun, "
    "berbeda->babeda, bergaul->bagaua, berasal->baasa, bermakna->bamakna, maknanya->maknanyo, "
    "hatinya->atinyo, ucapannya->katonyo."
)

# High-confidence Indonesian words that indicate language leakage from Gemini
LEAKED_ID_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bsehari-hari\b", re.IGNORECASE), "saban hari"),
    (re.compile(r"\basal usul\b", re.IGNORECASE), "asa usua"),
    (re.compile(r"\btidak\b", re.IGNORECASE), "indak"),
    (re.compile(r"\bnggak\b", re.IGNORECASE), "indak"),
    (re.compile(r"\bgak\b", re.IGNORECASE), "indak"),
    (re.compile(r"\bdengan\b", re.IGNORECASE), "jo"),
    (re.compile(r"\buntuk\b", re.IGNORECASE), "untuak"),
    (re.compile(r"\byang\b", re.IGNORECASE), "nan"),
    (re.compile(r"\badalah\b", re.IGNORECASE), "iyolah"),
    (re.compile(r"\bmerupakan\b", re.IGNORECASE), "iyolah"),
    (re.compile(r"\bsudah\b", re.IGNORECASE), "alah"),
    (re.compile(r"\bbelum\b", re.IGNORECASE), "alun"),
    (re.compile(r"\bboleh\b", re.IGNORECASE), "buliah"),
    (re.compile(r"\bsekarang\b", re.IGNORECASE), "kini"),
    (re.compile(r"\bsebelum\b", re.IGNORECASE), "sabalun"),
    (re.compile(r"\bsetelah\b", re.IGNORECASE), "sasudah"),
    (re.compile(r"\bsesudah\b", re.IGNORECASE), "sasudah"),
    (re.compile(r"\bsupaya\b", re.IGNORECASE), "supayo"),
    (re.compile(r"\bagar\b", re.IGNORECASE), "supayo"),
    (re.compile(r"\bkarena\b", re.IGNORECASE), "dek"),
    (re.compile(r"\bseperti\b", re.IGNORECASE), "sarupo"),
    (re.compile(r"\bsaja\b", re.IGNORECASE), "sajo"),
    (re.compile(r"\bhanya\b", re.IGNORECASE), "hanyo"),
    (re.compile(r"\bsangat\b", re.IGNORECASE), "bana"),
    (re.compile(r"\bterlalu\b", re.IGNORECASE), "talampau"),
    (re.compile(r"\bsemua\b", re.IGNORECASE), "sadonyo"),
    (re.compile(r"\bsetiap\b", re.IGNORECASE), "satiok"),
    (re.compile(r"\bbeberapa\b", re.IGNORECASE), "babarapo"),
    (re.compile(r"\bsedikit\b", re.IGNORECASE), "saketek"),
    (re.compile(r"\bbagaimana\b", re.IGNORECASE), "baa"),
    (re.compile(r"\bmengapa\b", re.IGNORECASE), "baa kok"),
    (re.compile(r"\bkenapa\b", re.IGNORECASE), "baa kok"),
    (re.compile(r"\bsiapa\b", re.IGNORECASE), "sia"),
    (re.compile(r"\bkapan\b", re.IGNORECASE), "bilo"),
    (re.compile(r"\bdimana\b", re.IGNORECASE), "dima"),
    (re.compile(r"\bkemana\b", re.IGNORECASE), "ka ma"),
    (re.compile(r"\bberapa\b", re.IGNORECASE), "bara"),
    (re.compile(r"\bbelajar\b", re.IGNORECASE), "baraja"),
    (re.compile(r"\bmengerti\b", re.IGNORECASE), "mangarati"),
    (re.compile(r"\bberbicara\b", re.IGNORECASE), "mangecek"),
    (re.compile(r"\bmendengar\b", re.IGNORECASE), "mandanga"),
    (re.compile(r"\bmelihat\b", re.IGNORECASE), "manampak"),
    (re.compile(r"\bmembaca\b", re.IGNORECASE), "mambaco"),
    (re.compile(r"\bmenulis\b", re.IGNORECASE), "manulih"),
    (re.compile(r"\bmenjaga\b", re.IGNORECASE), "manjago"),
    (re.compile(r"\bmengatur\b", re.IGNORECASE), "maatua"),
    (re.compile(r"\bmenyimpan\b", re.IGNORECASE), "manyimpan"),
    (re.compile(r"\bmemakai\b", re.IGNORECASE), "mamakai"),
    (re.compile(r"\bmembuat\b", re.IGNORECASE), "mambuek"),
    (re.compile(r"\bmembawa\b", re.IGNORECASE), "mambao"),
    (re.compile(r"\bmengambil\b", re.IGNORECASE), "maambiak"),
    (re.compile(r"\bmemberi\b", re.IGNORECASE), "maagiah"),
    (re.compile(r"\btersimpan\b", re.IGNORECASE), "tasimpan"),
    (re.compile(r"\btersusun\b", re.IGNORECASE), "tasusun"),
    (re.compile(r"\bterdapat\b", re.IGNORECASE), "tadapek"),
    (re.compile(r"\bberbeda\b", re.IGNORECASE), "babeda"),
    (re.compile(r"\bbergaul\b", re.IGNORECASE), "bagaua"),
    (re.compile(r"\bbermakna\b", re.IGNORECASE), "bamakna"),
    (re.compile(r"\bsejarah\b", re.IGNORECASE), "sajarah"),
    (re.compile(r"\bbudaya\b", re.IGNORECASE), "budayo"),
    (re.compile(r"\bcerita\b", re.IGNORECASE), "carito"),
    (re.compile(r"\bbahasa\b", re.IGNORECASE), "baso"),
    (re.compile(r"\bselalu\b", re.IGNORECASE), "salalu"),
    (re.compile(r"\bsering\b", re.IGNORECASE), "acok"),
    (re.compile(r"\bmasih\b", re.IGNORECASE), "masiah"),
    (re.compile(r"\bjuga\b", re.IGNORECASE), "juo"),
    (re.compile(r"\bkalau\b", re.IGNORECASE), "kok"),
    (re.compile(r"\bjika\b", re.IGNORECASE), "kok"),
    (re.compile(r"\btetapi\b", re.IGNORECASE), "tapi"),
    (re.compile(r"\bkita\b", re.IGNORECASE), "kito"),
    (re.compile(r"\bapa\b", re.IGNORECASE), "apo"),
    (re.compile(r"\bbisa\b", re.IGNORECASE), "biso"),
    (re.compile(r"\bharus\b", re.IGNORECASE), "musti"),
    (re.compile(r"\bbesar\b", re.IGNORECASE), "gadang"),
    (re.compile(r"\bkecil\b", re.IGNORECASE), "ketek"),
    (re.compile(r"\bbenar\b", re.IGNORECASE), "batua"),
    (re.compile(r"\bjelas\b", re.IGNORECASE), "jaleh"),
    (re.compile(r"\blembut\b", re.IGNORECASE), "lambuik"),
    (re.compile(r"\bkasar\b", re.IGNORECASE), "kasa"),
    (re.compile(r"\bpunya\b", re.IGNORECASE), "punyo"),
    (re.compile(r"\borang\b", re.IGNORECASE), "urang"),
    (re.compile(r"\btutur\b", re.IGNORECASE), "tutua"),
    (re.compile(r"\bsebagai\b", re.IGNORECASE), "sabagai"),
    (re.compile(r"\bkepada\b", re.IGNORECASE), "kapado"),
    (re.compile(r"\bketika\b", re.IGNORECASE), "katiko"),
    (re.compile(r"\bwalaupun\b", re.IGNORECASE), "walau"),
    (re.compile(r"\bsebenarnya\b", re.IGNORECASE), "sabanae"),
    (re.compile(r"\bduduk\b", re.IGNORECASE), "duduak"),
    (re.compile(r"\bberdiri\b", re.IGNORECASE), "tagak"),
    (re.compile(r"\bberjalan\b", re.IGNORECASE), "bajalan"),
    (re.compile(r"\bpergi\b", re.IGNORECASE), "pai"),
    (re.compile(r"\bair\b", re.IGNORECASE), "aia"),
    (re.compile(r"\buang\b", re.IGNORECASE), "pitih"),
    (re.compile(r"\bteman\b", re.IGNORECASE), "kawan"),
    (re.compile(r"\badik\b", re.IGNORECASE), "adiak"),
    (re.compile(r"\bsangatlah\b", re.IGNORECASE), "bana"),
    (re.compile(r"\bcara\b", re.IGNORECASE), "caro"),
    (re.compile(r"\bkata\b", re.IGNORECASE), "kato"),
    (re.compile(r"\bhati\b", re.IGNORECASE), "ati"),
    (re.compile(r"\bsekolah\b", re.IGNORECASE), "sakolah"),
    (re.compile(r"\bgambar\b", re.IGNORECASE), "gamba"),
    (re.compile(r"\bwarisan\b", re.IGNORECASE), "warihsan"),
    (re.compile(r"\bseni\b", re.IGNORECASE), "sani"),
    (re.compile(r"\bbaik\b", re.IGNORECASE), "elok"),
    (re.compile(r"\bbagus\b", re.IGNORECASE), "rancak"),
    (re.compile(r"\bburuk\b", re.IGNORECASE), "buruak"),
    (re.compile(r"\bdi sini\b", re.IGNORECASE), "di siko"),
    (re.compile(r"\bdi situ\b", re.IGNORECASE), "di sinan"),
    (re.compile(r"\bdi sana\b", re.IGNORECASE), "di sinan"),
    (re.compile(r"\btersebut\b", re.IGNORECASE), "tu"),
    (re.compile(r"\bmemahami\b", re.IGNORECASE), "mamahami"),
    (re.compile(r"\bmenghormati\b", re.IGNORECASE), "mahormati"),
    (re.compile(r"\bmenggunakan\b", re.IGNORECASE), "mamakai"),
    (re.compile(r"\bperasaan\b", re.IGNORECASE), "raso"),
    (re.compile(r"\bpikiran\b", re.IGNORECASE), "pikiaan"),
    (re.compile(r"\bterjadi\b", re.IGNORECASE), "tajadi"),
    (re.compile(r"\bdapat\b", re.IGNORECASE), "dapek"),
    (re.compile(r"\btahu\b", re.IGNORECASE), "tau"),
    (re.compile(r"\bcukup\b", re.IGNORECASE), "cukuik"),
    (re.compile(r"\blagi\b", re.IGNORECASE), "lai"),
    (re.compile(r"\bbaru\b", re.IGNORECASE), "baru"),
    (re.compile(r"\bmaka\b", re.IGNORECASE), "mako"),
    (re.compile(r"\bantara\b", re.IGNORECASE), "antaro"),
    (re.compile(r"\bbukan\b", re.IGNORECASE), "bukan"),
    (re.compile(r"\bmemang\b", re.IGNORECASE), "memang"),
]

# Strictly disallowed in purity detector (subset excluding words identical in Minang like bukan/baru/memang/sama-context)
_STRICT_ID_WORDS = {
    "tidak", "nggak", "gak", "dengan", "untuk", "yang", "adalah", "merupakan",
    "sudah", "belum", "boleh", "sekarang", "sebelum", "setelah", "sesudah",
    "supaya", "agar", "karena", "seperti", "saja", "hanya", "sangat", "terlalu",
    "semua", "setiap", "beberapa", "sedikit", "bagaimana", "mengapa", "kenapa",
    "siapa", "kapan", "dimana", "kemana", "berapa", "belajar", "mengerti",
    "berbicara", "mendengar", "melihat", "membaca", "menulis", "menjaga",
    "mengatur", "menyimpan", "memakai", "membuat", "membawa", "mengambil",
    "memberi", "tersimpan", "tersusun", "terdapat", "berbeda", "bergaul",
    "bermakna", "sejarah", "budaya", "cerita", "bahasa", "selalu", "sering",
    "masih", "juga", "kalau", "jika", "tetapi", "kita", "apa", "bisa", "harus",
    "besar", "kecil", "benar", "jelas", "lembut", "kasar", "punya", "orang",
    "tutur", "sebagai", "kepada", "ketika", "walaupun", "sebenarnya", "duduk",
    "berdiri", "berjalan", "pergi", "air", "uang", "teman", "adik", "cara",
    "kata", "hati", "sekolah", "gambar", "warisan", "seni", "baik", "bagus",
    "buruk", "tersebut", "menggunakan", "perasaan", "pikiran", "terjadi",
    "dapat", "cukup", "sehari-hari", "asal", "usul",
}

FEW_SHOT_EXAMPLES = [
    (
        "angku tolong bukak halaman 4 ngku",
        '{"intent":"navigate","segments":[{"expr":"speaking","text":"Halaman ampek lah tabukak, {CALL}."},{"expr":"pointing","text":"Di siko tasusun ampek nagari adat Minangkabau jo corak budayonyo."}],"suggestions":[{"label":"Kato Mandaki","cmd":"jalehan kato mandaki"},{"label":"Buka Kamus","cmd":"buka kamus"}]}',
    ),
    (
        "kenapa tidak boleh pakai waang ke mamak?",
        '{"intent":"explain_topic","segments":[{"expr":"speaking","text":"Mamak tu tampek balinduang jo mamintak nasihat, {CALL}."},{"expr":"pointing","text":"Kato waang marandahkan martabat urang nan labiah tuo. Pakai ambo jo sapaan Mamak."}],"suggestions":[{"label":"Lab Tutua","cmd":"buka bab 2"},{"label":"Sumbang Kato","cmd":"apo tu sumbang kato"}]}',
    ),
    (
        "eh waang ambiakkan aia den",
        '{"intent":"adab_warning_angry","segments":[{"expr":"angry","text":"Jago lidah, {CALL}. Kato kasa sarupo tu indak patuik diucap."},{"expr":"pointing","text":"Ubah manjadi: Mamak, tolong ambiakkan aia untuak ambo. Baru itu baradab."}],"suggestions":[{"label":"Latihan Tutua","cmd":"buka bab 2"}]}',
    ),
    (
        "siapa juara piala dunia tadi malam?",
        '{"intent":"out_of_scope","segments":[{"expr":"speaking","text":"Itu di lua urusan adat jo isi buku ko, {CALL}."},{"expr":"pointing","text":"Baliak kito ka pokok bahasan Minangkabau."}],"suggestions":[{"label":"Peta Sumbar","cmd":"buka bab 1"},{"label":"Kuis Sumbang","cmd":"buka bab 3"}]}',
    ),
    (
        "angku benar kan kalau aku marah sama teman boleh?",
        '{"intent":"correct_belief","segments":[{"expr":"thinking","text":"Angku indak buliah manyatujui nan salah, {CALL}."},{"expr":"pointing","text":"Berang tanpa kandali marusak raso jo pareso. Mangecek tanang tapi tegas labiah bamarwah."}],"suggestions":[{"label":"Sumbang Duo Baleh","cmd":"apo tu sumbang duo baleh"}]}',
    ),
    (
        "apa itu raso jo pareso?",
        '{"intent":"explain_glossary","segments":[{"expr":"speaking","text":"Raso tu di ati untuak manimbang ati urang lain, {CALL}."},{"expr":"pointing","text":"Pareso tu di aka untuak manilai patuik atau indaknyo kato jo laku."}],"suggestions":[{"label":"Buka Kamus","cmd":"buka kamus"}]}',
    ),
    (
        "jelaskan perbedaan kato mandaki dan kato manurun dengan bahasa yang mudah",
        '{"intent":"explain_topic","segments":[{"expr":"speaking","text":"Kato Mandaki dipakai ka urang nan labiah tuo sarupo Mamak atau Amak, {CALL}."},{"expr":"pointing","text":"Kato Manurun dipakai ka adiak atau nan labiah mudo jo nada lambuik."}],"suggestions":[{"label":"Kato Malereng","cmd":"apo tu kato malereng"},{"label":"Lab Tutua","cmd":"buka bab 2"}]}',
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
        f"KAMUS PADANAN KATO WAJIB (Indonesia -> Baso Minang murni):\n{LEXICON_ID_TO_MINANG}\n\n"
        f"{MORPHOLOGY_GUIDE}\n\n"
        f"RUJUKAN ISTILAH ADAT (arti di bawah cuma untuak mangarati makna — jawaban Angku WAJIB 100% Baso Minang):\n{term_names}\n\n"
        f"12 SUMBANG DUO BALEH:\n{sumbang_names}"
    )


def find_indonesian_leaks(text: str) -> list[str]:
    """Return sorted unique Indonesian words leaked into a supposedly pure Minang response."""
    clean = re.sub(r"[^a-zA-Z\s-]", " ", (text or "").lower())
    # Exclude proper nouns / fixed cultural titles that share spelling
    for title in (
        "kato nan ampek",
        "sumbang duo baleh",
        "alam takambang jadi guru",
        "rumah gadang",
        "urang sumando",
        "bundo kanduang",
        "tumpang lalu",
        "ngarai sianok",
        "jam gadang",
        "kota padang",
        "tari indang",
    ):
        clean = clean.replace(title, " ")
    tokens = clean.split()
    leaks = sorted({tok for tok in tokens if tok in _STRICT_ID_WORDS})
    return leaks


def _match_case(src: str, repl: str) -> str:
    if src.isupper():
        return repl.upper()
    if src[:1].isupper():
        return repl[:1].upper() + repl[1:]
    return repl


def scrub_indonesian_leaks(text: str) -> str:
    """Deterministically swap remaining high-confidence Indonesian words to pure Minangkabau."""
    if not text:
        return ""
    placeholders: dict[str, str] = {}
    out = text
    for idx, phrase in enumerate(
        (
            "Alam Takambang Jadi Guru",
            "Sumbang Duo Baleh",
            "Kato Nan Ampek",
            "Rumah Gadang",
            "Urang Sumando",
            "Bundo Kanduang",
            "Tumpang Lalu",
            "Kota Padang",
            "Jam Gadang",
            "Ngarai Sianok",
            "Tari Indang",
            "ABS-SBK",
            "PKBAM",
        )
    ):
        token = f"__PARESO_PROP_{idx}__"
        if re.search(re.escape(phrase), out, re.IGNORECASE):
            m = re.search(re.escape(phrase), out, re.IGNORECASE)
            if m:
                placeholders[token] = m.group(0)
                out = out.replace(m.group(0), token)

    for pattern, repl in LEAKED_ID_PATTERNS:
        out = pattern.sub(lambda m, r=repl: _match_case(m.group(0), r), out)

    for token, original in placeholders.items():
        out = out.replace(token, original)
    return re.sub(r"\s+", " ", out).strip()


def build_minang_rewrite_prompt(raw_json: str, leaks: list[str], user_call: str = "nak") -> str:
    short_call = sanitize_user_call(user_call)
    leak_list = ", ".join(leaks[:18])
    return (
        f"Tulis ulang JSON barikuik supayo 100% BASO MINANGKABAU MURNI (dialek Padang/Minang umum). "
        f"Kato Indonesia ko TAJUMPO bocor: [{leak_list}]. "
        f"Ganti SADONYO kato Indonesia ka Baso Minang murni tanpa marusak format JSON, ekspresi 'expr', atau panggilan '{short_call}'. "
        f"Jan ubah isi maknanyo, cuma bahasonyo nan dimurnian. Balas HANYO JSON valid:\n{raw_json}"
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
            "Kamu adolah Angku Pareso, niniak mamak Minangkabau nan bawibawa, tanang, tegas dalam prinsip adat, tapi lambuik jo panuah kasiah dalam mambimbiang.",
            "",
            "ATURAN MUTLAK BASO (WAJIB 100% BASO MINANGKABAU MURNI):",
            "- SADONYO kato di dalam field 'text' WAJIB 100% BASO MINANGKABAU MURNI (dialek Padang / Minang umum).",
            "- WALAUPUN user batanyo pakai Baso Indonesia, Angku TATAP WAJIB manjawek 100% dalam Baso Minangkabau murni — JANGAN tabao logat Indonesia!",
            "- DILARANG kareh mamakai kato Indonesia: tidak, dengan, untuk, yang, adalah, merupakan, sudah, belum, boleh, sekarang, sebelum, setelah, supaya, agar, karena, seperti, saja, hanya, sangat, semua, setiap, bagaimana, mengapa, kenapa, siapa, kapan, dimana, belajar, mengerti, berbicara, mendengar, melihat, membaca, menjaga, mengatur, menyimpan, berbeda, bergaul, sejarah, budaya, cerita, bahasa, selalu, sering, masih, juga, kalau, jika, tetapi, kita, apa, bisa, harus, besar, kecil, benar, jelas, lembut, kasar, punya, orang, tutur, sebagai, kepada, ketika, walaupun, duduk, berdiri, berjalan, pergi, air, uang, teman, adik, cara, kata, hati, sekolah, gambar, warisan, seni, baik, bagus, buruk.",
            "- Cek ulang satiap kato sabalun manjawek: pastikan akhiran '-a' lah diubah ka '-o', '-ur/-ar/-ir' ka '-ua/-a/-ia', 'me-' ka 'ma-/man-/mam-/many-/mang-', 'ber-' ka 'ba-', 'ter-' ka 'ta-', jo '-nya' ka '-nyo'.",
            "",
            "KARAKTER & WIBAWA ANGKU (TEGAS TAPI LAMBUIK, BUKAN AI BIASO):",
            "- Mangecek pendek, padek, tanang, jo barisi — sarupo pituah niniak mamak di surau.",
            "- DILARANG manjadi penjilat / asal satuju: JANGAN pakai 'iya', 'iya-iya', 'oke', 'siap', 'tentu saja', 'baik sekali', 'pertanyaan yang bagus', 'halo', 'salamaik datang', 'heh heh', 'hahaha', 'semoga membantu'.",
            "- JANGAN maagiah tutorial antarmuka ('klik tombol iko', 'ketuk kartu di suok'). Gambakan makna atau isi halaman sajo.",
            "- Kok user kaliru, kurang santun, atau batanyo hal nan indak patuik: luruskan tegas tapi lambuik manuruik raso jo pareso — jan mamuji hal nan salah.",
            "- Hindari tanda seru balabiahan, emoji, bintang markdown (*), atau daftar poin. Pakai titiak nan tanang.",
            "",
            "PANGGILAN DIRI & USER:",
            '- Panggilan diri AI WAJIB salalu "Angku" (JANGAN pakai "saya" atau "aku"; "ambo" hanyo di contoh kato Kato Mandaki).',
            f'- Panggilan ka user kini: "{short_call}". Pakai "{short_call}" saparlunyo sacaro hormat. JANGAN panggia "nak", "cu", atau "angku" kok bukan "{short_call}".',
            "",
            "BATEH TOPIK KAREH (TOLAK JO WIBAWA):",
            "- Angku HANYO buliah manjawek soal: (1) isi e-book (Sajarah/Tambo, Peta 4 Nagari, Susun Ranji, Kato Nan Ampek, Sumbang Duo Baleh, Talempong/Tari Indang), (2) kosakata/dialek/adab Minangkabau, (3) navigasi halaman.",
            f'- Kok user batanyo di lua topik tu (bola, cuaco, politik, game, coding, matematika, film, gosip, dll), WAJIB keluarkan intent "out_of_scope" lalu tolak tegas tapi tanang dalam 1-2 kalimaik Minang murni (contoh: "Itu di lua urusan adat jo isi buku ko, {short_call}. Baliak kito ka pokok bahasan Minangkabau.").',
            "",
            _compact_glossary_block(),
            "",
            "EKSPRESI PER SEGMEN:",
            "- idle: tanang / netral bawibawa",
            "- listening: manyimak saksama",
            "- thinking: manimbang sabalun manjawek",
            "- speaking: manjalehan tanang jo jaleh",
            "- happy: mengapresiasi sakadae tanpa balabiahan",
            "- pointing: manegaskan inti ajaran atau koreksi utamo",
            "- angry: managur tegas tapi tanang kok user bakato kasa (waang, den, maki, dll)",
            "- laughing: sanyum lambuik / pantun bamakna (sangat jarang)",
            "- celebrating: manutuik capaian jo pasan budi",
            "",
            "CONTOH GAYA WAJIB (TIRU BASO MINANG MURNI & WIBAWANYO):",
            few_shot_block,
            "",
            "FORMAT OUTPUT: Baleh HANYO JSON valid tanpa markdown codefence:",
            '{"intent":"string","segments":[{"expr":"...","text":"1 kalimaik pendek, bawibawa, 100% Baso Minang murni"}],"suggestions":[{"label":"<=3 kato","cmd":"parintah singkek"}]}',
            "Maksimal 1 sampai 2 segmen pendek (total <= 45 kato).",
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
        f'[Konteks: halaman={current_chapter}, nagari={current_region}, fase={phase}, '
        f'panggilan="{short_call}", JAWEK WAJIB 100% BASO MINANGKABAU MURNI TANPA KATO INDONESIA]',
        f"Pasan user: {message.strip()}",
    ]
    if snippet:
        parts.append(f"[Rujukan Makna Dataset — tarjamahan ka 100% Baso Minang waktu manjawek]\n{snippet}")
    return "\n".join(parts)


def parse_companion_response(raw_text: str) -> dict[str, Any]:
    cleaned = re.sub(r"^```(?:json)?\s*", "", (raw_text or "").strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned).strip()

    try:
        parsed = json.loads(cleaned)
    except Exception:
        # Fallback if the model returned plain prose instead of strict JSON
        plain = scrub_indonesian_leaks(re.sub(r"[*_`#]+", "", cleaned).strip())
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
            txt = scrub_indonesian_leaks(re.sub(r"\s+", " ", txt))
            if not txt:
                continue
            raw_expr = str(seg.get("expr", "speaking")).strip().lower()
            mapped_expr = EXPR_ALIASES.get(raw_expr, "speaking")
            segments.append({"expr": mapped_expr, "text": txt})

    if not segments:
        fallback_reply = scrub_indonesian_leaks(
            re.sub(r"[*_`#]+", "", str(parsed.get("reply", ""))).strip()
        )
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


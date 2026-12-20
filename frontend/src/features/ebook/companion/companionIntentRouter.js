import pack from "../data/companion_character_pack.json";

const NAME_PREFIXES = new Set([
  "muhammad",
  "mohammad",
  "muh",
  "moh",
  "m",
  "abdul",
  "abd",
  "siti",
  "nur",
  "la",
  "wa",
]);

const DIGRAPH_RE = /(ng|ny|sy|kh|dh|th|gh)$/i;
const ONSET_CLUSTERS = new Set([
  "pr",
  "br",
  "tr",
  "dr",
  "kr",
  "gr",
  "fr",
  "pl",
  "bl",
  "kl",
  "gl",
  "fl",
  "sy",
  "ny",
  "ng",
  "kh",
  "dh",
  "th",
  "gh",
]);

function pickPrimaryName(rawName = "") {
  const words = String(rawName || "")
    .replace(/[^\p{L}\s'-]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "";
  if (words.length >= 2 && NAME_PREFIXES.has(words[0].toLowerCase().replace(/\./g, ""))) {
    return words[1];
  }
  return words[0];
}

/**
 * Ekstrak akhiran panggilan akrab Minang/Indonesia:
 * "ipal" -> "pal", "ihqfal" -> "fal", "afdhal" -> "dhal", "galang" -> "lang".
 */
export function extractShortCall(rawName = "") {
  const primary = pickPrimaryName(rawName).toLowerCase().replace(/[^a-z]/g, "");
  if (!primary) return "nak";
  if (primary.length <= 3) return primary;

  const clusters = [];
  const re = /[aiueo]+/g;
  let m;
  while ((m = re.exec(primary)) !== null) {
    clusters.push({ start: m.index, end: m.index + m[0].length });
  }
  if (clusters.length <= 1) return primary;

  const prev = clusters[clusters.length - 2];
  const last = clusters[clusters.length - 1];
  const cons = primary.slice(prev.end, last.start);

  if (!cons) {
    return primary.slice(Math.max(0, last.start - 2));
  }

  let onsetStart = last.start - 1;
  if (cons.length >= 2) {
    const tail2 = cons.slice(-2);
    if (ONSET_CLUSTERS.has(tail2) || DIGRAPH_RE.test(cons)) {
      onsetStart = last.start - 2;
    }
  }

  const lastVowelText = primary.slice(last.start, last.end);
  let candidate = primary.slice(onsetStart);
  if (lastVowelText.length >= 2 && candidate.length <= 2) {
    candidate = primary.slice(Math.max(0, onsetStart - 1));
  }
  return candidate || primary;
}

export function resolveUserCall(pref = null) {
  const p = pref || {};
  const mode = p.mode === "cucu" || p.mode === "custom" ? p.mode : "anak";
  const customName = String(p.customName || "").trim();
  const overrideShort = String(p.customShort || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9'-]/g, "");

  if (mode === "cucu") {
    return { mode: "cucu", shortCall: "cu", customName: "" };
  }
  if (mode === "custom" && customName) {
    const autoShort = extractShortCall(customName);
    return {
      mode: "custom",
      customName,
      shortCall: overrideShort || autoShort,
    };
  }
  return { mode: "anak", shortCall: "nak", customName: "" };
}

function capitalizeWord(word = "") {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function personalizeCallText(text = "", pref = null) {
  const { shortCall } = resolveUserCall(pref);
  const raw = String(text || "");
  if (!raw || shortCall === "nak") return raw;

  return raw.replace(/\bnak\b/gi, (match, offset, str) => {
    const before = str.slice(0, offset);
    const startsSentence = !before.trim() || /[.!?]\s*$/.test(before);
    const isCapitalized = match.charAt(0) === match.charAt(0).toUpperCase();
    return startsSentence || isCapitalized
      ? capitalizeWord(shortCall)
      : shortCall;
  });
}

function escapeRegex(s = "") {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function hasWordMatch(text = "", term = "") {
  const clean = String(term || "").trim().toLowerCase();
  if (clean.length < 3) return false;
  const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegex(clean)}(?:$|[^a-z0-9])`, "i");
  return re.test(text);
}

/**
 * Normalisasi ringan kalimat anak Minang + perbaikan salah dengar Web Speech STT id-ID.
 */
export function normalizeMinangUtterance(rawInput = "") {
  let text = String(rawInput || "").toLowerCase().trim();
  const replacements = [
    [/\b(eh uang|eh wa ang|eh wang|hei uang|woi uang)\b/g, "eh waang"],
    [/\b(wa ang|wa-ang)\b/g, "waang"],
    [/\b(uda sumanda|orang sumanda|orang sumando)\b/g, "urang sumando"],
    [/\b(kata mendaki|kato mendaki)\b/g, "kato mandaki"],
    [/\b(kata melereng|kato melereng)\b/g, "kato malereng"],
    [/\b(kata menurun|kato menurun)\b/g, "kato manurun"],
    [/\b(kata mendatar|kato mendatar)\b/g, "kato mandata"],
    [/\bsumbang dua belas\b/g, "sumbang duo baleh"],
    [/\bciek\b/g, "1"],
    [/\bsatu\b/g, "1"],
    [/\bduo\b/g, "2"],
    [/\bdua\b/g, "2"],
    [/\btigo\b/g, "3"],
    [/\btiga\b/g, "3"],
    [/\bampek\b/g, "4"],
    [/\bempat\b/g, "4"],
    [/\bwak\b/g, "saya"],
    [/\bambo\b/g, "saya"],
    [/\bbukak(an)?\b/g, "buka"],
    [/\bcaliak\b/g, "lihat"],
    [/\bliat\b/g, "lihat"],
    [/\bmintak\b/g, "minta"],
  ];
  for (const [pattern, target] of replacements) {
    text = text.replace(pattern, target);
  }
  return text.replace(/\s+/g, " ").trim();
}

const VALID_ACRONYMS = new Set([
  "kktp",
  "pkbam",
  "ai",
  "sd",
  "pdf",
  "tts",
  "stt",
  "rag",
  "ml",
  "sumbar",
]);

const LAUGH_TOKEN_RE = /^(?:wk)+w?k?$|^(?:ha)+h?$|^(?:he)+h?$|^(?:hi)+h?$/i;

function isGibberishOrTooShort(text) {
  const lettersOnly = text.replace(/[^a-z]/g, "");
  if (lettersOnly.length < 2) return true;
  if (/^(.)\1{2,}$/.test(lettersOnly)) return true;
  if (/(asdf|qwer|zxcv|hjkl)/.test(lettersOnly)) return true;
  const tokens = text.split(/[^a-z]+/).filter(Boolean);
  for (const token of tokens) {
    if (VALID_ACRONYMS.has(token) || LAUGH_TOKEN_RE.test(token)) continue;
    if (/[bcdfghjklmnpqrstvwxyz]{5,}/.test(token)) return true;
    if (token.length >= 5 && !/[aiueo]/.test(token)) return true;
  }
  return false;
}

function buildContextQuickActions(pageKey) {
  const greeting = pack.chapter_greetings?.[pageKey] || pack.chapter_greetings.toc;
  return greeting.quickActions || [
    { label: "Buka Daftar Isi", action: "NAVIGATE", target: "toc" },
    { label: "Lihat Peta Sumbar", action: "NAVIGATE", target: "bab_1" },
  ];
}

const JOKES_MINANG = [
  "Kearifan adat indak paralu disampaiakan jo suaro kareh. Pai ka pasia mambali putu, jan lupo singgah ka surau; kok mangecek jo urang tuo, pakai Kato Mandaki bia santun selalu.",
  "Gurau buliah asal ado batasnyo, Nak. Adat Minang maajari raso jo pareso—bukan asal tagalak tanpa arah.",
  "Budi nan elok itu ibarat pelita di malam kalam. Senyum secukupnyo, dengar baik-baik, baru mangecek.",
];

export function buildHoverPrompt(kind, title, personalize = (t) => t) {
  const cleanTitle = String(title || "bagian iko").trim();
  switch (kind) {
    case "map_pin":
      return personalize(
        `Wilayah "${cleanTitle}" manyimpan sejarah jo karakter adat tersendiri.`
      );
    case "hotspot":
      return personalize(
        `Bagian "${cleanTitle}" ko manjadi lambang kearifan di Rumah Gadang.`
      );
    case "text_block":
      return personalize(
        `Perhatikan makna "${cleanTitle}" ko elok-elok, Nak.`
      );
    case "word":
    case "glossary":
      return personalize(
        `Istilah "${cleanTitle}" punyo makna adat nan patuik dipahami.`
      );
    case "image":
      return personalize(
        `Ilustrasi "${cleanTitle}" ko marakam nilai budi urang Minang.`
      );
    case "pepatah":
      return personalize(
        `Pepatah "${cleanTitle}" ko jadi pegangan hidup urang Minangkabau.`
      );
    case "music":
      return personalize(
        `Unsur seni "${cleanTitle}" ko lahir dari tradisi kebersamaan surau.`
      );
    case "chapter_card":
      return personalize(
        `Bab "${cleanTitle}" ko mambahas pokok ajaran adat jo budi pekerti.`
      );
    default:
      return personalize(
        `Bagian "${cleanTitle}" ko berkaitan jo nilai adat di halaman ko.`
      );
  }
}

/**
 * 3-Tier Local Hybrid Intent Router (<5ms):
 * 1. Deteksi ganti panggilan nama, bingung/acak, basa-basi, humor/pantun, teguran adab (angry)
 * 2. Deteksi navigasi alami (bab tigo, bukittinggi, daftar tabel, kamus, mode guru, xray)
 * 3. Pengetahuan kultural (word-boundary safe), guardrail out-of-scope, atau optional cloud Gemini
 */
export function resolveCharacterAction({ input, context = {} }) {
  const pageKey = context.currentPage || "toc";
  const rawOriginal = String(input || "").trim();
  const normalized = normalizeMinangUtterance(rawOriginal);
  const quickActions = buildContextQuickActions(pageKey);
  const p = (txt) => personalizeCallText(txt, context.callPref);

  // 0. Personal nickname request: "panggil aku ipal", "namaku galang", "panggil cucu"
  const callMatch = rawOriginal.match(
    /(?:panggil(?:\s+aku|\s+saya|\s+ambo)?|nama(?:\s+aku|\s+saya|ku|ko)?\s*(?:adalah|ialah)?)\s+([a-zA-Z\s'-]{2,30})/i
  );
  if (callMatch) {
    const target = callMatch[1].trim().replace(/[.!?,]+$/g, "");
    const tLow = target.toLowerCase();
    if (/^(cucu|cu)$/.test(tLow)) {
      const nextPref = { mode: "cucu", customName: "", customShort: "cu" };
      return {
        type: "SET_USER_CALL",
        callPref: nextPref,
        avatarState: "happy",
        gesture: "nod",
        reply: personalizeCallText(
          "Elok Nak, mulai kini Angku panggia Nak yo!",
          nextPref
        ),
        quickActions,
        needsCloud: false,
      };
    }
    if (/^(anak|nak)$/.test(tLow)) {
      const nextPref = { mode: "anak", customName: "", customShort: "nak" };
      return {
        type: "SET_USER_CALL",
        callPref: nextPref,
        avatarState: "happy",
        gesture: "nod",
        reply: "Elok Nak, mulai kini Angku panggia Nak yo!",
        quickActions,
        needsCloud: false,
      };
    }
    const cleanName = target.split(/\s+(?:yo|ya|dong|ngku|angku)\b/i)[0].trim();
    if (cleanName.length >= 2) {
      const shortCall = extractShortCall(cleanName);
      const nextPref = {
        mode: "custom",
        customName: cleanName,
        customShort: shortCall,
      };
      const capCall = capitalizeWord(shortCall);
      return {
        type: "SET_USER_CALL",
        callPref: nextPref,
        avatarState: "happy",
        gesture: "nod",
        reply: `Baik ${capCall}. Mulai kini Angku panggia ${capCall} dengan panggilan tu.`,
        quickActions,
        needsCloud: false,
      };
    }
  }

  // 1. Empty / gibberish guard first
  if (isGibberishOrTooShort(normalized)) {
    return {
      type: "CLARIFY",
      avatarState: "confused",
      gesture: "nod",
      reply: p(
        "Maksud Nak alun jaleh. Sampaikan pertanyaan dengan tenang jo kalimat nan rapi supayo Angku dapek manjawek tepat."
      ),
      quickActions,
      needsCloud: false,
    };
  }

  // 2A. City map intents (e.g. "buka peta bukittinggi" / "ceritakan pariaman")
  for (const city of pack.city_intents) {
    if (city.keywords.some((kw) => hasWordMatch(normalized, kw) || normalized.includes(kw))) {
      return {
        type: "NAVIGATE_REGION",
        target: "bab_1",
        regionId: city.regionId,
        avatarState: "speaking",
        gesture: "nod",
        reply: p(
          `Wilayah ${city.nama} lah tampil di peta Bab partamo. Simak sejarah jo budayonyo elok-elok, Nak.`
        ),
        quickActions: [
          { label: "Mainkan Kuis Daerah", action: "SCROLL_QUIZ" },
          { label: "Lanjut ke Bab 2", action: "NAVIGATE", target: "bab_2" },
        ],
        needsCloud: false,
      };
    }
  }

  // 2B. Special tool intents (Kamus, X-Ray AI)
  if (/\b(kamus|kosakata|istilah)\b/.test(normalized)) {
    return {
      type: "OPEN_KAMUS",
      avatarState: "speaking",
      gesture: "nod",
      reply: p(
        "Kamus adat Minangkabau lah dibuka. Pahami makna tiap kato, bukan sekadar dihafal."
      ),
      quickActions,
      needsCloud: false,
    };
  }
  if (/\b(xray|x-ray|inspektor|rag|rincian penilaian)\b/.test(normalized)) {
    return {
      type: "OPEN_XRAY",
      avatarState: "speaking",
      reply: p(
        "Rincian penilaian model lah dibuka supayo alasan tiap nilai jaleh terlihat."
      ),
      quickActions,
      needsCloud: false,
    };
  }

  // 2C. Explicit Chapter / Navigation intents (e.g., "bab tigo" -> normalized to "bab 3")
  for (const nav of pack.navigation_intents) {
    if (nav.keywords.some((kw) => normalized.includes(kw))) {
      return {
        type: "NAVIGATE",
        target: nav.target,
        subPage: nav.subPage || 1,
        avatarState: "happy",
        gesture: "nod",
        reply: p(nav.reply),
        quickActions: buildContextQuickActions(nav.target),
        needsCloud: false,
      };
    }
  }

  // 2D. Politeness, Greetings & Playful Humor / Pantun
  if (/\b(terima kasih|tarimo kasih|makasih|trims)\b/.test(normalized)) {
    return {
      type: "ANSWER",
      avatarState: "happy",
      gesture: "nod",
      reply: p(
        "Samo-samo, Nak. Budi nan elok indak cukup diucap, tapi dijago dalam laku saban hari."
      ),
      quickActions,
      needsCloud: false,
    };
  }
  if (
    /^(assalamualaikum|salam|halo|hai|pagi|siang|sore|angku)\b/.test(
      normalized
    ) &&
    normalized.split(" ").length <= 4
  ) {
    return {
      type: "ANSWER",
      avatarState: "idle",
      gesture: "wave",
      reply: p(
        "Waalaikumsalam, Nak. Sampaikan apo nan nio dipahamai tantang adat atau isi halaman ko."
      ),
      quickActions,
      needsCloud: false,
    };
  }
  if (
    /\b(hahaha|haha|hehe|wkwk|wkwkwk|lucu|galak|tagalak|ketawa|tertawa|garah|bagarah|lawak|kocak|ngakak|pantun)\b/i.test(
      normalized
    )
  ) {
    const joke = JOKES_MINANG[Math.floor(Math.random() * JOKES_MINANG.length)];
    return {
      type: "HUMOR",
      avatarState: "speaking",
      gesture: "nod",
      reply: p(joke),
      quickActions,
      needsCloud: false,
    };
  }

  // 2E. Rude language / bad behavior educational warning (triggers `angry` + head shake)
  const isAskingDefinition = /^(apa arti|apo arti|apa maksud|apo maksud|jelaskan|artinya)\b/.test(
    normalized
  );
  const rudeMatch = normalized.match(
    /\b(waang|ekau|bangang|bodo|bodoh|gilo|gila|anjing|kanciang|kurang ajar|mancaruik|bully|durhaka|mancilok)\b/i
  );
  if (rudeMatch && !isAskingDefinition) {
    const hit = rudeMatch[1];
    return {
      type: "ADAB_WARNING",
      avatarState: "angry",
      gesture: "shake",
      reply: p(
        `Jago lidah, Nak. Kato "${hit}" indak patuik diucapkan. Urang Minang manjago raso jo pareso—pakai "ambo" untuak diri jo sapaan hormat kapado nan tuo.`
      ),
      quickActions: [
        { label: "Latihan Tutur (Bab 2)", action: "NAVIGATE", target: "bab_2", subPage: 2 },
        { label: "Penjelasan Kato Mandaki", action: "NAVIGATE", target: "bab_2", subPage: 1 },
      ],
      needsCloud: false,
    };
  }

  // 3. Local Knowledge Match (word-boundary safe on explainable_items)
  for (const [key, answer] of Object.entries(pack.explainable_items)) {
    const cleanKey = key.replace(/_/g, " ");
    if (hasWordMatch(normalized, cleanKey) || hasWordMatch(normalized, key)) {
      return {
        type: "EXPLAIN",
        avatarState: "speaking",
        reply: p(answer),
        quickActions,
        needsCloud: false,
      };
    }
  }

  // 4. Ambiguous / confused / help intent
  if (pack.confused_keywords.some((kw) => normalized.includes(kw))) {
    return {
      type: "CLARIFY",
      avatarState: "confused",
      gesture: "nod",
      reply: p(
        "Indak baa kok alun jaleh, Nak. Tanyokan ciek-ciek bagian mano nan alun dipahami—sejarah nagari, Kato Nan Ampek, atau Sumbang Duo Baleh."
      ),
      quickActions,
      needsCloud: false,
    };
  }

  // 5. Out-of-scope guardrail -> firm, calm, dignified redirect
  const isOutOfScope =
    /\b(presiden|politik|pemilu|bola|piala dunia|liverpool|barcelona|cuaca|hujan|saham|crypto|bitcoin|python|javascript|coding|program|mobile legends|free fire|valorant|drakor|anime|gosip|fisika|kimia|pacar)\b/i.test(
      normalized
    );
  if (isOutOfScope) {
    return {
      type: "OUT_OF_SCOPE",
      avatarState: "speaking",
      gesture: "shake",
      reply: p(
        "Itu di lua urusan adat jo isi buku ko, Nak. Baliak ka pokok bahasan Minangkabau kito."
      ),
      quickActions,
      needsCloud: false,
    };
  }

  // 6. General open question -> allow optional Gemini cloud enrichment with safe fallback
  return {
    type: "ANSWER",
    avatarState: "speaking",
    reply: p(
      "Angku timbang dulu pertanyaan tu, Nak. Pastian nan ditanyokan berkaitan jo adat atau isi buku ko."
    ),
    quickActions,
    needsCloud: true,
  };
}

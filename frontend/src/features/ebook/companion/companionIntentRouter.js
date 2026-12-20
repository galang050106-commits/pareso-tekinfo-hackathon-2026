import characterPack from "../data/companion_character_pack.json";

const MINANG_NORMALIZERS = [
  [/\bwak\b|\bambo\b|\baden\b/gi, "saya"],
  [/\bciek\b/gi, "1"],
  [/\bduo\b/gi, "2"],
  [/\btigo\b/gi, "3"],
  [/\bampek\b/gi, "4"],
  [/\bbukak(an)?\b/gi, "buka"],
  [/\bcaliak\b|\bliat\b/gi, "lihat"],
  [/\bbaraja\b/gi, "belajar"],
  [/\bcarito\b/gi, "cerita"],
  [/\ba\b$/gi, ""],
];

/**
 * Normalize Minang & informal child phrasing before intent matching.
 */
export function normalizeChildCommand(rawText) {
  let text = String(rawText || "").toLowerCase().trim();
  for (const [pattern, replacement] of MINANG_NORMALIZERS) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Map Salwa's PKBAM ekspresi_angku tokens ("sapa", "bicara", "rayakan", etc.)
 * into ANGKU_IMAGE_MAP state keys ("idle", "speaking", "celebrating", etc.).
 */
export function normalizeExpressionState(rawExpression) {
  const key = String(rawExpression || "idle").toLowerCase().trim();
  return characterPack.expression_alias_map?.[key] || "idle";
}

export function getContextualQuickActions(context) {
  const kind = context?.kind || "cover";
  if (kind === "cover") {
    return [
      { label: "Buka Buku Sekarang", action: { kind: "chapter", chapterId: "bab_1", pageIndex: 0 } },
      { label: "Lihat Daftar Isi", action: { kind: "toc", tab: "isi" } },
    ];
  }
  if (kind === "chapter" && context?.chapterId === "bab_1") {
    return [
      { label: "Buka Peta 4 Daerah", action: { kind: "chapter", chapterId: "bab_1", pageIndex: 2 } },
      { label: "Lihat Bukittinggi", action: { kind: "region", regionId: "bukittinggi" } },
      { label: "Lanjut ke Bab 2", action: { kind: "chapter", chapterId: "bab_2", pageIndex: 0 } },
    ];
  }
  if (kind === "chapter" && context?.chapterId === "bab_2") {
    return [
      { label: "Buka Lab Tutur AI", action: { kind: "chapter", chapterId: "bab_2", pageIndex: 3 } },
      { label: "Buka Kamus 30 Kata", action: { kind: "dictionary" } },
      { label: "Lanjut ke Bab 3", action: { kind: "chapter", chapterId: "bab_3", pageIndex: 0 } },
    ];
  }
  if (kind === "chapter" && context?.chapterId === "bab_3") {
    return [
      { label: "Main Kuis Sumbang", action: { kind: "chapter", chapterId: "bab_3", pageIndex: 2 } },
      { label: "Lanjut ke Bab 4", action: { kind: "chapter", chapterId: "bab_4", pageIndex: 0 } },
    ];
  }
  return [
    { label: "Jelajah Peta Bab 1", action: { kind: "chapter", chapterId: "bab_1", pageIndex: 2 } },
    { label: "Latihan Tutur Bab 2", action: { kind: "chapter", chapterId: "bab_2", pageIndex: 3 } },
    { label: "Main Kuis Bab 3", action: { kind: "chapter", chapterId: "bab_3", pageIndex: 2 } },
  ];
}

function isGibberishOrEmpty(normalized) {
  const lettersOnly = normalized.replace(/[^a-z0-9]/g, "");
  if (lettersOnly.length < 2) return true;
  // Repeated single characters like "aaaa" or keyboard mash without vowels
  if (/^(.)\1{2,}$/.test(lettersOnly)) return true;
  const vowels = lettersOnly.match(/[aeiou]/g);
  if (lettersOnly.length >= 5 && (!vowels || vowels.length === 0)) return true;
  return false;
}

/**
 * Local <5ms Hybrid Intent Router for PARESO E-Book Companion.
 * Handles natural Minang/Indo navigation, contextual Q&A, and unclear/ambiguous child inputs.
 */
export function resolveCharacterAction(rawInput, context = {}) {
  const normalized = normalizeChildCommand(rawInput);

  if (isGibberishOrEmpty(normalized)) {
    return {
      type: "CLARIFY",
      avatarState: characterPack.ambiguous_fallbacks.gibberish_or_unclear.state,
      reply: characterPack.ambiguous_fallbacks.gibberish_or_unclear.reply,
      quickActions: getContextualQuickActions(context),
    };
  }

  // 1. Check natural navigation intents first
  for (const intent of characterPack.navigation_intents) {
    const matched = intent.keywords.some((kw) => normalized.includes(kw));
    if (matched) {
      return {
        type: "NAVIGATE",
        target: intent.target,
        avatarState: normalizeExpressionState(intent.state),
        reply: intent.reply,
        quickActions: getContextualQuickActions(intent.target),
      };
    }
  }

  // 2. Check read-aloud / page explanation intents
  if (
    normalized.includes("bacakan") ||
    normalized.includes("baca") ||
    normalized.includes("jelaskan halaman") ||
    normalized.includes("maksud halaman")
  ) {
    return {
      type: "READ_PAGE",
      avatarState: "speaking",
      reply:
        context?.pageSummary ||
        characterPack.chapter_greetings[context?.chapterId || context?.kind] ||
        "Yuk kita simak halaman ini bersama-sama, Nak!",
      quickActions: getContextualQuickActions(context),
    };
  }

  // 3. Check Q&A knowledge
  for (const qa of characterPack.qa_knowledge) {
    const matched = qa.keywords.some((kw) => normalized.includes(kw));
    if (matched) {
      return {
        type: "ANSWER",
        avatarState: "speaking",
        reply: qa.answer,
        quickActions: getContextualQuickActions(context),
      };
    }
  }

  // 4. Check bored/confused child phrasing
  const bored = characterPack.ambiguous_fallbacks.bored_or_confused;
  if (bored.keywords.some((kw) => normalized.includes(kw))) {
    return {
      type: "CLARIFY",
      avatarState: normalizeExpressionState(bored.state),
      reply: bored.reply,
      quickActions: getContextualQuickActions(context),
    };
  }

  // 5. Fallback for any unexpected or ambiguous question
  return {
    type: "CLARIFY",
    avatarState: "confused",
    reply: `Angku dengar kamu menanyakan "${String(rawInput).trim()}", Nak. Di buku ini kita sedang belajar budaya dan tutur Minang—yuk pilih salah satu jalan seru di bawah ini!`,
    quickActions: getContextualQuickActions(context),
  };
}

export function getGreetingForView(viewKey) {
  return (
    characterPack.chapter_greetings?.[viewKey] ||
    characterPack.chapter_greetings.cover
  );
}

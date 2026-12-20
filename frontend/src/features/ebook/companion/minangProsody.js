/**
 * Minang-Indonesian prosody helpers for E-Book Neural Audio & smooth fallback cadence.
 */

export async function sha1Prefix16(rawText = "") {
  const clean = String(rawText || "").trim().replace(/\s+/g, " ");
  if (!clean || typeof crypto === "undefined" || !crypto.subtle) return "";
  try {
    const encoded = new TextEncoder().encode(clean);
    const digest = await crypto.subtle.digest("SHA-1", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 16);
  } catch {
    return "";
  }
}

export function normalizeFallbackPronunciation(rawText = "") {
  return String(rawText || "")
    .replace(/\bABS-SBK\b/gi, "A B S, S B K")
    .replace(/\bPKBAM\b/gi, "P K B A M")
    .replace(/\bKKTP\b/gi, "K K T P")
    .replace(/\bPDRI\b/gi, "P D R I")
    .replace(/\bAssalamualaikum\b/gi, "Assalamu'alaikum,")
    .replace(/\s+•\s+/g, ", ")
    .replace(/\s+—\s+/g, ", ")
    .replace(/[“”"]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Split narrative text into natural breathing clauses with storyteller inflection metadata
 * so fallback browser TTS pauses softly and modulates pitch per punctuation cue.
 */
export function splitProsodyClauses(rawText = "") {
  const spoken = normalizeFallbackPronunciation(rawText);
  if (!spoken) return [];

  const parts = spoken.match(/[^.!?\n]+[.!?]?/g) || [spoken];
  return parts
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const isQuestion = chunk.endsWith("?");
      const isExclaim = chunk.endsWith("!");
      return {
        text: chunk,
        pitch: isQuestion ? 0.92 : isExclaim ? 0.87 : 0.82,
        rate: isQuestion ? 0.85 : isExclaim ? 0.87 : 0.83,
        pauseAfterMs: isQuestion || isExclaim ? 260 : 210,
      };
    });
}

/**
 * Choose the most natural Indonesian voice installed on the browser, preferring
 * Neural / Natural / Online / Google voices before legacy SAPI voices.
 */
export function pickBestIndonesianVoice(voices = [], persona = "angku") {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  const idVoices = voices.filter((v) =>
    v.lang?.toLowerCase().startsWith("id")
  );
  if (idVoices.length === 0) return null;

  const isMaleHint = persona !== "story";
  const scored = idVoices.map((v) => {
    const name = `${v.name || ""} ${v.voiceURI || ""}`.toLowerCase();
    let score = 0;
    if (name.includes("natural") || name.includes("neural") || name.includes("online")) score += 50;
    if (name.includes("google")) score += 35;
    if (isMaleHint && (name.includes("ardi") || name.includes("andika"))) score += 25;
    if (!isMaleHint && (name.includes("gadis") || name.includes("damayanti"))) score += 25;
    if (!v.localService) score += 10;
    return { voice: v, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.voice || idVoices[0];
}


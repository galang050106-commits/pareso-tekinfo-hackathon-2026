import curriculumData from "./data/kurikulum_modular_daerah.json";
import dictionaryData from "./data/kamus_mini_30_istilah.json";
import katoRulesData from "./data/kato_nan_ampek_rules.json";
import sumbangData from "./data/sumbang_duo_baleh.json";
import trainingMetrics from "./data/model_metrics.json";
import evaluationReport from "./data/evaluation_report.json";

const REGION_IDS = new Set(curriculumData.regions.map((region) => region.id));
const PHASE_IDS = new Set(curriculumData.phases.map((phase) => phase.id));
const KASAR_WORDS = ["waang", "ang", "kau", "ekau", "aden", "woi", "eh"];
const COMMAND_WORDS = ["ambiakkan", "ambik", "karajoan", "cepat", "diam lah", "kerjakan"];
const POLITE_WORDS = ["maaf", "izin", "tolong", "buliah", "assalamualaikum", "permisi"];

function normalizeText(text) {
  let normalized = String(text || "").toLowerCase().trim();
  const changes = [];
  const corrections = [
    { pattern: /\bwa ang\b/g, replacement: "waang" },
    { pattern: /\buang\b/g, replacement: "waang" },
    { pattern: /\bmama\b/g, replacement: "mamak" },
    { pattern: /\bmak\b/g, replacement: "mamak" },
  ];

  for (const { pattern, replacement } of corrections) {
    normalized = normalized.replace(pattern, (match) => {
      changes.push({
        from: match,
        to: replacement,
        reason: "mock_stt_correction",
      });
      return replacement;
    });
  }

  return { normalized, changes };
}

function resolveTargetKato(lawanBicara) {
  const person = String(lawanBicara || "").toLowerCase();
  if (person.includes("sumando") || person.includes("datuak") || person.includes("bundo")) {
    return "kato_malereng";
  }
  if (person.includes("adiak") || person.includes("adik")) return "kato_manurun";
  if (person.includes("kawan") || person.includes("teman")) return "kato_mandata";
  return "kato_mandaki";
}

export function getMockCurriculum(region = "padang", phase = "fase_a") {
  const safeRegion = REGION_IDS.has(region) ? region : "padang";
  const safePhase = PHASE_IDS.has(phase) ? phase : "fase_a";
  const regionInfo = curriculumData.regions.find((item) => item.id === safeRegion);
  const phaseInfo = curriculumData.phases.find((item) => item.id === safePhase);

  return {
    region_info: regionInfo,
    phase_info: phaseInfo,
    kato_rules: katoRulesData.rules,
    sumbang_items: sumbangData.items,
    is_mock: true,
  };
}

export function getMockDictionary() {
  return {
    terms: dictionaryData.terms,
    sumbang_items: sumbangData.items,
    is_mock: true,
  };
}

export function getMockMetrics() {
  return {
    training_metrics: trainingMetrics,
    evaluation_report: evaluationReport,
    is_mock: true,
  };
}

export function evaluateMock(payload = {}) {
  const inputRaw = String(payload.input_text || "");
  const { normalized, changes } = normalizeText(inputRaw);
  const words = normalized.match(/[a-z]+/gi) || [];
  const hasNoVowelWords = words.length > 0 && words.every((word) => !/[aeiou]/i.test(word));
  const hasLongConsonantRun = /[bcdfghjklmnpqrstvwxyz]{5,}/i.test(normalized);
  const inputOutsideContext =
    normalized.length > 0 && (!words.length || hasNoVowelWords || hasLongConsonantRun);
  const needsClarification = normalized.length === 0 || inputOutsideContext;
  const targetKato = resolveTargetKato(payload.lawan_bicara);
  const matchingRule =
    katoRulesData.rules.find((item) => item.id === targetKato) || katoRulesData.rules[0];
  const hasRudePronoun = KASAR_WORDS.some((word) => new RegExp(`\\b${word}\\b`, "i").test(normalized));
  const hasCommandTone = COMMAND_WORDS.some((word) => normalized.includes(word));
  const hasPoliteForm = POLITE_WORDS.some((word) => normalized.includes(word));

  let kesantunan = "santun";
  let jenisPelanggaran = "sesuai_adab";
  let score = 94;
  let expression = "happy";
  let feedback = "Rancak bana! Ucapanmu sudah santun dan sesuai dengan adab tutur.";
  let example = "Maaf Mak, buliah ambo mintak tolong maambiakkan buku di ateh meja tu?";

  if (needsClarification) {
    kesantunan = "perlu_klarifikasi";
    jenisPelanggaran = "input_di_luar_konteks";
    score = null;
    expression = "confused";
    feedback = inputOutsideContext
      ? "Ucapan belum dapat dikenali sebagai tuturan. Coba ulangi dengan kalimat yang lebih jelas."
      : "Belum ada kalimat untuk dinilai. Silakan masukkan tuturan siswa terlebih dahulu.";
    example = "Contoh: Mamak, buliah ambo mintak tolong?";
  } else if (hasRudePronoun) {
    kesantunan = "melanggar_adab";
    jenisPelanggaran = "kata_ganti_kasar";
    score = 30;
    expression = "confused";
    feedback = `Eits, hati-hati nak! Kepada ${payload.lawan_bicara || "orang yang lebih tua"}, gunakan sapaan hormat dan hindari kata ganti kasar.`;
    example = "Assalamualaikum Mak, makan lah dulu Mak.";
  } else if (hasCommandTone && !hasPoliteForm) {
    kesantunan = "melanggar_adab";
    jenisPelanggaran = "nada_memerintah";
    score = 34;
    expression = "confused";
    feedback = "Maksudmu baik, tetapi kalimatnya terdengar seperti perintah. Awali dengan maaf, izin, atau tolong.";
    example = "Maaf Mak, buliah ambo mintak tolong maambiakkan buku?";
  } else if (!hasPoliteForm && targetKato === "kato_mandaki" && inputRaw.trim()) {
    kesantunan = "kurang_santun";
    jenisPelanggaran = "kurang_kiasan";
    score = 66;
    expression = "confused";
    feedback = "Coba tambahkan sapaan hormat atau kata permohonan agar tuturanmu terasa lebih santun.";
    example = "Mamak, buliah ambo minta tolong sabanta?";
  }

  const probabilities = needsClarification
    ? {}
    : {
        kurang_santun: kesantunan === "kurang_santun" ? 0.82 : 0.04,
        melanggar_adab: kesantunan === "melanggar_adab" ? 0.91 : 0.03,
        santun: kesantunan === "santun" ? 0.93 : 0.05,
      };
  const violationProbabilities = needsClarification
    ? {}
    : {
        kata_ganti_kasar: jenisPelanggaran === "kata_ganti_kasar" ? 0.91 : 0.02,
        kurang_kiasan: jenisPelanggaran === "kurang_kiasan" ? 0.78 : 0.02,
        nada_memerintah: jenisPelanggaran === "nada_memerintah" ? 0.9 : 0.03,
        sesuai_adab: jenisPelanggaran === "sesuai_adab" ? 0.93 : 0.03,
      };

  return {
    kesantunan,
    jenis_pelanggaran: jenisPelanggaran,
    skor_kesantunan: score,
    perlu_klarifikasi: needsClarification,
    input_di_luar_konteks: inputOutsideContext,
    target_kato: targetKato,
    nama_kato: matchingRule.nama,
    ekspresi_karakter: expression,
    umpan_balik: feedback,
    contoh_kalimat_santun: example,
    xray: {
      input_raw: inputRaw,
      input_normalized: normalized,
      normalizer_changes: changes,
      lawan_bicara: payload.lawan_bicara || "Mamak",
      target_kato: targetKato,
      region: payload.region || "padang",
      guardrail_note: needsClarification
        ? "Input perlu klarifikasi; tidak dinilai sebagai tuturan."
        : hasRudePronoun
          ? "Mock cultural guardrail: kata ganti/sapaan kasar"
          : hasCommandTone
            ? "Mock semantic guardrail: nada memerintah"
            : "Mock ML + RAG",
      ml_kesantunan_probs: probabilities,
      ml_pelanggaran_probs: violationProbabilities,
      rag_sources: needsClarification
        ? []
        : [
            {
              id: matchingRule.id,
              title: matchingRule.nama,
              citation: matchingRule.rujukan_rag,
              summary: matchingRule.makna,
              similarity: 0.53,
            },
          ],
      model_sources: {},
      inference_path: payload.offline_mode
        ? "Offline Fallback (Mock lokal)"
        : "Mock lokal (API belum tersedia)",
      latency_ms: 4.8,
    },
    is_mock: true,
  };
}

export function generateMockParentCard(payload = {}) {
  const results = Array.isArray(payload.siswa) ? payload.siswa : [];
  const firstResult = results[0] || {};
  const targetKato = firstResult.target_kato || "kato_mandaki";
  const rule = katoRulesData.rules.find((item) => item.id === targetKato) || katoRulesData.rules[0];
  const terms = dictionaryData.terms
    .filter((term) => ["Mamak", "Ambo", "Tumpang Lalu"].some((word) => term.istilah_minang.includes(word)))
    .map((term) => term.istilah_minang)
    .slice(0, 3);

  return {
    judul: `Obrolan Kampuang — ${rule.nama}`,
    ringkasan:
      payload.topik ||
      `Hari ini anak belajar ${rule.nama} dan membiasakan tutur kata yang santun di rumah maupun di sekolah.`,
    kosakata: terms,
    pertanyaan_pemantik: [
      "Sapaan apa yang santun saat kita berbicara kepada Mamak atau orang yang lebih tua?",
      "Bagaimana cara meminta bantuan dengan kata-kata yang halus?",
    ],
    is_mock: true,
  };
}

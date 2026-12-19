export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const REGIONS = [
  { value: "padang", label: "Kota Padang" },
  { value: "tanah_datar", label: "Tanah Datar" },
  { value: "umum_sumbar", label: "Umum Sumbar" },
];

export const PHASES = [
  { value: "fase_a", label: "Fase A · Kelas 1–2" },
  { value: "fase_b", label: "Fase B · Kelas 3–4" },
  { value: "fase_c", label: "Fase C · Kelas 5–6" },
];

export const LAWAN_BICARA_LIST = [
  "Mamak",
  "Guru",
  "Amak",
  "Apak",
  "Uda",
  "Uni",
  "Urang Sumando",
  "Datuak",
  "Bundo Kanduang",
  "Adiak",
  "Kawan Sabayo",
];

export const DEMO_SAMPLES = [
  {
    id: "uji-kasar",
    label: "Uji 1 · Sapaan kasar",
    input_text: "Eh waang, makan lah dulu?",
    lawan_bicara: "Mamak",
    fase: "fase_a",
  },
  {
    id: "uji-perintah",
    label: "Uji 2 · Nada memerintah",
    input_text: "Mamak, ambiakkan buku ambo tu capek!",
    lawan_bicara: "Mamak",
    fase: "fase_b",
  },
  {
    id: "uji-malereng",
    label: "Uji 3 · Kato Malereng",
    input_text: "Uda Sumando, kok duduak sajo di situ? Karajoan lah itu!",
    lawan_bicara: "Urang Sumando",
    fase: "fase_c",
  },
  {
    id: "uji-santun",
    label: "Uji 4 · Tutur santun",
    input_text: "Assalamualaikum Mak, makan lah dulu Mak.",
    lawan_bicara: "Mamak",
    fase: "fase_a",
  },
];

export const ANGKU_IMAGE_MAP = {
  idle: "/assets/angku/sapa.png",
  listening: "/assets/angku/dengar.png",
  thinking: "/assets/angku/pikir.png",
  speaking: "/assets/angku/bicara.png",
  happy: "/assets/angku/senang.png",
  confused: "/assets/angku/petunjuk.png",
  celebrating: "/assets/angku/rayakan.png",
};

export function scoreToKktp(score, kesantunan) {
  const numericScore = Number(score);
  if (!Number.isFinite(numericScore)) return "N/A";
  if (kesantunan === "perlu_klarifikasi") return "N/A";
  if (numericScore >= 85) return "SB";
  if (numericScore >= 70) return "BSH";
  if (numericScore >= 50) return "MB";
  return "BB";
}

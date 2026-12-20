import { useEffect, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { apiClient } from "../../../shared/apiClient";
import { DEMO_SAMPLES, LAWAN_BICARA_LIST } from "../../../shared/contracts";
import { PKBAM_CHAPTERS } from "../data/ebookRegionsData";
import { KATO_LIVE_TABLE_ROWS } from "../data/ebookStructure";
import { playStarRewardChime } from "../companion/bookSoundFx";
import BookSpreadLayout from "../components/BookSpreadLayout";

function ScoreGauge({ score = 0, isPolite = false }) {
  const num = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 20;
  const circum = 2 * Math.PI * radius;
  const offset = circum - (num / 100) * circum;
  const strokeColor = isPolite ? "#236B48" : num >= 60 ? "#C98D2B" : "#9E3325";

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 52 52" aria-hidden="true">
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="rgba(42,33,27,0.12)"
          strokeWidth="5"
        />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circum}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <span className="absolute text-xs font-extrabold text-[#2A211B]">{num}</span>
    </div>
  );
}

/**
 * Watercolor Rumah Gadang Surambi Storybook Diorama with animated interactive speech
 * exchange bubbles tuned to whichever Kato Nan Ampek row the student is exploring.
 */
function KatoDioramaShowcase({ activeRow = 0, onSpeakSample }) {
  const row = KATO_LIVE_TABLE_ROWS[activeRow] || KATO_LIVE_TABLE_ROWS[0];
  const badgeText =
    activeRow === 0
      ? "Kata ganti 'Ambo' · Nada lembut"
      : activeRow === 1
        ? "Bahasa kias & tenggang rasa"
        : activeRow === 2
          ? "Membimbing penuh kasih sayang"
          : "Akrab memakai 'Sanak / Awak'";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#DFD2B5] bg-[#FAF6EE] shadow-2xs">
      <img
        src="/assets/ebook/kato-diorama-art.webp"
        alt="Anak SD menyapa Mamak dengan sopan di surambi Rumah Gadang"
        className="h-44 sm:h-48 w-full object-cover"
      />

      {/* Top Scrim Badges */}
      <div className="pointer-events-none absolute top-2 inset-x-2 flex items-center justify-between gap-2">
        <span className="rounded-lg bg-[#2A211B]/85 px-2.5 py-0.5 text-[11px] font-bold text-[#FCE79C]">
          {row.kato}
        </span>
        <span className="rounded-lg bg-[#FFFDF8]/92 border border-[#DDD0B6] px-2.5 py-0.5 text-[10px] font-bold text-[#9E3325]">
          {badgeText}
        </span>
      </div>

      {/* Live Interactive Dialogue Bubble Anchored Below Diorama Scene — click entire bar to listen */}
      <motion.button
        type="button"
        key={row.kato}
        onClick={() => onSpeakSample?.(row)}
        initial={{ opacity: 0.4, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        title="Ketuk untuk mendengar contoh ucapan"
        className="flex w-full min-w-0 flex-col items-start gap-0.5 border-t border-[#E6DAC0] bg-[#FFFDF8] px-3 py-2 text-left hover:bg-[#FAF4E6] transition"
      >
        <div className="text-[11px] font-extrabold text-[#9E3325]">
          Contoh Ucapan ke {row.lawan.split(",")[0]}
        </div>
        <p className="w-full truncate text-xs italic font-medium text-[#2A211B]">
          &ldquo;{row.contoh}&rdquo;
        </p>
      </motion.button>
    </div>
  );
}

const POSITIVE_TOKENS = new Set([
  "ambo",
  "maaf",
  "izin",
  "tolong",
  "buliah",
  "assalamualaikum",
  "mak",
  "mamak",
  "buk",
  "uda",
  "uni",
  "adiak",
  "sanak",
  "awak",
  "bundo",
  "permisi",
]);

const RUDE_TOKENS = new Set([
  "waang",
  "ang",
  "kau",
  "ekau",
  "aden",
  "woi",
  "bodo",
  "cepat",
  "diam",
]);

function analyzeWordTokens(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, "");
      let tone = "neutral";
      if (RUDE_TOKENS.has(clean)) tone = "rude";
      else if (POSITIVE_TOKENS.has(clean)) tone = "polite";
      return { word, tone };
    });
}

function getPartnerRowIndex(partnerName) {
  const lower = String(partnerName || "").toLowerCase();
  if (lower.includes("sumando") || lower.includes("bundo")) return 1;
  if (lower.includes("adiak")) return 2;
  if (lower.includes("kawan") || lower.includes("teman") || lower.includes("sabayo")) return 3;
  return 0;
}

function getKatoRowAudioKey(row) {
  const suffix = String(row?.kato || "")
    .toLowerCase()
    .replace(/^kato\s+/, "")
    .trim();
  return suffix ? `ebook/kato_row_${suffix}` : "";
}

export default function Chapter2KatoLab({
  subPage = 1,
  region = "padang",
  phase = "fase_b",
  offlineMode = false,
  onEvaluationResult,
  onCompleteBab2,
  onOpenXray,
  companion,
  characterSlot = null,
  navProps = {},
  partner: controlledPartner,
  onPartnerChange,
  utterance: controlledUtterance,
  onUtteranceChange,
  evalResult: controlledEvalResult,
  onEvalResultChange,
}) {
  const [activeRow, setActiveRow] = useState(0);
  const [expandedPkbam, setExpandedPkbam] = useState("Materi 1");
  const [studiedPkbam, setStudiedPkbam] = useState({ "Materi 1": true });
  const [localPartner, setLocalPartner] = useState("Mamak");
  const [localUtterance, setLocalUtterance] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [localEvalResult, setLocalEvalResult] = useState(null);
  const [curriculumPractice, setCurriculumPractice] = useState({
    skenario: "",
    lawanBicara: "",
    opsiCepat: [],
    kompetensi: "",
    regulasi: "",
  });

  const partner = controlledPartner ?? localPartner;
  const setPartner = (val) => {
    const next = typeof val === "function" ? val(partner) : val;
    if (onPartnerChange) onPartnerChange(next);
    else setLocalPartner(next);
  };

  const utterance = controlledUtterance ?? localUtterance;
  const setUtterance = (val) => {
    const next = typeof val === "function" ? val(utterance) : val;
    if (onUtteranceChange) onUtteranceChange(next);
    else setLocalUtterance(next);
  };

  const evalResult = controlledEvalResult !== undefined ? controlledEvalResult : localEvalResult;
  const setEvalResult = (val) => {
    const next = typeof val === "function" ? val(evalResult) : val;
    if (onEvalResultChange) onEvalResultChange(next);
    else setLocalEvalResult(next);
  };

  const pkbamBab2 = PKBAM_CHAPTERS[1];

  useEffect(() => {
    let active = true;
    apiClient.getCurriculum(region, phase).then((res) => {
      if (!active || !res) return;
      const praktik = res?.phase_info?.sesi_7_langkah?.["4_praktik_siswa"];
      const regInfo = res?.region_info;
      const matchedPartner =
        LAWAN_BICARA_LIST.find((p) =>
          String(praktik?.lawan_bicara || "")
            .toLowerCase()
            .includes(p.toLowerCase())
        ) || "";

      setCurriculumPractice({
        skenario: praktik?.skenario || "",
        lawanBicara: matchedPartner,
        opsiCepat: Array.isArray(praktik?.opsi_cepat) ? praktik.opsi_cepat : [],
        kompetensi: res?.phase_info?.kompetensi || "",
        regulasi: regInfo?.regulasi || "",
      });

      if (matchedPartner && !utterance) {
        if (onPartnerChange) onPartnerChange(matchedPartner);
        else setLocalPartner(matchedPartner);
      }
    });
    return () => {
      active = false;
    };
  }, [region, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  async function evaluateText(customText, customPartner) {
    const clean = String(customText ?? utterance).trim();
    if (!clean) {
      companion?.reactToScore({
        score: 70,
        feedback: "Tulis atau pilih salah satu kalimat contoh dahulu ya, Nak!",
        forceSpeak: false,
      });
      return;
    }

    const activePartner = customPartner || partner;
    setUtterance(clean);
    setEvaluating(true);
    companion?.setAvatarState?.("thinking");

    const result = await apiClient.evaluateUtterance({
      input_text: clean,
      lawan_bicara: activePartner,
      fase: phase,
      region,
      offline_mode: offlineMode,
      use_cloud: !offlineMode,
      mode_pengguna: "siswa",
      nama_siswa: "Siswa E-Book",
    });

    const enriched = {
      ...result,
      input_text: clean,
      nama_siswa: "Siswa E-Book",
      lawan_bicara: activePartner,
      created_at: new Date().toISOString(),
    };

    setEvaluating(false);
    setEvalResult(enriched);
    onEvaluationResult?.(enriched);
    onCompleteBab2?.();

    if (result.kesantunan === "santun") {
      playStarRewardChime(true);
      try {
        confetti({
          particleCount: 22,
          spread: 50,
          origin: { y: 0.72 },
          colors: ["#176B45", "#D49B2A", "#123D36"],
        });
      } catch {
        // Ignore canvas errors in headless DOM
      }
    }

    companion?.reactToScore({
      score: result.skor_kesantunan ?? 80,
      feedback: result.umpan_balik || "Hasil evaluasi tutur sudah tersedia!",
      violation: result.jenis_pelanggaran || "",
      forceSpeak: companion.autoSpeak,
    });
  }

  function handleMicToggle() {
    const sp = companion?.speech;
    if (!sp) return;
    if (sp.isListening) {
      sp.stopListening({ discard: false });
      return;
    }
    sp.startListening({
      onResult: (txt) => setUtterance(txt),
      onFinal: (txt) => {
        if (txt) evaluateText(txt);
      },
    });
  }

  // =====================================================================
  // SPREAD 4 (Hlm. 8 – 9): KATO STORYBOOK DIORAMA + LIVE TABLE + EXPANDABLE PKBAM
  // =====================================================================
  if (subPage === 1) {
    const leftContent = (
      <div className="space-y-3">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Bab 2 · Tata Krama Berbicara
          </span>
          <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
            4 Cara Bicara Sopan (Kato Nan Ampek)
          </h2>
        </div>

        <KatoDioramaShowcase
          activeRow={activeRow}
          onSpeakSample={(row) =>
            companion?.explainElement({
              title: row.kato,
              explanation: `${row.explain} Contoh: "${row.contoh}"`,
              audioKey: getKatoRowAudioKey(row),
              forceSpeak: true,
            })
          }
        />

        {/* Friendly 2x2 Speech Cards — fixed width & direct click-to-explain */}
        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
          {KATO_LIVE_TABLE_ROWS.map((row, idx) => {
            const active = activeRow === idx;
            return (
              <button
                key={row.kato}
                type="button"
                data-angku-kind="text_block"
                data-angku-title={row.kato}
                onClick={() => {
                  setActiveRow(idx);
                  companion?.explainElement({
                    title: row.kato,
                    explanation: `${row.explain} Contoh: "${row.contoh}"`,
                    audioKey: getKatoRowAudioKey(row),
                    forceSpeak: true,
                  });
                }}
                className={`min-w-0 w-full overflow-hidden rounded-xl border p-2.5 text-left transition flex flex-col justify-between gap-1 ${
                  active
                    ? "border-[#9E3325] bg-[#FAF4E6]"
                    : "border-[#DDD0B6] bg-[#FFFDF8] hover:border-[#9E3325]"
                }`}
              >
                <span className="text-xs font-extrabold text-[#9E3325] truncate">{row.kato}</span>
                <div className="text-[11px] font-bold text-[#2A211B] truncate">
                  Kepada: {row.lawan.split(",")[0]}
                </div>
                <p className="text-[11px] italic text-[#5B4D40] truncate">
                  &ldquo;{row.contoh}&rdquo;
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );

    const rightContent = (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold text-[#9E3325]">
              Kebiasaan Sehari-hari
            </span>
            <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
              3 Adab Diri Anak Minang
            </h3>
          </div>
          <span className="rounded-full border border-[#DDD0B6] bg-[#FFFDF8] px-2.5 py-0.5 text-[11px] font-extrabold text-[#236B48]">
            {Object.keys(studiedPkbam).length}/{pkbamBab2.materi_pkbam.length} Dibuka
          </span>
        </div>

        <div className="space-y-2">
          {pkbamBab2.materi_pkbam.map((item) => {
            const isOpen = expandedPkbam === item.kode;
            const isRead = Boolean(studiedPkbam[item.kode]);
            return (
              <article
                key={item.kode}
                role="button"
                tabIndex={0}
                data-angku-kind="text_block"
                data-angku-title={item.judul}
                onClick={() => {
                  setExpandedPkbam(isOpen ? "" : item.kode);
                  setStudiedPkbam((prev) => ({ ...prev, [item.kode]: true }));
                  companion?.explainElement({
                    title: item.judul,
                    explanation: `${item.teks_minang} Artinya: ${item.teks_indonesia}`,
                    forceSpeak: true,
                  });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setExpandedPkbam(isOpen ? "" : item.kode);
                    setStudiedPkbam((prev) => ({ ...prev, [item.kode]: true }));
                    companion?.explainElement({
                      title: item.judul,
                      explanation: `${item.teks_minang} Artinya: ${item.teks_indonesia}`,
                      forceSpeak: true,
                    });
                  }
                }}
                className={`cursor-pointer rounded-xl border p-3 space-y-2 transition hover:border-[#9E3325] ${
                  isRead ? "border-[#C9DED2] bg-[#FFFDF8]" : "border-[#DDD0B6] bg-[#FFFDF8]"
                }`}
              >
                <div className="min-w-0 text-left">
                  <div className="flex items-center justify-between gap-1.5 text-xs font-bold text-[#9E3325]">
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <span className="truncate">{item.judul}</span>
                      {isRead && <CheckCircle2 size={12} className="shrink-0 text-[#236B48]" />}
                    </span>
                    <ChevronDown
                      size={13}
                      className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </div>
                  <p className="mt-0.5 text-xs italic text-[#2A211B]">"{item.teks_minang}"</p>
                </div>

                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0.4, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-t border-[#EFE7D4] pt-2 space-y-1.5 text-xs text-[#5B4D40]"
                  >
                    <p>{item.teks_indonesia}</p>
                    {item.pepatah && (
                      <div className="rounded-lg bg-[#FAF4E6] border border-[#E5D3AE] px-2.5 py-1.5 text-[#9E6C18]">
                        <strong>Pesan Baik:</strong> <em>"{item.pepatah.minang}"</em>
                      </div>
                    )}
                  </motion.div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    );

    return (
      <BookSpreadLayout
        {...navProps}
        leftPageLabel="Hlm. 8"
        rightPageLabel="Hlm. 9"
        leftContent={leftContent}
        rightContent={rightContent}
        characterSlot={characterSlot}
      />
    );
  }

  // =====================================================================
  // SPREAD 5 (Hlm. 10 – 11): LAB TUTUR AI PARESO + DIORAMA ROLEPLAY
  // =====================================================================
  const isPolite = evalResult?.kesantunan === "santun";

  const classLabel =
    phase === "fase_a" ? "Kelas 1–2" : phase === "fase_c" ? "Kelas 5–6" : "Kelas 3–4";

  const leftContent = (
    <div className="space-y-3">
      <div>
        <span className="text-xs font-extrabold text-[#9E3325]">
          Bab 2 · Latihan Bicara Sopan ({classLabel})
        </span>
        <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
          Pilih Situasi &amp; Lawan Bicara
        </h2>
      </div>

      <KatoDioramaShowcase
        activeRow={getPartnerRowIndex(partner)}
        onSpeakSample={(row) =>
          companion?.explainElement({
            title: row.kato,
            explanation: `${row.explain} Contoh: "${row.contoh}"`,
            audioKey: getKatoRowAudioKey(row),
            forceSpeak: true,
          })
        }
      />

      <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#665A4E]">
            Kamu sedang berbicara kepada siapa?
          </span>
          <select
            aria-label="Pilih lawan bicara"
            value={partner}
            onChange={(e) => setPartner(e.target.value)}
            className="rounded-lg border border-[#DDD0B6] bg-[#FAF4E6] px-2.5 py-1.5 text-xs font-bold text-[#3D2E22] hover:border-[#9E3325] focus:border-[#9E3325] focus:outline-none"
          >
            {LAWAN_BICARA_LIST.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#2A211B]">
          {curriculumPractice.skenario ||
            "Mamak baru pulang dari luar dan duduk di ruang tamu. Bagaimana caramu menyapanya dengan santun?"}
        </p>

        <div className="flex flex-wrap gap-1.5 border-t border-[#EFE7D4] pt-2">
          {curriculumPractice.opsiCepat.slice(0, 2).map((textOpt, idx) => (
            <button
              key={`fase-opsi-${idx}`}
              type="button"
              disabled={evaluating}
              onClick={() => {
                const targetPartner = curriculumPractice.lawanBicara || partner;
                setPartner(targetPartner);
                evaluateText(textOpt, targetPartner);
              }}
              className="rounded-lg border border-[#E5D3AE] bg-[#FAF4E6] px-2.5 py-1 text-[11px] font-bold text-[#9E6C18] hover:border-[#9E3325] hover:text-[#9E3325] transition max-w-[230px] truncate"
              title={textOpt}
            >
              Contoh: &ldquo;{textOpt}&rdquo;
            </button>
          ))}
          {DEMO_SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={evaluating}
              onClick={() => {
                setPartner(s.lawan_bicara);
                evaluateText(s.input_text, s.lawan_bicara);
              }}
              className="rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] px-2.5 py-1 text-[11px] font-bold text-[#3D2E22] hover:border-[#9E3325] hover:text-[#9E3325] transition"
            >
              {s.label.replace(/Uji \d+ · /, "Coba: ")}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const rightContent = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Cek Kesantunan Ucapan
          </span>
          <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
            Ayo Ucapkan atau Ketik!
          </h3>
        </div>

        <button
          type="button"
          onClick={onOpenXray}
          className="inline-flex items-center gap-1 rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] px-2.5 py-1 text-[11px] font-bold text-[#665A4E] hover:border-[#9E3325] hover:text-[#9E3325]"
        >
          <ShieldCheck size={13} /> Rincian Penilaian
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          evaluateText();
        }}
        className="flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={handleMicToggle}
          aria-label={
            companion?.speech?.isListening
              ? "Sedang mendengarkan, ketuk untuk selesai"
              : "Rekam suara siswa"
          }
          aria-pressed={Boolean(companion?.speech?.isListening)}
          title={
            companion?.speech?.isListening
              ? "Sedang mendengarkan — ketuk untuk selesai"
              : "Ketuk untuk bicara"
          }
          className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition ${
            companion?.speech?.isListening
              ? "border-[#9E3325] bg-[#9E3325] text-white shadow-sm"
              : "border-[#D4C3A3] bg-[#FFFDF8] text-[#3D2E22] hover:border-[#9E3325]"
          }`}
        >
          {companion?.speech?.isListening && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#9E3325] animate-ping opacity-60"
            />
          )}
          <Mic size={16} className="relative z-10" />
        </button>

        <input
          type="text"
          value={utterance}
          onChange={(e) => setUtterance(e.target.value)}
          placeholder={`Tulis ucapanmu kepada ${partner}...`}
          className="min-w-[160px] flex-1 rounded-xl border border-[#D4C3A3] bg-[#FFFDF8] px-3 py-2 text-xs sm:text-sm text-[#2A211B] focus:border-[#9E3325] focus:outline-none"
        />

        <button
          type="submit"
          disabled={evaluating}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#9E3325] px-4 py-2 text-xs font-bold text-white hover:bg-[#7D261A] transition disabled:opacity-60"
        >
          {evaluating ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
          Cek Ucapan
        </button>
      </form>

      {evalResult ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-xl border p-3.5 space-y-2.5 ${
            isPolite
              ? "border-[#BFD8C8] bg-[#EFF7F2]"
              : evalResult.kesantunan === "kurang_santun"
                ? "border-[#E5D3AE] bg-[#FAF4E6]"
                : "border-[#E8BDB7] bg-[#FDF0EE]"
          }`}
        >
          <div className="flex items-center gap-3">
            {evalResult.skor_kesantunan !== null && (
              <ScoreGauge score={evalResult.skor_kesantunan} isPolite={isPolite} />
            )}
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-[#2A211B]">
                  {isPolite
                    ? `Bagus sekali! (${evalResult.nama_kato})`
                    : `Yuk perhalus ucapanmu (${evalResult.nama_kato})`}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#2A211B]">{evalResult.umpan_balik}</p>
            </div>
          </div>

          {/* Keyword Highlighter for Kids */}
          {evalResult.input_text && (
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E0D3BC] bg-[#FFFDF8] px-2.5 py-1.5">
              <span className="text-[11px] font-bold text-[#665A4E] mr-1">Pilihan Katamu:</span>
              {analyzeWordTokens(evalResult.input_text).map((tok, idx) => (
                <span
                  key={`${tok.word}-${idx}`}
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                    tok.tone === "rude"
                      ? "bg-[#FDF0EE] text-[#9E3325] border border-[#E8BDB7] line-through"
                      : tok.tone === "polite"
                        ? "bg-[#EFF7F2] text-[#236B48] border border-[#BFD8C8]"
                        : "bg-[#FAF4E6] text-[#5B4D40]"
                  }`}
                >
                  {tok.word}
                </span>
              ))}
            </div>
          )}

          {!isPolite && evalResult.contoh_kalimat_santun && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => evaluateText(evalResult.contoh_kalimat_santun, partner)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#9E3325] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#7D261A] transition"
              >
                <Wand2 size={12} /> Coba Ucapkan yang Sopan →
              </button>
            </div>
          )}

          {evalResult.contoh_kalimat_santun && (
            <button
              type="button"
              onClick={() =>
                companion?.explainElement({
                  title: "Contoh yang Sopan",
                  explanation: evalResult.contoh_kalimat_santun,
                  forceSpeak: true,
                })
              }
              title="Ketuk untuk mendengar contoh yang sopan"
              className="w-full rounded-lg border border-[#E0D3BC] bg-[#FFFDF8] px-3 py-2 text-left text-xs hover:border-[#9E3325] transition"
            >
              <strong className="text-[#236B48]">Contoh yang Sopan:</strong>{" "}
              <span className="text-[#2A211B]">"{evalResult.contoh_kalimat_santun}"</span>
            </button>
          )}
        </motion.div>
      ) : (
        <div className="ukiran-frame rounded-xl border border-[#E0D3BC] p-4 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2A211B]">
            <Sparkles size={13} className="text-[#C98D2B]" />
            Ayo Coba Bicara Sopan!
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#5B4D40]">
            Ketuk salah satu tombol contoh di sebelah kiri, atau ketik kalimatmu sendiri lalu tekan <strong>Cek Ucapan</strong>. Bandingkan mana kata yang sopan dan mana kata yang perlu dihindari!
          </p>
        </div>
      )}
    </div>
  );

  return (
    <BookSpreadLayout
      {...navProps}
      leftPageLabel="Hlm. 10"
      rightPageLabel="Hlm. 11"
      leftContent={leftContent}
      rightContent={rightContent}
      characterSlot={characterSlot}
    />
  );
}

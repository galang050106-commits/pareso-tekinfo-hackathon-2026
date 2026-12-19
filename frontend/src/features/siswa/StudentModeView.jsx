import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Languages,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Volume2,
  XCircle,
} from "lucide-react";
import { apiClient } from "../../shared/apiClient";
import AngkuParesoAvatar from "./components/AngkuParesoAvatar";
import MiniDictionaryDrawer from "./components/MiniDictionaryDrawer";
import SevenStepStepper from "./components/SevenStepStepper";
import SumbangQuizCard from "./components/SumbangQuizCard";
import { useSpeechIO } from "./hooks/useSpeechIO";

const PHASE_FONT_STYLES = {
  fase_a: {
    heading: "text-2xl sm:text-3xl",
    body: "text-xl sm:text-2xl leading-relaxed",
    option: "text-lg sm:text-xl py-4 px-5",
    badge: "Huruf Ekstra Besar · Kelas 1–2",
  },
  fase_b: {
    heading: "text-xl sm:text-2xl",
    body: "text-lg sm:text-xl leading-relaxed",
    option: "text-base sm:text-lg py-3.5 px-4",
    badge: "Pilihan & Teks · Kelas 3–4",
  },
  fase_c: {
    heading: "text-xl sm:text-2xl",
    body: "text-base sm:text-lg leading-relaxed",
    option: "text-sm sm:text-base py-3 px-4",
    badge: "Kalimat Bebas · Kelas 5–6",
  },
};

const QUICK_FALLBACK_SAMPLES = {
  fase_a: [
    "Eh waang, makan lah dulu?",
    "Mamak, ambiakkan buku ambo tu capek!",
    "Assalamualaikum Mak, makan lah dulu Mak.",
  ],
  fase_b: [
    "Woi adiak, diam lah! Bodo bana ang ko!",
    "Mamak, ambiakkan buku ambo tu capek!",
    "Adiak, tolong palankan suaronyo yo, Uda bantu ambiakkan mainannyo sabanta lai.",
  ],
  fase_c: [
    "Uda Sumando, kok duduak sajo di situ? Karajoan lah itu!",
    "Pak Datuak, usulan Bapak tadi kurang masuk akal manuruik ambo.",
    "Maaf Uda Sumando, kok ado wakatu lapang, elok kito basamo-samo manyusun meja tamu sabalum alek tibo.",
  ],
};

function findAudioKeyForTerm(word, terms) {
  const clean = String(word || "").toLowerCase().trim();
  const found = terms.find((t) =>
    t.istilah_minang?.toLowerCase().includes(clean)
  );
  return found?.audio_key || "";
}

export default function StudentModeView({
  region = "padang",
  phase = "fase_a",
  offlineMode = false,
  onEvaluationResult = null,
}) {
  const [curriculumEntry, setCurriculumEntry] = useState({ key: "", data: null });
  const [dictionary, setDictionary] = useState({ terms: [], sumbang_items: [] });
  const curriculumKey = `${region}:${phase}`;
  const curriculum =
    curriculumEntry.key === curriculumKey ? curriculumEntry.data : null;
  const loadingData = curriculumEntry.key !== curriculumKey;

  const [activeTab, setActiveTab] = useState("sesi"); // 'sesi' | 'sumbang'
  const [lang, setLang] = useState("minang"); // 'minang' | 'indonesia'
  const [step, setStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);
  const [dictOpen, setDictOpen] = useState(false);

  const [avatarState, setAvatarState] = useState("idle");
  const [avatarCaption, setAvatarCaption] = useState("");
  const [studentInput, setStudentInput] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState(null);
  const [quizChoice, setQuizChoice] = useState("");

  const speech = useSpeechIO({
    onStateChange: (nextState) => setAvatarState(nextState),
  });

  // Load curriculum when region or phase changes
  useEffect(() => {
    let cancelled = false;
    apiClient.getCurriculum(region, phase).then((data) => {
      if (cancelled) return;
      setCurriculumEntry({ key: curriculumKey, data });
      setStep(1);
      setMaxVisitedStep(1);
      setEvalResult(null);
      setQuizChoice("");
      setStudentInput("");
      setAvatarState("idle");
      setAvatarCaption("");
    });
    return () => {
      cancelled = true;
    };
  }, [curriculumKey, region, phase]);

  // Load 30-term dictionary & 12 Sumbang Duo Baleh once
  useEffect(() => {
    let cancelled = false;
    apiClient.getDictionary().then((data) => {
      if (cancelled) return;
      setDictionary({
        terms: data.terms || [],
        sumbang_items: data.sumbang_items || [],
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const regionInfo = curriculum?.region_info;
  const phaseInfo = curriculum?.phase_info;
  const sesi = phaseInfo?.sesi_7_langkah;
  const fontScale = PHASE_FONT_STYLES[phase] || PHASE_FONT_STYLES.fase_a;
  const sumbangItems =
    dictionary.sumbang_items.length > 0
      ? dictionary.sumbang_items
      : curriculum?.sumbang_items || [];

  const quickSamples = useMemo(() => {
    if (phase === "fase_a") return QUICK_FALLBACK_SAMPLES.fase_a;
    const fromCurriculum = sesi?.["4_praktik_siswa"]?.opsi_cepat;
    if (Array.isArray(fromCurriculum) && fromCurriculum.length >= 3) {
      return fromCurriculum.slice(0, 3);
    }
    return QUICK_FALLBACK_SAMPLES[phase] || QUICK_FALLBACK_SAMPLES.fase_a;
  }, [phase, sesi]);

  const goToStep = useCallback((target) => {
    const clamped = Math.min(7, Math.max(1, target));
    setStep(clamped);
    setMaxVisitedStep((prev) => Math.max(prev, clamped));
    if (clamped === 7) {
      setAvatarState("celebrating");
      setAvatarCaption("Alhamdulillah, sesi 7 langkah selesai!");
    } else if (clamped === 1) {
      setAvatarState("idle");
      setAvatarCaption("Assalamualaikum! Mari mulai belajar.");
    }
  }, []);

  const handleEvaluate = useCallback(
    async (textOverride) => {
      const textToCheck = String(textOverride ?? studentInput).trim();
      if (!textToCheck) {
        setAvatarState("confused");
        setAvatarCaption("Ketik atau pilih kalimat dulu ya nak!");
        return;
      }

      speech.stopListening();
      setStudentInput(textToCheck);
      setEvaluating(true);
      setAvatarState("thinking");
      setAvatarCaption("Memeriksa adab tutur & rujukan RAG...");

      const lawanBicara = sesi?.["4_praktik_siswa"]?.lawan_bicara || "Mamak";
      const result = await apiClient.evaluateUtterance({
        input_text: textToCheck,
        lawan_bicara: lawanBicara,
        fase: phase,
        region,
        offline_mode: offlineMode,
        use_cloud: !offlineMode,
        mode_pengguna: "siswa",
        nama_siswa: "Mode Siswa",
      });

      setEvaluating(false);
      setEvalResult(result);
      onEvaluationResult?.(result);

      const nextExpr = result.ekspresi_karakter || "idle";
      setAvatarState(nextExpr);
      setAvatarCaption(
        result.kesantunan === "santun"
          ? "Tutur katamu sangat santun!"
          : "Yuk simak saran perbaikan Angku!"
      );
      setMaxVisitedStep((prev) => Math.max(prev, 6));
    },
    [offlineMode, onEvaluationResult, phase, region, sesi, speech, studentInput]
  );

  const handleMicToggle = () => {
    if (speech.isListening) {
      speech.stopListening();
      setAvatarState("idle");
      return;
    }
    speech.startListening({
      onResult: (text) => setStudentInput(text),
      onFinal: (text) => setStudentInput(text),
    });
  };

  const handleRestartSession = () => {
    speech.stopListening();
    speech.stopSpeaking();
    setStep(1);
    setMaxVisitedStep(1);
    setEvalResult(null);
    setQuizChoice("");
    setStudentInput("");
    setAvatarState("idle");
    setAvatarCaption("Siap memulai ulang sesi!");
  };

  const renderStepContent = () => {
    if (loadingData || !sesi) {
      return (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-[#716b65]">
          <Loader2 size={28} className="animate-spin text-[#7a1c1c]" />
          <p className="text-sm font-medium">Menyiapkan pelajaran daerah...</p>
        </div>
      );
    }

    const step1 = sesi["1_pembukaan"];
    const step2 = sesi["2_tujuan_kosakata"];
    const step3 = sesi["3_penjelasan_contoh"];
    const step4 = sesi["4_praktik_siswa"];
    const step5 = sesi["5_kuis_singkat"];
    const step7 = sesi["7_rangkuman_penutupan"];

    if (step === 1) {
      const text = lang === "minang" ? step1.minang : step1.indonesia;
      return (
        <div className="space-y-4">
          <span className="inline-block rounded-full bg-[#fbf3f2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7a1c1c]">
            Langkah 1 · Pembukaan & Sapaan
          </span>
          <h3 className={`font-bold text-[#242323] ${fontScale.heading}`}>
            {phaseInfo.nama}
          </h3>
          <div className="rounded-2xl border border-[#e6e1d7] bg-[#fefaf0] p-5">
            <p className={`font-medium text-[#242323] ${fontScale.body}`}>
              &ldquo;{text}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => speech.speakFeedback(text, "idle")}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#7a1c1c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5a1315]"
            >
              <Volume2 size={16} aria-hidden="true" />
              Dengarkan Sapaan Angku
            </button>
          </div>
          {regionInfo && (
            <p className="text-xs leading-relaxed text-[#716b65]">
              <strong>Profil Daerah:</strong> {regionInfo.nama_daerah} ·{" "}
              {regionInfo.nama_mapel} ({regionInfo.regulasi})
            </p>
          )}
        </div>
      );
    }

    if (step === 2) {
      const keywords = step2.kosakata_kunci || [];
      return (
        <div className="space-y-4">
          <span className="inline-block rounded-full bg-[#fbf3f2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7a1c1c]">
            Langkah 2 · Tujuan Belajar & Kosakata Kunci
          </span>
          <h3 className={`font-bold text-[#242323] ${fontScale.heading}`}>
            Apa yang Kita Pelajari Hari Ini?
          </h3>
          <p className={`text-[#3d3834] ${fontScale.body}`}>{step2.tujuan}</p>

          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#716b65]">
              Kosakata Kunci (Klik untuk Dengarkan)
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {keywords.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() =>
                    speech.speakTerm(
                      word,
                      findAudioKeyForTerm(word, dictionary.terms)
                    )
                  }
                  className="flex items-center justify-between rounded-2xl border border-[#dfd8cb] bg-white px-4 py-3 text-left font-bold text-[#7a1c1c] transition hover:border-[#c59b27] hover:bg-[#fefaf0]"
                >
                  <span className={phase === "fase_a" ? "text-xl" : "text-base"}>
                    {word}
                  </span>
                  <Volume2 size={18} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (step === 3) {
      const text = lang === "minang" ? step3.minang : step3.indonesia;
      return (
        <div className="space-y-4">
          <span className="inline-block rounded-full bg-[#fbf3f2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7a1c1c]">
            Langkah 3 · Penjelasan & Contoh Sehari-hari
          </span>
          <h3 className={`font-bold text-[#242323] ${fontScale.heading}`}>
            Pesan Adat dari Angku Pareso
          </h3>
          <div className="rounded-2xl border-l-4 border-[#c59b27] bg-[#fefaf0] p-5">
            <p className={`font-medium text-[#242323] ${fontScale.body}`}>
              {text}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => speech.speakFeedback(text, "idle")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7a1c1c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5a1315]"
            >
              <Volume2 size={16} aria-hidden="true" />
              Bacakan Penjelasan
            </button>
            <button
              type="button"
              onClick={() => setDictOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#7a1c1c]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#7a1c1c] transition hover:bg-[#fbf3f2]"
            >
              <BookOpen size={16} aria-hidden="true" />
              Buka Kamus Mini ({dictionary.terms.length})
            </button>
          </div>
        </div>
      );
    }

    if (step === 4) {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-block rounded-full bg-[#fbf3f2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7a1c1c]">
              Langkah 4 · Praktik Tutur AI
            </span>
            <span className="rounded-full bg-[#f3ede2] px-3 py-1 text-xs font-semibold text-[#575049]">
              Lawan Bicara: <strong>{step4.lawan_bicara}</strong>
            </span>
          </div>

          <div className="rounded-2xl border border-[#e6e1d7] bg-[#f7f5f0] p-4">
            <p className={`font-semibold text-[#242323] ${fontScale.body}`}>
              {step4.skenario}
            </p>
          </div>

          {/* 3 Quick Demo Samples */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#716b65]">
              3 Tombol Sampel Kalimat Cepat (Coba 1-Klik)
            </p>
            <div className="grid gap-2.5">
              {quickSamples.map((sample, idx) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleEvaluate(sample)}
                  disabled={evaluating}
                  className={`flex items-center justify-between gap-3 rounded-2xl border-2 border-[#dfd8cb] bg-white text-left font-medium text-[#242323] transition hover:border-[#c59b27] hover:bg-[#fefaf0] ${fontScale.option}`}
                >
                  <span>
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#f3ede2] text-xs font-bold text-[#7a1c1c]">
                      {idx + 1}
                    </span>
                    &ldquo;{sample}&rdquo;
                  </span>
                  <Send size={16} className="shrink-0 text-[#7a1c1c]" />
                </button>
              ))}
            </div>
          </div>

          {/* Input + Mic STT */}
          <div className="rounded-2xl border border-[#e6e1d7] bg-white p-4">
            <label
              htmlFor="siswa-utterance"
              className="block text-xs font-bold uppercase tracking-wider text-[#716b65]"
            >
              Atau Ucapkan / Ketik Kalimatmu Sendiri
            </label>
            <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
              <textarea
                id="siswa-utterance"
                rows={phase === "fase_c" ? 3 : 2}
                value={studentInput}
                onChange={(e) => setStudentInput(e.target.value)}
                placeholder="Contoh: Assalamualaikum Mak, buliah ambo..."
                className="flex-1 resize-none rounded-xl border border-[#d6cfc4] bg-[#fffefa] p-3 text-base text-[#242323]"
              />
              <div className="flex sm:flex-col gap-2">
                <button
                  type="button"
                  onClick={handleMicToggle}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                    speech.isListening
                      ? "bg-[#b45309] text-white animate-pulse"
                      : "border border-[#c59b27] bg-[#fef9e7] text-[#8c640d] hover:bg-[#c59b27] hover:text-white"
                  }`}
                >
                  {speech.isListening ? (
                    <>
                      <MicOff size={17} /> Stop
                    </>
                  ) : (
                    <>
                      <Mic size={17} /> Bicara
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleEvaluate()}
                  disabled={evaluating}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7a1c1c] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#5a1315]"
                >
                  {evaluating ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Sparkles size={17} />
                  )}
                  Periksa
                </button>
              </div>
            </div>

            {speech.speechError && (
              <p className="mt-2 rounded-xl bg-[#fef9e7] px-3 py-2 text-xs font-medium text-[#8c640d]">
                {speech.speechError}
              </p>
            )}
          </div>

          {/* Inline Preview Result */}
          {evalResult && (
            <div
              className={`rounded-2xl border-2 p-4 ${
                evalResult.kesantunan === "santun"
                  ? "border-[#1d7b51] bg-[#edf8f2]"
                  : "border-[#c59b27] bg-[#fef9e7]"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#242323]">
                  {evalResult.nama_kato} ·{" "}
                  {evalResult.skor_kesantunan !== null
                    ? `Skor ${evalResult.skor_kesantunan}`
                    : "Perlu Klarifikasi"}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#7a1c1c]">
                  {evalResult.is_mock ? "MOCK LOKAL" : "LIVE AI"} ·{" "}
                  {evalResult.xray?.latency_ms ?? 0} ms
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#242323]">
                {evalResult.umpan_balik}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speech.speakFeedback(
                      evalResult.umpan_balik,
                      evalResult.ekspresi_karakter || "idle"
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#7a1c1c] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Volume2 size={14} /> Dengarkan Umpan Balik
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(6)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#7a1c1c]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#7a1c1c]"
                >
                  Lihat Detail Umpan Balik <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (step === 5) {
      const choices = step5.pilihan || [];
      const isCorrect = quizChoice && quizChoice === step5.jawaban_benar;
      return (
        <div className="space-y-4">
          <span className="inline-block rounded-full bg-[#fbf3f2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7a1c1c]">
            Langkah 5 · Kuis Singkat
          </span>
          <h3 className={`font-bold text-[#242323] ${fontScale.heading}`}>
            {step5.pertanyaan}
          </h3>
          <div className="grid gap-3">
            {choices.map((choice) => {
              const selected = quizChoice === choice;
              const right = choice === step5.jawaban_benar;
              let cls =
                "border-[#dfd8cb] bg-white text-[#242323] hover:border-[#7a1c1c]";
              if (quizChoice) {
                if (right)
                  cls = "border-[#1d7b51] bg-[#edf8f2] text-[#145839] font-bold";
                else if (selected)
                  cls = "border-[#a53d36] bg-[#fdf2f1] text-[#8d2d27]";
                else cls = "border-[#ece6da] bg-[#f7f5f0] text-[#9c948b]";
              }
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => {
                    setQuizChoice(choice);
                    if (choice === step5.jawaban_benar) {
                      setAvatarState("happy");
                      setAvatarCaption("Jawabanmu benar, pintar sekali!");
                    } else {
                      setAvatarState("confused");
                      setAvatarCaption("Belum tepat, coba perhatikan jawabannya ya.");
                    }
                  }}
                  className={`flex items-center justify-between gap-2 rounded-2xl border-2 text-left font-semibold transition ${fontScale.option} ${cls}`}
                >
                  <span>{choice}</span>
                  {quizChoice && right && (
                    <CheckCircle2 size={20} className="shrink-0 text-[#1d7b51]" />
                  )}
                  {quizChoice && selected && !right && (
                    <XCircle size={20} className="shrink-0 text-[#a53d36]" />
                  )}
                </button>
              );
            })}
          </div>
          {quizChoice && (
            <p
              className={`rounded-xl px-4 py-3 text-sm font-semibold ${
                isCorrect
                  ? "bg-[#edf8f2] text-[#145839]"
                  : "bg-[#fef9e7] text-[#8c640d]"
              }`}
            >
              {isCorrect
                ? "Rancak bana! Kamu memilih sikap yang santun dan sesuai adat."
                : `Jawaban yang paling tepat adalah: "${step5.jawaban_benar}".`}
            </p>
          )}
        </div>
      );
    }

    if (step === 6) {
      return (
        <div className="space-y-4">
          <span className="inline-block rounded-full bg-[#fbf3f2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7a1c1c]">
            Langkah 6 · Umpan Balik Beralasan
          </span>
          <h3 className={`font-bold text-[#242323] ${fontScale.heading}`}>
            Evaluasi Adab & Contoh Santun
          </h3>

          {!evalResult ? (
            <div className="rounded-2xl border border-dashed border-[#c59b27] bg-[#fefaf0] p-5 text-center">
              <p className="text-sm font-medium text-[#575049]">
                {sesi["6_umpan_balik"]}
              </p>
              <button
                type="button"
                onClick={() => goToStep(4)}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#7a1c1c] px-4 py-2 text-sm font-semibold text-white"
              >
                Coba Praktik di Langkah 4
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl border border-[#e6e1d7] bg-[#f7f5f0] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#716b65]">
                  Kalimat yang Kamu Uji
                </p>
                <p className="mt-1 text-lg font-semibold text-[#242323]">
                  &ldquo;{evalResult.xray?.input_raw || studentInput}&rdquo;
                </p>
                <p className="mt-2 text-sm text-[#7a1c1c]">
                  <strong>Aturan Aktif:</strong> {evalResult.nama_kato} ·{" "}
                  <strong>Alasan:</strong> {evalResult.xray?.guardrail_note}
                </p>
              </div>

              <div className="rounded-2xl border border-[#1d7b51]/35 bg-[#edf8f2] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#145839]">
                  Nasihat Angku Pareso
                </p>
                <p className={`mt-1 text-[#242323] ${fontScale.body}`}>
                  {evalResult.umpan_balik}
                </p>
              </div>

              <div className="rounded-2xl border border-[#c59b27]/45 bg-[#fef9e7] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8c640d]">
                    Contoh Kalimat Santun
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      speech.speakFeedback(
                        evalResult.contoh_kalimat_santun,
                        "happy"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#7a1c1c] border border-[#c59b27]/40"
                  >
                    <Volume2 size={13} /> Dengarkan
                  </button>
                </div>
                <p className="mt-1.5 text-lg font-bold text-[#242323]">
                  &ldquo;{evalResult.contoh_kalimat_santun}&rdquo;
                </p>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Step 7: Rangkuman & Penutupan
    const closingText = lang === "minang" ? step7.minang : step7.indonesia;
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fef9e7] text-[#9e7715] border border-[#c59b27]/40">
          <Award size={30} aria-hidden="true" />
        </div>
        <span className="inline-block rounded-full bg-[#edf8f2] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#145839]">
          Langkah 7 · Rangkuman & Penutupan
        </span>
        <h3 className={`font-bold text-[#242323] ${fontScale.heading}`}>
          Hebat! Kamu Menuntaskan Sesi Belajar
        </h3>
        <div className="flex justify-center gap-1 text-[#c59b27]">
          {[1, 2, 3].map((n) => (
            <Star key={n} size={26} fill="#c59b27" stroke="#9e7715" />
          ))}
        </div>
        <div className="rounded-2xl border border-[#e6e1d7] bg-[#fefaf0] p-5">
          <p className={`font-medium text-[#242323] ${fontScale.body}`}>
            &ldquo;{closingText}&rdquo;
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => speech.speakFeedback(closingText, "celebrating")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#7a1c1c] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Volume2 size={16} /> Bacakan Pesan Penutup
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sumbang")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#c59b27] bg-[#fef9e7] px-4 py-2.5 text-sm font-semibold text-[#8c640d]"
          >
            <Star size={16} /> Lanjut Kuis Sumbang Duo Baleh
          </button>
          <button
            type="button"
            onClick={handleRestartSession}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d6cfc4] bg-white px-4 py-2.5 text-sm font-semibold text-[#3d3834]"
          >
            <RotateCcw size={16} /> Ulangi Sesi
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6e1d7] bg-[#fffefa] px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("sesi")}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "sesi"
                ? "bg-[#7a1c1c] text-white"
                : "bg-[#f7f5f0] text-[#575049] hover:text-[#7a1c1c]"
            }`}
          >
            7 Langkah Sesi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sumbang")}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              activeTab === "sumbang"
                ? "bg-[#7a1c1c] text-white"
                : "bg-[#f7f5f0] text-[#575049] hover:text-[#7a1c1c]"
            }`}
          >
            Kuis Sumbang Duo Baleh
          </button>
          <span className="hidden rounded-full bg-[#f3ede2] px-3 py-1 text-xs font-semibold text-[#716b65] md:inline-block">
            {fontScale.badge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setLang((prev) => (prev === "minang" ? "indonesia" : "minang"))
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c59b27]/50 bg-[#fef9e7] px-3.5 py-2 text-xs font-bold text-[#8c640d] transition hover:bg-[#c59b27] hover:text-white"
          >
            <Languages size={15} aria-hidden="true" />
            {lang === "minang" ? "Bahasa: Minang" : "Bahasa: Indonesia"}
          </button>

          <button
            type="button"
            onClick={() => setDictOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#7a1c1c]/30 bg-white px-3.5 py-2 text-xs font-bold text-[#7a1c1c] transition hover:bg-[#7a1c1c] hover:text-white"
          >
            <BookOpen size={15} aria-hidden="true" />
            Kamus Mini ({dictionary.terms.length})
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        {/* Angku Pareso Side Card */}
        <aside className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#e6e1d7] bg-[#fffefa] p-5 shadow-sm">
          <AngkuParesoAvatar
            state={avatarState}
            size="lg"
            caption={avatarCaption}
          />

          <div className="w-full space-y-2 border-t border-[#ece6da] pt-3 text-center">
            <p className="text-sm font-bold text-[#242323]">Angku Pareso</p>
            <p className="text-xs text-[#716b65]">
              {offlineMode
                ? "Mode Simulasi Offline Aktif"
                : "Tutor Adat Minangkabau"}
            </p>
            {speech.lastAudioSource && (
              <span className="inline-block rounded-full bg-[#f3ede2] px-2.5 py-0.5 text-[11px] font-semibold text-[#575049]">
                Audio:{" "}
                {speech.lastAudioSource === "mp3"
                  ? "MP3 Asli"
                  : speech.lastAudioSource === "tts"
                    ? "TTS Browser"
                    : "Teks"}
              </span>
            )}
          </div>
        </aside>

        {/* Active Learning Area */}
        <div className="space-y-4">
          {activeTab === "sesi" ? (
            <>
              <SevenStepStepper
                currentStep={step}
                maxVisitedStep={maxVisitedStep}
                onSelectStep={goToStep}
              />

              <div className="rounded-3xl border border-[#e6e1d7] bg-[#fffefa] p-5 shadow-sm sm:p-6">
                {renderStepContent()}

                {/* Step Navigation Footer */}
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#ece6da] pt-4">
                  <button
                    type="button"
                    onClick={() => goToStep(step - 1)}
                    disabled={step === 1}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6cfc4] bg-white px-4 py-2.5 text-sm font-semibold text-[#3d3834] transition hover:border-[#7a1c1c] disabled:opacity-40"
                  >
                    <ArrowLeft size={16} />
                    Sebelumnya
                  </button>

                  <span className="text-xs font-semibold text-[#716b65]">
                    Langkah {step} / 7
                  </span>

                  <button
                    type="button"
                    onClick={() => goToStep(step + 1)}
                    disabled={step === 7}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#7a1c1c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5a1315] disabled:opacity-40"
                  >
                    Lanjut
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <SumbangQuizCard
              items={sumbangItems}
              onSpeak={(text, audioKey) => speech.speakText(text, { audioKey })}
              onReward={(expr) => setAvatarState(expr)}
            />
          )}
        </div>
      </div>

      {/* 30-Term Mini Dictionary Drawer */}
      <MiniDictionaryDrawer
        isOpen={dictOpen}
        onClose={() => setDictOpen(false)}
        terms={dictionary.terms}
        onSpeakTerm={(text, audioKey) => speech.speakTerm(text, audioKey)}
        isSpeaking={speech.isSpeaking}
      />
    </section>
  );
}

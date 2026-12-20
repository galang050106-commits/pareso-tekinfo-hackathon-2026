import { useEffect, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiClient } from "../../../shared/apiClient";
import { PKBAM_CHAPTERS } from "../data/ebookRegionsData";
import { playStarRewardChime } from "../companion/bookSoundFx";
import BookSpreadLayout from "../components/BookSpreadLayout";

const SCENE_ILLUSTRATIONS = [
  {
    img: "/assets/ebook/sumbang-scene-1.webp",
    clues: [
      {
        id: "salim",
        x: "57%",
        y: "66%",
        label: "Salim Santun",
        tip: "Mencium tangan Amak sebelum berangkat melatih kasih sayang & hormat (Kato Mandaki).",
      },
      {
        id: "pamit",
        x: "38%",
        y: "36%",
        label: "Pandangan Lembut",
        tip: "Menunduk ramah dan berkata 'Tumpang lalu, Mak' saat melintas di hadapan orang tua.",
      },
    ],
  },
  {
    img: "/assets/ebook/sumbang-scene-2.webp",
    clues: [
      {
        id: "angkat",
        x: "41%",
        y: "50%",
        label: "Angkat Tangan",
        tip: "Mengacungkan tangan sebelum bertanya adalah ciri Adab Batanyo yang tertib di kelas.",
      },
      {
        id: "duduak",
        x: "76%",
        y: "55%",
        label: "Sumbang Duduak",
        tip: "Duduk rapi menghadap Ibu Guru menunjukkan kesungguhan mendengar ilmu.",
      },
    ],
  },
  {
    img: "/assets/ebook/sumbang-scene-3.webp",
    clues: [
      {
        id: "tolong",
        x: "46%",
        y: "66%",
        label: "Tolong Adik",
        tip: "Membantu adik yang menjatuhkan buku dengan kata lembut sesuai Kato Manurun.",
      },
      {
        id: "bagaua",
        x: "80%",
        y: "45%",
        label: "Bermain Jujur",
        tip: "Bermain bersama teman sebaya tanpa mengejek menerapkan Adab Bagaua & Kato Mandata.",
      },
    ],
  },
];

export default function Chapter3SumbangMedia({
  subPage = 1,
  onStarProgress,
  onCompleteBab3,
  companion,
  characterSlot = null,
  navProps = {},
  slideIdx: controlledSlideIdx,
  onSlideIdxChange,
  quizIdx: controlledQuizIdx,
  onQuizIdxChange,
  quizAnswers: controlledQuizAnswers,
  onQuizAnswersChange,
}) {
  const [localSlideIdx, setLocalSlideIdx] = useState(0);
  const [activeClue, setActiveClue] = useState(null);
  const [discoveredClues, setDiscoveredClues] = useState({});
  const [sumbangItems, setSumbangItems] = useState([]);
  const [selectedRuleIdx, setSelectedRuleIdx] = useState(0);
  const [localQuizIdx, setLocalQuizIdx] = useState(0);
  const [localQuizAnswers, setLocalQuizAnswers] = useState({});

  const slideIdx = controlledSlideIdx ?? localSlideIdx;
  const setSlideIdx = (val) => {
    const next = typeof val === "function" ? val(slideIdx) : val;
    if (onSlideIdxChange) onSlideIdxChange(next);
    else setLocalSlideIdx(next);
  };

  const quizIdx = controlledQuizIdx ?? localQuizIdx;
  const setQuizIdx = (val) => {
    const next = typeof val === "function" ? val(quizIdx) : val;
    if (onQuizIdxChange) onQuizIdxChange(next);
    else setLocalQuizIdx(next);
  };

  const quizAnswers = controlledQuizAnswers ?? localQuizAnswers;
  const setQuizAnswers = (val) => {
    const next = typeof val === "function" ? val(quizAnswers) : val;
    if (onQuizAnswersChange) onQuizAnswersChange(next);
    else setLocalQuizAnswers(next);
  };

  const pkbamBab3 = PKBAM_CHAPTERS[2];
  const slides = pkbamBab3.cerita_offline_slides || [];
  const activeSlide = slides[slideIdx] || slides[0];
  const activeSceneMeta = SCENE_ILLUSTRATIONS[slideIdx] || SCENE_ILLUSTRATIONS[0];

  useEffect(() => {
    let active = true;
    apiClient.getDictionary().then((res) => {
      if (active && Array.isArray(res?.sumbang_items)) {
        setSumbangItems(res.sumbang_items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // =====================================================================
  // SPREAD 6 (Hlm. 12 – 13): ILLUSTRATED WATERCOLOR STORY + CLUE HOTSPOTS
  // =====================================================================
  if (subPage === 1) {
    const leftContent = (
      <div className="space-y-3">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Bab 3 · Cerita Bergambar Interaktif
          </span>
          <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
            Kisah Sikap Baik Sehari-hari
          </h2>
        </div>

        <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3.5 space-y-2.5">
          {activeSlide && (
            <>
              <button
                type="button"
                onClick={() =>
                  companion?.tellStory({
                    title: activeSlide.judul,
                    text: activeSlide.naskah,
                    audioKey: `ebook/story_slide_${slideIdx + 1}`,
                    persona: "angku",
                    forceSpeak: true,
                  })
                }
                title="Ketuk untuk mendengarkan cerita adegan"
                className="w-full text-left group"
              >
                <span className="text-xs font-bold text-[#9E3325]">
                  Adegan {slideIdx + 1} dari {slides.length} · {activeSlide.nilai}
                </span>
                <h3 className="font-editorial text-base font-bold text-[#2A211B] group-hover:text-[#9E3325] transition">
                  {activeSlide.judul}
                </h3>
              </button>

              {/* Storybook Illustration + Hidden Clues */}
              <div className="relative h-48 w-full overflow-hidden rounded-xl border border-[#DDD0B6] bg-[#FAF4E6]">
                <motion.img
                  key={activeSceneMeta.img}
                  initial={{ opacity: 0.45, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35 }}
                  src={activeSceneMeta.img}
                  alt={activeSlide.judul}
                  className="h-full w-full object-cover"
                />

                <span className="pointer-events-none absolute top-2 left-2 rounded-lg bg-[#2A211B]/80 px-2.5 py-0.5 text-[11px] font-bold text-[#FCE79C]">
                  Petunjuk Gambar:{" "}
                  {
                    activeSceneMeta.clues.filter(
                      (c) => discoveredClues[`${slideIdx}:${c.id}`]
                    ).length
                  }
                  /{activeSceneMeta.clues.length}
                </span>

                {activeSceneMeta.clues.map((clue) => {
                  const picked = activeClue?.id === clue.id;
                  const found = Boolean(discoveredClues[`${slideIdx}:${clue.id}`]);
                  return (
                    <button
                      key={clue.id}
                      type="button"
                      data-angku-kind="hotspot"
                      data-angku-title={clue.label}
                      aria-label={clue.label}
                      onClick={() => {
                        setActiveClue(clue);
                        setDiscoveredClues((prev) => ({
                          ...prev,
                          [`${slideIdx}:${clue.id}`]: true,
                        }));
                        companion?.explainElement({
                          title: clue.label,
                          explanation: clue.tip,
                          persona: "angku",
                          forceSpeak: true,
                        });
                      }}
                      style={{ left: clue.x, top: clue.y }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center focus:outline-none z-10 hover:z-20 focus-visible:z-20"
                    >
                      {/* Pulsing translucent dot — never obscures the watercolor illustration */}
                      <span
                        aria-hidden="true"
                        className={`relative flex h-5 w-5 items-center justify-center rounded-full border border-white/80 backdrop-blur-[1px] transition ${
                          picked
                            ? "bg-[#9E3325]/65 ring-2 ring-[#FCE79C]/80"
                            : found
                              ? "bg-[#236B48]/55"
                              : "bg-[#C98D2B]/45 group-hover:bg-[#9E3325]/65"
                        }`}
                      >
                        <span
                          className={`absolute inset-0 rounded-full animate-ping opacity-55 ${
                            found ? "bg-[#236B48]" : "bg-[#FCE79C]"
                          }`}
                        />
                        <span className="relative h-2 w-2 rounded-full bg-white shadow-xs" />
                      </span>

                      {/* Clean text label opens only on hover/focus — no numbers */}
                      <span
                        className="pointer-events-none absolute left-1/2 bottom-full mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/30 bg-[#2A211B]/82 px-2.5 py-0.5 text-[11px] font-bold text-[#FFFDF8] opacity-0 scale-95 shadow-md backdrop-blur-xs transition-all duration-150 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100"
                      >
                        {clue.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeClue && (
                <motion.div
                  initial={{ opacity: 0.4, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border border-[#E5D3AE] bg-[#FAF4E6] px-3 py-2 text-xs text-[#2A211B]"
                >
                  <strong className="text-[#9E3325]">{activeClue.label}:</strong> {activeClue.tip}
                </motion.div>
              )}

              <p className="reading-copy text-xs sm:text-sm leading-relaxed text-[#2A211B]">
                {activeSlide.naskah}
              </p>
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-[#EFE7D4] pt-2">
            <div className="flex flex-wrap gap-1.5">
              {slides.map((sl, i) => (
                <button
                  key={sl.judul}
                  type="button"
                  onClick={() => {
                    setSlideIdx(i);
                    setActiveClue(null);
                    companion?.tellStory({
                      title: sl.judul,
                      text: sl.naskah,
                      audioKey: `ebook/story_slide_${i + 1}`,
                      persona: "angku",
                      forceSpeak: companion.autoSpeak,
                    });
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    slideIdx === i
                      ? "bg-[#9E3325] text-white"
                      : "border border-[#DDD0B6] bg-[#FAF4E6] text-[#3D2E22] hover:border-[#9E3325]"
                  }`}
                >
                  Adegan {i + 1}
                </button>
              ))}
            </div>
            {slides.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const nextIdx = (slideIdx + 1) % slides.length;
                  const nextSlide = slides[nextIdx];
                  setSlideIdx(nextIdx);
                  setActiveClue(null);
                  if (nextSlide) {
                    companion?.tellStory({
                      title: nextSlide.judul,
                      text: nextSlide.naskah,
                      audioKey: `ebook/story_slide_${nextIdx + 1}`,
                      persona: "angku",
                      forceSpeak: companion.autoSpeak,
                    });
                  }
                }}
                className="text-xs font-extrabold text-[#9E3325] hover:underline"
              >
                Lanjut Adegan →
              </button>
            )}
          </div>
        </div>
      </div>
    );

    const rightContent = (
      <div className="space-y-3">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Kebiasaan Terpuji
          </span>
          <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
            Sikap Sopan di Rumah &amp; Sekolah
          </h3>
        </div>

        <div className="space-y-2.5">
          {pkbamBab3.materi_pkbam.map((item) => (
            <button
              key={item.kode}
              type="button"
              data-angku-kind="text_block"
              data-angku-title={item.judul}
              onClick={() =>
                companion?.explainElement({
                  title: item.judul,
                  explanation: `${item.teks_minang} Artinya: ${item.teks_indonesia}`,
                  forceSpeak: true,
                })
              }
              className="w-full cursor-pointer rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3.5 text-left space-y-1 hover:border-[#9E3325] transition"
            >
              <div className="text-xs font-bold text-[#9E3325]">
                {item.judul}
              </div>
              <p className="text-xs italic text-[#2A211B]">"{item.teks_minang}"</p>
              <p className="text-xs leading-relaxed text-[#5B4D40]">
                {item.teks_indonesia}
              </p>
            </button>
          ))}
        </div>
      </div>
    );

    return (
      <BookSpreadLayout
        {...navProps}
        leftPageLabel="Hlm. 12"
        rightPageLabel="Hlm. 13"
        leftContent={leftContent}
        rightContent={rightContent}
        characterSlot={characterSlot}
      />
    );
  }

  // =====================================================================
  // SPREAD 7 (Hlm. 14 – 15): INTERACTIVE BENAR VS SUMBANG EXPLORER + QUIZ
  // =====================================================================
  const selectedRule = sumbangItems[selectedRuleIdx] || sumbangItems[0];

  const leftContent = (
    <div className="space-y-3">
      <div>
        <span className="text-xs font-extrabold text-[#9E3325]">
          Bab 3 · 12 Aturan Sikap Baik
        </span>
        <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
          Sikap yang Baik vs Yang Dihindari
        </h2>
        <p className="text-xs text-[#665A4E]">
          Ketuk salah satu aturan di bawah untuk melihat perbedaan sikap yang baik dan yang kurang tepat.
        </p>
      </div>

      {/* 12 Pill Grid synced live with quiz mastery */}
      <div className="flex flex-wrap gap-1.5">
        {sumbangItems.slice(0, 12).map((it, idx) => {
          const active = idx === selectedRuleIdx;
          const mastered = Boolean(quizAnswers[it.id]?.isCorrect);
          return (
            <button
              key={it.id || it.nama || idx}
              type="button"
              onClick={() => {
                setSelectedRuleIdx(idx);
                companion?.explainElement({
                  title: it.nama || "Sikap Baik Anak Minang",
                  explanation: it.penjelasan_sd || it.nasihat_santun || it.contoh_pelanggaran_sd,
                  forceSpeak: companion.autoSpeak,
                });
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                active
                  ? "bg-[#9E3325] text-white"
                  : mastered
                    ? "border border-[#BFD8C8] bg-[#EFF7F2] text-[#236B48]"
                    : "border border-[#DDD0B6] bg-[#FFFDF8] text-[#3D2E22] hover:border-[#9E3325]"
              }`}
            >
              {idx + 1}. {String(it.nama || "").replace("Sumbang ", "")}
              {mastered ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      {/* Comparison Card — click card directly to listen */}
      {selectedRule && (
        <motion.div
          key={selectedRule.id || selectedRuleIdx}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            if (e.target.closest("button")) return;
            companion?.explainElement({
              title: selectedRule.nama,
              explanation: `${selectedRule.penjelasan_sd || ""} Contoh santun: ${selectedRule.nasihat_santun || ""}`,
              forceSpeak: true,
            });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              companion?.explainElement({
                title: selectedRule.nama,
                explanation: `${selectedRule.penjelasan_sd || ""} Contoh santun: ${selectedRule.nasihat_santun || ""}`,
                forceSpeak: true,
              });
            }
          }}
          initial={{ opacity: 0.45, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="cursor-pointer rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3.5 space-y-2.5 hover:border-[#9E3325] transition"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-[#9E3325]">
                Aturan #{selectedRule.nomor || selectedRuleIdx + 1} · {selectedRule.arti}
              </div>
              <h3 className="font-editorial text-base font-bold text-[#2A211B]">
                {selectedRule.nama}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setQuizIdx(selectedRuleIdx)}
              className="rounded-lg border border-[#E5D3AE] bg-[#FAF4E6] px-2.5 py-1 text-[11px] font-extrabold text-[#9E6C18] hover:border-[#9E3325]"
            >
              Uji Soal Ini →
            </button>
          </div>

          {selectedRule.penjelasan_sd && (
            <p className="text-xs leading-relaxed text-[#5B4D40]">
              {selectedRule.penjelasan_sd}
            </p>
          )}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-[#BFD8C8] bg-[#EFF7F2] p-2.5 space-y-1">
              <div className="inline-flex items-center gap-1 font-extrabold text-[#236B48]">
                <CheckCircle2 size={13} /> Sebaiknya Dilakukan
              </div>
              <p className="text-[#2A211B] leading-relaxed">
                {selectedRule.nasihat_santun || selectedRule.penjelasan_sd}
              </p>
            </div>
            <div className="rounded-xl border border-[#E8BDB7] bg-[#FDF0EE] p-2.5 space-y-1">
              <div className="inline-flex items-center gap-1 font-extrabold text-[#9E3325]">
                <XCircle size={13} /> Sebaiknya Dihindari
              </div>
              <p className="text-[#2A211B] leading-relaxed">
                {selectedRule.contoh_pelanggaran_sd || "Sikap yang kurang pantas dilakukan."}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  const safeItems = sumbangItems.length > 0 ? sumbangItems : [];
  const activeQuizItem = safeItems[quizIdx % Math.max(1, safeItems.length)];
  const totalSolvedCorrect = safeItems.filter(
    (it) => quizAnswers[it.id]?.isCorrect
  ).length;

  let quizOptions = [];
  if (activeQuizItem && safeItems.length >= 3) {
    const idx = safeItems.indexOf(activeQuizItem);
    const opt1 = safeItems[(idx + 3) % safeItems.length].nama;
    const opt2 = safeItems[(idx + 7) % safeItems.length].nama;
    quizOptions = Array.from(new Set([activeQuizItem.nama, opt1, opt2])).sort();
  }

  const currentAnswer = activeQuizItem ? quizAnswers[activeQuizItem.id] : null;

  function handleSelectQuizOption(opt) {
    if (!activeQuizItem) return;
    const wasAlreadyCorrect = Boolean(quizAnswers[activeQuizItem.id]?.isCorrect);
    const isCorrect = opt === activeQuizItem.nama;

    const nextAnswers = {
      ...quizAnswers,
      [activeQuizItem.id]: { picked: opt, isCorrect },
    };
    setQuizAnswers(nextAnswers);

    const nextCorrectCount = safeItems.filter(
      (it) => nextAnswers[it.id]?.isCorrect
    ).length;

    if (isCorrect) {
      if (!wasAlreadyCorrect) {
        onStarProgress?.(1);
      }
      playStarRewardChime(nextCorrectCount >= 3);
      if (nextCorrectCount >= 3) {
        onCompleteBab3?.();
      }
      if (nextCorrectCount === safeItems.length || nextCorrectCount === 3) {
        try {
          confetti({
            particleCount: 28,
            spread: 55,
            origin: { y: 0.72 },
            colors: ["#D49B2A", "#123D36", "#8C221F"],
          });
        } catch {
          // Ignore canvas errors in headless DOM
        }
      }
      companion?.reactToScore({
        score: 96,
        feedback: `Benar, Nak. ${activeQuizItem.nama}: "${activeQuizItem.nasihat_santun}"`,
        forceSpeak: companion.autoSpeak,
      });
    } else {
      companion?.reactToScore({
        score: 60,
        feedback: `Belum tepat, Nak. Timbang kembali sikap "${activeQuizItem.contoh_pelanggaran_sd}" dengan raso jo pareso.`,
        forceSpeak: companion.autoSpeak,
      });
    }
  }

  const rightContent = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Ayo Menjawab ({totalSolvedCorrect}/{safeItems.length || 12} Benar)
          </span>
          <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
            Kuis Tebak Sikap Baik
          </h3>
        </div>
        {totalSolvedCorrect >= 3 && (
          <span className="rounded-full bg-[#EFF7F2] border border-[#BFD8C8] px-2.5 py-1 text-[11px] font-extrabold text-[#236B48]">
            ★ Lulus Bab 3
          </span>
        )}
      </div>

      {activeQuizItem ? (
        <div className="rounded-xl border border-[#E5D3AE] bg-[#FAF4E6] p-3.5 space-y-2.5">
          <button
            type="button"
            onClick={() =>
              companion?.explainElement({
                title: "Petunjuk Baik",
                explanation: activeQuizItem.nasihat_santun,
                forceSpeak: true,
              })
            }
            title="Ketuk untuk mendengar petunjuk"
            className="w-full text-left group space-y-1"
          >
            <span className="text-xs font-extrabold text-[#9E3325]">
              Soal #{quizIdx + 1} dari {safeItems.length}
            </span>
            <p className="text-xs sm:text-sm font-bold leading-relaxed text-[#2A211B] group-hover:text-[#9E3325] transition">
              Sikap kurang baik ini melanggar aturan apa?{" "}
              <span className="text-[#9E3325]">&ldquo;{activeQuizItem.contoh_pelanggaran_sd}&rdquo;</span>
            </p>
          </button>

          <div className="space-y-1.5">
            {quizOptions.map((opt, oIdx) => {
              const isPicked = currentAnswer?.picked === opt;
              const isRightOpt = opt === activeQuizItem.nama;
              const letter = ["A", "B", "C"][oIdx] || String(oIdx + 1);
              let btnCls =
                "border-[#DDD0B6] bg-[#FFFDF8] text-[#2A211B] hover:border-[#9E3325]";
              if (isPicked) {
                btnCls = isRightOpt
                  ? "border-[#236B48] bg-[#EFF7F2] text-[#236B48] font-extrabold"
                  : "border-[#9E3325] bg-[#FDF0EE] text-[#9E3325] font-bold";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectQuizOption(opt)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${btnCls}`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#E5D3AE] bg-[#FAF4E6] text-[10px] font-extrabold text-[#2A211B]">
                      {letter}
                    </span>
                    <span className="truncate font-bold">{opt}</span>
                  </span>
                  {isPicked &&
                    (isRightOpt ? (
                      <CheckCircle2 size={14} className="shrink-0" />
                    ) : (
                      <XCircle size={14} className="shrink-0" />
                    ))}
                </button>
              );
            })}
          </div>

          {currentAnswer?.isCorrect && (
            <div className="rounded-lg border border-[#BFD8C8] bg-[#EFF7F2] px-3 py-2 text-xs font-medium text-[#2A211B]">
              <strong>Teladan Baik:</strong> {activeQuizItem.nasihat_santun}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-t border-[#E5D3AE] pt-2">
            <button
              type="button"
              onClick={() =>
                setQuizIdx((prev) => (prev - 1 + safeItems.length) % safeItems.length)
              }
              className="rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] px-3 py-1 text-[11px] font-bold text-[#3D2E22] hover:border-[#9E3325]"
            >
              ← Sebelumnya
            </button>
            <div className="flex items-center gap-1 flex-wrap justify-center">
              {safeItems.map((it, idx) => {
                const ans = quizAnswers[it.id];
                return (
                  <button
                    key={it.id || idx}
                    type="button"
                    onClick={() => setQuizIdx(idx)}
                    aria-label={`Soal ${idx + 1}`}
                    className={`h-2.5 w-2.5 rounded-full transition ${
                      idx === quizIdx
                        ? "w-5 bg-[#9E3325]"
                        : ans?.isCorrect
                          ? "bg-[#236B48]"
                          : "bg-[#DDD0B6] hover:bg-[#C98D2B]"
                    }`}
                  />
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setQuizIdx((prev) => (prev + 1) % safeItems.length)}
              className="rounded-lg bg-[#9E3325] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#7D261A]"
            >
              Soal Berikut →
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-4 text-xs text-[#665A4E]">
          Memuat daftar pertanyaan...
        </div>
      )}
    </div>
  );

  return (
    <BookSpreadLayout
      {...navProps}
      leftPageLabel="Hlm. 14"
      rightPageLabel="Hlm. 15"
      leftContent={leftContent}
      rightContent={rightContent}
      characterSlot={characterSlot}
    />
  );
}

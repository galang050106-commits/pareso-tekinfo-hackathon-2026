import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from "lucide-react";

export default function SumbangQuizCard({
  items = [],
  onSpeak,
  onReward,
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [itemId]: { selectedId, isCorrect } }
  const [stars, setStars] = useState(0);

  const currentItem = items[index];

  // Build 3 deterministic situational choices (1 correct + 2 distractors)
  const options = useMemo(() => {
    if (!currentItem || items.length < 3) return [];
    const len = items.length;
    const distractorA = items[(index + 3) % len];
    const distractorB = items[(index + 7) % len];
    const list = [
      { id: currentItem.id, label: currentItem.nama, isCorrect: true },
      { id: distractorA.id, label: distractorA.nama, isCorrect: false },
      { id: distractorB.id, label: distractorB.nama, isCorrect: false },
    ];
    // Deterministic shuffle per question index so order varies cleanly
    const shift = index % 3;
    return [list[shift], list[(shift + 1) % 3], list[(shift + 2) % 3]];
  }, [currentItem, index, items]);

  if (!items.length || !currentItem) {
    return (
      <div className="rounded-2xl border border-[#e6e1d7] bg-[#fffefa] p-6 text-center text-sm text-[#716b65]">
        Data <em>Sumbang Duo Baleh</em> sedang dimuat...
      </div>
    );
  }

  const currentAnswer = answers[currentItem.id];
  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.isCorrect).length;

  const handleChoose = (opt) => {
    if (currentAnswer) return;
    const isCorrect = opt.isCorrect;
    setAnswers((prev) => ({
      ...prev,
      [currentItem.id]: { selectedId: opt.id, isCorrect },
    }));
    if (isCorrect) {
      setStars((s) => s + 1);
      onReward?.("happy");
    } else {
      onReward?.("confused");
    }
  };

  const handleReset = () => {
    setAnswers({});
    setStars(0);
    setIndex(0);
    onReward?.("idle");
  };

  return (
    <div className="rounded-3xl border border-[#e6e1d7] bg-[#fffefa] p-5 shadow-sm sm:p-6">
      {/* Header & Star Counter */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece6da] pb-4">
        <div>
          <span className="inline-block rounded-full bg-[#fef7e6] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9e7715]">
            Latihan 12 Tata Krama Adat
          </span>
          <h3 className="mt-1.5 text-xl font-bold text-[#242323]">
            Kuis Sumbang Duo Baleh
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#c59b27]/40 bg-[#fef9e7] px-3.5 py-1.5 text-sm font-bold text-[#9e7715]">
            <Star size={16} fill="#c59b27" stroke="#9e7715" aria-hidden="true" />
            <span>
              {stars} / {items.length} Bintang
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            title="Ulangi kuis"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e6e1d7] bg-white text-[#575049] transition hover:border-[#7a1c1c] hover:text-[#7a1c1c]"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Progress dots */}
      <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[#716b65]">
        <span>
          Kartu {currentItem.nomor || index + 1} dari {items.length}
        </span>
        <span>
          Terjawab {answeredCount}/{items.length} · Benar {correctCount}
        </span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#ece6da]">
        <div
          className="h-full rounded-full bg-[#7a1c1c] transition-all duration-300"
          style={{ width: `${((index + 1) / items.length) * 100}%` }}
        />
      </div>

      {/* Scenario Card */}
      <div className="mt-5 rounded-2xl border border-[#e6e1d7] bg-[#f7f5f0] p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#7a1c1c]">
          Tebak Perilaku Sumbang
        </p>
        <p className="mt-2 text-lg font-semibold leading-relaxed text-[#242323]">
          &ldquo;{currentItem.contoh_pelanggaran_sd}&rdquo;
        </p>
        <p className="mt-2 text-sm text-[#575049]">
          Perilaku di atas termasuk melanggar tata krama yang mana?
        </p>
      </div>

      {/* Choices */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {options.map((opt) => {
          const isPicked = currentAnswer?.selectedId === opt.id;
          let styleClass =
            "border-[#dfd8cb] bg-white text-[#242323] hover:border-[#7a1c1c] hover:bg-[#fbf3f2]";
          if (currentAnswer) {
            if (opt.isCorrect) {
              styleClass =
                "border-[#1d7b51] bg-[#edf8f2] text-[#145839] font-bold";
            } else if (isPicked && !opt.isCorrect) {
              styleClass = "border-[#a53d36] bg-[#fdf2f1] text-[#8d2d27]";
            } else {
              styleClass = "border-[#ece6da] bg-[#f7f5f0] text-[#9c948b]";
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleChoose(opt)}
              disabled={Boolean(currentAnswer)}
              className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition ${styleClass}`}
            >
              <span>{opt.label}</span>
              {currentAnswer && opt.isCorrect && (
                <CheckCircle2 size={18} className="shrink-0 text-[#1d7b51]" />
              )}
              {currentAnswer && isPicked && !opt.isCorrect && (
                <XCircle size={18} className="shrink-0 text-[#a53d36]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback Box */}
      {currentAnswer && (
        <div
          className={`mt-4 rounded-2xl border p-4 ${
            currentAnswer.isCorrect
              ? "border-[#1d7b51]/35 bg-[#edf8f2]"
              : "border-[#c59b27]/45 bg-[#fef9e7]"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p
                className={`text-sm font-bold ${
                  currentAnswer.isCorrect ? "text-[#145839]" : "text-[#8c640d]"
                }`}
              >
                {currentAnswer.isCorrect
                  ? `Tepat sekali! Itu adalah ${currentItem.nama}.`
                  : `Yuk belajar bareng! Yang tepat adalah ${currentItem.nama}.`}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#3d3834]">
                <strong>Nasihat Angku:</strong> {currentItem.nasihat_santun}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onSpeak?.(
                  `${currentItem.nama}. ${currentItem.nasihat_santun}`,
                  ""
                )
              }
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#7a1c1c]/25 bg-white px-3 py-2 text-xs font-semibold text-[#7a1c1c] transition hover:bg-[#7a1c1c] hover:text-white"
            >
              <Volume2 size={14} aria-hidden="true" />
              Bacakan
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#ece6da] pt-4">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#d6cfc4] bg-white px-4 py-2.5 text-sm font-semibold text-[#3d3834] transition hover:border-[#7a1c1c] disabled:opacity-40"
        >
          <ChevronLeft size={16} />
          Sebelumnya
        </button>

        <button
          type="button"
          onClick={() => setIndex((i) => Math.min(items.length - 1, i + 1))}
          disabled={index === items.length - 1}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7a1c1c] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5a1315] disabled:opacity-40"
        >
          Berikutnya
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

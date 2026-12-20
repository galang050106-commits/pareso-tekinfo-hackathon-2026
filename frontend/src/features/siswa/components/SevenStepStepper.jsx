import { Check } from "lucide-react";

const STEPS = [
  { id: 1, short: "Sapa", title: "Pembukaan" },
  { id: 2, short: "Tujuan", title: "Tujuan & Kata" },
  { id: 3, short: "Materi", title: "Penjelasan" },
  { id: 4, short: "Praktik", title: "Praktik AI" },
  { id: 5, short: "Kuis", title: "Kuis Singkat" },
  { id: 6, short: "Umpan", title: "Umpan Balik" },
  { id: 7, short: "Tuntas", title: "Rangkuman" },
];

export default function SevenStepStepper({
  currentStep = 1,
  maxVisitedStep = 1,
  onSelectStep,
}) {
  return (
    <nav
      aria-label="Pola 7 Langkah Sesi Belajar"
      className="rounded-2xl border border-[#e6dfd2] bg-[#fffdf8] px-3 py-3 sm:px-5"
    >
      <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-1">
        {STEPS.map((step, index) => {
          const isCurrent = step.id === currentStep;
          const isDone = step.id < currentStep || step.id < maxVisitedStep;
          const isReachable = step.id <= Math.max(maxVisitedStep, currentStep);

          return (
            <div key={step.id} className="flex flex-1 items-center min-w-[76px]">
              <button
                type="button"
                onClick={() => isReachable && onSelectStep?.(step.id)}
                disabled={!isReachable}
                className={`group flex w-full flex-col items-center gap-1.5 rounded-xl px-2 py-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a1c1c] ${
                  isCurrent
                    ? "bg-[#fbf1ef]"
                    : isReachable
                      ? "cursor-pointer hover:bg-[#f7f3ea]"
                      : "cursor-not-allowed opacity-50"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
                    isCurrent
                      ? "bg-[#7a1c1c] text-white ring-4 ring-[#c59b27]/35"
                      : isDone
                        ? "bg-[#1d7b51] text-white"
                        : "border border-[#d6cfc4] bg-[#f7f3ea] text-[#5e5750]"
                  }`}
                >
                  {isDone && !isCurrent ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    step.id
                  )}
                </span>
                <span
                  className={`whitespace-nowrap text-xs font-bold ${
                    isCurrent
                      ? "text-[#7a1c1c]"
                      : isDone
                        ? "text-[#1d7b51]"
                        : "text-[#5e5750]"
                  }`}
                >
                  {step.short}
                </span>
              </button>

              {index < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`mx-1 h-0.5 w-3 shrink-0 rounded-full sm:w-5 ${
                    step.id < maxVisitedStep ? "bg-[#1d7b51]" : "bg-[#e6e1d7]"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}

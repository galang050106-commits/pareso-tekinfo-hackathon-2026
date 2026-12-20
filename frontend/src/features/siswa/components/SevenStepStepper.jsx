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
      className="rounded-2xl border border-[#e6e1d7] bg-[#fffefa] px-3 py-3 shadow-sm sm:px-5"
    >
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        {STEPS.map((step, index) => {
          const isCurrent = step.id === currentStep;
          const isDone = step.id < currentStep || step.id < maxVisitedStep;
          const isReachable = step.id <= Math.max(maxVisitedStep, currentStep);

          return (
            <div key={step.id} className="flex flex-1 items-center min-w-[78px]">
              <button
                type="button"
                onClick={() => isReachable && onSelectStep?.(step.id)}
                disabled={!isReachable}
                className={`group flex w-full flex-col items-center gap-1 rounded-xl px-1.5 py-1.5 transition ${
                  isCurrent
                    ? "bg-[#fbf3f2]"
                    : isReachable
                      ? "hover:bg-[#f7f5f0]"
                      : "opacity-55"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                    isCurrent
                      ? "bg-[#7a1c1c] text-white ring-4 ring-[#c59b27]/30"
                      : isDone
                        ? "bg-[#1d7b51] text-white"
                        : "border border-[#d6cfc4] bg-[#f7f5f0] text-[#716b65]"
                  }`}
                >
                  {isDone && !isCurrent ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    step.id
                  )}
                </span>
                <span
                  className={`whitespace-nowrap text-[11px] font-semibold ${
                    isCurrent
                      ? "text-[#7a1c1c]"
                      : isDone
                        ? "text-[#1d7b51]"
                        : "text-[#716b65]"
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

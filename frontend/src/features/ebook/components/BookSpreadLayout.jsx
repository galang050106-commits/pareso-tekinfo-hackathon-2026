import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Persistent GPU-composited 3D double-sided page turn overlay + spine cast shadow.
 * Mounting outside overflow-hidden prevents Chromium from flattening 3D rotation.
 */
export function BookPageTurnOverlay({
  flipSequence = 0,
  flipDirection = "forward",
  className = "inset-0",
}) {
  if (flipSequence <= 0) return null;

  return (
    <div
      key={`flip-overlay-${flipSequence}`}
      aria-hidden="true"
      className={`book-turn-stage pointer-events-none hidden lg:block absolute z-30 ${className}`}
    >
      {/* SOFT CAST GUTTER SHADOW DURING TURN */}
      <div className="book-turn-shadow pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 z-20 w-36 bg-gradient-to-r from-transparent via-[#3B2A14]/32 to-transparent" />

      {/* DOUBLE-SIDED 3D TURNING PARCHMENT SHEET */}
      <div
        className={`book-turning-sheet pointer-events-none absolute inset-y-0 z-30 w-1/2 ${
          flipDirection === "backward"
            ? "left-0 book-sheet-backward"
            : "right-0 book-sheet-forward"
        }`}
      >
        <div className="book-turning-face absolute inset-0 rounded-r-md border border-[#D8CAB0] p-8">
          <div className="h-full w-full rounded border border-[#D49B2A]/20 opacity-55 flex flex-col justify-between p-6">
            <div className="h-2.5 w-28 rounded bg-[#E6DAC0]/75" />
            <div className="space-y-2.5">
              <div className="h-2 w-full rounded bg-[#EFE5CE]/80" />
              <div className="h-2 w-5/6 rounded bg-[#EFE5CE]/80" />
              <div className="h-2 w-4/6 rounded bg-[#EFE5CE]/80" />
            </div>
            <div className="h-2 w-14 self-end rounded bg-[#E6DAC0]/75" />
          </div>
        </div>

        <div className="book-turning-back absolute inset-0 rounded-l-md border border-[#D8CAB0] p-8">
          <div className="h-full w-full rounded border border-[#8C221F]/18 opacity-50 flex flex-col justify-between p-6">
            <div className="h-2.5 w-24 rounded bg-[#E4D7BC]/75" />
            <div className="space-y-2.5">
              <div className="h-2 w-11/12 rounded bg-[#EAE0C8]/80" />
              <div className="h-2 w-3/4 rounded bg-[#EAE0C8]/80" />
            </div>
            <div className="h-2 w-12 rounded bg-[#E4D7BC]/75" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Physical Two-Page Open Book Spread Layout:
 * - Zero fighting ViewTransitions: gentle directional ink settle + persistent spine gutter
 * - Left Page + Center Stitched Marawa Spine Crease + Right Page
 */
export default function BookSpreadLayout({
  leftContent,
  rightContent,
  characterSlot = null,
  placeCharacterOnLeft = false,
  leftPageLabel = "Hlm. 1",
  rightPageLabel = "Hlm. 2",
  chapterCaption = "PARESO · E-Book Budaya Minangkabau",
  onPrev,
  prevLabel = "Sebelumnya",
  onNext,
  nextLabel = "Berikutnya",
  hasNext = true,
  spreads = [],
  activeSpreadIdx = -1,
  onSelectSpread,
  flipSequence = 0,
  flipDirection = "forward",
  hideTurnOverlay = false,
}) {
  const spreadContainerRef = useRef(null);

  useEffect(() => {
    if (flipSequence > 0) {
      spreadContainerRef.current?.scrollTo?.({ top: 0 });
    }
  }, [flipSequence]);

  const leftRevealClass =
    flipSequence > 0
      ? flipDirection === "backward"
        ? "book-reveal-leading"
        : "book-reveal-trailing"
      : "";
  const rightRevealClass =
    flipSequence > 0
      ? flipDirection === "backward"
        ? "book-reveal-trailing"
        : "book-reveal-leading"
      : "";

  return (
    <div
      ref={spreadContainerRef}
      tabIndex={-1}
      className="relative grid flex-1 min-h-0 min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)] focus:outline-none"
    >
      {!hideTurnOverlay && (
        <BookPageTurnOverlay
          flipSequence={flipSequence}
          flipDirection={flipDirection}
        />
      )}

      {/* LEFT BOOK PAGE */}
      <article className="book-page-left relative flex min-h-0 min-w-0 w-full flex-col justify-between p-4 sm:p-5 lg:p-6 border-b lg:border-b-0 border-[#DFD2B5]">
        <div
          key={`left-${leftPageLabel}-${flipSequence}`}
          className={`book-page-scroll flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden pr-1 space-y-3.5 ${leftRevealClass}`}
        >
          {leftContent}
          {placeCharacterOnLeft && characterSlot && (
            <div className="pt-1">{characterSlot}</div>
          )}
        </div>

        <footer className="mt-3 flex min-h-[44px] shrink-0 items-center justify-between border-t border-[#E6DAC0] pt-2.5 text-xs">
          {onPrev ? (
            <button
              type="button"
              onClick={onPrev}
              className="group inline-flex items-center gap-1.5 rounded-lg border border-[#D8CAB0] bg-[#FFFDF8] px-3 py-1.5 font-bold text-[#3D2E22] hover:border-[#9E3325] hover:text-[#9E3325] transition"
            >
              <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
              <span>{prevLabel}</span>
            </button>
          ) : (
            <span className="font-editorial italic text-[#6A5E52]">{chapterCaption}</span>
          )}

          <span className="font-editorial font-bold text-[#9E6C18]">{leftPageLabel}</span>
        </footer>
      </article>

      {/* PHYSICAL CENTER BOOK SPINE / BINDING CREASE */}
      <div
        className="book-center-gutter hidden lg:flex flex-col items-center justify-between py-3 select-none"
        aria-hidden="true"
      >
        <div className="h-6 w-2 rounded-b-sm bg-[#8A2F23]" />
        <div className="flex flex-1 flex-col items-center justify-evenly py-6 opacity-45">
          <span className="h-3.5 w-px bg-[#8E7952]" />
          <span className="h-3.5 w-px bg-[#8E7952]" />
          <span className="h-3.5 w-px bg-[#8E7952]" />
          <span className="h-3.5 w-px bg-[#8E7952]" />
        </div>
        <div className="h-6 w-2 rounded-t-sm bg-[#8A2F23]" />
      </div>

      {/* RIGHT BOOK PAGE */}
      <article className="book-page-right relative flex min-h-0 min-w-0 w-full flex-col justify-between p-4 sm:p-5 lg:p-6">
        {hasNext && onNext && (
          <button
            type="button"
            onClick={onNext}
            title={nextLabel}
            aria-label={`Lanjut: ${nextLabel}`}
            className="book-page-curl hidden lg:block absolute right-0 bottom-0 z-20 h-6 w-6 opacity-75 hover:scale-125 hover:opacity-100 rounded-tl-lg"
          />
        )}

        <div
          key={`right-${rightPageLabel}-${flipSequence}`}
          className={`book-page-scroll flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden pr-1 flex flex-col justify-between gap-3 ${rightRevealClass}`}
        >
          <div className="min-w-0 space-y-3.5">{rightContent}</div>
          {!placeCharacterOnLeft && characterSlot && (
            <div className="shrink-0 pt-1">{characterSlot}</div>
          )}
        </div>

        <footer className="mt-3 flex min-h-[44px] shrink-0 items-center justify-between gap-2 border-t border-[#E6DAC0] pt-2.5 text-xs">
          <span className="font-editorial font-bold text-[#9E6C18]">{rightPageLabel}</span>

          {spreads.length > 0 && (
            <div className="hidden sm:flex items-center gap-1" aria-label="Indikator halaman">
              {spreads.map((sp, idx) => {
                const isActive = idx === activeSpreadIdx;
                return (
                  <button
                    key={`${sp.page}-${sp.sub}`}
                    type="button"
                    onClick={() => onSelectSpread?.(sp.page, sp.sub)}
                    title={sp.title}
                    aria-label={sp.title}
                    className={`h-2 rounded-full transition-all ${
                      isActive
                        ? "w-4 bg-[#9E3325]"
                        : "w-2 bg-[#D6C9AD] hover:bg-[#C98D2B]"
                    }`}
                  />
                );
              })}
            </div>
          )}

          {onNext ? (
            <button
              type="button"
              disabled={!hasNext}
              onClick={onNext}
              className="group inline-flex items-center gap-1.5 rounded-lg bg-[#9E3325] px-3.5 py-1.5 font-bold text-[#FFFDF8] hover:bg-[#7D261A] disabled:opacity-40 transition"
            >
              <span>{nextLabel}</span>
              <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          ) : (
            <span className="font-editorial italic text-[#6A5E52]">{chapterCaption}</span>
          )}
        </footer>
      </article>
    </div>
  );
}

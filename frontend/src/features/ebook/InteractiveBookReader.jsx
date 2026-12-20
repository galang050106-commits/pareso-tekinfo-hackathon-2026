import { useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Image as ImageIcon,
  List,
  RotateCcw,
  Sparkles,
  Star,
  Table2,
  Volume2,
  X,
} from "lucide-react";
import { REGIONS } from "../../shared/contracts";
import { apiClient } from "../../shared/apiClient";
import MiniDictionaryDrawer from "../siswa/components/MiniDictionaryDrawer";
import { useCompanionController } from "./companion/useCompanionController";
import {
  celebrateMinangBurst,
  playPageTurnChime,
} from "./companion/bookSoundFx";
import AngkuParesoAvatar from "./companion/AngkuParesoAvatar";
import CharacterSlot from "./companion/CharacterSlot";
import BookSpreadLayout, { BookPageTurnOverlay } from "./components/BookSpreadLayout";
import ParesoCrest from "./components/ParesoCrest";
import "./companion/Angku25DStage.css";
import { EBOOK_REGIONS_4 } from "./data/ebookRegionsData";
import {
  EBOOK_FIGURES,
  EBOOK_TOC,
  KATO_LIVE_TABLE_ROWS,
} from "./data/ebookStructure";
import Chapter1MapExplorer from "./chapters/Chapter1MapExplorer";
import Chapter2KatoLab from "./chapters/Chapter2KatoLab";
import Chapter3SumbangMedia from "./chapters/Chapter3SumbangMedia";
import Chapter4ClosingAndParent from "./chapters/Chapter4ClosingAndParent";

// Linear sequential spreads inside the open two-page book
const BOOK_SPREADS = [
  { page: "bab_1", sub: 1, title: "Bab 1 · Kisah Tambo & Rumah Gadang" },
  { page: "bab_1", sub: 2, title: "Bab 1 · Peta Budaya 4 Daerah" },
  { page: "bab_1", sub: 3, title: "Bab 1 · Susun Ranji & Falsafah" },
  { page: "bab_2", sub: 1, title: "Bab 2 · Adab Diri & Kato Nan Ampek" },
  { page: "bab_2", sub: 2, title: "Bab 2 · Lab Tutur AI PARESO" },
  { page: "bab_3", sub: 1, title: "Bab 3 · Cerita Bergerak Sumbang Duo Baleh" },
  { page: "bab_3", sub: 2, title: "Bab 3 · Game Quiz Sumbang Duo Baleh" },
  { page: "bab_4", sub: 1, title: "Bab 4 · Talempong & Seni Tradisi" },
  { page: "bab_4", sub: 2, title: "Bab 4 · Jejak Bintang & Orang Tua" },
  { page: "closing", sub: 1, title: "Penutup Buku & Sijil Budaya" },
];

const CHAPTER_CARD_ART = {
  bab_1: "/assets/ebook/bab1-card.webp",
  bab_2: "/assets/ebook/bab2-card.webp",
  bab_3: "/assets/ebook/bab3-card.webp",
  bab_4: "/assets/ebook/bab4-card.webp",
};

const CHAPTER_CARD_TINTS = {
  bab_1: "bg-[#E9F3EE] border-[#CBE0D6]",
  bab_2: "bg-[#FBF3DE] border-[#EAD6A4]",
  bab_3: "bg-[#FAECE8] border-[#ECC8BF]",
  bab_4: "bg-[#EDF3E9] border-[#CFE0C5]",
};

const CHAPTER_STEPS = {
  bab_1: [
    { sub: 1, label: "1. Kisah Rumah Gadang" },
    { sub: 2, label: "2. Peta 4 Kota" },
    { sub: 3, label: "3. Pohon Keluarga" },
  ],
  bab_2: [
    { sub: 1, label: "1. Cara Bicara Sopan" },
    { sub: 2, label: "2. Latihan Tutur" },
  ],
  bab_3: [
    { sub: 1, label: "1. Cerita Bergambar" },
    { sub: 2, label: "2. Kuis Sikap Baik" },
  ],
  bab_4: [
    { sub: 1, label: "1. Talempong & Tari" },
    { sub: 2, label: "2. Lencana & Rapor" },
  ],
};

export default function InteractiveBookReader({
  region = "padang",
  onRegionChange,
  phase = "fase_b",
  offlineMode = false,
  latestEvaluation = null,
  onEvaluationResult,
  onOpenXray,
  renderCharacter = null,
}) {
  const [page, setPage] = useState("cover"); // "cover" | "toc" | "images" | "tables" | "bab_1".."bab_4" | "closing"
  const [subPage, setSubPage] = useState(1);
  const [isOpeningCover, setIsOpeningCover] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [indexTab, setIndexTab] = useState("isi");
  const [activeMapRegion, setActiveMapRegion] = useState("bukittinggi");
  const [earnedStars, setEarnedStars] = useState({});
  const [sumbangStars, setSumbangStars] = useState(0);
  const [visitedSpreads, setVisitedSpreads] = useState(() => new Set());
  const [completedChapters, setCompletedChapters] = useState(() => new Set());
  const [evaluationHistory, setEvaluationHistory] = useState([]);
  const [kamusOpen, setKamusOpen] = useState(false);
  const [dictionaryTerms, setDictionaryTerms] = useState([]);
  const [flipState, setFlipState] = useState({ seq: 0, dir: "forward" });

  // Lifted chapter states so navigating across chapters never wipes progress
  const [bab1EraStep, setBab1EraStep] = useState(0);
  const [bab1QuizSelection, setBab1QuizSelection] = useState({});
  const [bab1RanjiPlaced, setBab1RanjiPlaced] = useState({});
  const [bab2Partner, setBab2Partner] = useState("Mamak");
  const [bab2Utterance, setBab2Utterance] = useState("");
  const [bab2EvalResult, setBab2EvalResult] = useState(null);
  const [bab3SlideIdx, setBab3SlideIdx] = useState(0);
  const [bab3QuizIdx, setBab3QuizIdx] = useState(0);
  const [bab3QuizAnswers, setBab3QuizAnswers] = useState({});
  const [bab4SongIdx, setBab4SongIdx] = useState(0);
  const [bab4MasteredSongs, setBab4MasteredSongs] = useState([]);

  const scrollQuizRef = useRef(null);
  const paperStackRef = useRef(null);
  const navigateRef = useRef(null);
  const coverWrapRef = useRef(null);
  const tiltRafRef = useRef(0);
  const seenSpreadsRef = useRef(new Set(["cover:1"]));
  const coverAutoSpokenRef = useRef(false);

  useEffect(() => {
    let active = true;
    apiClient.getDictionary().then((res) => {
      if (active && Array.isArray(res?.terms)) {
        setDictionaryTerms(res.terms);
      }
    });

    // Warm-preload heavy WebP artwork off the critical flip path so chapter flips stay 60fps
    const timer = window.setTimeout(() => {
      if (!active || typeof window === "undefined") return;
      [
        "/assets/ebook/bab1-panorama.webp",
        "/assets/ebook/sumbar-map-art.webp",
        "/assets/ebook/kato-diorama-art.webp",
        "/assets/ebook/sumbang-scene-1.webp",
        "/assets/ebook/sumbang-scene-2.webp",
        "/assets/ebook/sumbang-scene-3.webp",
        "/assets/ebook/tari-indang-art.webp",
      ].forEach((src) => {
        const img = new window.Image();
        img.decoding = "async";
        img.src = src;
        img.decode?.().catch(() => {});
      });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!indexOpen) return undefined;
    function onKey(e) {
      if (e.key === "Escape") setIndexOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [indexOpen]);

  const companion = useCompanionController({
    currentPage: page,
    currentRegion: activeMapRegion,
    phase,
    offlineMode,
    onNavigate: (targetPage, sub = 1, opts) =>
      navigateRef.current?.(targetPage, sub, opts),
    onSelectRegion: (cityId) => {
      setActiveMapRegion(cityId);
      navigateRef.current?.("bab_1", 2, { skipAutoGreeting: true });
    },
    onOpenKamus: () => setKamusOpen(true),
    onOpenXray,
    onScrollQuiz: () => {
      scrollQuizRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
  });

  function navigateTo(targetPage, targetSub = 1, { skipAutoGreeting = false } = {}) {
    companion.speech.stopSpeaking?.();
    if (targetPage !== "cover" && page !== "cover") {
      playPageTurnChime();
    }

    const destKey = `${targetPage}:${targetSub}`;
    const isRevisit = seenSpreadsRef.current.has(destKey);
    seenSpreadsRef.current.add(destKey);

    const fromIdx = BOOK_SPREADS.findIndex((s) => s.page === page && s.sub === subPage);
    const toIdx = BOOK_SPREADS.findIndex((s) => s.page === targetPage && s.sub === targetSub);
    const direction =
      targetPage === "toc"
        ? "backward"
        : fromIdx >= 0 && toIdx >= 0 && toIdx < fromIdx
          ? "backward"
          : "forward";

    setPage(targetPage);
    setSubPage(targetSub);
    setIndexOpen(false);
    if (targetPage !== "cover" && page !== "cover") {
      setFlipState((prev) => ({ seq: prev.seq + 1, dir: direction }));
    }
    if (targetPage.startsWith("bab_") || targetPage === "closing") {
      setVisitedSpreads((prev) => new Set([...prev, destKey]));
    }
    if (targetPage === "closing") {
      window.setTimeout(() => celebrateMinangBurst(), 240);
    }

    if (!skipAutoGreeting) {
      companion.greetPage(targetPage, targetSub, "", { isRevisit });
    }
  }

  useEffect(() => {
    navigateRef.current = navigateTo;
  });

  const { peekElement, clearPeek } = companion;

  // Universal non-intrusive hover-to-ask bridge (`data-angku-kind` + `data-angku-title`)
  useEffect(() => {
    const host = paperStackRef.current;
    if (!host || page === "cover") return undefined;

    function findTarget(node) {
      if (!node || typeof node.closest !== "function") return null;
      const found = node.closest("[data-angku-kind]");
      return found && host.contains(found) ? found : null;
    }

    const onOver = (ev) => {
      const target = findTarget(ev.target);
      if (!target) return;
      if (ev.relatedTarget && target.contains(ev.relatedTarget)) return;
      peekElement?.({
        kind: target.dataset.angkuKind,
        title: target.dataset.angkuTitle,
      });
    };

    const onOut = (ev) => {
      const target = findTarget(ev.target);
      if (!target) return;
      if (ev.relatedTarget && target.contains(ev.relatedTarget)) return;
      clearPeek?.();
    };

    host.addEventListener("pointerover", onOver);
    host.addEventListener("pointerout", onOut);
    return () => {
      host.removeEventListener("pointerover", onOver);
      host.removeEventListener("pointerout", onOut);
    };
  }, [clearPeek, page, peekElement]);

  const spreadIndex = BOOK_SPREADS.findIndex(
    (s) => s.page === page && s.sub === subPage
  );
  const currentSpreadMeta = BOOK_SPREADS[spreadIndex] || null;
  const prevSpread = spreadIndex > 0 ? BOOK_SPREADS[spreadIndex - 1] : null;
  const nextSpread =
    spreadIndex >= 0 && spreadIndex < BOOK_SPREADS.length - 1
      ? BOOK_SPREADS[spreadIndex + 1]
      : null;

  // Auto-play initial cover greeting once (with silent fallback retry on first gesture if browser blocks autoplay)
  useEffect(() => {
    if (page !== "cover" || coverAutoSpokenRef.current) return undefined;
    coverAutoSpokenRef.current = true;
    const coverText =
      "Warisan adat, tutur, jo budi Minangkabau tersimpan di buku ko. Elok disimak dengan hati nan tanang.";
    const timer = window.setTimeout(() => {
      companion.greetPage("cover", 1, coverText, { isRevisit: false });
    }, 320);

    const onFirstGesture = (ev) => {
      if (
        ev.target?.closest?.('[aria-label="Buka E-Book Interaktif PARESO"]') ||
        ev.target?.closest?.("button")
      ) {
        return;
      }
      if (!companion.speech.isSpeaking) {
        companion.speech.speakText(coverText, {
          audioKey: "ebook/greet_cover",
          persona: "angku",
          speakState: "speaking",
          returnState: "idle",
        });
      }
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", onFirstGesture);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard arrow navigation like a physical e-book reader
  useEffect(() => {
    if (page === "cover" || indexOpen || kamusOpen) return undefined;
    function onKeyNav(e) {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight" && nextSpread) {
        navigateRef.current?.(nextSpread.page, nextSpread.sub);
      } else if (e.key === "ArrowLeft") {
        if (prevSpread) navigateRef.current?.(prevSpread.page, prevSpread.sub);
        else if (page !== "toc") navigateRef.current?.("toc", 1);
      }
    }
    window.addEventListener("keydown", onKeyNav);
    return () => window.removeEventListener("keydown", onKeyNav);
  }, [indexOpen, kamusOpen, nextSpread, page, prevSpread]);

  function handleOpenCover() {
    if (isOpeningCover) return;
    playPageTurnChime();
    coverWrapRef.current?.style.setProperty("--cover-rx", "0deg");
    coverWrapRef.current?.style.setProperty("--cover-ry", "0deg");
    setIsOpeningCover(true);
    window.setTimeout(() => {
      setIsOpeningCover(false);
      navigateTo("toc", 1);
    }, 560);
  }

  function handleCoverPointerMove(e) {
    if (isOpeningCover || !coverWrapRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    if (tiltRafRef.current) window.cancelAnimationFrame(tiltRafRef.current);
    tiltRafRef.current = window.requestAnimationFrame(() => {
      coverWrapRef.current?.style.setProperty("--cover-rx", `${(-py * 6).toFixed(2)}deg`);
      coverWrapRef.current?.style.setProperty("--cover-ry", `${(px * 7 - 2).toFixed(2)}deg`);
    });
  }

  function handleCoverPointerLeave() {
    if (tiltRafRef.current) window.cancelAnimationFrame(tiltRafRef.current);
    coverWrapRef.current?.style.setProperty("--cover-rx", "1.4deg");
    coverWrapRef.current?.style.setProperty("--cover-ry", "-4.5deg");
  }

  function handleEarnCityStar(cityId) {
    setEarnedStars((prev) => ({ ...prev, [cityId]: true }));
  }

  function markChapterDone(chapId) {
    setCompletedChapters((prev) => {
      if (prev.has(chapId)) return prev;
      const next = new Set(prev);
      next.add(chapId);
      return next;
    });
  }

  function handleResetBookSession() {
    setEarnedStars({});
    setSumbangStars(0);
    setVisitedSpreads(new Set());
    setCompletedChapters(new Set());
    setEvaluationHistory([]);
    setBab1EraStep(0);
    setBab1QuizSelection({});
    setBab1RanjiPlaced({});
    setBab2Partner("Mamak");
    setBab2Utterance("");
    setBab2EvalResult(null);
    setBab3SlideIdx(0);
    setBab3QuizIdx(0);
    setBab3QuizAnswers({});
    setBab4SongIdx(0);
    setBab4MasteredSongs([]);
    navigateTo("toc", 1);
  }

  function handleBookEvaluation(row) {
    if (!row) return;
    setEvaluationHistory((prev) => [row, ...prev].slice(0, 12));
    onEvaluationResult?.(row);
    markChapterDone("bab_2");
  }

  const cityStarsCount = useMemo(
    () => Object.values(earnedStars).filter(Boolean).length,
    [earnedStars]
  );

  const completedChaptersCount = completedChapters.size;
  const regionLabel = REGIONS.find((r) => r.value === region)?.label || "Kota Padang";

  const sharedCharacterSlot = (
    <CharacterSlot
      companion={companion}
      renderCharacter={renderCharacter}
      compact
    />
  );

  const commonNavProps = {
    chapterCaption: currentSpreadMeta?.title || "PARESO · E-Book Budaya Minangkabau",
    flipSequence: flipState.seq,
    flipDirection: flipState.dir,
    hideTurnOverlay: true,
    onPrev: () =>
      prevSpread
        ? navigateTo(prevSpread.page, prevSpread.sub)
        : navigateTo("toc", 1),
    prevLabel: prevSpread ? "Sebelumnya" : "Daftar Isi",
    onNext: () => nextSpread && navigateTo(nextSpread.page, nextSpread.sub),
    nextLabel: "Berikutnya",
    hasNext: Boolean(nextSpread),
    spreads: BOOK_SPREADS,
    activeSpreadIdx: spreadIndex,
    onSelectSpread: (p, s) => navigateTo(p, s),
  };

  // ======================================================================
  // STAGE 0: LEFT WELCOMING CHARACTER SLOT + RIGHT CLOSED BOOK WITH TITLE
  // ======================================================================
  if (page === "cover") {
    return (
      <MotionConfig reducedMotion="user">
        <div className="ebook-linen-backdrop relative min-h-screen lg:h-dvh lg:overflow-hidden text-[#2A211B] flex flex-col justify-between p-2 sm:p-4">
          <header className="relative z-10 mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-3 lg:grid-cols-2 lg:gap-6">
            <div className="flex w-full justify-center px-2">
              <div className="flex w-full max-w-[520px] items-center">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-bold text-[#3D2E22] shadow-2xs">
                  <ParesoCrest size="sm" tone="forest" className="!h-5 !w-6" />
                  <span>PARESO · Buku Cerita Budaya Minangkabau ({regionLabel})</span>
                </div>
              </div>
            </div>
            <div className="flex w-full justify-center lg:justify-start">
              <div className="flex w-full max-w-[460px] lg:max-w-[645px] justify-end" />
            </div>
          </header>

          {/* LEFT = WELCOMING CHARACTER PEDESTAL | RIGHT = CLOSED CLOTH BOOK COVER */}
          <main className="relative z-10 mx-auto my-auto grid w-full max-w-[1320px] flex-1 min-h-0 grid-cols-1 items-center gap-6 py-2 lg:max-h-[800px] lg:grid-cols-2">
            {/* LEFT HALF: WARM PAPER WELCOMING CHARACTER PEDESTAL */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={
                isOpeningCover
                  ? { opacity: 0, x: -28, scale: 0.97 }
                  : { opacity: 1, x: 0, scale: 1 }
              }
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full items-center justify-center px-2"
            >
              <div className="ukiran-frame w-full max-w-[520px] rounded-2xl border border-[#DDD0B6] p-5 sm:p-6 shadow-[0_18px_40px_-14px_rgba(48,33,20,0.12)] space-y-4">
                <div className="relative flex min-h-[325px] sm:min-h-[378px] flex-col items-center justify-end rounded-xl border border-[#E5D3AE] bg-gradient-to-b from-[#FFFDF8] to-[#FAF3E4] px-2 pt-2 pb-0 text-center overflow-hidden">
                  <span className="pointer-events-none absolute top-2.5 left-3 rounded-full border border-[#E5D3AE] bg-[#FFFDF8]/95 px-2.5 py-0.5 text-[11px] font-bold text-[#9E3325] z-10">
                    Angku Pareso
                  </span>
                  {typeof renderCharacter === "function" ? (
                    renderCharacter({
                      avatarState: companion.avatarState,
                      isSpeaking: Boolean(companion.speech?.isSpeaking),
                      isListening: Boolean(companion.speech?.isListening),
                      mouthLevel: Number(companion.speech?.mouthLevel || 0),
                      gestureSignal: companion.gestureSignal,
                      dialogue: companion.dialogue,
                      camera: "full",
                    })
                  ) : (
                    <AngkuParesoAvatar
                      avatarState={companion.avatarState}
                      isSpeaking={Boolean(companion.speech?.isSpeaking)}
                      mouthLevel={Number(companion.speech?.mouthLevel || 0)}
                      gestureSignal={companion.gestureSignal}
                      camera="full"
                      className="h-[316px] sm:h-[368px] w-full"
                    />
                  )}
                </div>

                <div className="rounded-xl border border-[#E2D6BE] bg-[#FFFDF8] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#9E3325]">
                      Sapaan Pembuka
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (companion.speech.isSpeaking) {
                          companion.speech.stopSpeaking();
                        } else {
                          companion.emitGesture?.("wave");
                          companion.speech.speakText(
                            "Warisan adat, tutur, jo budi Minangkabau tersimpan di buku ko. Elok disimak dengan hati nan tanang.",
                            {
                              audioKey: "ebook/greet_cover",
                              persona: "angku",
                              speakState: "speaking",
                              returnState: "idle",
                            }
                          );
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${
                        companion.speech.isSpeaking
                          ? "bg-[#9E3325] text-white"
                          : "border border-[#E2D6BE] bg-[#FAF4E6] text-[#3D2E22] hover:border-[#9E3325]"
                      }`}
                    >
                      <Volume2 size={13} className={companion.speech.isSpeaking ? "text-[#FCE79C]" : "text-[#C98D2B]"} />
                      {companion.speech.isSpeaking ? "Berhenti" : "Dengar Sapaan"}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#2A211B]">
                    &ldquo;Warisan adat, tutur, jo budi Minangkabau tersimpan di buku ko. Elok disimak dengan hati nan tanang.&rdquo;
                  </p>
                </div>
              </div>
            </motion.div>

            {/* RIGHT HALF: CLASSIC SURIAN MAHOGANY CLOTH HARDCOVER */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="ebook-cover-perspective flex h-full w-full items-center justify-center lg:justify-start"
            >
              <div
                ref={coverWrapRef}
                role="button"
                tabIndex={0}
                onClick={handleOpenCover}
                onPointerMove={handleCoverPointerMove}
                onPointerLeave={handleCoverPointerLeave}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenCover();
                  }
                }}
                aria-label="Buka E-Book Interaktif PARESO"
                className={`group/cover ebook-hardcover-wrap relative h-[500px] w-full max-w-[460px] lg:h-[calc(100dvh-110px)] lg:max-h-[750px] lg:max-w-[645px] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C98D2B] ${
                  isOpeningCover ? "is-opening" : ""
                }`}
              >
                <div className="ebook-page-block-edge absolute inset-0 translate-x-4 translate-y-3 rounded-r-xl rounded-l-sm border border-[#C6B89C] shadow-2xl" />
                <div className="absolute inset-0 translate-x-2.5 translate-y-2 rounded-r-xl rounded-l-sm border border-[#D0C4AA] bg-[#F2EBDC]" />
                <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-r-xl rounded-l-sm border border-[#DDD3BE] bg-[#FAF6EE]" />

                {/* Endpaper Preview */}
                <div className="ukiran-frame absolute inset-0 flex flex-col justify-between rounded-r-xl rounded-l-sm border border-[#D7CCB4] p-8 sm:p-10">
                  <div className="flex items-center justify-between text-xs font-bold text-[#9E3325]">
                    <span>Halaman Pembuka</span>
                    <span>PARESO</span>
                  </div>
                  <div className="my-auto text-center space-y-3">
                    <ParesoCrest size="md" tone="forest" className="mx-auto" />
                    <p className="font-editorial text-2xl font-bold text-[#2A211B]">
                      Selamat Membaca!
                    </p>
                    <p className="text-xs text-[#665A4E]">
                      Membuka lembar pertama...
                    </p>
                  </div>
                  <div className="marawa-ribbon-line w-full opacity-60" />
                </div>

                {/* Front Cover: Warm Cloth Binding with Subtle Gold Embossed Frame */}
                <div className="ebook-front-cover absolute inset-0 flex flex-col justify-between overflow-hidden rounded-r-xl rounded-l-sm border border-[#3E1710] p-5 sm:p-7 text-[#FAF2E1] shadow-2xl">
                  <div className="ebook-spine-groove absolute top-0 bottom-0 left-0 w-9 border-r border-[#D49B2A]/40" />
                  <div className="songket-weave-band absolute top-0 bottom-0 left-9 w-2.5 border-r border-[#D49B2A]/30 opacity-90" />

                  <div className="relative ml-9 flex flex-1 flex-col justify-between rounded-lg border border-[#E5B856]/45 bg-[#5F2218]/92 p-6 sm:p-9 shadow-inner">
                    <div className="flex items-center justify-between text-xs sm:text-sm text-[#F3DFB0]">
                      <span className="font-semibold tracking-wide">Untuk Anak SD</span>
                      <span className="rounded-lg border border-[#E5B856]/45 bg-[#461811] px-3 py-0.5 font-bold text-[#FCE79C]">
                        Kelas 1–6
                      </span>
                    </div>

                    <div className="my-auto space-y-4 text-center">
                      <ParesoCrest size="lg" tone="gold" className="mx-auto drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]" />

                      <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5B856]">
                          Buku Cerita Interaktif
                        </div>
                        <h1 className="font-editorial text-5xl sm:text-6xl font-bold tracking-tight text-[#FFFDF8] leading-none">
                          PARESO
                        </h1>
                        <p className="font-editorial italic text-lg sm:text-xl text-[#F3DFB0]">
                          Alam Takambang Jadi Guru
                        </p>
                      </div>

                      <div className="mx-auto w-32 marawa-ribbon-line opacity-80" />

                      <p className="mx-auto max-w-sm text-xs sm:text-sm leading-relaxed text-[#EFE3CD]">
                        Cerita daerah Sumatera Barat, latihan bicara sopan, sikap terpuji &amp; musik tradisional Minangkabau
                      </p>
                    </div>

                    <div className="flex justify-center pt-1">
                      <span
                        title="Buka buku"
                        className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#FCE79C]/80 border-b-[4px] border-b-[#C9A66B] bg-[#FBF5E8] text-[#5F2218] shadow-[0_10px_24px_-4px_rgba(20,6,2,0.55)] ring-4 ring-[#FBF5E8]/15 transition-all duration-200 group-hover/cover:-translate-y-0.5 group-hover/cover:scale-105 group-hover/cover:bg-[#FFFDF8] group-hover/cover:ring-[#FCE79C]/35 group-active/cover:translate-y-[2px] group-active/cover:scale-95 group-active/cover:border-b-[2px]"
                      >
                        <ArrowRight
                          size={22}
                          strokeWidth={2.5}
                          aria-hidden="true"
                          className="transition-transform duration-200 group-hover/cover:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </main>

          <footer className="relative z-10 mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-2 text-xs text-[#665A4E] lg:grid-cols-2 lg:gap-6">
            <div className="flex w-full justify-center px-2">
              <div className="w-full max-w-[520px] text-center lg:text-left">
                Raso untuk membimbing, Pareso untuk menjaga sopan santun.
              </div>
            </div>
            <div className="flex w-full justify-center lg:justify-start">
              <div className="w-full max-w-[460px] lg:max-w-[645px] text-center lg:text-right font-semibold text-[#3D2E22]">
                {regionLabel}
              </div>
            </div>
          </footer>
        </div>
      </MotionConfig>
    );
  }

  // ======================================================================
  // STAGE 1+: OPEN CLOTH-BOUND BOOK ON STUDY TABLE
  // ======================================================================
  return (
    <MotionConfig reducedMotion="user">
      <div className="ebook-linen-backdrop min-h-screen lg:h-dvh lg:overflow-hidden text-[#2A211B] flex flex-col justify-center p-2 sm:p-3.5">
        <div className="mx-auto flex w-full max-w-[1320px] flex-1 min-h-0 flex-col lg:max-h-[820px]">
          {/* COHESIVE PAPER INDEX TABS ALONG TOP EDGE (NO RAINBOW COLORS) */}
          <nav
            aria-label="Pembatas halaman buku"
            className="flex flex-wrap items-end justify-between gap-2 px-3 sm:px-5"
          >
            {/* Unified Parchment Tabs */}
            <div className="flex flex-wrap items-end gap-1">
              {[
                { id: "toc", label: "Daftar Isi" },
                { id: "bab_1", label: "Bab 1" },
                { id: "bab_2", label: "Bab 2" },
                { id: "bab_3", label: "Bab 3" },
                { id: "bab_4", label: "Bab 4" },
              ].map((tab) => {
                const isActive = page === tab.id;
                const isChapterDone = tab.id.startsWith("bab_") && completedChapters.has(tab.id);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => navigateTo(tab.id, 1)}
                    className={`silk-bookmark-tab inline-flex items-center gap-1.5 rounded-t-lg px-3.5 py-1.5 text-xs font-bold border border-b-0 transition-all ${
                      isActive
                        ? "bg-[#FFFCF6] text-[#9E3325] border-[#CBB999] border-t-2 border-t-[#9E3325] pb-2 translate-y-0 z-10"
                        : "bg-[#E4D7BE] text-[#4E3D2E] border-[#CBB999] translate-y-0.5 opacity-90 hover:bg-[#EFE5D1] hover:opacity-100"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isChapterDone && <CheckCircle2 size={11} className="text-[#236B48]" />}
                  </button>
                );
              })}
            </div>

            {/* Quiet Utility Tools */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              <button
                type="button"
                onClick={() => {
                  setIndexTab("isi");
                  setIndexOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D4C3A3] bg-[#FFFDF8] px-2.5 py-1 text-[11px] font-bold text-[#3D2E22] hover:border-[#9E3325]"
              >
                <List size={13} /> Indeks
              </button>
              <button
                type="button"
                onClick={() => setKamusOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D4C3A3] bg-[#FFFDF8] px-2.5 py-1 text-[11px] font-bold text-[#3D2E22] hover:border-[#9E3325]"
              >
                <BookOpen size={13} /> Kamus
              </button>
            </div>
          </nav>

          {/* PHYSICAL OPEN BOOK WALNUT CLOTH CASING + LAYERED PAPER SPREADS */}
          <motion.div
            initial={{ opacity: 0.45, scale: 0.968, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
            className="book-leather-casing relative flex flex-1 min-h-0 flex-col rounded-[14px] p-2 sm:p-2.5"
          >
            {/* Persistent GPU 3D Turning Sheet mounted outside paper-stack overflow-hidden so 3D rotation never clips */}
            <BookPageTurnOverlay
              flipSequence={flipState.seq}
              flipDirection={flipState.dir}
              className="inset-2 sm:inset-2.5"
            />
            <div
              ref={paperStackRef}
              className="book-paper-stack relative flex flex-1 min-h-0 flex-col overflow-hidden rounded-[6px]"
            >

              {/* Inner Chapter Step Ribbon */}
              {CHAPTER_STEPS[page] && (
                <div className="relative z-10 shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DAC0] bg-[#FAF3E4] px-4 py-1.5">
                  <span className="text-xs font-extrabold text-[#6E2117]">
                    {page.replace("bab_", "Bab ")}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {CHAPTER_STEPS[page].map((st) => {
                      const activeStep = st.sub === subPage;
                      const visitedStep = visitedSpreads.has(`${page}:${st.sub}`);
                      return (
                        <button
                          key={st.sub}
                          type="button"
                          onClick={() => navigateTo(page, st.sub)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                            activeStep
                              ? "bg-[#9E3325] text-[#FFFDF8]"
                              : visitedStep
                                ? "border border-[#BFD8C8] bg-[#EFF7F2] text-[#236B48] hover:border-[#236B48]"
                                : "border border-[#DDD0B6] bg-[#FFFDF8] text-[#5B4D40] hover:border-[#9E3325]"
                          }`}
                        >
                          <span>{st.label}</span>
                          {!activeStep && visitedStep && <span className="text-[10px]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SPREAD 0: TOC / HOME SPREAD (LEFT: WELCOME & CLASS PICKER + CHARACTER | RIGHT: 4 CHAPTERS) */}
              {page === "toc" && (
                <BookSpreadLayout
                  leftPageLabel="Hlm. ii"
                  rightPageLabel="Hlm. 1"
                  placeCharacterOnLeft
                  hideTurnOverlay
                  characterSlot={sharedCharacterSlot}
                  flipSequence={flipState.seq}
                  flipDirection={flipState.dir}
                  onPrev={() => navigateTo("cover", 1)}
                  prevLabel="Sampul Depan"
                  onNext={() => navigateTo("bab_1", 1)}
                  nextLabel="Mulai Bab 1"
                  hasNext
                  spreads={BOOK_SPREADS}
                  activeSpreadIdx={-1}
                  onSelectSpread={(p, s) => navigateTo(p, s)}
                  leftContent={
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DEC8] pb-2.5">
                        <div className="flex items-center gap-2">
                          <ParesoCrest size="sm" tone="forest" />
                          <div>
                            <div className="font-editorial text-sm font-bold text-[#2A211B]">
                              PARESO · Cerita Minangkabau
                            </div>
                            <div className="text-[11px] text-[#665A4E]">{regionLabel}</div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-0.5">
                        <h1 className="font-editorial text-2xl font-bold text-[#2A211B] leading-tight">
                          Alam Takambang Jadi Guru
                        </h1>
                        <p className="text-xs sm:text-sm text-[#5B4D40] leading-relaxed">
                          Pilih bab cerita di halaman kanan untuk mulai belajar adat, bahasa sopan, dan lagu daerah Minangkabau bersama Angku Pareso di bawah ini.
                        </p>
                      </div>
                    </div>
                  }
                  rightContent={
                    <div className="space-y-3">
                      <div className="rounded-xl border border-[#E0D3BC] bg-[#FFFDF8] p-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-extrabold text-[#2A211B]">
                            Daftar Isi Petualangan
                          </div>
                          <div className="text-[11px] text-[#665A4E]">
                            Sudah selesai: {completedChaptersCount} dari 4 Bab
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {EBOOK_TOC.map((ch, idx) => {
                            const done = completedChapters.has(ch.targetPage);
                            return (
                              <span
                                key={ch.id}
                                title={ch.nomor}
                                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold ${
                                  done
                                    ? "bg-[#236B48] text-white"
                                    : "border border-[#DDD0B6] bg-[#FAF4E6] text-[#665A4E]"
                                }`}
                              >
                                {done ? "✓" : idx + 1}
                              </span>
                            );
                          })}
                          <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#FAF3E4] border border-[#E5D3AE] px-2.5 py-0.5 text-[11px] font-extrabold text-[#9E6C18]">
                            <Star size={11} fill="#C98D2B" stroke="#9E6C18" />{" "}
                            {cityStarsCount + sumbangStars}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5">
                        {EBOOK_TOC.map((ch, idx) => {
                          const isDone = completedChapters.has(ch.targetPage);
                          const artTint =
                            CHAPTER_CARD_TINTS[ch.id] || "bg-[#FAF6EE] border-[#EDE3CC]";
                          return (
                            <motion.article
                              key={ch.id}
                              data-angku-kind="chapter_card"
                              data-angku-title={ch.judul}
                              initial={{ opacity: 0, x: 10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.28,
                                delay: idx * 0.055,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              whileHover={{ x: 3 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => navigateTo(ch.targetPage, 1)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  navigateTo(ch.targetPage, 1);
                                }
                              }}
                              className="group cursor-pointer rounded-xl border border-[#E0D3BC] bg-[#FFFDF8] p-2.5 flex items-center gap-3 hover:border-[#9E3325] hover:shadow-xs transition"
                            >
                              <div
                                className={`h-16 w-22 shrink-0 overflow-hidden rounded-lg border p-0.5 ${artTint}`}
                              >
                                <img
                                  src={CHAPTER_CARD_ART[ch.id]}
                                  alt={ch.judul}
                                  className="h-full w-full rounded-md object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-extrabold text-[#9E3325]">
                                    {ch.nomor} · {ch.badge}
                                  </span>
                                  {isDone && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF7F2] px-2 py-0.5 text-[10px] font-bold text-[#236B48]">
                                      <CheckCircle2 size={10} /> Selesai
                                    </span>
                                  )}
                                </div>
                                <h2 className="font-editorial text-sm sm:text-base font-bold text-[#2A211B] group-hover:text-[#9E3325] truncate">
                                  {ch.judul}
                                </h2>
                                <p className="text-[11px] text-[#665A4E] line-clamp-1">
                                  {ch.subjudul}
                                </p>
                              </div>
                              <ArrowRight
                                size={15}
                                className="shrink-0 text-[#9E3325] opacity-60 group-hover:opacity-100 mr-1"
                              />
                            </motion.article>
                          );
                        })}
                      </div>
                    </div>
                  }
                />
              )}

              {/* INTERACTIVE FIGURES INDEX SPREAD */}
              {page === "images" && (
                <BookSpreadLayout
                  leftPageLabel="Galeri A"
                  rightPageLabel="Galeri B"
                  hideTurnOverlay
                  characterSlot={sharedCharacterSlot}
                  flipSequence={flipState.seq}
                  flipDirection={flipState.dir}
                  onPrev={() => navigateTo("toc", 1)}
                  prevLabel="Daftar Isi"
                  onNext={() => navigateTo("tables", 1)}
                  nextLabel="Daftar Tabel"
                  hasNext
                  leftContent={
                    <div className="space-y-3">
                      <h2 className="font-editorial text-xl font-bold text-[#14453D]">
                        Daftar Gambar Interaktif (1–3)
                      </h2>
                      <div className="space-y-2.5">
                        {EBOOK_FIGURES.slice(0, 3).map((fig) => (
                          <div
                            key={fig.id}
                            className="rounded-xl border border-[#DFD2B5] bg-white p-3 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="text-[11px] font-bold text-[#8A610C]">
                                {fig.kode} · {fig.lokasi}
                              </div>
                              <div className="text-xs font-bold text-[#2A211B]">{fig.judul}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (fig.regionId) setActiveMapRegion(fig.regionId);
                                navigateTo(fig.targetPage, fig.regionId ? 2 : 1);
                              }}
                              className="shrink-0 rounded-lg bg-[#9E3325] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#7D261A]"
                            >
                              Buka →
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  }
                  rightContent={
                    <div className="space-y-3">
                      <h2 className="font-editorial text-xl font-bold text-[#2A211B]">
                        Daftar Gambar Interaktif (4–6)
                      </h2>
                      <div className="space-y-2.5">
                        {EBOOK_FIGURES.slice(3).map((fig) => (
                          <div
                            key={fig.id}
                            className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="text-[11px] font-bold text-[#9E6C18]">
                                {fig.kode} · {fig.lokasi}
                              </div>
                              <div className="text-xs font-bold text-[#2A211B]">{fig.judul}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                if (fig.regionId) setActiveMapRegion(fig.regionId);
                                navigateTo(fig.targetPage, fig.regionId ? 2 : 1);
                              }}
                              className="shrink-0 rounded-lg bg-[#9E3325] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#7D261A]"
                            >
                              Buka →
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  }
                />
              )}

              {/* INTERACTIVE LIVING TABLES SPREAD */}
              {page === "tables" && (
                <BookSpreadLayout
                  leftPageLabel="Tabel A"
                  rightPageLabel="Tabel B"
                  hideTurnOverlay
                  characterSlot={sharedCharacterSlot}
                  flipSequence={flipState.seq}
                  flipDirection={flipState.dir}
                  onPrev={() => navigateTo("toc", 1)}
                  prevLabel="Daftar Isi"
                  onNext={() => navigateTo("bab_1", 1)}
                  nextLabel="Mulai Bab 1"
                  hasNext
                  leftContent={
                    <div className="space-y-3">
                      <h2 className="font-editorial text-lg font-bold text-[#2A211B]">
                        Ringkasan 4 Daerah (Ketuk untuk dengar)
                      </h2>
                      <div className="overflow-x-auto rounded-xl border border-[#E0D3BC] bg-[#FFFDF8]">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-[#E0D3BC] bg-[#FAF4E6] text-[#2A211B]">
                              <th className="p-2.5 font-bold">Daerah</th>
                              <th className="p-2.5 font-bold">Tradisi</th>
                              <th className="p-2.5 font-bold">Ikon Sejarah</th>
                            </tr>
                          </thead>
                          <tbody>
                            {EBOOK_REGIONS_4.map((city) => (
                              <tr
                                key={city.id}
                                data-angku-kind="table_row"
                                data-angku-title={city.nama}
                                onClick={() => {
                                  setActiveMapRegion(city.id);
                                  companion.tellStory({
                                    title: city.nama,
                                    text: city.storytelling_angku,
                                    audioKey: `ebook/region_${city.id}`,
                                    forceSpeak: true,
                                  });
                                }}
                                className="border-b border-[#EFE7D4] hover:bg-[#FAF4E6] cursor-pointer transition"
                              >
                                <td className="p-2.5 font-bold text-[#9E3325]">{city.nama}</td>
                                <td className="p-2.5 text-[#5B4D40]">{city.tradisi.split("—")[0]}</td>
                                <td className="p-2.5 text-[#2A211B]">{city.bangunan_ikonik.nama}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  }
                  rightContent={
                    <div className="space-y-3">
                      <h2 className="font-editorial text-lg font-bold text-[#2A211B]">
                        Ringkasan Cara Bicara Sopan
                      </h2>
                      <div className="overflow-x-auto rounded-xl border border-[#E0D3BC] bg-[#FFFDF8]">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-[#E0D3BC] bg-[#FAF4E6] text-[#2A211B]">
                              <th className="p-2.5 font-bold">Cara Bicara</th>
                              <th className="p-2.5 font-bold">Contoh Ucapan</th>
                            </tr>
                          </thead>
                          <tbody>
                            {KATO_LIVE_TABLE_ROWS.map((row) => (
                              <tr
                                key={row.kato}
                                data-angku-kind="table_row"
                                data-angku-title={row.kato}
                                onClick={() =>
                                  companion.explainElement({
                                    title: row.kato,
                                    explanation: `${row.explain} Contoh: "${row.contoh}"`,
                                    forceSpeak: true,
                                  })
                                }
                                className="border-b border-[#EFE7D4] hover:bg-[#FAF4E6] cursor-pointer transition"
                              >
                                <td className="p-2.5 font-bold text-[#9E3325]">{row.kato}</td>
                                <td className="p-2.5 italic text-[#2A211B]">"{row.contoh}"</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  }
                />
              )}

              {/* CHAPTER SPREADS 1–4 */}
              {page === "bab_1" && (
                <Chapter1MapExplorer
                  subPage={subPage}
                  activeRegionId={activeMapRegion}
                  onSelectRegion={setActiveMapRegion}
                  earnedStars={earnedStars}
                  onEarnStar={handleEarnCityStar}
                  onCompleteBab1={() => markChapterDone("bab_1")}
                  companion={companion}
                  scrollQuizRef={scrollQuizRef}
                  phase={phase}
                  characterSlot={sharedCharacterSlot}
                  navProps={commonNavProps}
                  eraStep={bab1EraStep}
                  onEraStepChange={setBab1EraStep}
                  quizSelection={bab1QuizSelection}
                  onQuizSelectionChange={setBab1QuizSelection}
                  ranjiPlaced={bab1RanjiPlaced}
                  onRanjiPlacedChange={setBab1RanjiPlaced}
                />
              )}

              {page === "bab_2" && (
                <Chapter2KatoLab
                  subPage={subPage}
                  region={region}
                  phase={phase}
                  offlineMode={offlineMode}
                  onEvaluationResult={handleBookEvaluation}
                  onCompleteBab2={() => markChapterDone("bab_2")}
                  onOpenXray={onOpenXray}
                  companion={companion}
                  characterSlot={sharedCharacterSlot}
                  navProps={commonNavProps}
                  partner={bab2Partner}
                  onPartnerChange={setBab2Partner}
                  utterance={bab2Utterance}
                  onUtteranceChange={setBab2Utterance}
                  evalResult={bab2EvalResult}
                  onEvalResultChange={setBab2EvalResult}
                />
              )}

              {page === "bab_3" && (
                <Chapter3SumbangMedia
                  subPage={subPage}
                  offlineMode={offlineMode}
                  onStarProgress={(delta) => setSumbangStars((s) => s + delta)}
                  onCompleteBab3={() => markChapterDone("bab_3")}
                  companion={companion}
                  characterSlot={sharedCharacterSlot}
                  navProps={commonNavProps}
                  slideIdx={bab3SlideIdx}
                  onSlideIdxChange={setBab3SlideIdx}
                  quizIdx={bab3QuizIdx}
                  onQuizIdxChange={setBab3QuizIdx}
                  quizAnswers={bab3QuizAnswers}
                  onQuizAnswersChange={setBab3QuizAnswers}
                />
              )}

              {page === "bab_4" && (
                <Chapter4ClosingAndParent
                  subPage={subPage}
                  region={region}
                  phase={phase}
                  earnedStars={earnedStars}
                  sumbangStars={sumbangStars}
                  visitedCount={visitedSpreads.size}
                  evaluationHistory={evaluationHistory}
                  latestEvaluation={latestEvaluation}
                  onCompleteBab4={() => markChapterDone("bab_4")}
                  onGoClosing={() => navigateTo("closing", 1)}
                  companion={companion}
                  characterSlot={sharedCharacterSlot}
                  navProps={commonNavProps}
                  songIdx={bab4SongIdx}
                  onSongIdxChange={setBab4SongIdx}
                  masteredSongs={bab4MasteredSongs}
                  onMasterSong={(songId) =>
                    setBab4MasteredSongs((prev) =>
                      prev.includes(songId) ? prev : [...prev, songId]
                    )
                  }
                />
              )}

              {/* CLOSING SPREAD (Hlm. 20 – Penutup) */}
              {page === "closing" && (
                <BookSpreadLayout
                  {...commonNavProps}
                  leftPageLabel="Hlm. 20"
                  rightPageLabel="Penutup"
                  characterSlot={sharedCharacterSlot}
                  leftContent={
                    <div className="my-auto py-4 text-center space-y-4">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E5D3AE] bg-[#FAF4E6] text-[#C98D2B]">
                        <Award size={32} />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#9E6C18]">
                          Akhir Cerita
                        </span>
                        <h1 className="font-editorial mt-1 text-2xl font-bold text-[#2A211B]">
                          Sertifikat Sahabat Budaya Minangkabau
                        </h1>
                        <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-[#5B4D40]">
                          Selamat! Kamu sudah membaca sejarah Minangkabau, menjelajahi peta 4 daerah, berlatih tutur sopan, dan bermain musik Talempong.
                        </p>
                      </div>
                      <div className="flex justify-center gap-6 text-xs sm:text-sm font-bold text-[#2A211B]">
                        <span>{cityStarsCount}/4 Bintang Daerah</span>
                        <span>·</span>
                        <span>{sumbangStars} Bintang Sikap Baik</span>
                        <span>·</span>
                        <span>{completedChaptersCount}/4 Bab Selesai</span>
                      </div>
                    </div>
                  }
                  rightContent={
                    <div className="space-y-3">
                      <div>
                        <h2 className="font-editorial text-lg font-bold text-[#2A211B]">
                          Lencana Budaya &amp; Langkah Lanjut
                        </h2>
                        <p className="mt-0.5 text-xs text-[#5B4D40]">
                          Kumpulkan seluruh lencana budaya atau ulangi permainan kapan saja untuk mengasah tutur santunmu.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { name: "Penjelajah Peta", ok: cityStarsCount > 0 },
                          { name: "Penutur Santun", ok: evaluationHistory.length > 0 },
                          { name: "Bintang Kurenah", ok: sumbangStars > 0 },
                          { name: "Seniman Surau", ok: bab4MasteredSongs.length > 0 },
                        ].map((b) => (
                          <div
                            key={b.name}
                            className={`rounded-xl border p-2.5 flex items-center gap-2 text-xs font-bold ${
                              b.ok
                                ? "border-[#C98D2B]/70 bg-[#FAF4E6] text-[#2A211B]"
                                : "border-[#E3DAC5] bg-[#FFFDF8]/80 text-[#8B8376]"
                            }`}
                          >
                            <Sparkles
                              size={14}
                              className={b.ok ? "text-[#C98D2B]" : "text-[#C5BBA6]"}
                            />
                            <span>{b.name}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => navigateTo("toc", 1)}
                          className="rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] px-3.5 py-2 text-xs font-bold text-[#3D2E22] hover:border-[#9E3325]"
                        >
                          Kembali ke Daftar Isi
                        </button>
                        <button
                          type="button"
                          onClick={handleResetBookSession}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8BDB7] bg-[#FDF0EE] px-3.5 py-2 text-xs font-bold text-[#9E3325] hover:border-[#9E3325]"
                        >
                          <RotateCcw size={13} /> Ulangi Sesi
                        </button>
                      </div>
                    </div>
                  }
                />
              )}
            </div>
          </motion.div>
        </div>

        {/* SLIDE-OVER INDEKS BUKU DRAWER */}
        {indexOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-start bg-[#2A211B]/40 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label="Indeks Buku PARESO"
            onClick={() => setIndexOpen(false)}
          >
            <div
              className="ebook-drawer-enter flex h-full w-full max-w-sm flex-col bg-[#FAF4E6] border-r border-[#DDD0B6] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#E0D3BC] bg-[#FFFDF8] px-5 py-4">
                <div className="font-editorial text-lg font-bold text-[#2A211B]">
                  Indeks Buku
                </div>
                <button
                  type="button"
                  onClick={() => setIndexOpen(false)}
                  aria-label="Tutup indeks"
                  className="rounded-lg p-1.5 text-[#665A4E] hover:bg-[#FAF4E6]"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex gap-1 border-b border-[#E0D3BC] bg-[#FFFDF8] px-4 py-2">
                {[
                  ["isi", "Daftar Isi", List],
                  ["gambar", "Gambar", ImageIcon],
                  ["tabel", "Tabel", Table2],
                ].map(([id, lbl, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setIndexTab(id)}
                    className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold transition ${
                      indexTab === id
                        ? "bg-[#9E3325] text-white"
                        : "text-[#665A4E] hover:bg-[#FAF4E6]"
                    }`}
                  >
                    <Icon size={13} /> {lbl}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                {indexTab === "isi" && (
                  <>
                    <button
                      type="button"
                      onClick={() => navigateTo("toc", 1)}
                      className="w-full rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3 text-left text-xs font-bold text-[#2A211B] hover:border-[#9E3325]"
                    >
                      Beranda Buku (Daftar Isi)
                    </button>
                    {EBOOK_TOC.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => navigateTo(ch.targetPage, 1)}
                        className="w-full rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3 text-left hover:border-[#9E3325] transition"
                      >
                        <div className="text-xs font-bold text-[#9E3325]">{ch.nomor}</div>
                        <div className="font-editorial text-sm font-bold text-[#2A211B]">
                          {ch.judul}
                        </div>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => navigateTo("closing", 1)}
                      className="w-full rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3 text-left text-xs font-bold text-[#2A211B] hover:border-[#9E3325]"
                    >
                      Penutup Buku &amp; Sertifikat
                    </button>

                    <div className="pt-3 border-t border-[#E0D3BC] space-y-2">
                      <label className="block text-xs font-bold text-[#665A4E]">
                        Pilih Daerah Belajar:
                      </label>
                      <select
                        value={region}
                        onChange={(e) => onRegionChange?.(e.target.value)}
                        className="w-full rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] px-3 py-2 text-xs font-bold text-[#2A211B]"
                      >
                        {REGIONS.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {indexTab === "gambar" &&
                  EBOOK_FIGURES.map((fig) => (
                    <button
                      key={fig.id}
                      type="button"
                      onClick={() => {
                        if (fig.regionId) setActiveMapRegion(fig.regionId);
                        navigateTo(fig.targetPage, fig.regionId ? 2 : 1);
                      }}
                      className="w-full rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3 text-left hover:border-[#9E3325] transition"
                    >
                      <div className="text-xs font-bold text-[#9E6C18]">
                        {fig.kode} · {fig.lokasi}
                      </div>
                      <div className="text-sm font-bold text-[#2A211B]">{fig.judul}</div>
                    </button>
                  ))}

                {indexTab === "tabel" && (
                  <button
                    type="button"
                    onClick={() => navigateTo("tables", 1)}
                    className="w-full rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3 text-left text-xs font-bold text-[#2A211B] hover:border-[#9E3325]"
                  >
                    Buka Ringkasan Daerah &amp; Kato Nan Ampek →
                  </button>
                )}
              </div>

              <div className="border-t border-[#E0D3BC] bg-[#FFFDF8] p-4">
                <button
                  type="button"
                  onClick={() => navigateTo("cover", 1)}
                  className="w-full rounded-xl border border-[#DDD0B6] bg-[#FAF4E6] py-2 text-xs font-bold text-[#2A211B] hover:border-[#9E3325]"
                >
                  ↺ Tutup ke Sampul Depan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Built-in Kamus Mini 30 Istilah Drawer */}
        <MiniDictionaryDrawer
          isOpen={kamusOpen}
          onClose={() => setKamusOpen(false)}
          terms={dictionaryTerms}
          isSpeaking={companion.speech.isSpeaking}
          onSpeakTerm={(text, key) =>
            companion.explainElement({
              title: "Kamus Adat Minangkabau",
              explanation: text,
              audioKey: key,
              forceSpeak: true,
            })
          }
        />
      </div>
    </MotionConfig>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CircleHelp,
  Image as ImageIcon,
  List,
  Menu,
  Monitor,
  RotateCcw,
  ShieldCheck,
  Star,
  Table2,
  X,
} from "lucide-react";
import pkbamData from "./data/pkbamBookData.json";
import {
  EBOOK_FIGURES,
  EBOOK_TABLES,
  MINANG_MAP_REGIONS,
} from "./data/ebookRegionsData";
import { PHASES, REGIONS } from "../../shared/contracts";
import { useCompanionController } from "./companion/useCompanionController";
import { getContextualQuickActions } from "./companion/companionIntentRouter";
import Angku25DStage from "./companion/Angku25DStage";
import BookPageCard from "./components/BookPageCard";
import MinangInteractiveMap from "./components/MinangInteractiveMap";
import {
  ClosingParentHub,
  KatoLiveTablePanel,
  TariIndangMediaPanel,
} from "./components/BookMediaChapter";
import StudentModeView from "../siswa/StudentModeView";
import SumbangQuizCard from "../siswa/components/SumbangQuizCard";
import MiniDictionaryDrawer from "../siswa/components/MiniDictionaryDrawer";
import { apiClient } from "../../shared/apiClient";

function buildBookPages() {
  const chapters = pkbamData.chapters || [];
  const sequence = [];

  const bab1 = chapters[0];
  bab1.pages.forEach((p, idx) =>
    sequence.push({
      id: `bab_1_p${idx + 1}`,
      kind: "pkbam_text",
      chapter: bab1,
      page: p,
      isLastTextPage: idx === bab1.pages.length - 1,
      label: `Bab 1 · Hal ${idx + 1}`,
    })
  );
  sequence.push({
    id: "bab_1_map",
    kind: "map_explorer",
    chapter: bab1,
    label: "Bab 1 · Peta Ranah Minang",
    summary: "Peta interaktif 4 daerah Minangkabau: Padang, Pariaman, Bukittinggi, dan Payakumbuh.",
  });

  const bab2 = chapters[1];
  bab2.pages.forEach((p, idx) =>
    sequence.push({
      id: `bab_2_p${idx + 1}`,
      kind: "pkbam_text",
      chapter: bab2,
      page: p,
      isLastTextPage: idx === bab2.pages.length - 1,
      label: `Bab 2 · Hal ${idx + 1}`,
    })
  );
  sequence.push({
    id: "bab_2_kato_lab",
    kind: "kato_lab",
    chapter: bab2,
    label: "Bab 2 · Lab Tutur AI",
    summary: "Tabel Hidup Kato Nan Ampek dan Latihan Tutur AI 7-Langkah.",
  });

  const bab3 = chapters[2];
  bab3.pages.forEach((p, idx) =>
    sequence.push({
      id: `bab_3_p${idx + 1}`,
      kind: "pkbam_text",
      chapter: bab3,
      page: p,
      isLastTextPage: idx === bab3.pages.length - 1,
      label: `Bab 3 · Hal ${idx + 1}`,
    })
  );
  sequence.push({
    id: "bab_3_sumbang_game",
    kind: "sumbang_quiz",
    chapter: bab3,
    label: "Bab 3 · Kuis Adab",
    summary: "Permainan Kuis Sumbang Duo Baleh.",
  });

  const bab4 = chapters[3];
  bab4.pages.forEach((p, idx) =>
    sequence.push({
      id: `bab_4_p${idx + 1}`,
      kind: idx === 2 ? "tari_media" : "pkbam_text",
      chapter: bab4,
      page: p,
      isLastTextPage: idx === bab4.pages.length - 1,
      label: `Bab 4 · Hal ${idx + 1}`,
    })
  );

  sequence.push({
    id: "closing_hub",
    kind: "closing",
    chapter: { id: "closing", nomor: "Penutup", judul: "Jejak Bintang & Orang Tua", warna_pita: "#7A1C1C" },
    label: "Penutup",
    summary: "Rangkuman bintang belajar dan akses Mode Proyektor Guru.",
  });

  return sequence;
}

export default function InteractiveBookReader({
  region = "padang",
  onRegionChange,
  phase = "fase_a",
  onPhaseChange,
  offlineMode = false,
  sourceLabel = "LIVE API",
  latestEvaluation = null,
  onEvaluationResult,
  onOpenTeacherMode,
  onOpenXRay,
  onOpenBenchmark,
  onResetSession,
}) {
  const bookPages = useMemo(() => buildBookPages(), []);

  const [viewMode, setViewMode] = useState("cover"); // 'cover' | 'reader'
  const [pageIdx, setPageIdx] = useState(0);
  const [flipDirection, setFlipDirection] = useState("cover-open");
  const [flipTick, setFlipTick] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const [tocTab, setTocTab] = useState("isi");
  const [menuOpen, setMenuOpen] = useState(false);
  const [dictOpen, setDictOpen] = useState(false);
  const [dictData, setDictData] = useState({ terms: [], sumbang_items: [] });
  const [lang, setLang] = useState("indonesia");
  const [readingTheme, setReadingTheme] = useState("kertas");
  const [selectedMapRegion, setSelectedMapRegion] = useState("bukittinggi");
  const [earnedStars, setEarnedStars] = useState({});
  const [visitedIds, setVisitedIds] = useState({ bab_1_p1: true });

  const currentEntry = bookPages[pageIdx] || bookPages[0];
  const companionRef = useRef(null);

  const ensureDictLoaded = useCallback(async () => {
    if (dictData.terms.length > 0 && dictData.sumbang_items.length > 0) return;
    const res = await apiClient.getDictionary();
    if (res) {
      setDictData({
        terms: res.terms || [],
        sumbang_items: res.sumbang_items || [],
      });
    }
  }, [dictData.sumbang_items.length, dictData.terms.length]);

  const jumpToPageIndex = useCallback(
    (nextIdx, customDirection = null) => {
      const clamped = Math.max(0, Math.min(bookPages.length - 1, nextIdx));
      const dir = customDirection || (clamped >= pageIdx ? "next" : "prev");
      setViewMode("reader");
      setFlipDirection(dir);
      setFlipTick((t) => t + 1);
      setPageIdx(clamped);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      const targetPage = bookPages[clamped];
      setVisitedIds((prev) => ({ ...prev, [targetPage.id]: true }));

      if (targetPage.kind === "sumbang_quiz") {
        ensureDictLoaded();
      }

      if (companionRef.current) {
        const nextActions = getContextualQuickActions({
          kind: targetPage.kind === "closing" ? "closing" : "chapter",
          chapterId: targetPage.chapter.id,
        });
        if (targetPage.kind === "closing") {
          companionRef.current.greetForContext("closing", "", "happy", nextActions);
        } else if (targetPage.kind === "pkbam_text" && targetPage.page) {
          const textToRead =
            lang === "minang"
              ? targetPage.page.teks_minang
              : targetPage.page.paragraf_buku?.[0] || targetPage.page.teks_indonesia || "";
          const shortPrompt = `Kita sedang membaca "${targetPage.page.judul_halaman}". Klik kata bergaris di halaman kiri untuk mendengar pelafalannya, atau tanya Angku jika ada yang ingin ditanyakan.`;
          companionRef.current.greetForContext(
            targetPage.chapter.id,
            shortPrompt,
            targetPage.page.ekspresi_angku || "speaking",
            nextActions,
            textToRead
          );
        } else {
          companionRef.current.greetForContext(
            targetPage.chapter.id,
            targetPage.summary || "",
            targetPage.chapter.ekspresi_awal || "speaking",
            nextActions
          );
        }
      }
    },
    [bookPages, ensureDictLoaded, lang, pageIdx]
  );

  const handleNavigationAction = useCallback(
    (target) => {
      if (!target) return;
      if (target.kind === "cover") {
        setViewMode("cover");
        setTocOpen(false);
        companionRef.current?.greetForContext("cover", "", "idle");
        return;
      }
      if (target.kind === "toc") {
        setTocTab(target.tab || "isi");
        setTocOpen(true);
        return;
      }
      if (target.kind === "dictionary") {
        ensureDictLoaded();
        setDictOpen(true);
        return;
      }
      if (target.kind === "guru_mode") {
        setMenuOpen(false);
        onOpenTeacherMode?.();
        return;
      }
      if (target.kind === "closing") {
        setTocOpen(false);
        jumpToPageIndex(bookPages.length - 1, "next");
        return;
      }
      if (target.kind === "region") {
        setTocOpen(false);
        const mapIdx = bookPages.findIndex((p) => p.id === "bab_1_map");
        setSelectedMapRegion(target.regionId || "bukittinggi");
        if (mapIdx >= 0) {
          jumpToPageIndex(mapIdx, "next");
          const found = MINANG_MAP_REGIONS.find((r) => r.id === target.regionId);
          if (found) {
            companionRef.current?.announce({
              text: found.storytelling_angku,
              state: "speaking",
              returnState: "happy",
            });
          }
        }
        return;
      }
      if (target.kind === "chapter") {
        setTocOpen(false);
        const chapterIndices = bookPages
          .map((p, idx) => (p.chapter.id === target.chapterId ? idx : -1))
          .filter((idx) => idx >= 0);
        if (chapterIndices.length > 0) {
          const offset = Math.min(target.pageIndex || 0, chapterIndices.length - 1);
          jumpToPageIndex(chapterIndices[offset]);
        }
      }
    },
    [bookPages, ensureDictLoaded, jumpToPageIndex, onOpenTeacherMode]
  );

  const companion = useCompanionController({
    onNavigate: handleNavigationAction,
    getContext: () => ({
      kind: viewMode === "cover" ? "cover" : "chapter",
      chapterId: currentEntry.chapter?.id,
      pageSummary:
        currentEntry.page?.paragraf_buku?.[0] ||
        currentEntry.page?.teks_indonesia ||
        currentEntry.summary ||
        "Halaman buku PKBAM Minangkabau",
    }),
  });

  useEffect(() => {
    companionRef.current = companion;
  }, [companion]);

  function handleEarnStar(starKey) {
    setEarnedStars((prev) => ({ ...prev, [starKey]: true }));
  }

  function handlePlayVocab(vocabItem) {
    companion.announce({
      text: `Kata "${vocabItem.istilah}" dalam budaya Minangkabau.`,
      audioKey: vocabItem.audio_key,
      state: "speaking",
      returnState: "idle",
      forceSpeak: true,
    });
  }

  const totalStars = Object.values(earnedStars).filter(Boolean).length;
  const visitedCount = Object.keys(visitedIds).length;

  return (
    <div className="serene-reading-room" data-reading-theme={readingTheme}>
      {/* Minimal Corner Trigger (No Dashboard Topbar!) */}
      <div className="room-top-strip">
        {viewMode === "reader" ? (
          <div className="strip-nav-links">
            <button
              type="button"
              className="strip-link"
              onClick={() => {
                setTocTab("isi");
                setTocOpen(true);
              }}
            >
              <List size={16} aria-hidden="true" />
              <span>Daftar Isi</span>
            </button>
            <button
              type="button"
              className="strip-link"
              onClick={() => {
                ensureDictLoaded();
                setDictOpen(true);
              }}
            >
              <BookOpen size={16} aria-hidden="true" />
              <span>Kamus</span>
            </button>
          </div>
        ) : (
          <span className="strip-brand-quiet">PARESO · Ranah Minang</span>
        )}

        {viewMode === "reader" && (
          <span className="strip-page-status">
            {currentEntry.label} ({pageIdx + 1}/{bookPages.length})
          </span>
        )}

        <div className="strip-nav-links">
          <div className="theme-dots-group" role="group" aria-label="Pilih warna kertas bacaan">
            <button
              type="button"
              className={`theme-dot-btn is-kertas ${readingTheme === "kertas" ? "is-active" : ""}`}
              onClick={() => setReadingTheme("kertas")}
              title="Kertas Pagi"
              aria-label="Tema Kertas Pagi"
            />
            <button
              type="button"
              className={`theme-dot-btn is-senja ${readingTheme === "senja" ? "is-active" : ""}`}
              onClick={() => setReadingTheme("senja")}
              title="Kertas Senja"
              aria-label="Tema Kertas Senja"
            />
            <button
              type="button"
              className={`theme-dot-btn is-malam ${readingTheme === "malam" ? "is-active" : ""}`}
              onClick={() => setReadingTheme("malam")}
              title="Mode Malam"
              aria-label="Tema Mode Malam"
            />
          </div>

          {viewMode === "reader" && (
            <span className="strip-star-count" aria-label="Bintang belajar">
              <Star size={15} fill="#C59B27" color="#C59B27" />
              <span>{totalStars}</span>
            </span>
          )}
          <button
            type="button"
            className="strip-menu-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Buka menu orang tua dan guru"
          >
            <Menu size={17} aria-hidden="true" />
            <span>Menu Guru</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: SERENE HARDCOVER BOOK COVER (Zero Clutter!) */}
      {viewMode === "cover" ? (
        <main className="cover-center-stage" id="main">
          <div className="hardcover-showcase">
            {/* Tactile Minangkabau Hardcover Book */}
            <section className="physical-book-cover" aria-label="Sampul Buku PARESO">
              <div className="book-leather-spine" aria-hidden="true" />
              <div className="book-songket-trim" aria-hidden="true" />

              <div className="book-cover-content">
                <span className="cover-edition-bracket">[ EDISI INTERAKTIF · ANAK SD ]</span>
                {/* Clean Rumah Gadang Gonjong Crest */}
                <svg viewBox="0 0 88 46" className="cover-gonjong-svg" aria-hidden="true">
                  <path
                    d="M4,34 Q22,30 26,8 Q34,24 44,3 Q54,24 62,8 Q66,30 84,34 L77,42 L11,42 Z"
                    fill="#DFB64D"
                  />
                </svg>

                <h1 className="hardcover-title">PARESO</h1>
                <p className="hardcover-subtitle">
                  E-Book Pintar Adat &amp; Tutur Minangkabau
                </p>

                <button
                  type="button"
                  onClick={() => jumpToPageIndex(0, "cover-open")}
                  className="hardcover-open-cta"
                >
                  <span>Buka Buku</span>
                  <ArrowRight size={20} aria-hidden="true" />
                </button>

                <p className="hardcover-footnote">
                  Untuk Anak SD · Pendampingan Orang Tua &amp; Guru
                </p>
              </div>
            </section>

            {/* Floating Transparent Angku Companion right next to the cover */}
            <div className="cover-companion-wrap">
              <Angku25DStage companion={companion} minimalCoverMode />
            </div>
          </div>
        </main>
      ) : (
        /* VIEW 2: OPEN TWO-PAGE BOOK SPREAD + LEFT VERTICAL MINIMAP */
        <main className="open-book-viewport" id="main">
          <nav className="book-chapter-minimap" aria-label="Penanda bab buku">
            <button
              type="button"
              className="minimap-node"
              onClick={() => handleNavigationAction({ kind: "cover" })}
              title="Sampul Buku"
            >
              S
            </button>
            {pkbamData.chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`minimap-node ${currentEntry.chapter?.id === ch.id ? "is-active" : ""}`}
                onClick={() =>
                  handleNavigationAction({ kind: "chapter", chapterId: ch.id, pageIndex: 0 })
                }
                title={`Bab ${ch.nomor}: ${ch.judul}`}
              >
                B{ch.nomor}
              </button>
            ))}
            <button
              type="button"
              className={`minimap-node ${currentEntry.kind === "closing" ? "is-active" : ""}`}
              onClick={() => handleNavigationAction({ kind: "closing" })}
              title="Penutup Buku"
            >
              P
            </button>
          </nav>

          <div className="open-book-spread">
            {/* Left Reading Sheet */}
            <div className="spread-left-page">
              <div
                key={`${currentEntry.id}-${flipTick}`}
                className={`sheet-motion turn-${flipDirection}`}
              >
                {currentEntry.kind === "pkbam_text" && (
                  <BookPageCard
                    chapter={currentEntry.chapter}
                    page={currentEntry.page}
                    phase={phase}
                    lang={lang}
                    onToggleLang={() =>
                      setLang((prev) => (prev === "minang" ? "indonesia" : "minang"))
                    }
                    onPlayVocab={handlePlayVocab}
                    isLastTextPage={currentEntry.isLastTextPage}
                    onJumpToPractice={() =>
                      handleNavigationAction({
                        kind: "chapter",
                        chapterId: "bab_2",
                        pageIndex: 3,
                      })
                    }
                  />
                )}

                {currentEntry.kind === "map_explorer" && (
                  <MinangInteractiveMap
                    selectedRegionId={selectedMapRegion}
                    onSelectRegion={setSelectedMapRegion}
                    earnedStars={earnedStars}
                    onEarnStar={handleEarnStar}
                    companion={companion}
                  />
                )}

                {currentEntry.kind === "kato_lab" && (
                  <div className="space-y-6">
                    <KatoLiveTablePanel companion={companion} />
                    <div className="pt-4 border-t border-[#e5dac6]">
                      <h3 className="clean-subhead">
                        Latihan Tutur Sopan bersama Angku
                      </h3>
                      <StudentModeView
                        region={region}
                        phase={phase}
                        offlineMode={offlineMode}
                        onEvaluationResult={onEvaluationResult}
                      />
                    </div>
                  </div>
                )}

                {currentEntry.kind === "sumbang_quiz" && (
                  <div className="space-y-4">
                    <h2 className="clean-page-title">Game Kuis Sumbang Duo Baleh</h2>
                    <SumbangQuizCard
                      items={dictData.sumbang_items}
                      phase={phase}
                      onAnswer={(correct) => {
                        if (correct) {
                          handleEarnStar(`sumbang_${Date.now()}`);
                          companion.announce({
                            text: "Rancak bana! Pilihanmu sangat beradab.",
                            state: "celebrating",
                            returnState: "happy",
                            forceSpeak: false,
                          });
                        } else {
                          companion.announce({
                            text: "Belum tepat, Nak. Baca lagi petunjuknya dan coba lagi ya!",
                            state: "confused",
                            returnState: "idle",
                            forceSpeak: false,
                          });
                        }
                      }}
                    />
                  </div>
                )}

                {currentEntry.kind === "tari_media" && (
                  <div className="space-y-5">
                    <BookPageCard
                      chapter={currentEntry.chapter}
                      page={currentEntry.page}
                      phase={phase}
                      lang={lang}
                      onToggleLang={() =>
                        setLang((prev) => (prev === "minang" ? "indonesia" : "minang"))
                      }
                      onPlayVocab={handlePlayVocab}
                    />
                    <TariIndangMediaPanel
                      page={currentEntry.page}
                      offlineMode={offlineMode}
                      companion={companion}
                    />
                  </div>
                )}

                {currentEntry.kind === "closing" && (
                  <ClosingParentHub
                    earnedStars={earnedStars}
                    visitedPagesCount={visitedCount}
                    totalPagesCount={bookPages.length}
                    latestEvaluation={latestEvaluation}
                    onOpenTeacherMode={onOpenTeacherMode}
                    onOpenXRay={onOpenXRay}
                    onRestartBook={() => handleNavigationAction({ kind: "cover" })}
                  />
                )}
              </div>

              {/* Clean Book Corner Pagination */}
              <nav className="spread-footer-nav" aria-label="Navigasi halaman buku">
                <button
                  type="button"
                  className="corner-page-btn"
                  onClick={() =>
                    pageIdx === 0
                      ? handleNavigationAction({ kind: "cover" })
                      : jumpToPageIndex(pageIdx - 1, "prev")
                  }
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                  <span>{pageIdx === 0 ? "Sampul" : "Sebelumnya"}</span>
                </button>

                <button
                  type="button"
                  className="corner-page-btn is-next"
                  disabled={pageIdx >= bookPages.length - 1}
                  onClick={() => jumpToPageIndex(pageIdx + 1, "next")}
                >
                  <span>Selanjutnya</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </nav>
            </div>

            {/* Book Center Fold Spine */}
            <div className="spread-center-crease" aria-hidden="true" />

            {/* Right Companion Sheet */}
            <div className="spread-right-page">
              <Angku25DStage
                companion={companion}
                onQuickAction={handleNavigationAction}
              />
            </div>
          </div>
        </main>
      )}

      {/* Teacher / Parent Slide-over Menu Drawer */}
      {menuOpen && (
        <div
          className="toc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Orang Tua dan Guru"
        >
          <div className="menu-drawer-panel">
            <div className="toc-modal-header">
              <h3>Menu Orang Tua &amp; Guru</h3>
              <button
                type="button"
                className="toc-close-btn"
                onClick={() => setMenuOpen(false)}
                aria-label="Tutup menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="menu-drawer-body">
              <div className="menu-field-group">
                <label htmlFor="menu-region-select">Profil Daerah Kurikulum</label>
                <select
                  id="menu-region-select"
                  value={region}
                  onChange={(e) => onRegionChange?.(e.target.value)}
                >
                  {REGIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="menu-field-group">
                <label htmlFor="menu-phase-select">Fase Kelas SD</label>
                <select
                  id="menu-phase-select"
                  value={phase}
                  onChange={(e) => onPhaseChange?.(e.target.value)}
                >
                  {PHASES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="menu-divider" />

              <button
                type="button"
                className="menu-action-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenTeacherMode?.();
                }}
              >
                <Monitor size={18} />
                <span>Buka Mode Proyektor Guru &amp; KKTP PDF</span>
              </button>

              <button
                type="button"
                className="menu-action-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenXRay?.();
                }}
              >
                <ShieldCheck size={18} />
                <span>Buka X-Ray AI Inspector ({sourceLabel})</span>
              </button>

              <button
                type="button"
                className="menu-action-item"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenBenchmark?.();
                }}
              >
                <CircleHelp size={18} />
                <span>Lihat Metrik Benchmark AI</span>
              </button>

              <button
                type="button"
                className="menu-action-item"
                onClick={() => {
                  setMenuOpen(false);
                  onResetSession?.();
                }}
              >
                <RotateCcw size={18} />
                <span>Reset Sesi Demo</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Book Index Modal (Daftar Isi, Daftar Gambar, Daftar Tabel) */}
      {tocOpen && (
        <div
          className="toc-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Indeks Buku PARESO"
        >
          <div className="toc-modal-panel">
            <div className="toc-modal-header">
              <h3>Daftar Buku PARESO</h3>
              <button
                type="button"
                className="toc-close-btn"
                onClick={() => setTocOpen(false)}
                aria-label="Tutup daftar"
              >
                <X size={20} />
              </button>
            </div>

            <div className="toc-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tocTab === "isi"}
                className={`toc-tab-btn ${tocTab === "isi" ? "is-active" : ""}`}
                onClick={() => setTocTab("isi")}
              >
                <List size={16} />
                <span>Daftar Isi</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tocTab === "gambar"}
                className={`toc-tab-btn ${tocTab === "gambar" ? "is-active" : ""}`}
                onClick={() => setTocTab("gambar")}
              >
                <ImageIcon size={16} />
                <span>Daftar Gambar</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tocTab === "tabel"}
                className={`toc-tab-btn ${tocTab === "tabel" ? "is-active" : ""}`}
                onClick={() => setTocTab("tabel")}
              >
                <Table2 size={16} />
                <span>Daftar Tabel</span>
              </button>
            </div>

            <div className="toc-modal-body">
              {tocTab === "isi" && (
                <div className="space-y-2.5">
                  {pkbamData.chapters.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      className="toc-chapter-btn"
                      onClick={() =>
                        handleNavigationAction({
                          kind: "chapter",
                          chapterId: ch.id,
                          pageIndex: 0,
                        })
                      }
                    >
                      <span
                        className="toc-bab-badge"
                        style={{ backgroundColor: ch.warna_pita }}
                      >
                        Bab {ch.nomor}
                      </span>
                      <span className="text-left">
                        <strong className="block text-[#231B15]">{ch.judul}</strong>
                        <small className="text-[#66584B]">{ch.subjudul}</small>
                      </span>
                      <ArrowRight size={17} className="ml-auto text-[#7A1C1C]" />
                    </button>
                  ))}
                  <button
                    type="button"
                    className="toc-chapter-btn"
                    onClick={() => handleNavigationAction({ kind: "closing" })}
                  >
                    <span className="toc-bab-badge bg-[#7A1C1C]">Penutup</span>
                    <span className="text-left">
                      <strong className="block text-[#231B15]">
                        Jejak Bintang &amp; Mode Orang Tua/Guru
                      </strong>
                      <small className="text-[#66584B]">Rapor &amp; ringkasan belajar</small>
                    </span>
                    <ArrowRight size={17} className="ml-auto text-[#7A1C1C]" />
                  </button>
                </div>
              )}

              {tocTab === "gambar" && (
                <div className="space-y-2.5">
                  {EBOOK_FIGURES.map((fig) => (
                    <button
                      key={fig.id}
                      type="button"
                      className="toc-chapter-btn"
                      onClick={() => handleNavigationAction(fig.targetStep)}
                    >
                      <span className="toc-bab-badge bg-[#B45309]">{fig.nomor}</span>
                      <span className="text-left">
                        <strong className="block text-[#231B15]">{fig.judul}</strong>
                        <small className="text-[#66584B]">{fig.bab}</small>
                      </span>
                      <ArrowRight size={17} className="ml-auto text-[#7A1C1C]" />
                    </button>
                  ))}
                </div>
              )}

              {tocTab === "tabel" && (
                <div className="space-y-2.5">
                  {EBOOK_TABLES.map((tbl) => (
                    <button
                      key={tbl.id}
                      type="button"
                      className="toc-chapter-btn"
                      onClick={() => handleNavigationAction(tbl.targetStep)}
                    >
                      <span className="toc-bab-badge bg-[#1D7B51]">{tbl.nomor}</span>
                      <span className="text-left">
                        <strong className="block text-[#231B15]">{tbl.judul}</strong>
                        <small className="text-[#66584B]">{tbl.bab}</small>
                      </span>
                      <ArrowRight size={17} className="ml-auto text-[#7A1C1C]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <MiniDictionaryDrawer
        open={dictOpen}
        onClose={() => setDictOpen(false)}
        terms={dictData.terms}
        onSpeakTerm={(text, audioKey) =>
          companion.announce({
            text,
            audioKey,
            state: "speaking",
            returnState: "idle",
            forceSpeak: true,
          })
        }
      />
    </div>
  );
}

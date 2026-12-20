import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  Compass,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from "lucide-react";
import { ASAL_USUL_TIMELINE, EBOOK_REGIONS_4 } from "../data/ebookRegionsData";
import { playStarRewardChime } from "../companion/bookSoundFx";
import BookSpreadLayout from "../components/BookSpreadLayout";

const HOTSPOTS = {
  gonjong: {
    title: "1. Atap Gonjong (Bentuk Tanduk Kerbau)",
    desc: "Lengkungan atap yang runcing mengingatkan kisah cerdik adu kerbau untuk menjaga perdamaian.",
    speech:
      "Atok gonjong Rumah Gadang maingekan kito untuak manyalasaikan masalah jo akal budi sarato damai!",
  },
  rangkiang: {
    title: "2. Lumbung Rangkiang (Tempat Menyimpan Padi)",
    desc: "Lumbung kecil di depan Rumah Gadang mengajarkan kebiasaan hemat menabung dan berbagi makanan.",
    speech:
      "Rangkiang ko bukti urang Minangkabau sajak dulu mamikiakan kasejahteraan basamo jo sikap hemat!",
  },
  mahat: {
    title: "3. Sawah & Alam Minangkabau",
    desc: "Alam yang subur mengajarkan anak-anak untuk terus belajar dari segala hal baik di sekitarnya.",
    speech:
      "Dari alam sarato nagari nan asri ko lahia falsafah baraja sepanjang hayat: Alam Takambang Jadi Guru.",
  },
};

const INFO_OPTIONS = [
  { id: "sejarah", label: "Kisah Kota" },
  { id: "budaya", label: "Adat & Tradisi" },
  { id: "makanan_oleh_oleh", label: "Makanan & Lagu" },
];

// Calibrated to exact painted landmarks inside /assets/ebook/sumbar-map-art.webp
const MAP_PIN_COORDS = {
  pariaman: { x: 20, y: 31 },
  padang: { x: 37, y: 67 },
  bukittinggi: { x: 57, y: 41 },
  payakumbuh: { x: 81, y: 31 },
};

const RANJI_SLOTS = [
  {
    id: "amak",
    label: "Mama / Ibu",
    answer: "Ibu (Amak)",
    hint: "Di Minangkabau, nama suku diturunkan dari garis Ibu.",
  },
  {
    id: "mamak",
    label: "Paman (Saudara Ibu)",
    answer: "Mamak",
    hint: "Saudara laki-laki Ibu yang menjaga dan membimbing keponakan.",
  },
  {
    id: "sumando",
    label: "Suami Kakak Perempuan",
    answer: "Urang Sumando",
    hint: "Disapa dengan sangat sopan saat berkunjung ke rumah keluarga.",
  },
];

const RANJI_TOKENS = ["Ibu (Amak)", "Mamak", "Urang Sumando", "Pak Guru"];

const TAMBO_BEATS = [
  {
    id: "beat1",
    step: "1. Tantangan Damai",
    short: "Pasukan besar datang; tetua memilih musyawarah adu kerbau daripada perang.",
    speech: "Tetua nagari mangajak basamo baadu akal lewat adu kabau untuak manjago kedamaian.",
  },
  {
    id: "beat2",
    step: "2. Strategi Anak Kerbau",
    short: "Dipilih anak kerbau lapar bertanduk besi kecil nan cerdik berlari menyusu.",
    speech: "Anak kabau ketek dipasangi tanduak basi nan runcing sahinggo mambuek kerbau gadang mundur.",
  },
  {
    id: "beat3",
    step: "3. Lahir 'Manang Kabau'",
    short: "Sorak kemenangan 'Manang Kabau!' menjadi nama luhur Minangkabau hingga kini.",
    speech: "Rakyat basorak Manang Kabau! Iko bukti kecerdikan akal budi labiah kuek dari kekerasan.",
  },
];

export default function Chapter1MapExplorer({
  subPage = 1,
  activeRegionId = "bukittinggi",
  onSelectRegion,
  earnedStars = {},
  onEarnStar,
  onCompleteBab1,
  companion,
  scrollQuizRef,
  phase = "fase_b",
  characterSlot = null,
  navProps = {},
  eraStep: controlledEraStep,
  onEraStepChange,
  quizSelection: controlledQuizSelection,
  onQuizSelectionChange,
  ranjiPlaced: controlledRanjiPlaced,
  onRanjiPlacedChange,
}) {
  const [hotspotKey, setHotspotKey] = useState("gonjong");
  const [karaokeIdx, setKaraokeIdx] = useState(-1);
  const [localEraStep, setLocalEraStep] = useState(0);
  const [infoTab, setInfoTab] = useState("sejarah");
  const [localQuizSelection, setLocalQuizSelection] = useState({});
  const [activeRanjiSlot, setActiveRanjiSlot] = useState("amak");
  const [localRanjiPlaced, setLocalRanjiPlaced] = useState({});
  const [motionPaused, setMotionPaused] = useState(false);
  const [discoveredHotspots, setDiscoveredHotspots] = useState(["gonjong"]);
  const [activeBeatIdx, setActiveBeatIdx] = useState(0);
  const [dragToken, setDragToken] = useState("");
  const [dragOverSlot, setDragOverSlot] = useState("");
  const [exploredFalsafah, setExploredFalsafah] = useState({});

  const eraStep = controlledEraStep ?? localEraStep;
  const setEraStep = (val) => {
    const next = typeof val === "function" ? val(eraStep) : val;
    if (onEraStepChange) onEraStepChange(next);
    else setLocalEraStep(next);
  };

  const quizSelection = controlledQuizSelection ?? localQuizSelection;
  const setQuizSelection = (val) => {
    const next = typeof val === "function" ? val(quizSelection) : val;
    if (onQuizSelectionChange) onQuizSelectionChange(next);
    else setLocalQuizSelection(next);
  };

  const ranjiPlaced = controlledRanjiPlaced ?? localRanjiPlaced;
  const setRanjiPlaced = (val) => {
    const next = typeof val === "function" ? val(ranjiPlaced) : val;
    if (onRanjiPlacedChange) onRanjiPlacedChange(next);
    else setLocalRanjiPlaced(next);
  };

  const timerRef = useRef(null);
  const karaokeActiveRef = useRef(false);
  const speechStartedRef = useRef(false);
  const isCompanionSpeaking = Boolean(companion?.speech?.isSpeaking);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      karaokeActiveRef.current = false;
      speechStartedRef.current = false;
    };
  }, [subPage]);

  useEffect(() => {
    if (!karaokeActiveRef.current) return;
    if (isCompanionSpeaking) {
      speechStartedRef.current = true;
    } else if (speechStartedRef.current) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      karaokeActiveRef.current = false;
      speechStartedRef.current = false;
      setKaraokeIdx(-1);
    }
  }, [isCompanionSpeaking]);

  const sentenceMinang =
    "Tambo Alam Minangkabau mancaritoan kamanangan adu kabau sarato adat musyawarah di Rumah Gadang.";
  const words = sentenceMinang.split(" ");

  function toggleKaraoke() {
    if (timerRef.current || karaokeActiveRef.current) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      karaokeActiveRef.current = false;
      speechStartedRef.current = false;
      setKaraokeIdx(-1);
      companion?.speech?.stopSpeaking?.();
      return;
    }

    karaokeActiveRef.current = true;
    speechStartedRef.current = false;
    companion?.tellStory({
      title: "Bacaan Tambo Minangkabau",
      text: sentenceMinang,
      forceSpeak: true,
    });

    let i = 0;
    setKaraokeIdx(0);
    timerRef.current = window.setInterval(() => {
      i += 1;
      if (i < words.length) {
        setKaraokeIdx(i);
      } else if (!speechStartedRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
        karaokeActiveRef.current = false;
        setKaraokeIdx(-1);
      }
    }, 420);
  }

  const region =
    EBOOK_REGIONS_4.find((r) => r.id === activeRegionId) || EBOOK_REGIONS_4[2];
  const isStarred = Boolean(earnedStars[region.id]);
  const selectedAns = quizSelection[region.id];
  const completedCities = Object.values(earnedStars).filter(Boolean).length;

  function handlePinClick(city) {
    onSelectRegion?.(city.id);
    setInfoTab("sejarah");
    companion?.tellStory({
      title: `Cerita ${city.nama}`,
      text: city.storytelling_angku,
      audioKey: `ebook/region_${city.id}`,
      nextState: "speaking",
      forceSpeak: companion.autoSpeak,
    });
  }

  function handleQuizAnswer(option) {
    setQuizSelection((prev) => ({ ...prev, [region.id]: option }));
    if (option === region.mini_quiz.jawaban_benar) {
      playStarRewardChime(true);
      onEarnStar?.(region.id);
      const nextStarTotal = Object.values({ ...earnedStars, [region.id]: true }).filter(Boolean).length;
      if (nextStarTotal >= 2) {
        onCompleteBab1?.();
      }
      if (nextStarTotal === EBOOK_REGIONS_4.length) {
        try {
          confetti({
            particleCount: 30,
            spread: 58,
            origin: { y: 0.72 },
            colors: ["#D49B2A", "#123D36", "#8C221F"],
          });
        } catch {
          // Ignore headless canvas issues
        }
      }
      companion?.reactToScore({
        score: 100,
        feedback: region.mini_quiz.penjelasan_angku,
        audioKey: `ebook/quiz_win_${region.id}`,
        forceSpeak: companion.autoSpeak,
      });
    } else {
      companion?.reactToScore({
        score: 55,
        feedback: `Belum tepat, Nak. Coba cek catatan ${region.nama} di atas yo!`,
        forceSpeak: companion.autoSpeak,
      });
    }
  }

  function handleTourNextCity() {
    const nextUnvisited = EBOOK_REGIONS_4.find(
      (c) => c.id !== region.id && !earnedStars[c.id]
    );
    const curIdx = EBOOK_REGIONS_4.findIndex((c) => c.id === region.id);
    const fallbackNext = EBOOK_REGIONS_4[(curIdx + 1) % EBOOK_REGIONS_4.length];
    handlePinClick(nextUnvisited || fallbackNext);
  }

  const solvedCount = RANJI_SLOTS.filter((s) => ranjiPlaced[s.id] === s.answer).length;
  const allRanjiSolved = solvedCount === RANJI_SLOTS.length;

  function handlePlaceToken(token, targetSlotId = null) {
    const targetId = targetSlotId || activeRanjiSlot;
    const slotObj =
      RANJI_SLOTS.find((s) => s.id === targetId) ||
      RANJI_SLOTS.find((s) => ranjiPlaced[s.id] !== s.answer) ||
      RANJI_SLOTS[0];

    if (token === slotObj.answer) {
      const nextPlaced = { ...ranjiPlaced, [slotObj.id]: token };
      setRanjiPlaced(nextPlaced);

      const remaining = RANJI_SLOTS.find((s) => nextPlaced[s.id] !== s.answer);
      if (remaining) {
        setActiveRanjiSlot(remaining.id);
        playStarRewardChime(false);
        companion?.reactToScore({
          score: 88,
          feedback: `Tepat, Nak! ${token} (${slotObj.hint}) Lanjut isi kotak berikutnya!`,
          forceSpeak: companion.autoSpeak,
        });
      } else {
        playStarRewardChime(true);
        onCompleteBab1?.();
        try {
          confetti({
            particleCount: 28,
            spread: 55,
            origin: { y: 0.72 },
            colors: ["#D49B2A", "#123D36", "#176B45"],
          });
        } catch {
          // Ignore canvas errors in headless DOM
        }
        companion?.reactToScore({
          score: 100,
          feedback:
            "Batua bana, Nak! Suku di Minangkabau diwariskan manuruik garih katurunan ibu atau Amak, yaitu sistem matrilineal!",
          audioKey: "ebook/ranji_win",
          forceSpeak: companion.autoSpeak,
        });
      }
    } else {
      companion?.reactToScore({
        score: 58,
        feedback: `Belum cocok untuk "${slotObj.label}", Nak. Petunjuk: ${slotObj.hint}`,
        forceSpeak: companion.autoSpeak,
      });
    }
  }

  // =====================================================================
  // SPREAD 1 (Hlm. 2 – 3): LIVING TAMBO PANORAMA & INTERACTIVE ERA STEPPER
  // =====================================================================
  if (subPage === 1) {
    const activeHs = HOTSPOTS[hotspotKey];
    const currentEra = ASAL_USUL_TIMELINE[eraStep] || ASAL_USUL_TIMELINE[0];

    const leftContent = (
      <div className={`space-y-2.5 ${motionPaused ? "ebook-motion-paused" : ""}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold text-[#9E3325]">
              Bab 1 · Kisah Rumah Gadang
            </span>
            <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
              Satu Nama, Banyak Cerita
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              aria-label={motionPaused ? "Putar animasi ilustrasi" : "Jeda animasi ilustrasi"}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] px-2.5 py-1 text-[11px] font-bold text-[#3D2E22] hover:border-[#9E3325]"
            >
              {motionPaused ? <Play size={12} /> : <Pause size={12} />}
              {motionPaused ? "Putar" : "Jeda"}
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-[#DDD0B6] bg-[#FAF4E6]">
          <img
            src="/assets/ebook/bab1-panorama.webp"
            alt="Panorama Rumah Gadang dan Sawah Minangkabau"
            className="h-36 sm:h-40 w-full object-cover"
          />

          {/* Living drifting clouds & valley birds overlay */}
          <svg
            viewBox="0 0 400 120"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 w-full opacity-75"
            aria-hidden="true"
          >
            <g className="anim-cloud">
              <ellipse cx="70" cy="22" rx="28" ry="8" fill="#FFFDF7" />
              <ellipse cx="88" cy="18" rx="18" ry="7" fill="#FFFDF7" />
            </g>
            <g className="anim-cloud" style={{ animationDelay: "-3.5s" }}>
              <ellipse cx="290" cy="28" rx="34" ry="9" fill="#FFFDF7" />
              <ellipse cx="312" cy="24" rx="20" ry="7" fill="#FFFDF7" />
            </g>
            <g className="anim-bob" stroke="#2D4F45" strokeWidth="1.4" fill="none" strokeLinecap="round">
              <path d="M168 24 Q173 19 178 24 Q183 19 188 24" />
              <path d="M196 17 Q200 13 204 17 Q208 13 212 17" />
            </g>
          </svg>

          {[
            ["gonjong", "1", "Gonjong", "26%", "74%", "bg-[#C98D2B] text-[#2A211B]"],
            ["rangkiang", "2", "Lumbung", "62%", "53%", "bg-[#255246] text-white"],
            ["mahat", "3", "Sawah", "74%", "29%", "bg-[#9E3325] text-white"],
          ].map(([key, num, tag, topPos, leftPos, colorCls]) => (
            <button
              key={key}
              type="button"
              data-angku-kind="hotspot"
              data-angku-title={HOTSPOTS[key].title}
              onClick={() => {
                setHotspotKey(key);
                setDiscoveredHotspots((prev) => (prev.includes(key) ? prev : [...prev, key]));
                companion?.explainElement({
                  title: HOTSPOTS[key].title,
                  explanation: HOTSPOTS[key].speech,
                  audioKey: `ebook/hotspot_${key}`,
                  forceSpeak: companion.autoSpeak,
                });
              }}
              style={{ top: topPos, left: leftPos }}
              aria-label={`Bagian ${num}: ${tag}`}
              className={`group anim-beacon absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full border-2 border-white px-2.5 h-7 font-extrabold text-[11px] shadow-md transition hover:scale-105 ${colorCls} ${
                hotspotKey === key ? "ring-4 ring-[#C98D2B]/65 scale-105" : ""
              }`}
            >
              <span>{num}</span>
              {hotspotKey === key && <span className="hidden sm:inline">{tag}</span>}
            </button>
          ))}

          <span className="pointer-events-none absolute top-2 left-2 rounded-lg bg-[#2A211B]/80 px-2.5 py-0.5 text-[11px] font-bold text-[#FCE79C]">
            Ditemukan: {discoveredHotspots.length} dari 3
          </span>
        </div>

        <motion.div
          key={hotspotKey}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-[#E5D3AE] bg-[#FAF4E6] px-3.5 py-2.5 space-y-1"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-[#9E3325]">{activeHs.title}</div>
            {discoveredHotspots.length === 3 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF7F2] px-2 py-0.5 text-[10px] font-bold text-[#236B48]">
                <Sparkles size={10} /> Semua Terbuka!
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-[#2A211B]">{activeHs.desc}</p>
        </motion.div>

        <div
          role="button"
          tabIndex={0}
          onClick={(e) => {
            if (e.target.closest("button")) return;
            toggleKaraoke();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleKaraoke();
            }
          }}
          title="Ketuk kartu untuk mendengar logat Minang"
          className="cursor-pointer rounded-xl border border-[#E0D3BC] bg-[#FFFDF8] px-3.5 py-2 space-y-1 hover:border-[#9E3325] transition"
        >
          <p className="text-xs sm:text-sm leading-relaxed text-[#2A211B]">
            {words.map((w, idx) => (
              <button
                key={`${w}-${idx}`}
                type="button"
                onClick={() => companion?.speech?.speakText?.(w)}
                title="Ketuk kata untuk mendengar pelafalan"
                className={`mr-1 inline-block rounded px-1 transition cursor-pointer hover:bg-[#FAF1D2] ${
                  karaokeIdx === idx ? "bg-[#F4DF9D] font-bold text-[#2A211B]" : ""
                }`}
              >
                {w}
              </button>
            ))}
          </p>
          <p className="border-t border-[#EFE7D4] pt-1 text-[11px] text-[#665A4E]">
            <strong>Artinya:</strong> Cerita lama mengisahkan kemenangan adu kerbau dan musyawarah di Rumah Gadang.
          </p>
        </div>
      </div>
    );

    const rightContent = (
      <div className="space-y-3">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Cerita Asal Usul
          </span>
          <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
            Mengapa Disebut Minangkabau?
          </h3>
        </div>

        {/* Simple Linear 3-Step Story Tabs */}
        <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Pilih bagian cerita">
          {ASAL_USUL_TIMELINE.map((item, idx) => {
            const active = eraStep === idx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setEraStep(idx);
                  companion?.explainElement({
                    title: item.judul,
                    explanation: item.ringkas,
                    forceSpeak: companion.autoSpeak,
                  });
                }}
                className={`rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? "border-[#9E3325] bg-[#9E3325] text-white"
                    : "border-[#DDD0B6] bg-[#FFFDF8] text-[#2A211B] hover:border-[#9E3325]"
                }`}
              >
                <div
                  className={`text-[10px] font-extrabold ${
                    active ? "text-[#FCE79C]" : "text-[#9E3325]"
                  }`}
                >
                  Bagian {idx + 1}
                </div>
                <div className="text-[11px] font-bold leading-tight line-clamp-1">
                  {item.judul.split("(")[0]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Spotlight Era Card — click entire card to listen */}
        <motion.div
          key={currentEra.id}
          role="button"
          tabIndex={0}
          onClick={(e) => {
            if (e.target.closest("button")) return;
            companion?.explainElement({
              title: currentEra.judul,
              explanation: currentEra.ringkas,
              forceSpeak: true,
            });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              companion?.explainElement({
                title: currentEra.judul,
                explanation: currentEra.ringkas,
                forceSpeak: true,
              });
            }
          }}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 1, y: 0 }}
          className="cursor-pointer rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-4 space-y-2.5 hover:border-[#9E3325] transition"
        >
          <div>
            <div className="text-xs font-extrabold text-[#9E3325]">
              {currentEra.era}
            </div>
            <h4 className="font-editorial text-base font-bold text-[#2A211B]">
              {currentEra.judul}
            </h4>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-[#2A211B]">
            {currentEra.ringkas}
          </p>

          <div className="flex items-center justify-between border-t border-[#EFE7D4] pt-2 text-xs font-bold text-[#665A4E]">
            <span>Bagian {eraStep + 1} dari {ASAL_USUL_TIMELINE.length}</span>
            <button
              type="button"
              onClick={() => setEraStep((eraStep + 1) % ASAL_USUL_TIMELINE.length)}
              className="text-[#9E3325] hover:underline"
            >
              Lanjut Bagian Berikut →
            </button>
          </div>
        </motion.div>

        {/* Simple Interactive Story Strip */}
        <div className="rounded-xl border border-[#E0D3BC] bg-[#FAF4E6] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#2A211B]">
              Kisah Cerdik Anak Kerbau
            </span>
            <span className="text-[11px] font-semibold text-[#665A4E]">
              Ketuk tahap cerita
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {TAMBO_BEATS.map((beat, idx) => {
              const activeBeat = activeBeatIdx === idx;
              return (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => {
                    setActiveBeatIdx(idx);
                    companion?.tellStory({
                      title: beat.step,
                      text: beat.speech,
                      forceSpeak: companion.autoSpeak,
                    });
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-left transition ${
                    activeBeat
                      ? "border-[#9E3325] bg-[#FFFDF8] text-[#9E3325]"
                      : "border-[#DDD0B6] bg-[#F5ECD8] text-[#5B4D40] hover:border-[#9E3325]"
                  }`}
                >
                  <div className="text-[11px] font-extrabold leading-tight">{beat.step}</div>
                </button>
              );
            })}
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#2A211B]">
            {TAMBO_BEATS[activeBeatIdx].short}
          </p>
        </div>
      </div>
    );

    return (
      <BookSpreadLayout
        {...navProps}
        leftPageLabel="Hlm. 2"
        rightPageLabel="Hlm. 3"
        leftContent={leftContent}
        rightContent={rightContent}
        placeCharacterOnLeft
        characterSlot={characterSlot}
      />
    );
  }

  // =====================================================================
  // SPREAD 2 (Hlm. 4 – 5): PICTORIAL WATERCOLOR SUMBAR MAP + CITY QUIZ
  // =====================================================================
  if (subPage === 2) {
    const leftContent = (
      <div className={`space-y-3 ${motionPaused ? "ebook-motion-paused" : ""}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold text-[#9E3325]">
              Bab 1 · Peta Sumatera Barat
            </span>
            <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
              Jelajah 4 Daerah Minangkabau
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5D3AE] bg-[#FAF4E6] px-2.5 py-1 text-[11px] font-extrabold text-[#9E6C18]">
              <Star size={11} fill="#C98D2B" stroke="#9E6C18" /> {completedCities}/4 Bintang
            </span>
            <button
              type="button"
              onClick={handleTourNextCity}
              className="rounded-lg bg-[#9E3325] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#7D261A] transition"
            >
              Kota Berikut →
            </button>
            <button
              type="button"
              onClick={() => setMotionPaused((p) => !p)}
              aria-label={motionPaused ? "Putar animasi peta" : "Jeda animasi peta"}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] px-2 py-1 text-[11px] font-bold text-[#3D2E22]"
            >
              {motionPaused ? <Play size={12} /> : <Pause size={12} />}
            </button>
          </div>
        </div>

        <p className="text-xs text-[#665A4E]">
          Ketuk salah satu kota di peta untuk membaca ceritanya lalu jawab kuis di halaman kanan!
        </p>

        {/* Hand-Painted Pictorial Watercolor Map */}
        <div className="relative h-56 sm:h-60 rounded-xl border border-[#D4C3A3] bg-[#DCE9E6] overflow-hidden">
          <img
            src="/assets/ebook/sumbar-map-art.webp"
            alt="Peta Lukisan Sumatera Barat Minangkabau"
            className="h-full w-full object-cover"
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              className="anim-trail"
              d="M 20 31 Q 27 52 37 67 Q 49 56 57 41 Q 70 36 81 31"
              fill="none"
              stroke="#FFF4CC"
              strokeWidth="1.2"
              strokeDasharray="2.2 2"
            />
            <path
              className="anim-trail"
              d="M 20 31 Q 27 52 37 67 Q 49 56 57 41 Q 70 36 81 31"
              fill="none"
              stroke="#9E3325"
              strokeWidth="0.65"
              strokeDasharray="2.2 2"
            />
          </svg>

          <div className="pointer-events-none absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full border border-[#C98D2B]/55 bg-[#FFFDF8]/92 px-2 py-1 text-[10px] font-extrabold text-[#2A211B]">
            <Compass size={12} className="text-[#9E3325]" /> U ↑
          </div>

          {EBOOK_REGIONS_4.map((city) => {
            const coords = MAP_PIN_COORDS[city.id] || city.koordinat_peta;
            const isActive = city.id === region.id;
            const done = Boolean(earnedStars[city.id]);
            return (
              <motion.button
                key={city.id}
                data-angku-kind="map_pin"
                data-angku-title={city.nama}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => handlePinClick(city)}
                style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold shadow-md transition-colors ${
                  isActive
                    ? "anim-beacon z-10 bg-[#9E3325] text-white ring-4 ring-[#FCE79C]/80"
                    : "bg-[#FFFDF8]/95 text-[#2A211B] border border-[#C98D2B] hover:bg-[#9E3325] hover:text-white"
                }`}
              >
                <MapPin size={12} aria-hidden="true" />
                <span>{city.nama.replace("Kota ", "").split(" &")[0]}</span>
                {done && <Star size={11} fill="#FCE79C" stroke="#C98D2B" />}
              </motion.button>
            );
          })}
        </div>

        {/* Quiz moved under the map so Angku on the right page gets generous breathing room */}
        <div ref={scrollQuizRef} className="rounded-xl border border-[#E5D3AE] bg-[#FAF4E6] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#9E3325]">
            <span>Tebak &amp; Raih Bintang {region.nama.split(" &")[0]}</span>
            {isStarred && <span className="text-[#236B48]">★ Bintang Diraih</span>}
          </div>
          <p className="text-xs sm:text-sm font-bold text-[#2A211B]">{region.mini_quiz.pertanyaan}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {region.mini_quiz.pilihan.map((opt, optIdx) => {
              const isPicked = selectedAns === opt;
              const isRight = opt === region.mini_quiz.jawaban_benar;
              const letter = ["A", "B", "C"][optIdx] || String(optIdx + 1);
              let cls = "border-[#DDD0B6] bg-[#FFFDF8] text-[#2A211B] hover:border-[#9E3325]";
              if (isPicked) {
                cls = isRight
                  ? "border-[#236B48] bg-[#EFF7F2] text-[#236B48] font-bold"
                  : "border-[#9E3325] bg-[#FDF0EE] text-[#9E3325]";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleQuizAnswer(opt)}
                  className={`inline-flex min-h-[40px] items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition ${cls}`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#FAF4E6] border border-[#E5D3AE] text-[10px] font-extrabold text-[#2A211B]">
                      {letter}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </span>
                  {isPicked && (
                    <span className="shrink-0">
                      {isRight ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );

    const rightContent = (
      <div className="space-y-3">
        <div>
          <span className="text-xs font-bold text-[#9E3325]">{region.julukan}</span>
          <h3 className="font-editorial text-lg font-bold text-[#2A211B]">{region.nama}</h3>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Topik cerita kota">
          {INFO_OPTIONS.map((opt) => {
            const active = infoTab === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setInfoTab(opt.id)}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  active
                    ? "bg-[#9E3325] text-white"
                    : "border border-[#DDD0B6] bg-[#FFFDF8] text-[#5B4D40] hover:border-[#9E3325]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <motion.div
          key={`${region.id}-${infoTab}`}
          role="button"
          tabIndex={0}
          onClick={() =>
            companion?.tellStory({
              title: `Kisah ${region.nama}`,
              text:
                infoTab === "makanan_oleh_oleh"
                  ? `Lagu daerah ${region.nama}: ${region.lagu.judul}. ${region.lagu.lirik_singkat}`
                  : infoTab === "budaya"
                    ? `${region.budaya} Tradisi terkenal: ${region.tradisi}`
                    : region.storytelling_angku,
              audioKey: infoTab === "sejarah" ? `ebook/region_${region.id}` : "",
              forceSpeak: true,
            })
          }
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              companion?.tellStory({
                title: `Kisah ${region.nama}`,
                text: region.storytelling_angku,
                audioKey: `ebook/region_${region.id}`,
                forceSpeak: true,
              });
            }
          }}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 1, y: 0 }}
          className="cursor-pointer rounded-xl border border-[#E0D3BC] bg-[#FFFDF8] p-3.5 min-h-[108px] space-y-2 hover:border-[#9E3325] transition"
        >
          {infoTab === "makanan_oleh_oleh" ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {region.makanan_oleh_oleh.map((food) => (
                  <span
                    key={food}
                    className="rounded-lg border border-[#E5D3AE] bg-[#FAF4E6] px-2.5 py-1 text-xs font-bold text-[#2A211B]"
                  >
                    {food}
                  </span>
                ))}
              </div>
              <p className="text-xs text-[#665A4E]">
                <strong>Lagu Daerah:</strong> {region.lagu.judul} — <em>&ldquo;{region.lagu.lirik_singkat}&rdquo;</em>
              </p>
            </>
          ) : infoTab === "budaya" ? (
            <>
              <p className="text-xs sm:text-sm leading-relaxed text-[#2A211B]">{region.budaya}</p>
              <p className="text-xs text-[#665A4E]">
                <strong>Tradisi Terkenal:</strong> {region.tradisi}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs sm:text-sm leading-relaxed text-[#2A211B]">{region.sejarah}</p>
              <p className="text-xs text-[#665A4E]">
                <strong>Tempat Bersejarah:</strong> {region.bangunan_ikonik.nama}
              </p>
            </>
          )}
        </motion.div>
      </div>
    );

    return (
      <BookSpreadLayout
        {...navProps}
        leftPageLabel="Hlm. 4"
        rightPageLabel="Hlm. 5"
        leftContent={leftContent}
        rightContent={rightContent}
        characterSlot={characterSlot}
      />
    );
  }

  // =====================================================================
  // SPREAD 3 (Hlm. 6 – 7): 3-SLOT INTERACTIVE MATRILINEAL RANJI BUILDER
  // =====================================================================
  const classLabel =
    phase === "fase_a" ? "Kelas 1–2" : phase === "fase_c" ? "Kelas 5–6" : "Kelas 3–4";

  const leftContent = (
    <div className="space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Bab 1 · Permainan Keluarga ({classLabel})
          </span>
          <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
            Susun Pohon Keluarga Minangkabau
          </h2>
        </div>
        {solvedCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setRanjiPlaced({});
              setActiveRanjiSlot("amak");
            }}
            title="Ulangi Susun Keluarga"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] text-[#665A4E] hover:border-[#9E3325] hover:text-[#9E3325]"
          >
            <RotateCcw size={13} />
          </button>
        )}
      </div>

      <p className="text-xs text-[#665A4E]">
        Seret atau ketuk nama anggota keluarga ke kotak yang sesuai ({solvedCount}/3 terpasang).
      </p>

      {/* Clean Family Genealogy Tree */}
      <div className="ukiran-frame rounded-xl border border-[#DDD0B6] p-4 flex flex-col items-center gap-2.5">
        <div className="rounded-lg bg-[#52331D] px-5 py-2 text-xs font-bold text-[#FAF4E6]">
          Nenek (Bundo Kanduang)
        </div>

        <div
          className={`h-5 w-52 border-x-2 border-t-2 rounded-t-lg transition-all duration-300 ${
            allRanjiSolved ? "border-[#236B48]" : "border-[#C98D2B]"
          }`}
        />

        <div className="grid grid-cols-3 gap-2 w-full">
          {RANJI_SLOTS.map((slot) => {
            const isFilled = ranjiPlaced[slot.id] === slot.answer;
            const isSelected = activeRanjiSlot === slot.id && !isFilled;
            const isDropHighlight = dragOverSlot === slot.id && !isFilled;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => !isFilled && setActiveRanjiSlot(slot.id)}
                onDragOver={(e) => {
                  if (isFilled) return;
                  e.preventDefault();
                  setDragOverSlot(slot.id);
                }}
                onDragLeave={() => setDragOverSlot((cur) => (cur === slot.id ? "" : cur))}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverSlot("");
                  if (isFilled) return;
                  const dropped = e.dataTransfer.getData("text/plain") || dragToken;
                  if (dropped) handlePlaceToken(dropped, slot.id);
                  setDragToken("");
                }}
                className={`rounded-xl border-2 p-2.5 text-center transition-all ${
                  isFilled
                    ? "border-[#236B48] bg-[#EFF7F2] text-[#236B48]"
                    : isDropHighlight
                      ? "border-[#C98D2B] bg-[#FFF4CC] text-[#2A211B] ring-2 ring-[#C98D2B]/45"
                      : isSelected
                        ? "border-[#9E3325] bg-[#FFFDF8] text-[#9E3325]"
                        : "border-dashed border-[#CCB996] bg-[#FFFDF8] text-[#665A4E] hover:border-[#9E3325]"
                }`}
              >
                <div className="text-[11px] font-bold opacity-85">{slot.label}</div>
                <div className="mt-1 text-xs font-extrabold">
                  {isFilled ? `${slot.answer} ✓` : "[ Pilih di sini ]"}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Role Tokens Tray */}
      <div className="space-y-1.5">
        <div className="text-xs font-bold text-[#665A4E]">
          {allRanjiSolved
            ? "Bagus! Semua anggota keluarga sudah tepat!"
            : `Pilih peran untuk "${RANJI_SLOTS.find((s) => s.id === activeRanjiSlot)?.label}":`}
        </div>
        <div className="flex flex-wrap gap-2">
          {RANJI_TOKENS.map((token) => {
            const alreadyUsed = Object.values(ranjiPlaced).includes(token);
            return (
              <motion.button
                key={token}
                whileHover={{ scale: alreadyUsed ? 1 : 1.03 }}
                whileTap={{ scale: alreadyUsed ? 1 : 0.96 }}
                type="button"
                draggable={!alreadyUsed && !allRanjiSolved}
                onDragStart={(e) => {
                  setDragToken(token);
                  e.dataTransfer.setData("text/plain", token);
                }}
                onDragEnd={() => {
                  setDragToken("");
                  setDragOverSlot("");
                }}
                disabled={alreadyUsed || allRanjiSolved}
                onClick={() => handlePlaceToken(token)}
                className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
                  alreadyUsed
                    ? "border-[#BFD8C8] bg-[#EFF7F2] text-[#236B48] opacity-75"
                    : "cursor-grab active:cursor-grabbing border-[#DDD0B6] bg-[#FFFDF8] text-[#2A211B] hover:border-[#9E3325] hover:text-[#9E3325]"
                }`}
              >
                {token} {alreadyUsed ? "✓" : ""}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const rightContent = (
    <div className="space-y-3">
      <div>
        <span className="text-xs font-extrabold text-[#9E3325]">
          Pesan Baik Leluhur
        </span>
        <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
          3 Pegangan Anak Minangkabau
        </h3>
      </div>

      <div className="space-y-2">
        {[
          {
            judul: "Alam Takambang Jadi Guru",
            isi: "Belajar hal baik dari alam sekitar dan kehidupan sehari-hari.",
            aksi: "Merawat tanaman sekolah dan menjaga kebersihan kelas.",
            audio: "ebook/falsafah_alam",
          },
          {
            judul: "Adat & Agama Beriringan",
            isi: "Kebiasaan adat Minang selalu sejalan dengan ajaran agama yang mulia.",
            aksi: "Mengucap salam saat datang serta jujur dan amanah.",
            audio: "ebook/falsafah_adat",
          },
          {
            judul: "Raso jo Pareso",
            isi: "Menggunakan perasaan peduli (raso) dan pikiran jernih (pareso) sebelum berbicara.",
            aksi: "Memilih kata yang baik agar teman dan guru merasa senang.",
            audio: "ebook/falsafah_raso",
          },
        ].map((card) => {
          const explored = Boolean(exploredFalsafah[card.judul]);
          return (
            <button
              key={card.judul}
              type="button"
              data-angku-kind="pepatah"
              data-angku-title={card.judul}
              onClick={() => {
                setExploredFalsafah((prev) => ({ ...prev, [card.judul]: true }));
                companion?.explainElement({
                  title: card.judul,
                  explanation: `${card.isi} Contoh di sekolah: ${card.aksi}`,
                  audioKey: card.audio,
                  forceSpeak: true,
                });
              }}
              className={`w-full rounded-xl border p-3 text-left transition flex items-start justify-between gap-2 ${
                explored
                  ? "border-[#BFD8C8] bg-[#F4FAF6]"
                  : "border-[#DDD0B6] bg-[#FFFDF8] hover:border-[#9E3325]"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2A211B]">
                  <span>{card.judul}</span>
                  {explored && <CheckCircle2 size={12} className="text-[#236B48]" />}
                </div>
                <p className="text-xs text-[#5B4D40]">{card.isi}</p>
                <p className="text-[11px] font-medium text-[#9E6C18]">
                  <strong>Di Sekolah:</strong> {card.aksi}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <BookSpreadLayout
      {...navProps}
      leftPageLabel="Hlm. 6"
      rightPageLabel="Hlm. 7"
      leftContent={leftContent}
      rightContent={rightContent}
      characterSlot={characterSlot}
    />
  );
}

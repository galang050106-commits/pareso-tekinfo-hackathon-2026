import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import {
  Award,
  CheckCircle2,
  FileText,
  MessageCircle,
  Music,
  Play,
  Sparkles,
  Square,
  Star,
} from "lucide-react";
import KktpReportModal from "../../guru/KktpReportModal";
import ObrolanKampuangCard from "../../guru/ObrolanKampuangCard";
import { PKBAM_CHAPTERS } from "../data/ebookRegionsData";
import { playStarRewardChime } from "../companion/bookSoundFx";
import BookSpreadLayout from "../components/BookSpreadLayout";

const TALEMPONG_GONGS = [
  { idx: 0, note: "Do", freq: 523.25 },
  { idx: 1, note: "Re", freq: 587.33 },
  { idx: 2, note: "Mi", freq: 659.25 },
  { idx: 3, note: "Sol", freq: 783.99 },
  { idx: 4, note: "La", freq: 880.0 },
];

const INDANG_MOVES = [
  {
    id: "sembah",
    label: "1. Sembah",
    speech: "Tangan manyilang santun di dado, manyapo kawan sabayo sarato guru.",
  },
  {
    id: "tepuk",
    label: "2. Tepuk",
    speech: "Tapuak tangan basamo sasuai irama gandang, kompak tanpa mandahului.",
  },
  {
    id: "lenggok",
    label: "3. Lenggok",
    speech: "Gerak bahu jo kapalo nan lambuik maingekan kebersamaan di surau.",
  },
];

const TALEMPONG_SONGBOOK = [
  {
    id: "kampuang",
    title: "Kampuang Nan Jauah Di Mato",
    notes: [0, 2, 4, 2, 1, 3, 2, 0],
  },
  {
    id: "indang",
    title: "Dindin Badindin (Indang)",
    notes: [2, 2, 3, 4, 3, 2, 1, 0],
  },
  {
    id: "anak_daro",
    title: "Irama Alek Nagari",
    notes: [0, 1, 2, 2, 3, 2, 1, 0],
  },
];

export default function Chapter4ClosingAndParent({
  subPage = 1,
  region = "padang",
  phase = "fase_b",
  earnedStars = {},
  sumbangStars = 0,
  visitedCount = 1,
  evaluationHistory = [],
  latestEvaluation = null,
  onCompleteBab4,
  onGoClosing,
  companion,
  characterSlot = null,
  navProps = {},
  songIdx: controlledSongIdx,
  onSongIdxChange,
  masteredSongs: controlledMasteredSongs,
  onMasterSong,
}) {
  const [activeGong, setActiveGong] = useState(null);
  const [localSongIdx, setLocalSongIdx] = useState(0);
  const [localMasteredSongs, setLocalMasteredSongs] = useState([]);
  const [practiceStep, setPracticeStep] = useState(0);
  const [practiceMode, setPracticeMode] = useState(true);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [demoStep, setDemoStep] = useState(-1);
  const [demoFast, setDemoFast] = useState(false);
  const [activeIndangMove, setActiveIndangMove] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [parentOpen, setParentOpen] = useState(false);
  const audioCtxRef = useRef(null);
  const demoTimersRef = useRef([]);

  const songIdx = controlledSongIdx ?? localSongIdx;
  const setSongIdx = (val) => {
    const next = typeof val === "function" ? val(songIdx) : val;
    if (onSongIdxChange) onSongIdxChange(next);
    else setLocalSongIdx(next);
  };

  const masteredSongs = controlledMasteredSongs ?? localMasteredSongs;

  function clearDemoTimers() {
    demoTimersRef.current.forEach((id) => window.clearTimeout(id));
    demoTimersRef.current = [];
    setIsDemoPlaying(false);
    setDemoStep(-1);
  }

  useEffect(() => {
    return () => {
      demoTimersRef.current.forEach((id) => window.clearTimeout(id));
      demoTimersRef.current = [];
    };
  }, [subPage]);

  const pkbamBab4 = PKBAM_CHAPTERS[3];
  const cityStarTotal = Object.values(earnedStars).filter(Boolean).length;
  const activeSong = TALEMPONG_SONGBOOK[songIdx] || TALEMPONG_SONGBOOK[0];
  const expectedGongIdx = practiceMode
    ? activeSong.notes[practiceStep] ?? -1
    : -1;

  function triggerAcousticGong(freq, idx) {
    setActiveGong(idx);
    window.setTimeout(() => setActiveGong(null), 320);

    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) {
        if (!audioCtxRef.current) audioCtxRef.current = new Ctor();
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") ctx.resume();
        const now = ctx.currentTime;
        [
          [1, 0.34, 1.05],
          [2.0, 0.14, 0.72],
          [2.756, 0.06, 0.45],
        ].forEach(([mult, vol, decay], harmIdx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = harmIdx === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq * mult, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(vol, now + 0.008);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + decay);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + decay + 0.04);
        });
      }
    } catch {
      // Visual-only fallback if Web Audio blocked
    }
  }

  function handleUserTapGong(g) {
    triggerAcousticGong(g.freq, g.idx);

    if (practiceMode) {
      if (g.idx === expectedGongIdx) {
        const nextStep = practiceStep + 1;
        if (nextStep >= activeSong.notes.length) {
          setPracticeStep(0);
          if (onMasterSong) onMasterSong(activeSong.id);
          else {
            setLocalMasteredSongs((prev) =>
              prev.includes(activeSong.id) ? prev : [...prev, activeSong.id]
            );
          }
          onCompleteBab4?.();
          playStarRewardChime(true);
          try {
            confetti({
              particleCount: 28,
              spread: 55,
              origin: { y: 0.72 },
              colors: ["#D49B2A", "#123D36", "#8C221F"],
            });
          } catch {
            // Ignore headless canvas limitations
          }
          companion?.reactToScore({
            score: 100,
            feedback: `Rancak bana! Kamu berhasil memainkan melodi "${activeSong.title}" sampai tuntas!`,
            forceSpeak: companion.autoSpeak,
          });
        } else {
          setPracticeStep(nextStep);
        }
      } else {
        companion?.reactToScore({
          score: 70,
          feedback: `Ketuk gong bernada "${TALEMPONG_GONGS[expectedGongIdx]?.note}" yang berkedip emas ya, Nak!`,
          forceSpeak: false,
        });
      }
    }
  }

  function playSongDemo() {
    if (isDemoPlaying) {
      clearDemoTimers();
      return;
    }

    clearDemoTimers();
    setIsDemoPlaying(true);
    companion?.tellStory({
      title: `Demo: ${activeSong.title}`,
      text: `Dangakan irama "${activeSong.title}", lalu coba ketuk gong yang menyala!`,
      forceSpeak: false,
    });

    const intervalMs = demoFast ? 240 : 380;
    activeSong.notes.forEach((gongIdx, step) => {
      const tid = window.setTimeout(() => {
        setDemoStep(step);
        const g = TALEMPONG_GONGS[gongIdx];
        if (g) triggerAcousticGong(g.freq, g.idx);
        if (step === activeSong.notes.length - 1) {
          const endTid = window.setTimeout(() => clearDemoTimers(), intervalMs + 60);
          demoTimersRef.current.push(endTid);
        }
      }, step * intervalMs);
      demoTimersRef.current.push(tid);
    });
  }

  const rawRows = evaluationHistory.length
    ? evaluationHistory
    : latestEvaluation
      ? [latestEvaluation]
      : [];

  const demoRowsForModal = rawRows.length
    ? rawRows.map((item, idx) => ({
        nama: item.nama_siswa || `Siswa ${idx + 1}`,
        nama_siswa: item.nama_siswa || `Siswa ${idx + 1}`,
        lawan_bicara: item.lawan_bicara || item.xray?.lawan_bicara || "Mamak",
        kalimat: item.input_text || item.xray?.input_raw || "Assalamualaikum Mak.",
        input_text: item.input_text || item.xray?.input_raw || "Assalamualaikum Mak.",
        target_kato: item.nama_kato || "Kato Mandaki",
        nama_kato: item.nama_kato || "Kato Mandaki",
        jenis_pelanggaran: item.jenis_pelanggaran || "sesuai_adab",
        kesantunan: item.kesantunan || "santun",
        skor: item.skor_kesantunan ?? 92,
        skor_kesantunan: item.skor_kesantunan ?? 92,
        predikat: item.predikat_kktp || "SB",
        predikat_kktp: item.predikat_kktp || "SB",
        umpan_balik: item.umpan_balik || "Tutur kata sudah baik.",
        created_at: item.created_at || `ebook-${idx}`,
      }))
    : [
        {
          nama: "Siti",
          nama_siswa: "Siti (Contoh E-Book)",
          lawan_bicara: "Mamak",
          kalimat: "Assalamualaikum Mak, makan lah dulu Mak.",
          input_text: "Assalamualaikum Mak, makan lah dulu Mak.",
          target_kato: "Kato Mandaki",
          nama_kato: "Kato Mandaki",
          jenis_pelanggaran: "sesuai_adab",
          kesantunan: "santun",
          skor: 95,
          skor_kesantunan: 95,
          predikat: "SB",
          predikat_kktp: "SB",
          umpan_balik: "Tutur kata sangat santun menggunakan Kato Mandaki.",
          created_at: "demo-ebook-1",
        },
        {
          nama: "Budi",
          nama_siswa: "Budi (Contoh E-Book)",
          lawan_bicara: "Urang Sumando",
          kalimat: "Maaf Uda Sumando, kok ado wakatu lapang, elok kito basamo-samo.",
          input_text: "Maaf Uda Sumando, kok ado wakatu lapang, elok kito basamo-samo.",
          target_kato: "Kato Malereng",
          nama_kato: "Kato Malereng",
          jenis_pelanggaran: "sesuai_adab",
          kesantunan: "santun",
          skor: 92,
          skor_kesantunan: 92,
          predikat: "SB",
          predikat_kktp: "SB",
          umpan_balik: "Halus berkias sesuai Kato Malereng.",
          created_at: "demo-ebook-2",
        },
      ];

  // =====================================================================
  // SPREAD 8 (Hlm. 16 – 17): TALEMPONG SONGBOOK TRAINER + WATERCOLOR TARI INDANG
  // =====================================================================
  if (subPage === 1) {
    const leftContent = (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold text-[#9E3325]">
              Bab 4 · Bermain Musik Tradisi
            </span>
            <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
              Talempong Pacik &amp; Tari Indang
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setPracticeMode((p) => !p);
                setPracticeStep(0);
              }}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                practiceMode
                  ? "bg-[#9E3325] text-white"
                  : "border border-[#DDD0B6] bg-[#FFFDF8] text-[#3D2E22]"
              }`}
            >
              {practiceMode ? "Mode Panduan" : "Main Bebas"}
            </button>
            <button
              type="button"
              onClick={() => setDemoFast((f) => !f)}
              title="Ubah kecepatan demo lagu"
              className="rounded-lg border border-[#DDD0B6] bg-[#FFFDF8] px-2.5 py-1.5 text-[11px] font-bold text-[#665A4E] hover:border-[#9E3325]"
            >
              {demoFast ? "Cepat" : "Santai"}
            </button>
            <button
              type="button"
              onClick={playSongDemo}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                isDemoPlaying
                  ? "bg-[#6E2117] text-white"
                  : "bg-[#C98D2B] text-[#2A211B] hover:brightness-105"
              }`}
            >
              {isDemoPlaying ? <Square size={11} /> : <Play size={12} />}
              {isDemoPlaying ? "Henti" : "Dengar Demo"}
            </button>
          </div>
        </div>

        {/* Playable Song Selector + Live Solfege Note Strip */}
        <div className="space-y-2 rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-2.5">
          <div className="flex flex-wrap gap-1">
            {TALEMPONG_SONGBOOK.map((s, idx) => {
              const songDone = masteredSongs.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    clearDemoTimers();
                    setSongIdx(idx);
                    setPracticeStep(0);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    idx === songIdx
                      ? "bg-[#9E3325] text-white"
                      : songDone
                        ? "border border-[#BFD8C8] bg-[#EFF7F2] text-[#236B48]"
                        : "bg-[#FAF4E6] text-[#3D2E22] hover:border-[#9E3325]"
                  }`}
                >
                  {songDone ? <CheckCircle2 size={10} /> : <Music size={10} />}
                  {s.title.split(" (")[0]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1 border-t border-[#EFE7D4] pt-1.5" aria-label="Notasi nada talempong">
            <span className="text-[11px] font-bold text-[#665A4E] mr-1">Nada:</span>
            {activeSong.notes.map((gongIdx, step) => {
              const gongNote = TALEMPONG_GONGS[gongIdx]?.note || "Do";
              const isPlayingNote = demoStep === step;
              const isDoneNote = practiceMode && step < practiceStep;
              const isTargetNote = practiceMode && !isDemoPlaying && step === practiceStep;
              return (
                <span
                  key={`${gongIdx}-${step}`}
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold transition-all ${
                    isPlayingNote
                      ? "scale-110 bg-[#9E3325] text-white"
                      : isDoneNote
                        ? "bg-[#EFF7F2] text-[#236B48] border border-[#BFD8C8]"
                        : isTargetNote
                          ? "bg-[#FCE79C] text-[#2A211B] ring-1 ring-[#C98D2B]"
                          : "bg-[#FAF4E6] text-[#665A4E]"
                  }`}
                >
                  {gongNote}
                </span>
              );
            })}
          </div>
        </div>

        {/* Gleaming Bronze Talempong Rack */}
        <div className="rounded-xl border border-[#8E6234] bg-gradient-to-b from-[#613B22] to-[#4A2B17] px-4 pt-5 pb-8 shadow-inner flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          {TALEMPONG_GONGS.map((g) => {
            const isTarget = practiceMode && expectedGongIdx === g.idx;
            return (
              <motion.button
                key={g.note}
                type="button"
                data-angku-kind="music"
                data-angku-title={`Gong Talempong nada ${g.note}`}
                whileHover={{ scale: 1.07, y: -2 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => handleUserTapGong(g)}
                className={`talempong-gong relative flex h-15 w-15 sm:h-17 sm:w-17 items-center justify-center rounded-full border-2 transition-shadow ${
                  activeGong === g.idx
                    ? "is-active scale-105 border-white"
                    : isTarget
                      ? "anim-beacon border-[#FFF4C2] ring-4 ring-[#FCE79C]/80"
                      : "border-[#FCE8AE]"
                }`}
              >
                {activeGong === g.idx && (
                  <span
                    aria-hidden="true"
                    className="talempong-ripple-ring pointer-events-none absolute inset-0 rounded-full border-2 border-[#FFF3C4]"
                  />
                )}
                <span className="h-6 w-6 rounded-full border border-[#8A5A10] bg-gradient-to-br from-[#FFF6CC] via-[#E1AD3B] to-[#9E6B13]" />
                <span className="absolute -bottom-5 rounded-full bg-[#3A1E0F]/85 px-2 py-0.5 text-[10px] font-bold text-[#FCE8AE] whitespace-nowrap">
                  {g.note} {isTarget ? "★" : ""}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Tari Indang Surau Interactive 3-Step Rhythm */}
        <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] overflow-hidden">
          <div className="relative bg-[#FAF4E6]">
            <img
              src="/assets/ebook/tari-indang-art.webp"
              alt="Anak-anak menari Tari Indang serentak di surau Minangkabau"
              className="h-28 sm:h-32 w-full object-cover"
            />
            <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-[#2A211B]/85 px-2.5 py-0.5 text-[11px] font-bold text-[#FCE79C]">
              Tari Indang · {INDANG_MOVES[activeIndangMove].label}
            </div>
          </div>
          <div className="px-3 py-2.5 space-y-1.5 border-t border-[#EFE7D4]">
            <div className="flex flex-wrap gap-1.5">
              {INDANG_MOVES.map((mv, idx) => (
                <button
                  key={mv.id}
                  type="button"
                  data-angku-kind="music"
                  data-angku-title={`Tari Indang · ${mv.label}`}
                  onClick={() => {
                    setActiveIndangMove(idx);
                    companion?.explainElement({
                      title: `Tari Indang · ${mv.label}`,
                      explanation: mv.speech,
                      forceSpeak: true,
                    });
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    activeIndangMove === idx
                      ? "bg-[#9E3325] text-white"
                      : "border border-[#DDD0B6] bg-[#FAF4E6] text-[#3D2E22] hover:border-[#9E3325]"
                  }`}
                >
                  {mv.label}
                </button>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-[#5B4D40]">
              {INDANG_MOVES[activeIndangMove].speech}
            </p>
          </div>
        </div>
      </div>
    );

    const rightContent = (
      <div className="space-y-2.5">
        <div>
          <span className="text-xs font-extrabold text-[#9E3325]">
            Seni &amp; Permainan Daerah
          </span>
          <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
            Lagu, Permainan &amp; Tari Nagari
          </h3>
        </div>

        <div className="space-y-2">
          {pkbamBab4.materi_pkbam.map((item) => (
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
              className="w-full cursor-pointer rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3 text-left space-y-0.5 hover:border-[#9E3325] transition"
            >
              <div className="text-xs font-bold text-[#9E3325]">
                {item.judul}
              </div>
              <p className="text-xs leading-relaxed text-[#5B4D40]">{item.teks_indonesia}</p>
            </button>
          ))}
        </div>
      </div>
    );

    return (
      <BookSpreadLayout
        {...navProps}
        leftPageLabel="Hlm. 16"
        rightPageLabel="Hlm. 17"
        leftContent={leftContent}
        rightContent={rightContent}
        characterSlot={characterSlot}
      />
    );
  }

  // =====================================================================
  // SPREAD 9 (Hlm. 18 – 19): ACHIEVEMENT BADGES, ORANG TUA & RAPOR GURU
  // =====================================================================
  const badges = [
    {
      name: "Penjelajah Peta",
      ok: cityStarTotal > 0,
      tip: "Raih minimal 1 Bintang Daerah pada Peta 4 Kota di Bab 1.",
    },
    {
      name: "Penutur Santun",
      ok: evaluationHistory.length > 0,
      tip: "Uji minimal 1 ucapanmu di Lab Tutur AI PARESO pada Bab 2.",
    },
    {
      name: "Bintang Kurenah",
      ok: sumbangStars > 0,
      tip: "Jawab benar studi kasus Kuis Sumbang Duo Baleh di Bab 3.",
    },
    {
      name: "Seniman Surau",
      ok: masteredSongs.length > 0,
      tip: "Mainkan melodi Talempong Pacik sampai tuntas di Mode Panduan.",
    },
  ];

  const leftContent = (
    <div className="space-y-3.5">
      <div>
        <span className="text-xs font-extrabold text-[#9E3325]">
          Bab 4 · Pencapaian Belajarku
        </span>
        <h2 className="font-editorial text-lg sm:text-xl font-bold text-[#2A211B]">
          Bintang &amp; Lencana Budaya
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-2.5">
          <div className="text-[11px] text-[#665A4E]">Halaman Dibuka</div>
          <div className="mt-0.5 text-lg font-extrabold text-[#2A211B]">{visitedCount}</div>
        </div>
        <div className="rounded-xl border border-[#E5D3AE] bg-[#FAF4E6] p-2.5">
          <div className="text-[11px] text-[#9E6C18]">Bintang Kota</div>
          <div className="mt-0.5 flex items-center gap-1 text-lg font-extrabold text-[#2A211B]">
            <Star size={14} fill="#C98D2B" stroke="#9E6C18" /> {cityStarTotal}/4
          </div>
        </div>
        <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-2.5">
          <div className="text-[11px] text-[#665A4E]">Kuis Benar</div>
          <div className="mt-0.5 text-lg font-extrabold text-[#2A211B]">{sumbangStars}</div>
        </div>
      </div>

      {/* Interactive Cultural Achievement Badges */}
      <div className="grid grid-cols-2 gap-2">
        {badges.map((b) => (
          <button
            key={b.name}
            type="button"
            onClick={() =>
              companion?.reactToScore({
                score: b.ok ? 98 : 72,
                feedback: b.ok
                  ? `Salamaik! Lencana "${b.name}" sudah berhasil kamu raih!`
                  : `Cara membuka "${b.name}": ${b.tip}`,
                forceSpeak: true,
              })
            }
            className={`rounded-xl border p-2.5 flex items-center gap-2 text-left text-xs font-bold transition ${
              b.ok
                ? "border-[#C98D2B]/70 bg-[#FAF4E6] text-[#2A211B] hover:border-[#236B48]"
                : "border-[#E3DAC5] bg-[#FFFDF8]/70 text-[#8B8376] hover:border-[#9E3325]"
            }`}
          >
            <Sparkles size={14} className={`shrink-0 ${b.ok ? "text-[#C98D2B]" : "text-[#C5BBA6]"}`} />
            <span>{b.name}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3.5 space-y-1">
        <div className="text-xs font-extrabold text-[#2A211B]">
          Catatan Ucapan Terakhirmu
        </div>
        <p className="text-xs leading-relaxed text-[#5B4D40]">
          {demoRowsForModal[0]?.input_text
            ? `"${demoRowsForModal[0].input_text}" — Skor ${demoRowsForModal[0].skor}/100`
            : "Belum ada kalimat yang diuji di Bab 2."}
        </p>
      </div>
    </div>
  );

  const rightContent = (
    <div className="space-y-3">
      <div>
        <span className="text-xs font-extrabold text-[#9E3325]">
          Untuk Orang Tua
        </span>
        <h3 className="font-editorial text-lg font-bold text-[#2A211B]">
          Kartu Obrolan Rumah &amp; Rapor
        </h3>
      </div>

      <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-3.5 space-y-2.5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              onCompleteBab4?.();
              setParentOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C98D2B] bg-[#FAF4E6] px-3 py-2 text-xs font-bold text-[#9E6C18] hover:bg-[#F3E6CA]"
          >
            <MessageCircle size={14} /> Kartu Obrolan Kampuang
          </button>

          <button
            type="button"
            onClick={() => {
              onCompleteBab4?.();
              setReportOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD0B6] bg-[#FAF4E6] px-3 py-2 text-xs font-bold text-[#3D2E22] hover:border-[#9E3325]"
          >
            <FileText size={14} /> Rapor Belajar (PDF)
          </button>
        </div>

        <div className="flex justify-end border-t border-[#EFE7D4] pt-2">
          <button
            type="button"
            onClick={() => {
              onCompleteBab4?.();
              onGoClosing?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#9E3325] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#7D261A]"
          >
            <Award size={14} /> Halaman Penutup &amp; Sertifikat →
          </button>
        </div>
      </div>

      <KktpReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        region={region}
        phase={phase}
        results={demoRowsForModal}
      />

      <ObrolanKampuangCard
        open={parentOpen}
        onClose={() => setParentOpen(false)}
        region={region}
        phase={phase}
        results={demoRowsForModal}
      />
    </div>
  );

  return (
    <BookSpreadLayout
      {...navProps}
      leftPageLabel="Hlm. 18"
      rightPageLabel="Hlm. 19"
      leftContent={leftContent}
      rightContent={rightContent}
      characterSlot={characterSlot}
    />
  );
}

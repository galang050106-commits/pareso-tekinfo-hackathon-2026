import { useState } from "react";
import {
  CheckCircle2,
  Compass,
  Landmark,
  MapPin,
  Music,
  Shield,
  Star,
  Utensils,
  Volume2,
} from "lucide-react";
import { MINANG_MAP_REGIONS } from "../data/ebookRegionsData";

const DETAIL_TABS = [
  { id: "ringkas", label: "Sejarah & Adat", Icon: Landmark },
  { id: "tradisi", label: "Tradisi & Senjata", Icon: Shield },
  { id: "kuliner", label: "Kuliner & Lagu", Icon: Utensils },
  { id: "bangunan", label: "Bangunan & Kuis", Icon: Star },
];

export default function MinangInteractiveMap({
  selectedRegionId = "bukittinggi",
  onSelectRegion,
  earnedStars = {},
  onEarnStar,
  companion,
}) {
  const [activeTab, setActiveTab] = useState("ringkas");
  const [quizAnswer, setQuizAnswer] = useState("");
  const [quizChecked, setQuizChecked] = useState(false);

  const activeRegion =
    MINANG_MAP_REGIONS.find((r) => r.id === selectedRegionId) ||
    MINANG_MAP_REGIONS[2];

  const hasEarnedStar = Boolean(earnedStars[`map_${activeRegion.id}`]);

  function handleRegionClick(region) {
    setQuizAnswer("");
    setQuizChecked(false);
    setActiveTab("ringkas");
    onSelectRegion?.(region.id);
    companion?.announce({
      text: region.storytelling_angku,
      state: "speaking",
      returnState: "happy",
      forceSpeak: false,
      note: `Menjelajahi ${region.nama}`,
      actions: [
        { label: `Kuis ${region.nama}`, action: { kind: "focus_quiz" } },
        { label: "Pindah ke Bab 2", action: { kind: "chapter", chapterId: "bab_2", pageIndex: 0 } },
      ],
    });
  }

  function handleCheckQuiz(choice) {
    setQuizAnswer(choice);
    setQuizChecked(true);
    const correct = choice === activeRegion.mini_quiz.jawaban_benar;
    if (correct) {
      onEarnStar?.(`map_${activeRegion.id}`);
      companion?.announce({
        text: activeRegion.mini_quiz.penjelasan_angku,
        state: "celebrating",
        returnState: "happy",
        note: `Bintang Daerah ${activeRegion.nama} diraih!`,
      });
    } else {
      companion?.announce({
        text: `Hampir tepat, Nak! Baca lagi petunjuk bangunan ikonik ${activeRegion.nama} lalu coba pilih sekali lagi ya.`,
        state: "confused",
        returnState: "idle",
      });
    }
  }

  return (
    <div className="map-explorer-wrap">
      <div className="map-header-row">
        <div>
          <h3 className="book-section-title">
            <Compass size={20} aria-hidden="true" />
            Peta Dinamis Ranah Minang (4 Daerah Terkenal)
          </h3>
          <p className="book-section-sub">
            Klik kota di peta untuk mendengar cerita Angku dan kumpulkan 4 Bintang Daerah.
          </p>
        </div>
        <div className="star-counter-pill" aria-label="Bintang daerah terkumpul">
          <Star size={16} fill="#C59B27" color="#C59B27" />
          <span>
            {MINANG_MAP_REGIONS.filter((r) => earnedStars[`map_${r.id}`]).length} /{" "}
            {MINANG_MAP_REGIONS.length} Bintang
          </span>
        </div>
      </div>

      {/* Illustrated SVG Map of West Sumatra */}
      <div className="minang-svg-map-box">
        <svg
          viewBox="0 0 600 320"
          className="minang-svg-map"
          role="img"
          aria-label="Peta interaktif 4 daerah Sumatera Barat: Padang, Pariaman, Bukittinggi, dan Payakumbuh"
        >
          <defs>
            <linearGradient id="ocean-west" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CBE4EE" />
              <stop offset="100%" stopColor="#A9D2E2" />
            </linearGradient>
            <linearGradient id="land-minang" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EFE3C8" />
              <stop offset="65%" stopColor="#E4D6B4" />
              <stop offset="100%" stopColor="#D7C79E" />
            </linearGradient>
          </defs>

          {/* Sea / Samudra Hindia */}
          <rect x="0" y="0" width="600" height="320" rx="16" fill="url(#ocean-west)" />
          <text x="34" y="294" fill="#3B6978" fontSize="12" fontWeight="700">
            Samudra Hindia (Wilayah Rantau Pasisia)
          </text>

          {/* Stylized West Sumatra Landmass */}
          <path
            d="M 85,20 C 190,15 360,24 510,45 C 555,95 570,185 525,265 C 440,295 310,305 220,285 C 165,245 125,195 95,140 C 78,95 75,55 85,20 Z"
            fill="url(#land-minang)"
            stroke="#9B855B"
            strokeWidth="2.5"
          />

          {/* Bukit Barisan Mountain Ridge Decorative Geometry */}
          <path
            d="M 225,75 L 255,48 L 285,78 L 320,44 L 355,80"
            fill="none"
            stroke="#8B6F47"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.55"
          />
          <text x="235" y="96" fill="#6F5635" fontSize="11" fontWeight="700" opacity="0.8">
            Pegunungan Bukit Barisan (Darek)
          </text>

          {/* Lake Singkarak / Danau Maninjau stylistic accent */}
          <ellipse cx="290" cy="172" rx="22" ry="11" fill="#9BC8D9" stroke="#6E9BAE" strokeWidth="1.5" />

          {/* Connecting cultural route lines */}
          <path
            d="M 120,128 Q 190,115 288,108 T 444,122"
            fill="none"
            stroke="#7A1C1C"
            strokeWidth="2"
            strokeDasharray="6 5"
            opacity="0.5"
          />
          <path
            d="M 120,128 Q 130,175 144,212 Q 220,175 288,108"
            fill="none"
            stroke="#7A1C1C"
            strokeWidth="2"
            strokeDasharray="6 5"
            opacity="0.5"
          />
        </svg>

        {/* Interactive HTML Pin Buttons layered cleanly at percentage coordinates */}
        {MINANG_MAP_REGIONS.map((region) => {
          const isSelected = region.id === activeRegion.id;
          const isStarred = Boolean(earnedStars[`map_${region.id}`]);
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => handleRegionClick(region)}
              className={`map-pin-btn ${isSelected ? "is-selected" : ""}`}
              style={{
                left: `${region.koordinat.x}%`,
                top: `${region.koordinat.y}%`,
              }}
              aria-pressed={isSelected}
            >
              <span className="map-pin-dot">
                <MapPin size={16} aria-hidden="true" />
              </span>
              <span className="map-pin-label">
                {region.nama.replace("Kota ", "")}
                {isStarred && <Star size={12} fill="#C59B27" color="#C59B27" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Region Detail Card */}
      <div className="region-detail-panel">
        <div className="region-detail-head">
          <div>
            <span className="region-nickname">{activeRegion.julukan}</span>
            <h4>{activeRegion.nama}</h4>
          </div>
          <button
            type="button"
            className="region-listen-btn"
            onClick={() =>
              companion?.announce({
                text: activeRegion.storytelling_angku,
                state: "speaking",
                returnState: "happy",
                forceSpeak: true,
              })
            }
          >
            <Volume2 size={16} aria-hidden="true" />
            <span>Dengar Cerita</span>
          </button>
        </div>

        <div className="region-tabs" role="tablist" aria-label="Kategori informasi daerah">
          {DETAIL_TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`region-tab-btn ${activeTab === id ? "is-active" : ""}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="region-tab-body" role="tabpanel">
          {activeTab === "ringkas" && (
            <div className="region-grid-2">
              <div className="region-fact-box">
                <strong>Sejarah Singkat</strong>
                <p>{activeRegion.sejarah}</p>
              </div>
              <div className="region-fact-box">
                <strong>Budaya & Adat</strong>
                <p>{activeRegion.budaya}</p>
                <p className="mt-2 text-sm font-semibold text-[#7A1C1C]">
                  Nilai Adat: {activeRegion.adat}
                </p>
              </div>
            </div>
          )}

          {activeTab === "tradisi" && (
            <div className="region-grid-2">
              <div className="region-fact-box">
                <strong>Tradisi Masyarakat</strong>
                <p>{activeRegion.tradisi}</p>
              </div>
              <div className="region-fact-box">
                <strong>Senjata & Pusaka Tradisional</strong>
                <p>{activeRegion.senjata}</p>
              </div>
            </div>
          )}

          {activeTab === "kuliner" && (
            <div className="region-grid-2">
              <div className="region-fact-box">
                <strong>Makanan & Oleh-Oleh Khas</strong>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeRegion.makanan_oleh_oleh.map((food) => (
                    <span key={food} className="food-pill">
                      {food}
                    </span>
                  ))}
                </div>
              </div>
              <div className="region-fact-box">
                <strong>
                  <Music size={15} className="inline mr-1" aria-hidden="true" />
                  Lagu Daerah: {activeRegion.lagu.judul}
                </strong>
                <p className="italic mt-1">“{activeRegion.lagu.lirik_singkat}”</p>
              </div>
            </div>
          )}

          {activeTab === "bangunan" && (
            <div className="space-y-4">
              <div className="region-fact-box">
                <strong>Bangunan & Ikon Terkenal: {activeRegion.bangunan_ikonik.nama}</strong>
                <p>{activeRegion.bangunan_ikonik.deskripsi}</p>
              </div>

              <div className="region-mini-quiz">
                <div className="flex items-center justify-between gap-2">
                  <strong className="flex items-center gap-1.5 text-[#7A1C1C]">
                    Tebak Bintang Daerah
                  </strong>
                  {hasEarnedStar && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D7B51]">
                      <CheckCircle2 size={15} /> Bintang Didapat
                    </span>
                  )}
                </div>
                <p className="mt-1.5 font-semibold text-[#231B15]">
                  {activeRegion.mini_quiz.pertanyaan}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  {activeRegion.mini_quiz.pilihan.map((choice) => {
                    const isPicked = quizAnswer === choice;
                    const isRight = choice === activeRegion.mini_quiz.jawaban_benar;
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() => handleCheckQuiz(choice)}
                        className={`quiz-choice-btn ${
                          quizChecked && isPicked
                            ? isRight
                              ? "is-correct"
                              : "is-wrong"
                            : ""
                        }`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

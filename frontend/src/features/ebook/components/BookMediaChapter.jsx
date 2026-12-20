import { useState } from "react";
import {
  Award,
  BookOpenCheck,
  Monitor,
  Play,
  ShieldCheck,
  Star,
  Volume2,
  WifiOff,
} from "lucide-react";
import { KATO_LIVE_TABLE } from "../data/ebookRegionsData";

/**
 * Interactive Kato Nan Ampek Live Table for Bab 2.
 * Clicking any row triggers Angku Pareso 2.5D voice explanation.
 */
export function KatoLiveTablePanel({ companion }) {
  const [activeRowId, setActiveRowId] = useState(KATO_LIVE_TABLE[0].id);

  function handleSelectRow(row) {
    setActiveRowId(row.id);
    companion?.announce({
      text: `${row.nama} dipakai kepada ${row.untuk_siapa}. Contohnya: "${row.contoh_minang}"`,
      audioKey: row.audio_key,
      state: "speaking",
      returnState: "happy",
      forceSpeak: true,
      note: `Tabel Hidup · ${row.nama}`,
    });
  }

  return (
    <div className="live-table-card">
      <div className="live-table-head">
        <div>
          <h3 className="book-section-title">Tabel Hidup Kato Nan Ampek</h3>
          <p className="book-section-sub">
            Klik salah satu baris tingkatan tutur untuk mendengar contoh suara dari Angku Pareso.
          </p>
        </div>
      </div>

      <div className="kato-table-scroll">
        <table className="kato-live-table">
          <thead>
            <tr>
              <th>Tingkatan</th>
              <th>Untuk Siapa</th>
              <th>Contoh Kalimat Santun</th>
              <th>Suara</th>
            </tr>
          </thead>
          <tbody>
            {KATO_LIVE_TABLE.map((row) => {
              const isSelected = row.id === activeRowId;
              return (
                <tr
                  key={row.id}
                  onClick={() => handleSelectRow(row)}
                  className={isSelected ? "is-selected" : ""}
                >
                  <td>
                    <strong>{row.nama}</strong>
                  </td>
                  <td>{row.untuk_siapa}</td>
                  <td>
                    <span className="block font-semibold text-[#231B15]">
                      “{row.contoh_minang}”
                    </span>
                    <small className="text-[#66584B]">{row.contoh_indonesia}</small>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="table-speak-btn"
                      aria-label={`Dengarkan ${row.nama}`}
                    >
                      <Volume2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/**
 * Bab 4 Page 3 interactive Tari Indang media player with safe YouTube embed
 * and instant Offline Illustrated Steps fallback.
 */
export function TariIndangMediaPanel({ page, offlineMode = false, companion }) {
  const [mediaMode, setMediaMode] = useState(offlineMode ? "offline" : "video");
  const [activeMove, setActiveMove] = useState(0);
  const moves = page?.gerakan_ringkas_offline || [];

  function handleSelectMove(idx) {
    setActiveMove(idx);
    const moveText = moves[idx] || "";
    companion?.announce({
      text: `Gerakan ke-${idx + 1} Tari Indang: ${moveText}`,
      state: "celebrating",
      returnState: "happy",
      forceSpeak: false,
      note: `Tari Indang · Langkah ${idx + 1}`,
    });
  }

  return (
    <div className="media-chapter-box">
      <div className="media-mode-switch">
        <div>
          <h3 className="book-section-title">Teater Mini Tari Indang (Dindin Badindin)</h3>
          <p className="book-section-sub">
            Tonton video tari atau pakai Panduan Gerakan Interaktif saat offline.
          </p>
        </div>
        <div className="media-toggle-group" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === "video"}
            className={`media-tab-btn ${mediaMode === "video" ? "is-active" : ""}`}
            onClick={() => setMediaMode("video")}
          >
            <Play size={14} aria-hidden="true" />
            <span>Video YouTube</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mediaMode === "offline"}
            className={`media-tab-btn ${mediaMode === "offline" ? "is-active" : ""}`}
            onClick={() => setMediaMode("offline")}
          >
            <BookOpenCheck size={14} aria-hidden="true" />
            <span>Panduan Offline</span>
          </button>
        </div>
      </div>

      {mediaMode === "video" && !offlineMode ? (
        <div className="video-frame-shell">
          <iframe
            className="video-iframe"
            src="https://www.youtube-nocookie.com/embed/5U28dV8g0-o?rel=0"
            title="Tari Indang / Dindin Badindin Minangkabau untuk Anak SD"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          <p className="video-caption">
            Tips: Jika internet lambat di ruang kelas, klik tombol <strong>Panduan Offline</strong> di atas agar tetap lancar!
          </p>
        </div>
      ) : (
        <div className="offline-dance-stage">
          {offlineMode && (
            <p className="offline-notice-pill">
              <WifiOff size={14} aria-hidden="true" />
              Mode Offline aktif — menampilkan Panduan Gerakan Tari Indang bebas internet
            </p>
          )}
          <div className="dance-steps-grid">
            {moves.map((step, idx) => (
              <button
                key={step}
                type="button"
                onClick={() => handleSelectMove(idx)}
                className={`dance-step-card ${activeMove === idx ? "is-active" : ""}`}
              >
                <span className="dance-step-num">Gerak {idx + 1}</span>
                <p>{step}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Closing Page & Parent/Teacher Progress Summary.
 */
export function ClosingParentHub({
  earnedStars = {},
  visitedPagesCount = 1,
  totalPagesCount = 14,
  latestEvaluation = null,
  onOpenTeacherMode,
  onOpenXRay,
  onRestartBook,
}) {
  const starCount = Object.values(earnedStars).filter(Boolean).length;

  return (
    <section className="closing-hub">
      <div className="closing-banner">
        <span className="closing-crest">
          <Award size={28} aria-hidden="true" />
        </span>
        <div>
          <h2>Salamaik! Buku Blueprint PARESO Selesai Dijelajahi</h2>
          <p>
            Halaman ini memudahkan Orang Tua di rumah dan Ibu/Bapak Guru melihat jejak belajar anak.
          </p>
        </div>
      </div>

      <div className="closing-stats-grid">
        <div className="closing-stat-box">
          <Star size={20} fill="#C59B27" color="#C59B27" />
          <strong>{starCount} Bintang Daerah</strong>
          <span>Diperoleh dari Peta & Kuis Interaktif</span>
        </div>
        <div className="closing-stat-box">
          <BookOpenCheck size={20} color="#1D7B51" />
          <strong>
            {visitedPagesCount} / {totalPagesCount} Halaman
          </strong>
          <span>Jejak bacaan anak sesi ini</span>
        </div>
        <div className="closing-stat-box">
          <Award size={20} color="#7A1C1C" />
          <strong>
            {latestEvaluation
              ? `Skor Tutur ${latestEvaluation.skor ?? latestEvaluation.score ?? "-"}`
              : "Siap Uji Tutur"}
          </strong>
          <span>
            {latestEvaluation?.kato_terdeteksi || "Coba Lab Tutur AI di Bab 2"}
          </span>
        </div>
      </div>

      <div className="closing-actions-box">
        <p className="font-semibold text-[#231B15]">
          Langkah Lanjutan untuk Orang Tua & Guru:
        </p>
        <div className="closing-btn-row">
          <button
            type="button"
            className="closing-primary-btn"
            onClick={onOpenTeacherMode}
          >
            <Monitor size={17} aria-hidden="true" />
            <span>Buka Proyektor Guru & Rapor KKTP PDF</span>
          </button>
          <button
            type="button"
            className="closing-secondary-btn"
            onClick={onOpenXRay}
          >
            <ShieldCheck size={17} aria-hidden="true" />
            <span>Periksa X-Ray AI</span>
          </button>
          <button
            type="button"
            className="closing-secondary-btn"
            onClick={onRestartBook}
          >
            <span>Kembali ke Sampul Buku</span>
          </button>
        </div>
      </div>
    </section>
  );
}

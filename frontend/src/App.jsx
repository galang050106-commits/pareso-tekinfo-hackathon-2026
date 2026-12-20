import { useEffect, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { PHASES, REGIONS } from "./shared/contracts";
import { apiClient } from "./shared/apiClient";
import TeacherProjectorView from "./features/guru/TeacherProjectorView";
import XRayInspectorPanel from "./features/xray/XRayInspectorPanel";
import BenchmarkModal from "./features/guru/BenchmarkModal";
import InteractiveBookReader from "./features/ebook/InteractiveBookReader";
import "./dashboard.css";

function App() {
  const [region, setRegion] = useState("padang");
  const [phase, setPhase] = useState("fase_b");
  const [offlineMode, setOfflineMode] = useState(false);
  const [activeMode, setActiveMode] = useState("ebook");
  const [xrayOpen, setXrayOpen] = useState(false);
  const [benchmarkOpen, setBenchmarkOpen] = useState(false);
  const [latestEvaluation, setLatestEvaluation] = useState(null);
  const [resetToken, setResetToken] = useState(0);
  const [health, setHealth] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const refreshHealth = () => {
      apiClient.getHealth().then((result) => {
        if (active) setHealth(result);
      });
    };
    refreshHealth();
    const interval = window.setInterval(refreshHealth, 20000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function handleReset() {
    const result = await apiClient.resetSession();
    setLatestEvaluation(null);
    setXrayOpen(false);
    setResetToken((value) => value + 1);
    setNotice(
      result.is_mock
        ? "Data lokal dibersihkan. Backend belum terhubung, sesi server tidak diubah."
        : "Sesi demo berhasil direset."
    );
  }

  function handleEvaluationResult(result) {
    setLatestEvaluation(result);
  }

  const sourceIsMock = offlineMode || health?.is_mock === true;
  const sourceLabel = offlineMode
    ? "OFFLINE"
    : health
      ? sourceIsMock
        ? "MOCK DEV"
        : "LIVE API"
      : "MENGHUBUNGKAN";
  const regionInfo = REGIONS.find((item) => item.value === region);
  const phaseInfo = PHASES.find((item) => item.value === phase);

  if (activeMode === "ebook") {
    return (
      <>
        <InteractiveBookReader
          key={resetToken}
          region={region}
          onRegionChange={setRegion}
          phase={phase}
          onPhaseChange={setPhase}
          offlineMode={offlineMode}
          sourceLabel={sourceLabel}
          latestEvaluation={latestEvaluation}
          onEvaluationResult={handleEvaluationResult}
          onOpenTeacherMode={() => setActiveMode("guru")}
          onOpenXRay={() => setXrayOpen(true)}
          onOpenBenchmark={() => setBenchmarkOpen(true)}
          onResetSession={handleReset}
        />
        <XRayInspectorPanel
          isOpen={xrayOpen}
          onClose={() => setXrayOpen(false)}
          result={latestEvaluation}
          offlineMode={offlineMode}
          onOfflineModeChange={setOfflineMode}
        />
        <BenchmarkModal open={benchmarkOpen} onClose={() => setBenchmarkOpen(false)} />
        {notice && (
          <div className="toast" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} aria-label="Tutup notifikasi">
              <X size={16} />
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {activeMode === "ebook" ? (
        <InteractiveBookReader
          region={region}
          onRegionChange={setRegion}
          phase={phase}
          onPhaseChange={setPhase}
          offlineMode={offlineMode}
          health={health}
          latestEvaluation={latestEvaluation}
          onEvaluationResult={handleEvaluationResult}
          onOpenProjector={() => setActiveMode("guru")}
          onOpenXray={() => setXrayOpen(true)}
          onOpenBenchmark={() => setBenchmarkOpen(true)}
        />
      ) : (
        <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#main" aria-label="PARESO beranda">
          <span className="brand-mark" aria-hidden="true">
            P
          </span>
          <span className="brand-copy">
            <strong>PARESO</strong>
            <small>Raso untuk membimbing, Pareso untuk memeriksa.</small>
          </span>
        </a>

        <div className="topbar-context" aria-label="Konteks pembelajaran">
          <label className="select-control">
            <span>Profil daerah</span>
            <span className="select-wrap">
              <select value={region} onChange={(event) => setRegion(event.target.value)}>
                {REGIONS.map((item) => (
                  <option value={item.value} key={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </span>
          </label>
          <label className="select-control phase-select">
            <span>Fase</span>
            <span className="select-wrap">
              <select value={phase} onChange={(event) => setPhase(event.target.value)}>
                {PHASES.map((item) => (
                  <option value={item.value} key={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden="true" />
            </span>
          </label>
        </div>

        <div className="topbar-actions">
          <button
            className="icon-button"
            type="button"
            onClick={() => setActiveMode("ebook")}
          >
            <BookOpen size={16} />
            <span>Kembali ke E-Book</span>
          </button>
          <span className={`connection-badge ${sourceIsMock ? "is-mock" : health ? "is-live" : "is-loading"}`}>
            {sourceIsMock ? <WifiOff size={15} /> : <Wifi size={15} />}
            {sourceLabel}
          </span>
          <button
            className="icon-button reset-button"
            type="button"
            aria-label="Reset sesi"
            onClick={handleReset}
          >
            <RotateCcw size={17} />
            <span>Reset sesi</span>
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar" aria-label="Navigasi PARESO">
          <div className="sidebar-label">RUANG BELAJAR</div>
          <button
            type="button"
            className="nav-item"
            onClick={() => setActiveMode("ebook")}
          >
            <BookOpen size={18} />
            <span>
              <strong>E-Book AI</strong>
              <small>Kembali ke mode buku</small>
            </span>
          </button>
          <button
            type="button"
            className={`nav-item ${activeMode === "ebook" ? "is-active" : ""}`}
            onClick={() => setActiveMode("ebook")}
          >
            <Sparkles size={18} />
            <span>
              <strong>E-Book AI Siswa</strong>
              <small>Buku &amp; Angku 2.5D</small>
            </span>
          </button>

          <div className="sidebar-divider" />
          <div className="sidebar-label">TRANSPARANSI AI</div>
          <button
            type="button"
            className={`nav-item ${xrayOpen ? "is-open" : ""}`}
            onClick={() => setXrayOpen(true)}
          >
            <ShieldCheck size={18} />
            <span>
              <strong>X-Ray AI</strong>
              <small>{latestEvaluation ? "Lihat bukti evaluasi" : "Inspector model"}</small>
            </span>
            {latestEvaluation && <span className="live-dot" aria-label="Ada hasil terbaru" />}
          </button>
          <button type="button" className="nav-item" onClick={() => setBenchmarkOpen(true)}>
            <CircleHelp size={18} />
            <span>
              <strong>Benchmark</strong>
              <small>Metrik dan pengujian</small>
            </span>
          </button>

          <div className="sidebar-spacer" />
          <div className="culture-card">
            <span className="culture-icon">
              <Sparkles size={16} />
            </span>
            <strong>Raso jo Pareso</strong>
            <p>Gunakan empati dan pertimbangan sebelum bertutur.</p>
          </div>
          <div className="sidebar-footer">PARESO v2.0 · Tekinfo Hackathon 2026</div>
        </aside>

        <main className="main-content" id="main">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                {activeMode === "guru" ? "ASISTEN GURU" : "RUANG BELAJAR SISWA"}
              </div>
              <h1>{activeMode === "guru" ? "Ruang Proyektor" : "Belajar bersama Angku"}</h1>
              <p>
                {activeMode === "guru"
                  ? `Pembelajaran ${regionInfo?.label ?? "Sumatera Barat"} · ${phaseInfo?.label ?? "Fase A"}`
                  : "Kenali adab tutur Minangkabau melalui latihan dan cerita."}
              </p>
            </div>
            <button type="button" className="xray-quick-button" onClick={() => setXrayOpen(true)}>
              <ShieldCheck size={17} />
              <span>X-Ray AI</span>
              {latestEvaluation && <span className="quick-dot" />}
            </button>
          </div>

          <TeacherProjectorView
              key={resetToken}
              region={region}
              phase={phase}
              offlineMode={offlineMode}
              onPhaseChange={setPhase}
              onEvaluationResult={handleEvaluationResult}
              onOpenBenchmark={() => setBenchmarkOpen(true)}
            />

          <footer className="main-footer">
            <span>
              <ShieldCheck size={14} /> Materi berlandaskan Kato Nan Ampek dan Sumbang Duo Baleh
            </span>
            <span>{health?.db_backend ? `Penyimpanan: ${health.db_backend}` : "Menyiapkan koneksi..."}</span>
          </footer>
        </main>
      </div>
      </div>
      )}

      <XRayInspectorPanel
        isOpen={xrayOpen}
        onClose={() => setXrayOpen(false)}
        result={latestEvaluation}
        offlineMode={offlineMode}
        onOfflineModeChange={setOfflineMode}
      />
      <BenchmarkModal open={benchmarkOpen} onClose={() => setBenchmarkOpen(false)} />
      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Tutup notifikasi">
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}

export default App;

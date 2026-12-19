import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  FileText,
  Lightbulb,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  WifiOff,
} from "lucide-react";
import { DEMO_SAMPLES, LAWAN_BICARA_LIST, PHASES, REGIONS, scoreToKktp } from "../../shared/contracts";
import { apiClient } from "../../shared/apiClient";
import KktpReportModal from "./KktpReportModal";
import ObrolanKampuangCard from "./ObrolanKampuangCard";

function scoreTone(score) {
  if (score === null || score === undefined || !Number.isFinite(Number(score))) {
    return "score-neutral";
  }
  const numericScore = Number(score);
  if (numericScore >= 85) return "score-good";
  if (numericScore >= 70) return "score-medium";
  if (numericScore >= 50) return "score-low";
  return "score-alert";
}

function gradeClass(grade) {
  return `grade-${String(grade || "na").toLowerCase().replace(/[^a-z0-9]/g, "")}`;
}

function TeacherProjectorView({
  region,
  phase,
  offlineMode,
  onPhaseChange,
  onEvaluationResult,
  onOpenBenchmark,
}) {
  const [curriculum, setCurriculum] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [partner, setPartner] = useState("Mamak");
  const [utterance, setUtterance] = useState("");
  const [evaluations, setEvaluations] = useState([]);
  const [latestResult, setLatestResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [parentCardOpen, setParentCardOpen] = useState(false);
  const evaluationId = useRef(0);

  useEffect(() => {
    let active = true;
    apiClient.getCurriculum(region, phase).then((response) => {
      if (active) setCurriculum(response);
    });
    return () => {
      active = false;
    };
  }, [region, phase]);

  const averageScore = useMemo(() => {
    const scored = evaluations.filter(
      (item) =>
        item.skor_kesantunan !== null &&
        item.skor_kesantunan !== undefined &&
        Number.isFinite(Number(item.skor_kesantunan))
    );
    if (!scored.length) return null;
    return Math.round(
      scored.reduce((total, item) => total + Number(item.skor_kesantunan), 0) /
        scored.length
    );
  }, [evaluations]);

  const gradeCounts = useMemo(
    () =>
      evaluations.reduce(
        (counts, item) => {
          counts[item.predikat_kktp] = (counts[item.predikat_kktp] || 0) + 1;
          return counts;
        },
        { SB: 0, BSH: 0, MB: 0, BB: 0 }
      ),
    [evaluations]
  );

  function chooseSample(sample) {
    setStudentName(studentName || "Budi");
    setPartner(sample.lawan_bicara);
    setUtterance(sample.input_text);
    if (sample.fase !== phase) onPhaseChange(sample.fase);
    setError("");
  }

  async function evaluate(event) {
    event.preventDefault();
    const text = utterance.trim();
    if (!text) {
      setError("Tulis kalimat siswa atau pilih salah satu sampel demo.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const result = await apiClient.evaluateUtterance({
        input_text: text,
        lawan_bicara: partner,
        fase: phase,
        region,
        offline_mode: offlineMode,
        use_cloud: !offlineMode,
        nama_siswa: studentName.trim() || `Siswa ${evaluations.length + 1}`,
        mode_pengguna: "guru",
      });
      const predikat =
        result.perlu_klarifikasi
          ? "Klarifikasi"
          : result.predikat_kktp || scoreToKktp(result.skor_kesantunan, result.kesantunan);
      const row = {
        ...result,
        id: ++evaluationId.current,
        input_text: text,
        nama_siswa: studentName.trim() || `Siswa ${evaluations.length + 1}`,
        lawan_bicara: partner,
        fase: phase,
        region,
        predikat_kktp: predikat,
        created_at: new Date().toISOString(),
      };
      setLatestResult(row);
      setEvaluations((current) => [row, ...current]);
      onEvaluationResult?.(row);
      setStudentName("");
      setUtterance("");
    } catch (requestError) {
      setError(requestError.message || "Evaluasi gagal. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  const regionInfo = curriculum?.region_info;
  const currentPhase = PHASES.find((item) => item.value === phase);
  const regionLabel = REGIONS.find((item) => item.value === region)?.label || region;

  return (
    <div className="teacher-view">
      <section className="class-context panel-card">
        <div className="context-symbol">
          <BookOpen size={22} />
        </div>
        <div className="context-copy">
          <div className="context-title-row">
            <h2>{regionInfo?.nama_mapel || "Muatan Lokal Minangkabau"}</h2>
            <span className="context-phase">{currentPhase?.label || phase}</span>
          </div>
          <p>
            {regionInfo?.regulasi || "Kurikulum modular"}
            {regionInfo?.penekanan_lokal ? ` · ${regionInfo.penekanan_lokal}` : ""}
          </p>
        </div>
        {offlineMode && (
          <span className="mode-pill offline-pill">
            <WifiOff size={14} /> Offline
          </span>
        )}
      </section>

      <section className="stats-grid" aria-label="Ringkasan kelas">
        <article className="stat-card">
          <span className="stat-icon stat-maroon">
            <Users size={18} />
          </span>
          <div>
            <small>Siswa dievaluasi</small>
            <strong>{evaluations.length}</strong>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon stat-gold">
            <BarChart3 size={18} />
          </span>
          <div>
            <small>Rata-rata skor</small>
            <strong>{averageScore !== null ? averageScore : "—"}</strong>
          </div>
        </article>
        <article className="stat-card stat-distribution">
          <span className="stat-icon stat-green">
            <ShieldCheck size={18} />
          </span>
          <div className="distribution-content">
            <small>Predikat KKTP</small>
            <div className="grade-counts">
              {Object.entries(gradeCounts).map(([grade, count]) => (
                <span key={grade}>
                  <b>{grade}</b> {count}
                </span>
              ))}
            </div>
          </div>
        </article>
      </section>

      <div className="teacher-columns">
        <section className="evaluation-card panel-card">
          <div className="section-heading">
            <div>
              <span className="section-kicker">PRAKTIK KELAS</span>
              <h2>Periksa tutur siswa</h2>
            </div>
            <span className="step-number">01</span>
          </div>

          <form onSubmit={evaluate} className="evaluation-form">
            <div className="form-grid">
              <label className="field">
                <span>Nama siswa</span>
                <span className="input-with-icon">
                  <UserRound size={17} />
                  <input
                    value={studentName}
                    onChange={(event) => setStudentName(event.target.value)}
                    placeholder="Contoh: Budi"
                  />
                </span>
              </label>
              <label className="field">
                <span>Lawan bicara</span>
                <select value={partner} onChange={(event) => setPartner(event.target.value)}>
                  {LAWAN_BICARA_LIST.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              <span>Kalimat yang diucapkan siswa</span>
              <textarea
                rows="3"
                value={utterance}
                onChange={(event) => setUtterance(event.target.value)}
                placeholder="Ketik kalimat siswa untuk diperiksa adab tuturnya..."
              />
            </label>

            <div className="sample-area">
              <div className="sample-heading">
                <span>Sampel demo 1-klik</span>
                <small>Isi otomatis lawan bicara dan fase</small>
              </div>
              <div className="sample-grid">
                {DEMO_SAMPLES.map((sample, index) => (
                  <button
                    type="button"
                    key={sample.id}
                    className={`sample-button sample-${index + 1}`}
                    onClick={() => chooseSample(sample)}
                  >
                    <span className="sample-index">0{index + 1}</span>
                    <span>{sample.label.replace(/^Uji \d · /, "")}</span>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="evaluate-button" disabled={loading}>
              {loading ? (
                <span className="button-spinner" aria-hidden="true" />
              ) : (
                <Lightbulb size={18} />
              )}
              {loading ? "Memeriksa tuturan..." : "Evaluasi sekarang"}
            </button>
          </form>
        </section>

        <section className="latest-card panel-card" aria-live="polite">
          <div className="section-heading">
            <div>
              <span className="section-kicker">HASIL ANALISIS</span>
              <h2>Umpan balik Angku</h2>
            </div>
            <span className="result-spark">
              <Lightbulb size={18} />
            </span>
          </div>
          {latestResult ? (
            <div className="result-content">
              <div className={`score-orb ${scoreTone(latestResult.skor_kesantunan)}`}>
                <strong>{latestResult.skor_kesantunan ?? "—"}</strong>
                <small>SKOR</small>
              </div>
              <div className="result-summary">
                <div className="result-tags">
                  <span className={`grade-badge ${gradeClass(latestResult.predikat_kktp)}`}>
                    {latestResult.predikat_kktp}
                  </span>
                  <span className="kato-badge">{latestResult.nama_kato || latestResult.target_kato}</span>
                </div>
                <p>{latestResult.umpan_balik}</p>
              </div>
              <div className="suggested-sentence">
                <span>
                  <Sparkles size={14} /> Contoh kalimat santun
                </span>
                <p>{latestResult.contoh_kalimat_santun || "Belum ada contoh kalimat dari evaluator."}</p>
              </div>
              {latestResult.is_mock && (
                <span className="mock-result-note">Hasil simulasi lokal · bukan respons backend</span>
              )}
            </div>
          ) : (
            <div className="empty-result">
              <div className="empty-illustration">
                <MessageCircle size={26} />
                <span>?</span>
              </div>
              <strong>Hasil evaluasi akan muncul di sini</strong>
              <p>Pilih sampel demo atau masukkan kalimat siswa untuk memulai.</p>
            </div>
          )}
        </section>
      </div>

      <section className="class-report panel-card">
        <div className="report-heading">
          <div>
            <span className="section-kicker">REKAP PEMBELAJARAN</span>
            <h2>Penilaian kelas <span>KKTP</span></h2>
          </div>
          <div className="report-actions">
            <button
              type="button"
              className="button-secondary"
              onClick={() => setParentCardOpen(true)}
              disabled={!evaluations.length}
            >
              <MessageCircle size={16} /> Kartu Obrolan
            </button>
            <button
              type="button"
              className="button-primary small-primary"
              onClick={() => setReportOpen(true)}
              disabled={!evaluations.length}
            >
              <FileText size={16} /> Laporan PDF
            </button>
          </div>
        </div>

        {evaluations.length ? (
          <div className="table-scroll">
            <table className="kktp-table">
              <thead>
                <tr>
                  <th>Siswa</th>
                  <th>Lawan bicara</th>
                  <th>Target Kato</th>
                  <th>Skor</th>
                  <th>Predikat</th>
                  <th>Sumber</th>
                </tr>
              </thead>
              <tbody>
                {evaluations.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.nama_siswa}</strong>
                      <small>{item.input_text}</small>
                    </td>
                    <td>{item.lawan_bicara}</td>
                    <td>{item.nama_kato || item.target_kato}</td>
                    <td>
                      <b className={`table-score ${scoreTone(item.skor_kesantunan)}`}>
                        {item.skor_kesantunan ?? "—"}
                      </b>
                    </td>
                    <td>
                      <span className={`grade-badge ${gradeClass(item.predikat_kktp)}`}>
                        {item.predikat_kktp}
                      </span>
                    </td>
                    <td>
                      <span className={`source-mini ${item.is_mock ? "is-mock" : "is-live"}`}>
                        {item.is_mock ? "MOCK" : "LIVE"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-empty">
            <span className="table-empty-icon">
              <Users size={22} />
            </span>
            <div>
              <strong>Belum ada siswa yang dinilai</strong>
              <p>Hasil pemeriksaan akan tercatat otomatis di tabel rekap kelas ini.</p>
            </div>
          </div>
        )}
        <div className="table-legend">
          <span>
            <ShieldCheck size={14} /> Ambang KKTP: SB ≥85 · BSH 70–84 · MB 50–69 · BB &lt;50
          </span>
          <button type="button" className="text-button" onClick={onOpenBenchmark}>
            <BarChart3 size={14} /> Lihat metrik AI
          </button>
        </div>
      </section>

      <KktpReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        region={region}
        regionLabel={regionLabel}
        phase={phase}
        results={evaluations}
        curriculum={regionInfo}
      />
      <ObrolanKampuangCard
        open={parentCardOpen}
        onClose={() => setParentCardOpen(false)}
        region={region}
        phase={phase}
        results={evaluations}
      />
    </div>
  );
}

export default TeacherProjectorView;

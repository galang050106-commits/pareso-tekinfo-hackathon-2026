import { useEffect, useState } from "react";
import { Activity, Check, Clock3, FlaskConical, Gauge, X } from "lucide-react";
import { apiClient } from "../../shared/apiClient";

function BenchmarkModal({ open, onClose }) {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    apiClient.getMetrics().then((result) => {
      if (active) setMetrics(result);
    });
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const training = metrics?.training_metrics || {};
  const report = metrics?.evaluation_report || {};
  const percent = (value) => `${(Number(value || 0) * 100).toFixed(2).replace(".", ",")}%`;
  const loading = !metrics;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="benchmark-modal" role="dialog" aria-modal="true" aria-labelledby="benchmarkTitle">
        <header className="modal-header">
          <div className="modal-heading-icon benchmark-heading-icon"><Gauge size={20} /></div>
          <div>
            <span className="section-kicker">BUKTI PENGUJIAN</span>
            <h2 id="benchmarkTitle">Benchmark sistem PARESO</h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Tutup benchmark">
            <X size={19} />
          </button>
        </header>

        {loading ? (
          <div className="parent-loading"><span className="button-spinner" /><p>Memuat metrik...</p></div>
        ) : (
          <div className="benchmark-body">
            {metrics?.is_mock && (
              <div className="benchmark-source">
                <FlaskConical size={15} /> Angka referensi lokal ditampilkan; endpoint metrik belum terhubung.
              </div>
            )}
            <div className="benchmark-columns">
              <article className="benchmark-card">
                <div className="benchmark-card-head">
                  <span className="benchmark-icon"><Activity size={18} /></span>
                  <div><small>MODEL ML MURNI</small><strong>5-Fold Cross Validation</strong></div>
                </div>
                <p className="benchmark-explainer">Evaluasi model klasifikasi pada 136 sampel korpus latih.</p>
                <div className="metric-line">
                  <span>Akurasi kesantunan</span>
                  <b>{percent(training.cv_5fold_kesantunan_accuracy)}</b>
                </div>
                <div className="metric-line">
                  <span>Akurasi pelanggaran</span>
                  <b>{percent(training.cv_5fold_pelanggaran_accuracy)}</b>
                </div>
              </article>
              <article className="benchmark-card hybrid-benchmark">
                <div className="benchmark-card-head">
                  <span className="benchmark-icon"><Check size={18} /></span>
                  <div><small>PIPELINE HYBRID</small><strong>Uji end-to-end internal</strong></div>
                </div>
                <p className="benchmark-explainer">Normalizer + ML + cultural guardrail + retrieval RAG.</p>
                <div className="metric-line">
                  <span>Test case lulus</span>
                  <b>{report.total_cases ? `${report.total_cases - (report.failures?.length || 0)}/${report.total_cases}` : "—"}</b>
                </div>
                <div className="metric-line">
                  <span>Kesantunan / pelanggaran</span>
                  <b>{percent(report.accuracy_kesantunan_overall)} / {percent(report.accuracy_violation_overall)}</b>
                </div>
                <div className="metric-line">
                  <span>Akurasi unseen (kesantunan / pelanggaran)</span>
                  <b>{percent(report.accuracy_kesantunan_unseen)} / {percent(report.accuracy_violation_unseen)}</b>
                </div>
              </article>
            </div>
            <div className="benchmark-foot-grid">
              <div><Clock3 size={17} /><span>Latensi rata-rata</span><strong>{report.avg_latency_ms ?? "—"} ms</strong></div>
              <div><Gauge size={17} /><span>Latensi p95</span><strong>{report.p95_latency_ms ?? "—"} ms</strong></div>
              <div><Activity size={17} /><span>Jumlah unseen</span><strong>{report.unseen_cases ?? "—"} kasus</strong></div>
            </div>
            <p className="benchmark-caveat">
              Catatan: skor CV mengukur model ML murni. Angka test case mengukur pipeline hybrid pada set uji internal, bukan jaminan akurasi umum.
            </p>
          </div>
        )}
        <footer className="modal-footer"><span>Transparansi metrik untuk sesi tanya jawab juri</span></footer>
      </section>
    </div>
  );
}

export default BenchmarkModal;

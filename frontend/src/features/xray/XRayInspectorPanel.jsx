import { useEffect } from "react";
import { Activity, BookOpen, Clock3, Network, ShieldCheck, Wifi, WifiOff, X } from "lucide-react";

function ProbabilityBars({ title, values }) {
  const entries = Object.entries(values || {});
  return (
    <div className="probability-group">
      <h4>{title}</h4>
      {entries.length ? (
        entries.map(([label, rawValue]) => {
          const value = Math.max(0, Math.min(1, Number(rawValue) || 0));
          return (
            <div className="probability-row" key={label}>
              <div className="probability-label">
                <span>{label.replaceAll("_", " ")}</span>
                <b>{Math.round(value * 100)}%</b>
              </div>
              <div className="probability-track">
                <span style={{ width: `${value * 100}%` }} />
              </div>
            </div>
          );
        })
      ) : (
        <p className="muted-copy">Probabilitas belum tersedia.</p>
      )}
    </div>
  );
}

function XRayInspectorPanel({
  isOpen,
  onClose,
  result,
  offlineMode,
  onOfflineModeChange,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const xray = result?.xray || {};
  const ragSources = Array.isArray(xray.rag_sources) ? xray.rag_sources : [];
  const changes = Array.isArray(xray.normalizer_changes) ? xray.normalizer_changes : [];
  const isMock = result?.is_mock === true;
  const connectionClass = !result ? "is-loading" : isMock ? "is-mock" : "is-live";
  const path = xray.inference_path || "Menunggu evaluasi";
  const latency = Number(xray.latency_ms);

  return (
    <div className="drawer-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <aside className="xray-drawer" role="dialog" aria-modal="true" aria-labelledby="xrayTitle">
        <div className="drawer-header">
          <div className="drawer-title-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <span className="section-kicker">PARESO INSPECTOR</span>
            <h2 id="xrayTitle">X-Ray AI</h2>
          </div>
          <span className={`connection-badge ${connectionClass}`}>
            {!result || isMock ? <WifiOff size={14} /> : <Wifi size={14} />}
            {!result ? "MENUNGGU" : isMock ? "MOCK DEV" : "LIVE API"}
          </span>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Tutup X-Ray AI">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-scroll">
          <section className="xray-section">
            <div className="xray-section-heading">
              <span className="xray-step">01</span>
              <div>
                <h3>Input & normalisasi</h3>
                <p>Bandingkan teks yang diterima dengan hasil normalizer.</p>
              </div>
            </div>
            {result ? (
              <div className="normalization-card">
                <div>
                  <small>INPUT MENTAH</small>
                  <p>{xray.input_raw || result.input_text || "—"}</p>
                </div>
                <div className="normalization-arrow" aria-hidden="true">↓</div>
                <div className="normalized-output">
                  <small>HASIL NORMALISASI</small>
                  <p>{xray.input_normalized || "—"}</p>
                </div>
                {changes.length > 0 && (
                  <div className="normalizer-chips">
                    {changes.map((change, index) => (
                      <span className="normalizer-chip" key={`${change.from}-${index}`}>
                        {change.from} <b>→</b> {change.to}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="xray-empty">Jalankan evaluasi untuk melihat input dan koreksi normalizer.</div>
            )}
          </section>

          <section className="xray-section">
            <div className="xray-section-heading">
              <span className="xray-step">02</span>
              <div>
                <h3>Keputusan adab & probabilitas</h3>
                <p>Relasi sosial menentukan aturan tutur yang digunakan.</p>
              </div>
            </div>
            {result ? (
              <>
                <div className="decision-grid">
                  <div>
                    <small>LAWAN BICARA</small>
                    <strong>{xray.lawan_bicara || result.lawan_bicara || "—"}</strong>
                  </div>
                  <div>
                    <small>TARGET KATO</small>
                    <strong>{result.nama_kato || result.target_kato || "—"}</strong>
                  </div>
                  <div>
                    <small>DAERAH</small>
                    <strong>{xray.region || result.region || "—"}</strong>
                  </div>
                  <div>
                    <small>SKOR</small>
                    <strong>{result.skor_kesantunan ?? "—"} / 100</strong>
                  </div>
                </div>
                <div className="guardrail-note">
                  <Activity size={15} />
                  <span>{xray.guardrail_note || "Catatan guardrail tidak tersedia."}</span>
                </div>
                <ProbabilityBars title="Kesantunan" values={xray.ml_kesantunan_probs} />
                <ProbabilityBars title="Jenis pelanggaran" values={xray.ml_pelanggaran_probs} />
              </>
            ) : (
              <div className="xray-empty">Belum ada keputusan untuk diperiksa.</div>
            )}
          </section>

          <section className="xray-section">
            <div className="xray-section-heading">
              <span className="xray-step">03</span>
              <div>
                <h3>Bukti referensi RAG</h3>
                <p>Sumber budaya yang menjadi dasar koreksi.</p>
              </div>
              <BookOpen size={17} className="section-trailing-icon" />
            </div>
            {ragSources.length ? (
              <div className="rag-list">
                {ragSources.map((source, index) => (
                  <article className="rag-card" key={`${source.id || source.title}-${index}`}>
                    <div className="rag-card-head">
                      <strong>{source.title || source.id}</strong>
                      {Number.isFinite(Number(source.similarity)) && (
                        <span>{Math.round(Number(source.similarity) * 100)}% cocok</span>
                      )}
                    </div>
                    <p className="rag-citation">“{source.citation || "Rujukan adat terkurasi"}”</p>
                    {source.summary && <p className="rag-summary">{source.summary}</p>}
                  </article>
                ))}
              </div>
            ) : (
              <div className="xray-empty">Sumber RAG akan muncul setelah evaluasi.</div>
            )}
          </section>

          <section className="xray-section">
            <div className="xray-section-heading">
              <span className="xray-step">04</span>
              <div>
                <h3>Jalur, latensi & mode</h3>
                <p>Periksa jalur pemrosesan yang digunakan.</p>
              </div>
              <Network size={17} className="section-trailing-icon" />
            </div>
            <div className="inference-card">
              <div className="inference-path">
                <span className={`path-indicator ${isMock ? "mock-path" : ""}`} />
                <strong>{path}</strong>
              </div>
              <div className="latency-row">
                <span>
                  <Clock3 size={15} /> Latensi evaluasi
                </span>
                <b className={Number.isFinite(latency) && latency < 50 ? "latency-fast" : ""}>
                  {Number.isFinite(latency) ? `${latency.toFixed(2)} ms` : "—"}
                </b>
              </div>
              {result?.fallback_reason && (
                <p className="fallback-reason">Fallback aktif: {result.fallback_reason}</p>
              )}
            </div>
            <label className="offline-control">
              <span className="offline-control-icon">
                {offlineMode ? <WifiOff size={17} /> : <Wifi size={17} />}
              </span>
              <span>
                <strong>Simulasi putus internet / gangguan API</strong>
                <small>{offlineMode ? "Permintaan berikutnya memakai jalur offline." : "Mode cloud diizinkan."}</small>
              </span>
              <input
                type="checkbox"
                checked={offlineMode}
                onChange={(event) => onOfflineModeChange(event.target.checked)}
              />
            </label>
          </section>
        </div>
      </aside>
    </div>
  );
}

export default XRayInspectorPanel;

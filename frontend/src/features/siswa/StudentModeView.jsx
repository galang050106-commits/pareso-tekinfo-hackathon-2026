export default function StudentModeView({
  region = "padang",
  phase = "fase_a",
  offlineMode = false,
  onEvaluationResult = null,
}) {
  return (
    <section className="student-placeholder panel-card">
      <div className="placeholder-avatar" aria-hidden="true">
        AP
      </div>
      <div>
        <span className="eyebrow">MODE SISWA</span>
        <h2>Ruang belajar Angku Pareso</h2>
        <p>
          Area ini disiapkan untuk alur belajar siswa. Konteks aktif: {region}, {phase}
          {offlineMode ? " · simulasi offline aktif" : ""}.
        </p>
        <span className="placeholder-contract">
          Kontrak siap: onEvaluationResult {onEvaluationResult ? "tersambung" : "menunggu"}
        </span>
      </div>
    </section>
  );
}

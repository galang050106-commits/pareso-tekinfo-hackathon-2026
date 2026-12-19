import { useEffect, useState } from "react";
import { BookOpen, MessageCircle, Printer, Sparkles, X } from "lucide-react";
import { apiClient } from "../../shared/apiClient";

function ObrolanKampuangCard({ open, onClose, region, phase, results }) {
  const [response, setResponse] = useState(null);
  const requestKey = `${region}:${phase}:${results.map((item) => item.created_at).join("|")}`;

  useEffect(() => {
    if (!open || !results.length) return undefined;

    let active = true;
    apiClient.generateParentCard({
      region,
      phase,
      topik: `Latihan adab tutur bersama ${results.length} siswa`,
      siswa: results.map((item) => ({
        nama_siswa: item.nama_siswa,
        input_text: item.input_text,
        target_kato: item.target_kato,
        skor_kesantunan: item.skor_kesantunan,
        predikat_kktp: item.predikat_kktp,
      })),
    }).then((response) => {
      if (active) setResponse({ key: requestKey, card: response, error: "" });
    }).catch((requestError) => {
      if (active) {
        setResponse({
          key: requestKey,
          card: null,
          error: requestError.message || "Kartu belum dapat dibuat.",
        });
      }
    });
    return () => {
      active = false;
    };
  }, [open, phase, region, requestKey, results]);

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const responseIsCurrent = response?.key === requestKey;
  const card = responseIsCurrent ? response.card : null;
  const loading = results.length > 0 && !responseIsCurrent;
  const error = results.length
    ? responseIsCurrent
      ? response.error
      : ""
    : "Evaluasi minimal satu siswa terlebih dahulu untuk membuat kartu.";

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="parent-card-modal" role="dialog" aria-modal="true" aria-labelledby="parentCardTitle">
        <header className="modal-header">
          <div className="modal-heading-icon parent-heading-icon"><MessageCircle size={20} /></div>
          <div>
            <span className="section-kicker">UNTUK OBROLAN DI RUMAH</span>
            <h2 id="parentCardTitle">Kartu Obrolan Kampuang</h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Tutup kartu">
            <X size={19} />
          </button>
        </header>

        {loading ? (
          <div className="parent-loading">
            <span className="button-spinner" />
            <p>Menyiapkan ringkasan sesi kelas...</p>
          </div>
        ) : error ? (
          <div className="parent-error" role="alert">{error}</div>
        ) : card ? (
          <article className="kampuang-card">
            <div className="kampuang-card-top">
              <span className="kampuang-stamp"><Sparkles size={19} /></span>
              <span>PARESO · CERITA DARI KELAS</span>
            </div>
            <h3>{card.judul}</h3>
            <p className="kampuang-summary">{card.ringkasan}</p>
            <div className="kampuang-card-section">
              <h4><BookOpen size={16} /> Kosakata hari ini</h4>
              <div className="vocabulary-chips">
                {(card.kosakata || []).slice(0, 3).map((word) => <span key={word}>{word}</span>)}
              </div>
            </div>
            <div className="kampuang-card-section">
              <h4><MessageCircle size={16} /> Yuk, obrolkan bersama anak</h4>
              <ol>
                {(card.pertanyaan_pemantik || []).slice(0, 2).map((question) => <li key={question}>{question}</li>)}
              </ol>
            </div>
            {card.is_mock && <span className="mock-result-note">Kartu dibuat dari fallback lokal.</span>}
            <div className="kampuang-footer">
              <span>Raso jo Pareso dimulai dari rumah.</span>
              <span>Sesi belajar hari ini</span>
            </div>
          </article>
        ) : null}

        {card && (
          <footer className="modal-footer">
            <span>Ringkasan kelas untuk dibawa pulang</span>
            <button type="button" className="button-primary" onClick={() => window.print()}>
              <Printer size={16} /> Cetak kartu
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}

export default ObrolanKampuangCard;

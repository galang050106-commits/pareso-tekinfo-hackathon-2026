import { useEffect, useState } from "react";
import { Download, FileText, Printer, X } from "lucide-react";
import { PHASES, scoreToKktp } from "../../shared/contracts";
import { apiClient } from "../../shared/apiClient";

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

async function buildClientPdf(payload) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 15;
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 18;

  doc.setFillColor(122, 28, 28);
  doc.rect(0, 0, pageWidth, 34, "F");
  doc.setTextColor(255, 253, 248);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("LAPORAN KKTP PARESO", margin, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Pembelajaran Muatan Lokal Minangkabau · Fallback PDF lokal", margin, 24);
  y = 44;

  doc.setTextColor(36, 35, 35);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  const metadata = [
    `Sekolah: ${payload.sekolah || "—"}`,
    `Kelas/Fase: ${payload.kelas || "—"}`,
    `Daerah: ${payload.daerah || "—"}`,
    `Tanggal: ${payload.tanggal || "—"}`,
    `Topik: ${payload.topik || "—"}`,
  ];
  metadata.forEach((line) => {
    doc.text(line, margin, y);
    y += 6;
  });
  y += 3;

  const columns = [
    { title: "No", x: margin, width: 10 },
    { title: "Nama", x: margin + 10, width: 32 },
    { title: "Lawan Bicara", x: margin + 42, width: 32 },
    { title: "Target Kato", x: margin + 74, width: 35 },
    { title: "Skor", x: margin + 109, width: 18 },
    { title: "Predikat", x: margin + 127, width: 28 },
  ];
  const rowHeight = 12;

  function drawTableHeader() {
    doc.setFillColor(245, 239, 223);
    doc.rect(margin, y - 5, pageWidth - margin * 2, rowHeight, "F");
    doc.setTextColor(90, 19, 21);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    columns.forEach((column) => doc.text(column.title, column.x + 1, y + 2));
    y += rowHeight;
  }

  drawTableHeader();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const rows = Array.isArray(payload.siswa) ? payload.siswa : [];
  rows.forEach((student, index) => {
    if (y > 270) {
      doc.addPage();
      y = 18;
      drawTableHeader();
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
    }
    const rawScore = student.skor_kesantunan ?? student.skor;
    const hasScore =
      rawScore !== null && rawScore !== undefined && Number.isFinite(Number(rawScore));
    const score = hasScore ? Number(rawScore) : null;
    const grade =
      student.predikat_kktp ||
      (hasScore ? scoreToKktp(score, student.kesantunan || "santun") : "N/A");
    const values = [
      String(index + 1),
      student.nama_siswa || student.nama || "Siswa",
      student.lawan_bicara || "-",
      student.nama_kato || student.target_kato || "-",
      hasScore ? String(score) : "-",
      grade,
    ];
    doc.setDrawColor(225, 219, 208);
    doc.line(margin, y + 5, pageWidth - margin, y + 5);
    values.forEach((value, valueIndex) => {
      const column = columns[valueIndex];
      const lines = doc.splitTextToSize(String(value), column.width - 2);
      doc.text(lines[0] || "—", column.x + 1, y);
    });
    y += rowHeight;
  });

  y += 4;
  if (y > 265) {
    doc.addPage();
    y = 18;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Catatan guru", margin, y);
  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const notes = doc.splitTextToSize(payload.catatan_guru || "—", pageWidth - margin * 2);
  doc.text(notes, margin, y);
  y += notes.length * 5 + 9;
  doc.setFontSize(8);
  doc.setTextColor(113, 107, 101);
  doc.text("PARESO · Raso untuk membimbing, Pareso untuk memeriksa.", margin, Math.min(y, 285));

  return doc.output("blob");
}

function KktpReportModal({ open, onClose, region, regionLabel, phase, results, curriculum }) {
  const [school, setSchool] = useState("SDN 01 Padang");
  const [teacher, setTeacher] = useState("Guru Mulok");
  const [topic, setTopic] = useState("Praktik adab tutur Minangkabau");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape" && !busy) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose, open]);

  if (!open) return null;

  const phaseLabel = PHASES.find((item) => item.value === phase)?.label || phase;
  const violationCounts = {};
  results.forEach((item) => {
    const violation = item.jenis_pelanggaran;
    if (
      !violation ||
      violation === "sesuai_adab" ||
      violation === "input_di_luar_konteks"
    ) {
      return;
    }
    violationCounts[violation] = (violationCounts[violation] || 0) + 1;
  });
  const topViolations = Object.entries(violationCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);
  const reportPayload = {
    sekolah: school,
    nama_guru: teacher,
    kelas: phaseLabel,
    fase: phase,
    daerah: regionLabel || region,
    region,
    regulasi: curriculum?.regulasi || "",
    topik: topic,
    catatan_guru: notes,
    siswa: results.map((item) => ({
      nama_siswa: item.nama_siswa,
      lawan_bicara: item.lawan_bicara,
      input_text: item.input_text,
      target_kato: item.target_kato,
      nama_kato: item.nama_kato,
      skor_kesantunan: item.skor_kesantunan,
      predikat_kktp: item.predikat_kktp,
      kesantunan: item.kesantunan,
      jenis_pelanggaran: item.jenis_pelanggaran,
      umpan_balik: item.umpan_balik,
    })),
  };

  async function handleDownload() {
    setBusy(true);
    setMessage("");
    const payload = {
      ...reportPayload,
      tanggal: new Date().toLocaleDateString("id-ID"),
    };
    try {
      const blob = await apiClient.downloadKktpPdf(payload);
      downloadBlob(blob, "Laporan_KKTP_PARESO.pdf");
      setMessage("PDF dari backend berhasil diunduh.");
    } catch (error) {
      try {
        const blob = await buildClientPdf(payload);
        downloadBlob(blob, "Laporan_KKTP_PARESO.pdf");
        setMessage(`Backend tidak tersedia; PDF lokal berhasil dibuat (${error.message}).`);
      } catch (pdfError) {
        setMessage(`PDF gagal dibuat: ${pdfError.message}`);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && !busy && onClose()}>
      <section className="report-modal" role="dialog" aria-modal="true" aria-labelledby="reportTitle">
        <header className="modal-header">
          <div className="modal-heading-icon"><FileText size={20} /></div>
          <div>
            <span className="section-kicker">LAPORAN KELAS</span>
            <h2 id="reportTitle">Pratinjau KKTP</h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Tutup pratinjau">
            <X size={19} />
          </button>
        </header>

        <div className="report-modal-body">
          <div className="report-fields">
            <label className="field">
              <span>Nama sekolah</span>
              <input value={school} onChange={(event) => setSchool(event.target.value)} />
            </label>
            <label className="field">
              <span>Nama guru</span>
              <input value={teacher} onChange={(event) => setTeacher(event.target.value)} />
            </label>
            <label className="field report-field-wide">
              <span>Topik sesi</span>
              <input value={topic} onChange={(event) => setTopic(event.target.value)} />
            </label>
            <label className="field report-field-wide">
              <span>Catatan guru</span>
              <textarea rows="2" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Tambahkan catatan perkembangan kelas..." />
            </label>
          </div>

          <div className="report-preview">
            <div className="preview-banner">
              <div>
                <small>{school || "Nama sekolah"}</small>
                <strong>Laporan Penilaian KKTP</strong>
                <span>{regionLabel} · {phaseLabel} · Hari ini</span>
              </div>
              <span className="preview-emblem">P</span>
            </div>
            <div className="preview-summary">
              <span>{results.length} siswa</span>
              <span>{curriculum?.regulasi || "Kurikulum Mulok"}</span>
              <span>{topic}</span>
              {topViolations.length > 0 && (
                <span>
                  Pelanggaran terbanyak:{" "}
                  {topViolations
                    .map(([label, count]) => `${label.replaceAll("_", " ")} (${count})`)
                    .join(", ")}
                </span>
              )}
            </div>
            <div className="preview-table-wrap">
              <table className="preview-table">
                <thead>
                  <tr><th>Nama</th><th>Lawan bicara</th><th>Skor</th><th>Predikat</th></tr>
                </thead>
                <tbody>
                  {results.slice(0, 5).map((item, index) => (
                    <tr key={`${item.created_at || item.nama_siswa}-${index}`}>
                      <td>{item.nama_siswa}</td>
                      <td>{item.lawan_bicara}</td>
                      <td>{item.skor_kesantunan ?? "—"}</td>
                      <td>{item.predikat_kktp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {results.length > 5 && <small className="preview-more">+ {results.length - 5} siswa lain tercantum di PDF</small>}
            </div>
          </div>
          {message && <p className="modal-message" role="status">{message}</p>}
        </div>

        <footer className="modal-footer">
          <span>PDF siap cetak · A4</span>
          <div>
            <button type="button" className="button-secondary" onClick={() => window.print()}>
              <Printer size={16} /> Cetak halaman
            </button>
            <button type="button" className="button-primary" onClick={handleDownload} disabled={busy}>
              <Download size={16} /> {busy ? "Menyiapkan PDF..." : "Unduh PDF"}
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

export default KktpReportModal;

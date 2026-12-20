import { Languages, Volume2 } from "lucide-react";

/**
 * Clean printed-book page structured in natural textbook hierarchy:
 * Bab -> Subbab -> Paragraf -> Poin-poin -> Contoh -> Pepatah & Kata Kunci.
 */
export default function BookPageCard({
  chapter,
  page,
  phase = "fase_a",
  lang = "indonesia",
  onToggleLang,
  onPlayVocab,
  onJumpToPractice,
  isLastTextPage = false,
}) {
  const paragraphs =
    lang === "minang"
      ? [page.teks_minang].filter(Boolean)
      : page.paragraf_buku?.length
        ? page.paragraf_buku
        : [page.teks_indonesia].filter(Boolean);

  return (
    <article className="clean-book-article">
      <header className="clean-page-head">
        <div>
          <p className="clean-chapter-meta">
            Bab {chapter.nomor} · {chapter.judul}
          </p>
          <h2 className="clean-page-title">
            {page.subbab || page.judul_halaman}
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleLang}
          className="clean-lang-btn"
          title="Ganti bahasa bacaan"
        >
          <Languages size={15} aria-hidden="true" />
          <span>{lang === "minang" ? "Bahasa Minang" : "Bahasa Indonesia"}</span>
        </button>
      </header>

      {/* Paragraf Cerita & Teori */}
      <section className="book-prose" aria-label="Isi materi">
        {paragraphs.map((text, idx) => (
          <p key={`${page.halaman}-${idx}`} className={`book-prose-paragraph phase-${phase}`}>
            {text}
          </p>
        ))}
      </section>

      {/* Poin-poin Penting */}
      {page.poin_penting?.daftar?.length > 0 && (
        <section className="book-section-block">
          <h3 className="book-subhead">{page.poin_penting.judul}</h3>
          <ul className="book-points-list">
            {page.poin_penting.daftar.map((item) => (
              <li key={item.istilah}>
                <strong>{item.istilah}:</strong> {item.isi}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Contoh Nyata */}
      {page.contoh_nyata?.daftar?.length > 0 && (
        <section className="book-example-card">
          <h3 className="book-subhead">{page.contoh_nyata.judul}</h3>
          <ul className="clean-bullet-list">
            {page.contoh_nyata.daftar.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Syair Lagu (jika ada) */}
      {page.lirik_ringkas?.length > 0 && (
        <section className="book-example-card">
          <h3 className="book-subhead">Syair Lagu</h3>
          <ul className="clean-bullet-list is-lyric">
            {page.lirik_ringkas.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Langkah Permainan (jika ada) */}
      {page.langkah_ringkas?.length > 0 && (
        <section className="book-example-card">
          <h3 className="book-subhead">Cara Bermain</h3>
          <ol className="clean-bullet-list">
            {page.langkah_ringkas.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {/* Pepatah Petitih */}
      {page.pepatah_petitih && (
        <blockquote className="clean-pepatah">
          <p>“{page.pepatah_petitih.minang}”</p>
          <footer>{page.pepatah_petitih.makna}</footer>
        </blockquote>
      )}

      {/* Kata Kunci Audio */}
      {page.kosakata_kunci?.length > 0 && (
        <div className="clean-vocab-bar">
          <span className="vocab-bar-caption">Dengarkan Kata:</span>
          {page.kosakata_kunci.map((item) => (
            <button
              key={item.istilah}
              type="button"
              className="clean-vocab-btn"
              onClick={() => onPlayVocab?.(item)}
            >
              <Volume2 size={14} aria-hidden="true" />
              <span>{item.istilah}</span>
            </button>
          ))}
        </div>
      )}

      {/* Ajak Latihan di akhir bab */}
      {isLastTextPage && chapter.latihan_ai && (
        <div className="clean-practice-link">
          <span>{chapter.latihan_ai.judul}</span>
          <button
            type="button"
            className="clean-cta-inline"
            onClick={() => onJumpToPractice?.(chapter.latihan_ai)}
          >
            <span>Coba Latihan Suara</span>
          </button>
        </div>
      )}
    </article>
  );
}

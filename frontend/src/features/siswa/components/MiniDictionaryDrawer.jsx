import { useEffect, useMemo, useState } from "react";
import { BookOpen, Search, Volume2, X } from "lucide-react";

export default function MiniDictionaryDrawer({
  isOpen = false,
  onClose,
  terms = [],
  onSpeakTerm,
  isSpeaking = false,
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeTermId, setActiveTermId] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(terms.map((t) => t.kategori).filter(Boolean))
    );
    return ["Semua", ...unique];
  }, [terms]);

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return terms.filter((term) => {
      const matchCategory =
        selectedCategory === "Semua" || term.kategori === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        term.istilah_minang?.toLowerCase().includes(q) ||
        term.arti_indonesia?.toLowerCase().includes(q) ||
        term.contoh_kalimat?.toLowerCase().includes(q) ||
        term.pelafalan?.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory, terms]);

  if (!isOpen) return null;

  const handleListen = (term) => {
    setActiveTermId(term.id);
    onSpeakTerm?.(
      `${term.istilah_minang}. ${term.contoh_kalimat || term.arti_indonesia}`,
      term.audio_key || ""
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1f1a17]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Kamus Mini 30 Istilah Adat Minangkabau"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-[#fffefa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e6e1d7] bg-[#7a1c1c] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <BookOpen size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold leading-tight">
                Kamus Mini Adat Minang
              </h2>
              <p className="text-xs text-[#ead9a6]">
                {terms.length} istilah · klik Dengarkan untuk pelafalan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup kamus mini"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="border-b border-[#e6e1d7] bg-[#f7f5f0] p-4">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#716b65]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari istilah, arti, atau contoh kalimat..."
              className="w-full rounded-xl border border-[#d6cfc4] bg-white py-2.5 pl-10 pr-4 text-sm text-[#242323] placeholder:text-[#9c948b]"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-[#7a1c1c] text-white shadow-sm"
                      : "border border-[#dfd8cb] bg-white text-[#575049] hover:border-[#c59b27]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Term List */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredTerms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d6cfc4] bg-[#f7f5f0] p-8 text-center">
              <p className="text-sm font-semibold text-[#575049]">
                Istilah tidak ditemukan.
              </p>
              <p className="mt-1 text-xs text-[#716b65]">
                Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTerms.map((term) => {
                const isSelected = activeTermId === term.id;
                const isWarning = term.kategori
                  ?.toLowerCase()
                  .includes("waspada");
                return (
                  <article
                    key={term.id}
                    className={`rounded-2xl border p-4 transition ${
                      isSelected
                        ? "border-[#c59b27] bg-[#fefaf0] shadow-sm"
                        : "border-[#e6e1d7] bg-white hover:border-[#c59b27]/70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-[#242323]">
                            {term.istilah_minang}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isWarning
                                ? "bg-[#fdf2f1] text-[#a53d36] border border-[#a53d36]/25"
                                : "bg-[#f3ede2] text-[#7a1c1c]"
                            }`}
                          >
                            {term.kategori}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-[#9e7715]">
                          Pelafalan: <em>{term.pelafalan}</em>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleListen(term)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#7a1c1c]/25 bg-[#fbf3f2] px-3 py-2 text-xs font-semibold text-[#7a1c1c] transition hover:bg-[#7a1c1c] hover:text-white"
                      >
                        <Volume2
                          size={14}
                          className={
                            isSpeaking && isSelected ? "animate-pulse" : ""
                          }
                          aria-hidden="true"
                        />
                        Dengarkan
                      </button>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#3d3834]">
                      {term.arti_indonesia}
                    </p>

                    {term.contoh_kalimat && (
                      <div className="mt-2.5 rounded-xl border border-[#ece6da] bg-[#f7f5f0] px-3 py-2 text-xs leading-relaxed text-[#575049]">
                        <span className="font-semibold text-[#7a1c1c]">
                          Contoh:{" "}
                        </span>
                        &ldquo;{term.contoh_kalimat}&rdquo;
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

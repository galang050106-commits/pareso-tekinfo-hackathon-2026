/**
 * Custom crisp SVG emblem for PARESO:
 * Combines 3 curved Minangkabau Gonjong spires, Pandai Sikek Songket gold foil gradients,
 * an open book base, and subtle Marawa tricolor foundation (Black · Crimson · Gold).
 */
export default function ParesoCrest({
  size = "md", // "sm" | "md" | "lg"
  tone = "gold", // "gold" (for dark cover/bg) | "forest" (for light ivory paper)
  className = "",
}) {
  const dims =
    size === "lg"
      ? "h-24 w-28 sm:h-28 sm:w-32"
      : size === "sm"
        ? "h-7 w-8"
        : "h-14 w-16";

  const isLightSurface = tone === "forest";
  const roofStroke = isLightSurface ? "#9E3325" : "#F5D782";
  const roofFill = isLightSurface ? "#52331D" : "url(#crest-gold-grad)";
  const bookFill = isLightSurface ? "#FAF4E6" : "#5F2218";
  const bookStroke = isLightSurface ? "#52331D" : "#E5B856";

  return (
    <svg
      viewBox="0 0 120 100"
      className={`${dims} select-none ${className}`}
      role="img"
      aria-label="Logo PARESO Rumah Gadang Minangkabau"
    >
      <defs>
        <linearGradient id="crest-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE79C" />
          <stop offset="48%" stopColor="#D89E2D" />
          <stop offset="100%" stopColor="#A67014" />
        </linearGradient>
      </defs>

      {/* Halo glow ring */}
      <circle
        cx="60"
        cy="50"
        r="43"
        fill="none"
        stroke={isLightSurface ? "rgba(212,155,42,0.28)" : "rgba(245,215,130,0.22)"}
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Top guiding star (Raso jo Pareso) */}
      <polygon
        points="60,8 62.5,14 69,14.5 64,18.5 65.5,25 60,21.5 54.5,25 56,18.5 51,14.5 57.5,14"
        fill="#D49B2A"
      />

      {/* Symmetric Minangkabau Gonjong Roof Silhouette */}
      <path
        d="M16 54 C28 48 34 32 37 19 C43 37 52 38 60 22 C68 38 77 37 83 19 C86 32 92 48 104 54 L94 61 L26 61 Z"
        fill={roofFill}
        stroke={roofStroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Center Songket Crimson & Gold Inlay Beam */}
      <rect x="33" y="55" width="54" height="5" rx="2.5" fill="#8C221F" />
      <rect x="44" y="56.2" width="32" height="2.6" rx="1.3" fill="#F5D782" />

      {/* Open Illuminated Book Folio Supporting the Rumah Gadang */}
      <path
        d="M24 64 C38 61 52 63 60 69 C68 63 82 61 96 64 L96 81 C81 78 68 80 60 86 C52 80 39 78 24 81 Z"
        fill={bookFill}
        stroke={bookStroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="60" y1="69" x2="60" y2="85" stroke={bookStroke} strokeWidth="1.8" />

      {/* Subtle Marawa Minangkabau Tricolor Foundation Bar (Hitam · Merah · Emas) */}
      <rect x="34" y="88" width="17" height="3.2" rx="1.5" fill="#1B1815" />
      <rect x="51.5" y="88" width="17" height="3.2" rx="1.5" fill="#8C221F" />
      <rect x="69" y="88" width="17" height="3.2" rx="1.5" fill="#D49B2A" />
    </svg>
  );
}


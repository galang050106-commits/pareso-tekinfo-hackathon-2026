import { useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  Mic,
  PartyPopper,
  Sparkles,
  Volume2,
} from "lucide-react";
import { ANGKU_IMAGE_MAP } from "../../../shared/contracts";

const STATE_META = {
  idle: {
    label: "Menyapa",
    hint: "Siap menemani belajarmu",
    accent: "#7a1c1c",
    softBg: "#fbf3f2",
    ring: "rgba(122, 28, 28, 0.18)",
    Icon: Sparkles,
  },
  listening: {
    label: "Mendengarkan...",
    hint: "Silakan bicara dengan jelas",
    accent: "#b45309",
    softBg: "#fef7e6",
    ring: "rgba(197, 155, 39, 0.45)",
    Icon: Mic,
  },
  thinking: {
    label: "Berpikir...",
    hint: "Memeriksa adab tutur & RAG",
    accent: "#475569",
    softBg: "#f1f5f9",
    ring: "rgba(71, 85, 105, 0.25)",
    Icon: Loader2,
  },
  speaking: {
    label: "Berbicara",
    hint: "Memutar suara Angku Pareso",
    accent: "#0f766e",
    softBg: "#ecfdf5",
    ring: "rgba(15, 118, 110, 0.28)",
    Icon: Volume2,
  },
  happy: {
    label: "Bangga!",
    hint: "Tutur katamu sangat santun",
    accent: "#1d7b51",
    softBg: "#edf8f2",
    ring: "rgba(29, 123, 81, 0.3)",
    Icon: CheckCircle2,
  },
  confused: {
    label: "Memberi Petunjuk",
    hint: "Yuk kita haluskan lagi",
    accent: "#a53d36",
    softBg: "#fdf2f1",
    ring: "rgba(165, 61, 54, 0.28)",
    Icon: HelpCircle,
  },
  celebrating: {
    label: "Merayakan!",
    hint: "Hebat, tantangan tuntas!",
    accent: "#a16207",
    softBg: "#fef9e7",
    ring: "rgba(197, 155, 39, 0.5)",
    Icon: PartyPopper,
  },
};

function FallbackAngkuSvg({ state }) {
  const isListening = state === "listening";
  const isThinking = state === "thinking";
  const isSpeaking = state === "speaking";
  const isHappy = state === "happy" || state === "celebrating";
  const isConfused = state === "confused";

  return (
    <svg
      viewBox="0 0 180 180"
      className="h-full w-full select-none"
      role="img"
      aria-label="Ilustrasi Angku Pareso"
    >
      <defs>
        <radialGradient id="angku-bg" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="100%" stopColor="#f2e7d0" />
        </radialGradient>
        <linearGradient id="angku-robe" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8f2424" />
          <stop offset="100%" stopColor="#5a1315" />
        </linearGradient>
      </defs>

      <circle cx="90" cy="90" r="84" fill="url(#angku-bg)" />

      {/* Celebrating sparkles */}
      {state === "celebrating" && (
        <g fill="#c59b27">
          <path d="M32 48l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
          <path d="M148 42l2.5 5.5 5.5 2.5-5.5 2.5-2.5 5.5-2.5-5.5-5.5-2.5 5.5-2.5z" />
          <circle cx="152" cy="78" r="3.5" fill="#7a1c1c" />
          <circle cx="28" cy="84" r="3" fill="#1d7b51" />
        </g>
      )}

      {/* Shoulders & Baju Teluk Belanga Minang */}
      <path
        d="M40 162c4-28 24-44 50-44s46 16 50 44"
        fill="url(#angku-robe)"
      />
      {/* Songket gold trim collar */}
      <path
        d="M71 120l19 16 19-16"
        fill="none"
        stroke="#c59b27"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="86" y="135" width="8" height="22" rx="3" fill="#c59b27" />

      {/* Neck */}
      <rect x="78" y="102" width="24" height="20" rx="10" fill="#e9b896" />

      {/* Ears */}
      <circle cx="52" cy="78" r="9" fill="#e9b896" />
      <circle cx="128" cy="78" r="9" fill="#e9b896" />

      {/* Face */}
      <ellipse cx="90" cy="78" rx="36" ry="34" fill="#f3c8a8" />

      {/* Warm cheeks */}
      <ellipse cx="68" cy="87" rx="7" ry="4" fill="#e59a87" opacity="0.5" />
      <ellipse cx="112" cy="87" rx="7" ry="4" fill="#e59a87" opacity="0.5" />

      {/* Peci / Deta Minang */}
      <path
        d="M52 60c0-17 16-27 38-27s38 10 38 27l-5 6c-20-6-46-6-66 0z"
        fill="#242323"
      />
      <path
        d="M56 59c21-5 47-5 68 0"
        fill="none"
        stroke="#c59b27"
        strokeWidth="3.5"
      />

      {/* Eyebrows */}
      <path
        d={isConfused ? "M66 66q8-5 15-1" : "M66 65q8-4 15 0"}
        fill="none"
        stroke="#4a403a"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d={isConfused ? "M99 67q7-3 15 3" : "M99 65q7-4 15 0"}
        fill="none"
        stroke="#4a403a"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Eyes */}
      {isHappy ? (
        <>
          <path
            d="M68 77q6-6 12 0"
            fill="none"
            stroke="#242323"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M100 77q6-6 12 0"
            fill="none"
            stroke="#242323"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="74" cy="76" r={isThinking ? 3.5 : 4.2} fill="#242323" />
          <circle cx="106" cy="76" r={isThinking ? 3.5 : 4.2} fill="#242323" />
          <circle cx="75.5" cy="74.5" r="1.4" fill="#fff" />
          <circle cx="107.5" cy="74.5" r="1.4" fill="#fff" />
        </>
      )}

      {/* White friendly mustache */}
      <path
        d="M72 92q9-7 18-1 9-6 18 1-8 5-18 1-10 4-18-1z"
        fill="#f8f6f2"
        stroke="#d6cfc4"
        strokeWidth="1"
      />

      {/* Mouth per state */}
      {isSpeaking ? (
        <ellipse cx="90" cy="98" rx="8" ry="5.5" fill="#7a1c1c" />
      ) : isConfused ? (
        <path
          d="M82 99q8-3 16 1"
          fill="none"
          stroke="#7a1c1c"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : isThinking ? (
        <path
          d="M84 98h12"
          fill="none"
          stroke="#7a1c1c"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : isHappy ? (
        <path
          d="M78 96q12 12 24 0"
          fill="#7a1c1c"
          stroke="#7a1c1c"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M80 96q10 8 20 0"
          fill="none"
          stroke="#7a1c1c"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      )}

      {/* Gentle hand wave when idle/happy or lantern accent */}
      {isListening && (
        <g transform="translate(132 104)">
          <circle cx="0" cy="0" r="13" fill="#c59b27" opacity="0.25" />
          <path
            d="M-3-6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM-7 0a7 7 0 0 0 14 0M0 7v4"
            fill="none"
            stroke="#7a1c1c"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}

const SIZE_CLASSES = {
  sm: "h-24 w-24",
  md: "h-36 w-36",
  lg: "h-44 w-44 sm:h-48 sm:w-48",
};

export default function AngkuParesoAvatar({
  state = "idle",
  size = "lg",
  showBadge = true,
  showHint = true,
  caption = "",
  className = "",
}) {
  const safeState = STATE_META[state] ? state : "idle";
  const meta = STATE_META[safeState];
  const imgSrc = ANGKU_IMAGE_MAP[safeState] || ANGKU_IMAGE_MAP.idle;
  const [failedSrc, setFailedSrc] = useState("");
  const imgError = failedSrc === imgSrc;

  const StatusIcon = meta.Icon;
  const isListening = safeState === "listening";
  const isThinking = safeState === "thinking";
  const isSpeaking = safeState === "speaking";
  const isCelebrating = safeState === "celebrating";

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div
        className={`relative flex items-center justify-center rounded-full p-1.5 transition-transform duration-300 ${
          SIZE_CLASSES[size] || SIZE_CLASSES.lg
        } ${isCelebrating ? "animate-bounce" : ""}`}
        style={{
          background: `radial-gradient(circle at 30% 25%, #fffefa, ${meta.softBg})`,
          border: `3px solid ${meta.accent}`,
          boxShadow: `0 12px 28px ${meta.ring}`,
        }}
      >
        {/* Ring pulse while microphone is active */}
        {isListening && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full border-2 animate-ping"
            style={{ borderColor: "#c59b27", opacity: 0.55 }}
          />
        )}

        {/* Speaking wave halo */}
        {isSpeaking && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-full border-2 animate-pulse"
            style={{ borderColor: "#0f766e", opacity: 0.5 }}
          />
        )}

        <div className="h-full w-full overflow-hidden rounded-full bg-[#fffaf0]">
          {!imgError ? (
            <img
              key={imgSrc}
              src={imgSrc}
              alt={`Angku Pareso - ${meta.label}`}
              className="h-full w-full object-contain"
              onError={() => setFailedSrc(imgSrc)}
            />
          ) : (
            <FallbackAngkuSvg state={safeState} />
          )}
        </div>
      </div>

      {showBadge && (
        <div
          className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-semibold shadow-sm"
          style={{
            backgroundColor: meta.softBg,
            color: meta.accent,
            border: `1.5px solid ${meta.accent}33`,
          }}
        >
          <StatusIcon
            size={15}
            className={isThinking ? "animate-spin" : ""}
            aria-hidden="true"
          />
          <span>{meta.label}</span>
        </div>
      )}

      {showHint && (
        <p className="mt-1.5 max-w-[220px] text-xs leading-relaxed text-[#716b65]">
          {caption || meta.hint}
        </p>
      )}
    </div>
  );
}

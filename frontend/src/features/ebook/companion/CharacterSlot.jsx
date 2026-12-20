import { useState } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  Mic,
  PartyPopper,
  Send,
  ShieldAlert,
  Smile,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import AngkuParesoAvatar from "./AngkuParesoAvatar";
import { resolveExpressionKey } from "./angkuExpressions";

const STATE_BADGES = {
  idle: { label: "Siap Menemani", color: "#255246", Icon: Sparkles },
  listening: { label: "Mendengarkan...", color: "#9E6C18", Icon: Mic },
  thinking: { label: "Berpikir...", color: "#665A4E", Icon: Loader2 },
  speaking: { label: "Bercerita", color: "#9E3325", Icon: Volume2 },
  happy: { label: "Bangga!", color: "#236B48", Icon: CheckCircle2 },
  confused: { label: "Memberi Petunjuk", color: "#9E3325", Icon: HelpCircle },
  angry: { label: "Menegur Santun", color: "#9E3325", Icon: ShieldAlert },
  laughing: { label: "Tertawa Hangat", color: "#9E6C18", Icon: Smile },
  celebrating: { label: "Luar Biasa!", color: "#9E6C18", Icon: PartyPopper },
};

/**
 * Ruang Karakter Pemandu Angku Pareso 60fps di dalam halaman buku.
 * Tetap menerima prop opsional `renderCharacter` sebagai override kustom,
 * dan secara default merender `<AngkuParesoAvatar />` terartikulasi dengan lip-sync.
 */
export default function CharacterSlot({
  companion,
  renderCharacter = null,
  compact = false,
  camera = "bust",
}) {
  const [textInput, setTextInput] = useState("");

  const {
    avatarState = "idle",
    dialogue = "",
    dialogueTitle = "Angku Pareso",
    quickActions = [],
    needsHelpChips = false,
    autoSpeak = false,
    setAutoSpeak,
    isProcessing = false,
    gestureSignal = null,
    speech = {},
    executeQuickAction,
    handleUserInput,
    startMicCommand,
    speakCurrentBubble,
  } = companion || {};

  const safeState = resolveExpressionKey(avatarState);
  const badge = STATE_BADGES[safeState] || STATE_BADGES.idle;
  const BadgeIcon = badge.Icon;

  function onSubmit(e) {
    e.preventDefault();
    const q = textInput.trim();
    if (!q) return;
    setTextInput("");
    handleUserInput?.(q);
  }

  return (
    <aside
      aria-label="Angku Pareso dan Kontrol Suara"
      className={`rounded-xl border border-[#E0D3BC] bg-[#F8F1E3] p-3 ${
        compact ? "space-y-2.5" : "space-y-3"
      }`}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-stretch">
        {/* LIVE 60FPS ANGKU PARESO RIG */}
        <div className="sm:col-span-5 flex flex-col justify-between rounded-xl border border-[#E5D3AE] bg-gradient-to-b from-[#FFFDF8] to-[#FAF3E4] px-1.5 pt-1.5 pb-1 relative overflow-hidden">
          <div className="flex items-center justify-between gap-1 text-[11px] font-bold px-1">
            <span
              className="inline-flex items-center gap-1 truncate"
              style={{ color: badge.color }}
            >
              <BadgeIcon
                size={12}
                className={safeState === "thinking" ? "animate-spin" : ""}
              />
              {badge.label}
            </span>
            <button
              type="button"
              onClick={() => setAutoSpeak?.((prev) => !prev)}
              aria-label={autoSpeak ? "Matikan suara otomatis" : "Nyalakan suara otomatis"}
              title={autoSpeak ? "Suara Otomatis: ON" : "Suara Otomatis: OFF"}
              className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                autoSpeak
                  ? "border-[#14453D] bg-[#14453D] text-white"
                  : "border-[#DDD0B5] bg-white text-[#58615B] hover:text-[#14453D]"
              }`}
            >
              {autoSpeak ? <Volume2 size={11} /> : <VolumeX size={11} />}
            </button>
          </div>

          {typeof renderCharacter === "function" ? (
            <div className="my-0.5 flex min-h-[108px] items-center justify-center">
              {renderCharacter({
                avatarState: safeState,
                isSpeaking: Boolean(speech.isSpeaking),
                isListening: Boolean(speech.isListening),
                mouthLevel: Number(speech.mouthLevel || 0),
                gestureSignal,
                dialogue,
                camera,
              })}
            </div>
          ) : (
            <div
              className={`flex items-end justify-center overflow-hidden ${
                compact ? "h-[164px]" : "h-[186px]"
              }`}
            >
              <AngkuParesoAvatar
                avatarState={safeState}
                isSpeaking={Boolean(speech.isSpeaking)}
                mouthLevel={Number(speech.mouthLevel || 0)}
                gestureSignal={gestureSignal}
                camera={camera}
                className="h-full w-full"
              />
            </div>
          )}

          {speech.isSpeaking && (
            <div
              className="pointer-events-none absolute bottom-1.5 left-0 right-0 flex h-2.5 items-end justify-center gap-0.5"
              aria-hidden="true"
            >
              <span className="angku-eq-bar h-2.5 w-0.5 rounded-full bg-[#C98D2B]" />
              <span className="angku-eq-bar h-2.5 w-0.5 rounded-full bg-[#9E3325]" />
              <span className="angku-eq-bar h-2.5 w-0.5 rounded-full bg-[#C98D2B]" />
              <span className="angku-eq-bar h-2.5 w-0.5 rounded-full bg-[#9E3325]" />
            </div>
          )}
        </div>

        {/* LIVE VOICE DIALOGUE & INTERACTIVE COMMAND BOX */}
        <div className="sm:col-span-7 flex flex-col justify-between gap-2">
          <div className="rounded-xl border border-[#DDD0B6] bg-[#FFFDF8] p-2.5 flex-1 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="truncate text-[11px] font-bold text-[#9E3325]">
                  {dialogueTitle}
                </span>
              </div>
              <button
                type="button"
                onClick={speakCurrentBubble}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-0.5 text-[11px] font-bold transition ${
                  speech.isSpeaking
                    ? "bg-[#9E3325] text-white"
                    : "border border-[#DDD0B6] bg-[#FAF4E6] text-[#3D2E22] hover:border-[#9E3325]"
                }`}
              >
                <Volume2 size={12} className={speech.isSpeaking ? "text-[#FCE79C]" : "text-[#C98D2B]"} />
                {speech.isSpeaking ? "Berhenti" : "Dengar"}
              </button>
            </div>

            <motion.p
              key={dialogue}
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs leading-relaxed text-[#2A211B] max-h-[84px] overflow-y-auto pr-1"
            >
              {dialogue}
            </motion.p>

            {speech.isListening && (
              <p className="rounded bg-[#FAF3E4] border border-[#E5D3AE] px-2 py-1 text-[10px] font-medium text-[#7A5312]">
                {speech.transcript
                  ? `Terdengar: "${speech.transcript}"`
                  : "Silakan bicara sekarang..."}
              </p>
            )}

            {speech.speechError && (
              <p className="rounded bg-[#FDF0EE] px-2 py-1 text-[10px] text-[#9E3325]">
                {speech.speechError}
              </p>
            )}

            {needsHelpChips && quickActions?.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1 border-t border-[#EFE7D4]">
                {quickActions.slice(0, 2).map((act) => (
                  <button
                    key={`${act.action}-${act.label}`}
                    type="button"
                    onClick={() => executeQuickAction?.(act)}
                    className="rounded-md border border-[#DDD0B6] bg-[#FAF4E6] px-2 py-0.5 text-[10px] font-bold text-[#3D2E22] hover:border-[#9E3325]"
                  >
                    {act.label} →
                  </button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex gap-1.5">
            <button
              type="button"
              onClick={
                speech.isListening
                  ? () => speech.stopListening?.({ discard: false })
                  : startMicCommand
              }
              aria-label={speech.isListening ? "Sedang mendengarkan, ketuk untuk selesai" : "Bicara perintah"}
              aria-pressed={Boolean(speech.isListening)}
              title={
                speech.isListening
                  ? "Sedang mendengarkan — ketuk untuk selesai"
                  : "Ketuk untuk bicara (id-ID)"
              }
              className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
                speech.isListening
                  ? "border-[#9E3325] bg-[#9E3325] text-white shadow-sm"
                  : "border-[#D4C3A3] bg-[#FFFDF8] text-[#3D2E22] hover:border-[#9E3325]"
              }`}
            >
              {speech.isListening && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#9E3325] animate-ping opacity-60"
                />
              )}
              <Mic size={14} className="relative z-10" />
            </button>

            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={
                speech.isListening
                  ? speech.transcript || "Mendengarkan suara..."
                  : "Tanya Angku atau ketik 'bab 3'..."
              }
              className="min-w-0 flex-1 rounded-xl border border-[#D4C3A3] bg-[#FFFDF8] px-2.5 py-1.5 text-xs text-[#2A211B] placeholder:text-[#8E8172] focus:border-[#9E3325] focus:outline-none"
            />

            <button
              type="submit"
              disabled={isProcessing}
              aria-label="Kirim pesan"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#9E3325] text-white hover:bg-[#7D261A] transition disabled:opacity-60"
            >
              {isProcessing ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}

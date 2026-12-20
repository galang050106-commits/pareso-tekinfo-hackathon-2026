import { useState } from "react";
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { ANGKU_IMAGE_MAP } from "../../../shared/contracts";

/**
 * Uncluttered 2.5D Living Companion Stage for Angku Pareso.
 * Renders the transparent PNG cleanly directly on the book paper (no circular border or SaaS card box),
 * with subtle breathing/cursor-tilt 2.5D depth, one dialogue bubble, and a clean input bar.
 */
export default function Angku25DStage({
  companion,
  onQuickAction,
  minimalCoverMode = false,
}) {
  const [inputText, setInputText] = useState("");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [failedSrc, setFailedSrc] = useState("");

  const imgSrc = ANGKU_IMAGE_MAP[companion.avatarState] || ANGKU_IMAGE_MAP.idle;
  const showFallback = failedSrc === imgSrc;
  const isListening = companion.speech.isListening;
  const isSpeaking = companion.speech.isSpeaking;

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 8).toFixed(2)),
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0 });
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    const clean = inputText.trim();
    if (!clean) return;
    companion.submitCommand(clean);
    setInputText("");
  }

  return (
    <aside
      aria-label="Angku Pareso"
      className={`companion-plain ${minimalCoverMode ? "is-cover-mode" : ""}`}
    >
      {/* Pure 2.5D Floating Transparent Illustration (No Circle Frame / Box!) */}
      <div
        className="companion-figure-zone"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div
          className={`companion-25d-mover ${isSpeaking ? "is-speaking" : "is-breathing"}`}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {!showFallback ? (
            <img
              src={imgSrc}
              alt="Angku Pareso"
              className={`companion-png ${isListening ? "is-listening-glow" : ""}`}
              onError={() => setFailedSrc(imgSrc)}
            />
          ) : (
            <div className="companion-emoji-fallback" aria-label="Angku Pareso">
              <span>👴🏽</span>
            </div>
          )}
          <div className="companion-soft-shadow" aria-hidden="true" />
        </div>
      </div>

      {/* Speech Bubble */}
      <div className="companion-speech" role="status" aria-live="polite">
        <p className="companion-speech-copy">{companion.bubbleText}</p>
        <div className="companion-speech-bar">
          <button
            type="button"
            onClick={() =>
              isSpeaking
                ? companion.speech.stopSpeaking()
                : companion.speech.speakText(companion.bubbleText, { returnState: "idle" })
            }
            className="companion-text-action"
          >
            <Volume2 size={15} aria-hidden="true" />
            <span>{isSpeaking ? "Diam" : "Dengarkan"}</span>
          </button>

          <button
            type="button"
            onClick={companion.toggleAutoSpeak}
            className="companion-text-action"
            title={companion.autoSpeak ? "Matikan baca otomatis" : "Aktifkan baca otomatis"}
          >
            {companion.autoSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>{companion.autoSpeak ? "Auto-Suara: Hidup" : "Auto-Suara: Mati"}</span>
          </button>
        </div>
      </div>

      {!minimalCoverMode && (
        <>
          {companion.quickActions?.length > 0 && (
            <div className="companion-links">
              {companion.quickActions.slice(0, 2).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="companion-link-pill"
                  onClick={() => onQuickAction?.(item.action)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="companion-input-row">
            <label htmlFor="angku-talk-input" className="sr-only">
              Tanya atau perintahkan Angku Pareso
            </label>
            <input
              id="angku-talk-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Tanya atau bilang 'buka bab 3'..."
              className="companion-input"
            />
            <button
              type="button"
              onClick={
                isListening ? companion.speech.stopListening : companion.startVoiceCommand
              }
              className={`companion-icon-btn ${isListening ? "is-listening" : ""}`}
              aria-label={isListening ? "Berhenti dengar" : "Bicara ke Angku"}
            >
              {isListening ? <MicOff size={17} /> : <Mic size={17} />}
            </button>
            <button
              type="submit"
              className="companion-send"
              aria-label="Kirim"
            >
              <Send size={16} />
            </button>
          </form>
        </>
      )}
    </aside>
  );
}

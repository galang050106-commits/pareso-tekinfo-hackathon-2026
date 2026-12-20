import { useCallback, useState } from "react";
import { useSpeechIO } from "../../siswa/hooks/useSpeechIO";
import {
  getGreetingForView,
  normalizeExpressionState,
  resolveCharacterAction,
} from "./companionIntentRouter";

/**
 * Orchestrates Angku Pareso 2.5D companion state, speech output/input,
 * proactive storytelling, and natural language book navigation.
 */
export function useCompanionController({ onNavigate, getContext }) {
  const [avatarState, setAvatarState] = useState("idle");
  const [bubbleText, setBubbleText] = useState(getGreetingForView("cover"));
  const [quickActions, setQuickActions] = useState([
    { label: "Buka Buku Sekarang", action: { kind: "chapter", chapterId: "bab_1", pageIndex: 0 } },
    { label: "Lihat Daftar Isi", action: { kind: "toc", tab: "isi" } },
  ]);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [lastActionNote, setLastActionNote] = useState("");

  const speech = useSpeechIO({
    onStateChange: (nextState) => setAvatarState(nextState),
  });

  const speakIfEnabled = useCallback(
    (text, { audioKey = "", returnState = "idle", forceSpeak = false } = {}) => {
      if (!autoSpeak && !forceSpeak) {
        setAvatarState(returnState);
        return;
      }
      speech.speakText(text, { audioKey, returnState });
    },
    [autoSpeak, speech]
  );

  const announce = useCallback(
    ({
      text,
      state = "speaking",
      returnState = "idle",
      audioKey = "",
      actions = null,
      forceSpeak = false,
      note = "",
    }) => {
      const safeState = normalizeExpressionState(state);
      setBubbleText(text);
      setLastActionNote(note);
      if (actions) setQuickActions(actions);
      setAvatarState(safeState);

      if (autoSpeak || forceSpeak) {
        speech.speakText(text, { audioKey, returnState });
      }
    },
    [autoSpeak, speech]
  );

  const greetForContext = useCallback(
    (viewKey, customText = "", customState = "idle", actions = null, readText = "") => {
      const text = customText || getGreetingForView(viewKey);
      const safeState = normalizeExpressionState(customState);
      setBubbleText(text);
      setLastActionNote("");
      if (actions) setQuickActions(actions);
      setAvatarState(safeState);
      if (autoSpeak) {
        speech.speakText(readText || text, {
          returnState: safeState === "speaking" ? "idle" : safeState,
        });
      }
    },
    [autoSpeak, speech]
  );

  const submitCommand = useCallback(
    (rawText) => {
      const clean = String(rawText || "").trim();
      if (!clean) return null;

      setAvatarState("thinking");
      const ctx = getContext ? getContext() : {};
      const resolved = resolveCharacterAction(clean, ctx);

      setBubbleText(resolved.reply);
      setQuickActions(resolved.quickActions || []);
      setLastActionNote(
        resolved.type === "NAVIGATE"
          ? "Angku membuka halaman sesuai permintaanmu"
          : resolved.type === "CLARIFY"
            ? "Angku membantumu memilih langkah berikutnya"
            : ""
      );

      if (resolved.type === "NAVIGATE" && resolved.target) {
        onNavigate?.(resolved.target);
      }

      speakIfEnabled(resolved.reply, {
        returnState: resolved.avatarState === "speaking" ? "idle" : resolved.avatarState,
      });

      return resolved;
    },
    [getContext, onNavigate, speakIfEnabled]
  );

  const startVoiceCommand = useCallback(() => {
    speech.startListening((spokenText) => {
      if (spokenText) {
        submitCommand(spokenText);
      }
    });
  }, [speech, submitCommand]);

  const toggleAutoSpeak = useCallback(() => {
    setAutoSpeak((prev) => {
      const next = !prev;
      if (!next) {
        speech.stopSpeaking();
      }
      return next;
    });
  }, [speech]);

  return {
    avatarState,
    bubbleText,
    quickActions,
    autoSpeak,
    lastActionNote,
    speech,
    announce,
    greetForContext,
    submitCommand,
    startVoiceCommand,
    toggleAutoSpeak,
  };
}

import { useCallback, useEffect, useRef, useState } from "react";
import { apiClient } from "../../../shared/apiClient";
import pack from "../data/companion_character_pack.json";
import {
  buildHoverPrompt,
  personalizeCallText,
  resolveCharacterAction,
  resolveUserCall,
} from "./companionIntentRouter";
import { useEbookVoice } from "./useEbookVoice";

const CALL_PREF_KEY = "pareso_user_call_v1";

function loadSavedCallPref() {
  if (typeof window === "undefined") return { mode: "anak", customName: "", customShort: "" };
  try {
    const raw = window.localStorage?.getItem(CALL_PREF_KEY);
    if (!raw) return { mode: "anak", customName: "", customShort: "" };
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.mode === "anak" || parsed.mode === "cucu" || parsed.mode === "custom")) {
      return {
        mode: parsed.mode,
        customName: String(parsed.customName || "").trim(),
        customShort: String(parsed.customShort || "").trim(),
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return { mode: "anak", customName: "", customShort: "" };
}

/**
 * Controller terpusat untuk Karakter AI Angku Pareso 60fps:
 * - Mengelola ekspresi dual-channel (`avatarState` + bicara `speech.isSpeaking` + `mouthLevel`)
 * - Sapaan proaktif per halaman, micro-gestures (`wave`, `nod`, `blink`, `emphasis`, `shake`, `chuckle`)
 * - Hover-to-ask -> click-to-explain ringan tanpa pop-up konfirmasi
 * - Hybrid Intent Router (Lokal <5ms + Gemini opsional via backend) + panggilan personal user
 */
export function useCompanionController({
  currentPage = "cover",
  currentRegion = "padang",
  phase = "fase_b",
  offlineMode = false,
  onNavigate,
  onSelectRegion,
  onOpenKamus,
  onOpenXray,
  onOpenProjector,
  onCloseProjector,
  onScrollQuiz,
} = {}) {
  const initialGreeting = pack.chapter_greetings.cover;
  const [userCallPref, setUserCallPref] = useState(loadSavedCallPref);
  const [avatarState, setAvatarState] = useState(initialGreeting.avatarState || "idle");
  const [dialogue, setDialogue] = useState(() =>
    personalizeCallText(initialGreeting.text, loadSavedCallPref())
  );
  const [dialogueTitle, setDialogueTitle] = useState("Sapaan Awal");
  const [quickActions, setQuickActions] = useState(initialGreeting.quickActions || []);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [needsHelpChips, setNeedsHelpChips] = useState(false);
  const [gestureSignal, setGestureSignal] = useState({ type: "idle", seq: 0 });

  const reqCounter = useRef(0);
  const handleInputRef = useRef(null);
  const peekSnapshotRef = useRef(null);
  const enterTimerRef = useRef(0);
  const leaveTimerRef = useRef(0);
  const revealTimerRef = useRef(0);
  const revisitIdxRef = useRef(0);

  const emitGesture = useCallback((type) => {
    if (!type) return;
    setGestureSignal((prev) => ({ type, seq: prev.seq + 1 }));
  }, []);

  const speech = useEbookVoice({
    offlineMode,
    onStateChange: (nextState) => {
      setAvatarState(nextState);
    },
    onWordEmphasis: () => {
      emitGesture("emphasis");
    },
  });

  const pText = useCallback(
    (txt, overridePref = null) =>
      personalizeCallText(txt, overridePref || userCallPref),
    [userCallPref]
  );

  const clearHoverTimers = useCallback(() => {
    window.clearTimeout(enterTimerRef.current);
    window.clearTimeout(leaveTimerRef.current);
  }, []);

  const clearRevealTimer = useCallback(() => {
    window.clearTimeout(revealTimerRef.current);
    revealTimerRef.current = 0;
  }, []);

  const speakAndReveal = useCallback(
    ({
      text,
      forceSpeak = false,
      audioKey = "",
      speakState = "speaking",
      returnState = "idle",
      persona = "angku",
      onReveal,
      delayRevealForAudio = false,
    }) => {
      clearRevealTimer();
      if (!text) {
        onReveal?.();
        return;
      }

      const shouldSpeak = forceSpeak || autoSpeak;
      if (!shouldSpeak) {
        onReveal?.();
        setAvatarState(returnState);
        return;
      }

      if (!delayRevealForAudio) {
        onReveal?.();
        speech.speakText(text, { audioKey, speakState, returnState, persona });
        return;
      }

      let revealed = false;
      const revealOnce = () => {
        if (revealed) return;
        revealed = true;
        clearRevealTimer();
        onReveal?.();
      };

      // Safety guard: keep text synced with first-time Gemini TTS (~6-7s), never hang if network stalls
      revealTimerRef.current = window.setTimeout(revealOnce, 8500);
      speech.speakText(text, {
        audioKey,
        speakState,
        returnState,
        persona,
        onStart: revealOnce,
      });
    },
    [autoSpeak, clearRevealTimer, speech]
  );

  const greetPage = useCallback(
    (pageKey, subPage = 1, customText = "", { isRevisit = false } = {}) => {
      clearHoverTimers();
      peekSnapshotRef.current = null;
      const compositeKey = `${pageKey}:${subPage}`;
      const hasComposite = Boolean(pack.chapter_greetings?.[compositeKey]);
      const resolvedKey = hasComposite
        ? compositeKey
        : pack.chapter_greetings?.[pageKey]
          ? pageKey
          : "toc";
      const greeting = pack.chapter_greetings[resolvedKey];

      const revisitLines = [
        {
          key: "ebook/revisit_1",
          text: "Halaman ko paralu disimak elok-elok, sebab dasar adat indak cukup dibaco sakali.",
        },
        {
          key: "ebook/revisit_2",
          text: "Kembali ka halaman ko rancak, asal dipahami maknanyo bukan cuma dihafal.",
        },
        {
          key: "ebook/revisit_3",
          text: "Di siko ado nilai luhur nan patuik ditimbang ulang dengan pikiran janiah.",
        },
      ];

      let rawText = customText;
      let autoAudioKey = "";
      const isDefaultCall = userCallPref.mode === "anak";

      if (!rawText) {
        if (isRevisit) {
          if (pageKey === "cover") {
            rawText =
              "Halaman muko buku ko kembali dibuka. Pegang niat elok sabalum manyimak isinyo.";
            if (isDefaultCall) autoAudioKey = "ebook/revisit_cover";
          } else {
            const pick = revisitLines[revisitIdxRef.current % revisitLines.length];
            revisitIdxRef.current += 1;
            rawText = pick.text;
            if (isDefaultCall) autoAudioKey = pick.key;
          }
        } else {
          rawText = greeting.text;
          if (isDefaultCall) {
            autoAudioKey = `ebook/greet_${resolvedKey.replace(":", "_")}`;
          }
        }
      } else if (pageKey === "cover" && !isRevisit && isDefaultCall) {
        autoAudioKey = "ebook/greet_cover";
      }

      const textToSay = pText(rawText);
      const nextState = isRevisit ? "happy" : greeting.avatarState || "idle";
      speakAndReveal({
        text: textToSay,
        forceSpeak: false,
        audioKey: autoAudioKey,
        speakState: nextState === "celebrating" ? "celebrating" : "speaking",
        returnState: nextState,
        delayRevealForAudio: autoSpeak && pageKey !== "cover",
        onReveal: () => {
          setDialogueTitle("Angku Pareso");
          setDialogue(textToSay);
          setQuickActions(greeting.quickActions || []);
          setNeedsHelpChips(false);
          if (nextState === "idle") emitGesture("wave");
          else if (nextState === "happy" || nextState === "celebrating") emitGesture("nod");
        },
      });
    },
    [autoSpeak, clearHoverTimers, emitGesture, pText, speakAndReveal, userCallPref.mode]
  );

  const tellStory = useCallback(
    ({
      title = "Cerita Daerah",
      text,
      audioKey = "",
      nextState = "speaking",
      actions = null,
      forceSpeak = false,
      persona = "angku",
    }) => {
      if (!text) return;
      clearHoverTimers();
      peekSnapshotRef.current = null;
      const personalized = pText(text);
      const isDefaultCall = userCallPref.mode === "anak";
      speakAndReveal({
        text: personalized,
        forceSpeak,
        audioKey: isDefaultCall ? audioKey : "",
        speakState: nextState,
        returnState: nextState === "speaking" ? "happy" : nextState,
        persona,
        delayRevealForAudio: (forceSpeak || autoSpeak) && !audioKey,
        onReveal: () => {
          setDialogueTitle(title);
          setDialogue(personalized);
          if (actions) setQuickActions(actions);
          setNeedsHelpChips(false);
          if (nextState === "laughing") emitGesture("chuckle");
          else if (nextState === "happy" || nextState === "celebrating") emitGesture("nod");
        },
      });
    },
    [autoSpeak, clearHoverTimers, emitGesture, pText, speakAndReveal, userCallPref.mode]
  );

  const explainElement = useCallback(
    ({
      title = "Penjelasan Adat",
      explanation,
      audioKey = "",
      forceSpeak = true,
      persona = "angku",
      state = "confused",
    }) => {
      if (!explanation) return;
      clearHoverTimers();
      peekSnapshotRef.current = null;
      const personalized = pText(explanation);
      const isDefaultCall = userCallPref.mode === "anak";
      speakAndReveal({
        text: personalized,
        forceSpeak,
        audioKey: isDefaultCall ? audioKey : "",
        speakState: state,
        returnState: "happy",
        persona,
        delayRevealForAudio: (forceSpeak || autoSpeak) && !audioKey,
        onReveal: () => {
          setDialogueTitle(title);
          setDialogue(personalized);
          setNeedsHelpChips(false);
          emitGesture("nod");
        },
      });
    },
    [autoSpeak, clearHoverTimers, emitGesture, pText, speakAndReveal, userCallPref.mode]
  );

  const reactToScore = useCallback(
    ({ score = 80, feedback, audioKey = "", forceSpeak = false, violation = "" }) => {
      clearHoverTimers();
      peekSnapshotRef.current = null;
      const num = Number(score);
      const isRudeViolation = violation === "kata_ganti_kasar";
      const nextState = isRudeViolation
        ? "angry"
        : num >= 92
          ? "celebrating"
          : num >= 75
            ? "happy"
            : "confused";
      const persona = num >= 88 ? "celebrate" : "angku";
      const personalized = pText(feedback);
      const isDefaultCall = userCallPref.mode === "anak";

      speakAndReveal({
        text: personalized,
        forceSpeak,
        audioKey: isDefaultCall ? audioKey : "",
        speakState: nextState,
        returnState: nextState,
        persona,
        delayRevealForAudio: (forceSpeak || autoSpeak) && !audioKey,
        onReveal: () => {
          setDialogueTitle(
            isRudeViolation
              ? "Pengingat Adab"
              : num >= 75
                ? "Rancak Bana!"
                : "Petunjuk Angku"
          );
          setDialogue(personalized);
          setNeedsHelpChips(false);
          if (isRudeViolation) emitGesture("shake");
          else emitGesture("nod");
        },
      });
    },
    [autoSpeak, clearHoverTimers, emitGesture, pText, speakAndReveal, userCallPref.mode]
  );

  /**
   * Silent non-intrusive hover teaser (180ms debounce):
   * Shifts Angku into `thinking` + quick blink and shows an inviting prompt without popup buttons.
   */
  const peekElement = useCallback(
    ({ kind = "item", title = "" } = {}) => {
      if (speech.isSpeaking || speech.isListening || isProcessing || !title) return;
      window.clearTimeout(leaveTimerRef.current);
      window.clearTimeout(enterTimerRef.current);

      enterTimerRef.current = window.setTimeout(() => {
        if (speech.isSpeaking || speech.isListening || isProcessing) return;
        if (!peekSnapshotRef.current) {
          peekSnapshotRef.current = {
            avatarState,
            dialogueTitle,
            dialogue,
          };
        }
        const prompt = buildHoverPrompt(kind, title, pText);
        setAvatarState("thinking");
        emitGesture("blink");
        setDialogueTitle(`Tentang ${title}`);
        setDialogue(prompt);
      }, 180);
    },
    [
      avatarState,
      dialogue,
      dialogueTitle,
      emitGesture,
      isProcessing,
      pText,
      speech.isListening,
      speech.isSpeaking,
    ]
  );

  const clearPeek = useCallback(() => {
    window.clearTimeout(enterTimerRef.current);
    window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => {
      const snap = peekSnapshotRef.current;
      if (!snap || speech.isSpeaking || speech.isListening) return;
      peekSnapshotRef.current = null;
      setAvatarState(snap.avatarState || "idle");
      setDialogueTitle(snap.dialogueTitle || "Angku Pareso");
      setDialogue(snap.dialogue || "");
    }, 220);
  }, [speech.isListening, speech.isSpeaking]);

  const executeQuickAction = useCallback(
    (actionItem) => {
      if (!actionItem) return;
      const { action, target, subPage = 1, regionId } = actionItem;
      if (action === "NAVIGATE" && target) {
        onNavigate?.(target, subPage);
      } else if (action === "NAVIGATE_REGION" && regionId) {
        onSelectRegion?.(regionId);
      } else if (action === "OPEN_KAMUS") {
        onOpenKamus?.();
      } else if (action === "OPEN_XRAY") {
        onOpenXray?.();
      } else if (action === "OPEN_PROJECTOR") {
        onOpenProjector?.();
      } else if (action === "CLOSE_PROJECTOR") {
        onCloseProjector?.();
      } else if (action === "SCROLL_QUIZ") {
        onScrollQuiz?.();
      } else if (action === "COMMAND" && actionItem.cmd) {
        handleInputRef.current?.(actionItem.cmd);
      }
    },
    [
      onCloseProjector,
      onNavigate,
      onOpenKamus,
      onOpenProjector,
      onOpenXray,
      onScrollQuiz,
      onSelectRegion,
    ]
  );

  const handleUserInput = useCallback(
    async (rawText) => {
      clearHoverTimers();
      peekSnapshotRef.current = null;
      const clean = String(rawText || "").trim();
      const myReqId = ++reqCounter.current;

      setAvatarState("thinking");
      const localResult = resolveCharacterAction({
        input: clean,
        context: { currentPage, currentRegion, phase, callPref: userCallPref },
      });

      if (localResult.type === "SET_USER_CALL" && localResult.callPref) {
        setUserCallPref(localResult.callPref);
        try {
          window.localStorage?.setItem(
            CALL_PREF_KEY,
            JSON.stringify(localResult.callPref)
          );
        } catch {
          // Ignore storage restrictions
        }
      } else if (localResult.type === "NAVIGATE" && localResult.target) {
        onNavigate?.(localResult.target, localResult.subPage || 1, {
          skipAutoGreeting: true,
        });
      } else if (localResult.type === "NAVIGATE_REGION" && localResult.regionId) {
        onSelectRegion?.(localResult.regionId);
        onNavigate?.(localResult.target || "bab_1", 2, {
          skipAutoGreeting: true,
        });
      } else if (localResult.type === "OPEN_KAMUS") {
        onOpenKamus?.();
      } else if (localResult.type === "OPEN_PROJECTOR") {
        onOpenProjector?.();
      } else if (localResult.type === "OPEN_XRAY") {
        onOpenXray?.();
      }

      const revealLocal = () => {
        if (localResult.gesture) {
          emitGesture(localResult.gesture);
        }
        setDialogueTitle(
          localResult.type === "CLARIFY"
            ? "Angku Bantu Arahkan"
            : localResult.type === "ADAB_WARNING"
              ? "Pengingat Adab"
              : localResult.type === "NAVIGATE" || localResult.type === "NAVIGATE_REGION"
                ? "Membuka Halaman"
                : "Angku Pareso"
        );
        setDialogue(localResult.reply);
        setQuickActions(localResult.quickActions || []);
        setNeedsHelpChips(
          localResult.type === "CLARIFY" || localResult.type === "ADAB_WARNING"
        );
      };

      if (!localResult.needsCloud || offlineMode) {
        const targetState = localResult.avatarState || "idle";
        speakAndReveal({
          text: localResult.reply,
          forceSpeak: autoSpeak,
          speakState:
            targetState === "angry" ||
            targetState === "laughing" ||
            targetState === "happy" ||
            targetState === "confused"
              ? targetState
              : "speaking",
          returnState: targetState,
          persona: targetState === "laughing" ? "celebrate" : "angku",
          delayRevealForAudio: autoSpeak,
          onReveal: revealLocal,
        });
        return;
      }

      // Hold final text while Gemini + streaming TTS prepare, so text never flashes twice or runs ahead of voice
      clearRevealTimer();
      speech.stopSpeaking();
      setIsProcessing(true);
      setDialogueTitle("Angku Pareso");
      setDialogue("Angku timbang dulu, Nak...");
      setNeedsHelpChips(false);

      const { shortCall } = resolveUserCall(userCallPref);
      const cloudRes = await apiClient.companionChat({
        message: clean,
        current_chapter: currentPage,
        current_region: currentRegion,
        phase,
        user_call: shortCall,
        offline_mode: offlineMode,
      });
      if (myReqId !== reqCounter.current) return;

      if (!cloudRes.use_local_router && cloudRes.reply) {
        const cloudReply = pText(cloudRes.reply);
        const cloudState = cloudRes.avatar_state || "speaking";
        speakAndReveal({
          text: cloudReply,
          forceSpeak: autoSpeak,
          speakState: cloudState,
          returnState: cloudState === "speaking" ? "happy" : cloudState,
          persona:
            cloudState === "laughing" || cloudState === "celebrating"
              ? "celebrate"
              : "angku",
          delayRevealForAudio: autoSpeak,
          onReveal: () => {
            if (myReqId !== reqCounter.current) return;
            setIsProcessing(false);
            setDialogueTitle(
              cloudRes.intent === "adab_warning_angry"
                ? "Pengingat Adab"
                : "Angku Pareso"
            );
            setDialogue(cloudReply);
            if (Array.isArray(cloudRes.suggestions) && cloudRes.suggestions.length > 0) {
              setQuickActions(
                cloudRes.suggestions.map((s) => ({
                  label: s.label,
                  action: "COMMAND",
                  cmd: s.cmd,
                }))
              );
              setNeedsHelpChips(true);
            } else {
              setNeedsHelpChips(false);
            }
            if (cloudState === "angry") emitGesture("shake");
            else if (cloudState === "laughing") emitGesture("chuckle");
            else if (
              cloudState === "happy" ||
              cloudState === "confused" ||
              cloudState === "celebrating"
            ) {
              emitGesture("nod");
            }
          },
        });
      } else {
        speakAndReveal({
          text: localResult.reply,
          forceSpeak: autoSpeak,
          returnState: localResult.avatarState || "idle",
          delayRevealForAudio: autoSpeak,
          onReveal: () => {
            if (myReqId !== reqCounter.current) return;
            setIsProcessing(false);
            revealLocal();
          },
        });
      }
    },
    [
      autoSpeak,
      clearHoverTimers,
      clearRevealTimer,
      currentPage,
      currentRegion,
      emitGesture,
      offlineMode,
      onNavigate,
      onOpenKamus,
      onOpenProjector,
      onOpenXray,
      onSelectRegion,
      pText,
      phase,
      speakAndReveal,
      speech,
      userCallPref,
    ]
  );

  useEffect(() => {
    handleInputRef.current = handleUserInput;
  }, [handleUserInput]);

  useEffect(() => {
    return () => {
      clearHoverTimers();
      clearRevealTimer();
    };
  }, [clearHoverTimers, clearRevealTimer]);

  const startMicCommand = useCallback(() => {
    clearHoverTimers();
    peekSnapshotRef.current = null;
    speech.startListening({
      onFinal: (finalText) => {
        if (finalText) handleUserInput(finalText);
      },
    });
  }, [clearHoverTimers, handleUserInput, speech]);

  const speakCurrentBubble = useCallback(() => {
    if (speech.isSpeaking) {
      speech.stopSpeaking();
      setAvatarState("idle");
    } else {
      speech.speakText(dialogue, {
        speakState: avatarState === "idle" ? "speaking" : avatarState,
        returnState: avatarState === "speaking" ? "idle" : avatarState,
        persona: avatarState === "celebrating" ? "celebrate" : "angku",
      });
    }
  }, [avatarState, dialogue, speech]);

  return {
    avatarState,
    dialogue,
    dialogueTitle,
    quickActions,
    autoSpeak,
    setAutoSpeak,
    isProcessing,
    needsHelpChips,
    gestureSignal,
    speech,
    userCallPref,
    greetPage,
    tellStory,
    explainElement,
    reactToScore,
    peekElement,
    clearPeek,
    emitGesture,
    executeQuickAction,
    handleUserInput,
    startMicCommand,
    speakCurrentBubble,
    setAvatarState,
  };
}

import { useCallback, useEffect, useRef, useState } from "react";

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

/**
 * Speech I/O hook for Student Mode:
 * - STT via Web Speech API (id-ID) with graceful fallback message
 * - Audio MP3 playback from /audio/<audioKey> with automatic TTS fallback
 *   (handles Vite SPA 200 OK HTML fallback cleanly via audio.onerror)
 * - Syncs Angku Pareso avatar state via onStateChange callback
 */
export function useSpeechIO({ onStateChange } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [speechError, setSpeechError] = useState("");
  const [lastAudioSource, setLastAudioSource] = useState(""); // 'mp3' | 'tts' | 'none'

  const recognitionRef = useRef(null);
  const audioRef = useRef(null);
  const stateCbRef = useRef(onStateChange);

  useEffect(() => {
    stateCbRef.current = onStateChange;
  }, [onStateChange]);

  const sttSupported = Boolean(getSpeechRecognitionCtor());
  const ttsSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const notifyState = useCallback((nextState) => {
    stateCbRef.current?.(nextState);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors when already stopped
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const speakWithTTS = useCallback(
    (text, { returnState = "idle", rate = 0.92 } = {}) => {
      const cleanText = String(text || "").trim();
      if (!cleanText || !ttsSupported) {
        setIsSpeaking(false);
        setLastAudioSource("none");
        notifyState(returnState);
        return false;
      }

      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = "id-ID";
        utterance.rate = rate;
        utterance.pitch = 1.02;

        // Prefer Indonesian voice if available on the device
        const voices = window.speechSynthesis.getVoices?.() || [];
        const idVoice = voices.find((v) =>
          v.lang?.toLowerCase().startsWith("id")
        );
        if (idVoice) utterance.voice = idVoice;

        utterance.onstart = () => {
          setIsSpeaking(true);
          setLastAudioSource("tts");
          notifyState("speaking");
        };
        utterance.onend = () => {
          setIsSpeaking(false);
          notifyState(returnState);
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          notifyState(returnState);
        };

        setIsSpeaking(true);
        setLastAudioSource("tts");
        notifyState("speaking");
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        setIsSpeaking(false);
        setLastAudioSource("none");
        notifyState(returnState);
        return false;
      }
    },
    [notifyState, ttsSupported]
  );

  /**
   * Play native Minangkabau MP3 first (/audio/<audioKey>).
   * Automatically falls back to Web Speech TTS (id-ID) if MP3 is missing or fails to decode.
   */
  const speakText = useCallback(
    (text, { audioKey = "", returnState = "idle", rate = 0.92 } = {}) => {
      stopListening();
      stopSpeaking();
      setSpeechError("");

      const normalizedKey = String(audioKey || "").trim();
      if (!normalizedKey) {
        return speakWithTTS(text, { returnState, rate });
      }

      const fileName = normalizedKey.endsWith(".mp3")
        ? normalizedKey
        : `${normalizedKey}.mp3`;
      const audioUrl = `/audio/${fileName}`;

      try {
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        let fellBack = false;

        const fallbackToTts = () => {
          if (fellBack) return;
          fellBack = true;
          audioRef.current = null;
          speakWithTTS(text, { returnState, rate });
        };

        audio.onplaying = () => {
          setIsSpeaking(true);
          setLastAudioSource("mp3");
          notifyState("speaking");
        };
        audio.onended = () => {
          if (audioRef.current === audio) audioRef.current = null;
          setIsSpeaking(false);
          notifyState(returnState);
        };
        audio.onerror = fallbackToTts;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(fallbackToTts);
        }
        return true;
      } catch {
        return speakWithTTS(text, { returnState, rate });
      }
    },
    [notifyState, speakWithTTS, stopListening, stopSpeaking]
  );

  const startListening = useCallback(
    ({ onResult, onFinal } = {}) => {
      stopSpeaking();
      setSpeechError("");

      const RecognitionCtor = getSpeechRecognitionCtor();
      if (!RecognitionCtor) {
        setSpeechError(
          "Browser ini belum mendukung mikrofon otomatis. Kamu tetap bisa ketik kalimat atau tekan tombol sampel cepat!"
        );
        return false;
      }

      stopListening();

      try {
        const recognition = new RecognitionCtor();
        recognition.lang = "id-ID";
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;
        recognitionRef.current = recognition;

        recognition.onstart = () => {
          setIsListening(true);
          setTranscript("");
          notifyState("listening");
        };

        recognition.onresult = (event) => {
          let combined = "";
          let hasFinal = false;
          for (let i = 0; i < event.results.length; i += 1) {
            combined += event.results[i][0]?.transcript || "";
            if (event.results[i].isFinal) hasFinal = true;
          }
          const clean = combined.trim();
          setTranscript(clean);
          onResult?.(clean, hasFinal);
          if (hasFinal && clean) {
            onFinal?.(clean);
          }
        };

        recognition.onerror = (event) => {
          const errCode = event?.error || "";
          if (errCode === "not-allowed" || errCode === "service-not-allowed") {
            setSpeechError(
              "Izin mikrofon ditolak. Aktifkan izin mic di browser atau pakai tombol sampel kalimat cepat."
            );
          } else if (errCode === "no-speech") {
            setSpeechError(
              "Suara belum terdengar jelas. Coba tekan tombol mikrofon dan bicara sedikit lebih dekat."
            );
          } else if (errCode !== "aborted") {
            setSpeechError(
              "Mikrofon sedang mengalami gangguan. Silakan ketik langsung atau pilih tombol sampel cepat."
            );
          }
          setIsListening(false);
          recognitionRef.current = null;
          notifyState("idle");
        };

        recognition.onend = () => {
          setIsListening(false);
          recognitionRef.current = null;
        };

        recognition.start();
        return true;
      } catch {
        setSpeechError(
          "Mikrofon tidak dapat diaktifkan saat ini. Silakan gunakan input teks atau tombol sampel cepat."
        );
        setIsListening(false);
        notifyState("idle");
        return false;
      }
    },
    [notifyState, stopListening, stopSpeaking]
  );

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    isListening,
    isSpeaking,
    transcript,
    speechError,
    lastAudioSource,
    sttSupported,
    ttsSupported,
    startListening,
    stopListening,
    speakText,
    speakTerm: (text, audioKey) => speakText(text, { audioKey }),
    speakFeedback: (text, returnState = "idle") =>
      speakText(text, { returnState }),
    stopSpeaking,
    clearSpeechError: () => setSpeechError(""),
  };
}

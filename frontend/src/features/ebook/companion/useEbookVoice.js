import { useCallback, useEffect, useRef, useState } from "react";
import { apiClient } from "../../../shared/apiClient";
import audioManifest from "../data/audioManifest.json";
import {
  pickBestIndonesianVoice,
  sha1Prefix16,
  splitProsodyClauses,
} from "./minangProsody";

const ANGKU_PLAYBACK_RATE = 0.92;

function applyPersonaPlaybackTone(audio, persona = "angku") {
  if (!audio) return;
  const isElder = persona !== "story";
  const rate = isElder ? ANGKU_PLAYBACK_RATE : 0.97;
  audio.defaultPlaybackRate = rate;
  audio.playbackRate = rate;
  // Slightly lower perceived pitch together with slower cadence for dignified elder warmth
  if (isElder) {
    if ("preservesPitch" in audio) audio.preservesPitch = false;
    if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = false;
    if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = false;
  }
}

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

const EMPHASIS_RE =
  /\b(penting|ingat|ingek|jan lupo|jangan lupa|kunci|wajib|santun|mandaki|malereng|mandata|manurun|waang|ambo|permisi|maaf|rancak|hebat|selamat|tapi|halaman)\b/i;

function getSharedAudioCtx() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!window.__paresoVoiceCtx) {
    window.__paresoVoiceCtx = new Ctx();
  }
  return window.__paresoVoiceCtx;
}

/**
 * Expressive Neural Voice hook for PARESO Living E-Book:
 * 1) Static bundled Neural MP3 (/audio/*.mp3 or manifest match) -> 100% offline & instant
 * 2) Live Neural TTS via POST /api/tts (Ardi/Gadis Neural + Blob cache) -> warm intonation
 * 3) Sentence-chunked Web Speech fallback with micro-pauses & natural voice preference
 * Emits real-time lip-sync `mouthLevel` (0..1) and optional word-emphasis callbacks.
 */
export function useEbookVoice({
  offlineMode = false,
  onStateChange,
  onWordEmphasis,
} = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mouthLevel, setMouthLevel] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [speechError, setSpeechError] = useState("");
  const [lastAudioSource, setLastAudioSource] = useState("");

  const recognitionRef = useRef(null);
  const manualStopRef = useRef(false);
  const gotFinalRef = useRef(false);
  const transcriptRef = useRef("");
  const finalSentRef = useRef(false);
  const audioRef = useRef(null);
  const activeAudioResolveRef = useRef(null);
  const blobCacheRef = useRef(new Map());
  const clauseTimerRef = useRef(null);
  const envelopeTimerRef = useRef(null);
  const analyserRafRef = useRef(0);
  const playbackSeqRef = useRef(0);
  const stateCbRef = useRef(onStateChange);
  const emphasisCbRef = useRef(onWordEmphasis);

  useEffect(() => {
    stateCbRef.current = onStateChange;
    emphasisCbRef.current = onWordEmphasis;
  }, [onStateChange, onWordEmphasis]);

  const ttsSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const notifyState = useCallback((nextState) => {
    if (nextState) stateCbRef.current?.(nextState);
  }, []);

  const stopMouthMeter = useCallback(() => {
    if (envelopeTimerRef.current) {
      window.clearInterval(envelopeTimerRef.current);
      envelopeTimerRef.current = null;
    }
    if (analyserRafRef.current) {
      window.cancelAnimationFrame(analyserRafRef.current);
      analyserRafRef.current = 0;
    }
    setMouthLevel(0);
  }, []);

  const startCadenceEnvelope = useCallback(
    (seqId) => {
      stopMouthMeter();
      let tick = 0;
      envelopeTimerRef.current = window.setInterval(() => {
        if (seqId !== playbackSeqRef.current) return;
        tick += 1;
        const wordBeat =
          0.24 +
          0.62 *
            Math.abs(
              Math.sin(tick * 0.72) * 0.7 + Math.sin(tick * 1.48) * 0.3
            );
        const pauseDip = tick % 14 === 0 || tick % 15 === 0 ? 0.1 : wordBeat;
        setMouthLevel(pauseDip);
      }, 65);
    },
    [stopMouthMeter]
  );

  const stopSpeaking = useCallback(() => {
    playbackSeqRef.current += 1;
    stopMouthMeter();
    if (clauseTimerRef.current) {
      window.clearTimeout(clauseTimerRef.current);
      clauseTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.onplaying = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (activeAudioResolveRef.current) {
      const resolvePrev = activeAudioResolveRef.current;
      activeAudioResolveRef.current = null;
      resolvePrev(false);
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [stopMouthMeter]);

  const stopListening = useCallback(
    ({ resetState = true, discard = true } = {}) => {
      manualStopRef.current = true;
      const rec = recognitionRef.current;
      if (!rec) {
        setIsListening(false);
        return;
      }

      if (discard) {
        recognitionRef.current = null;
        try {
          rec.onstart = null;
          rec.onresult = null;
          rec.onerror = null;
          rec.onend = null;
          rec.abort?.();
        } catch {
          // Ignore when already stopped
        }
        setIsListening(false);
        if (resetState) notifyState("idle");
        return;
      }

      // Graceful stop: let browser finalize & deliver buffered transcript via onresult/onend
      try {
        rec.stop?.();
      } catch {
        recognitionRef.current = null;
        setIsListening(false);
        if (resetState) notifyState("idle");
      }
    },
    [notifyState]
  );

  const speakWithProsodyFallback = useCallback(
    (
      text,
      {
        speakState = "speaking",
        returnState = "idle",
        persona = "angku",
        seqId,
        onStart,
      }
    ) => {
      const clauses = splitProsodyClauses(text);
      if (clauses.length === 0 || !ttsSupported) {
        stopMouthMeter();
        setIsSpeaking(false);
        setLastAudioSource("none");
        onStart?.();
        notifyState(returnState);
        return false;
      }

      try {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices?.() || [];
        const preferredVoice = pickBestIndonesianVoice(voices, persona);

        let idx = 0;
        let lastEmphIdx = -1;
        let started = false;
        const fireStart = () => {
          if (started || seqId !== playbackSeqRef.current) return;
          started = true;
          setIsSpeaking(true);
          setLastAudioSource("prosody-tts");
          notifyState(speakState);
          startCadenceEnvelope(seqId);
          onStart?.();
        };

        const playNextClause = () => {
          if (seqId !== playbackSeqRef.current) return;
          if (idx >= clauses.length) {
            stopMouthMeter();
            setIsSpeaking(false);
            notifyState(returnState);
            return;
          }

          const clause = clauses[idx];
          idx += 1;

          const utt = new SpeechSynthesisUtterance(clause.text);
          utt.lang = "id-ID";
          utt.rate = clause.rate;
          utt.pitch = clause.pitch;
          if (preferredVoice) utt.voice = preferredVoice;

          utt.onstart = fireStart;
          utt.onboundary = (event) => {
            if (seqId !== playbackSeqRef.current) return;
            fireStart();
            setMouthLevel(0.86);
            if (typeof event?.charIndex === "number") {
              const tail = clause.text.slice(event.charIndex);
              const word = (tail.match(/^\S+/) || [""])[0];
              if (
                word &&
                event.charIndex !== lastEmphIdx &&
                EMPHASIS_RE.test(word)
              ) {
                lastEmphIdx = event.charIndex;
                emphasisCbRef.current?.(word);
              }
            }
          };

          utt.onend = () => {
            if (seqId !== playbackSeqRef.current) return;
            clauseTimerRef.current = window.setTimeout(
              playNextClause,
              clause.pauseAfterMs
            );
          };
          utt.onerror = () => {
            if (seqId !== playbackSeqRef.current) return;
            fireStart();
            stopMouthMeter();
            setIsSpeaking(false);
            notifyState(returnState);
          };

          window.speechSynthesis.speak(utt);
        };

        // Ensure text reveals promptly even if browser omits onstart event
        clauseTimerRef.current = window.setTimeout(fireStart, 180);
        playNextClause();
        return true;
      } catch {
        stopMouthMeter();
        setIsSpeaking(false);
        setLastAudioSource("none");
        onStart?.();
        notifyState(returnState);
        return false;
      }
    },
    [notifyState, startCadenceEnvelope, stopMouthMeter, ttsSupported]
  );

  const playUrlAudio = useCallback(
    (
      url,
      sourceTag,
      {
        seqId,
        speakState = "speaking",
        returnState = "idle",
        persona = "angku",
        crossOrigin = false,
        connectAnalyser = true,
        onStart,
        onFail,
      }
    ) => {
      return new Promise((resolve) => {
        if (seqId !== playbackSeqRef.current) {
          resolve(false);
          return;
        }
        try {
          const audio = new Audio();
          if (crossOrigin) {
            audio.crossOrigin = "anonymous";
          }
          audio.preload = "auto";
          audio.src = url;
          applyPersonaPlaybackTone(audio, persona);
          audioRef.current = audio;
          let handled = false;
          let usingAnalyser = false;
          activeAudioResolveRef.current = resolve;

          const ctx = connectAnalyser ? getSharedAudioCtx() : null;
          if (ctx) {
            if (ctx.state === "suspended") {
              ctx.resume().catch(() => {});
            }
            if (ctx.state === "running") {
              try {
                const source = ctx.createMediaElementSource(audio);
                const analyser = ctx.createAnalyser();
                analyser.fftSize = 128;
                source.connect(analyser);
                analyser.connect(ctx.destination);
                const buf = new Uint8Array(analyser.fftSize);
                usingAnalyser = true;

                const sampleLoop = () => {
                  if (seqId !== playbackSeqRef.current || handled) return;
                  analyser.getByteTimeDomainData(buf);
                  let sumSq = 0;
                  for (let i = 0; i < buf.length; i += 1) {
                    const norm = (buf[i] - 128) / 128;
                    sumSq += norm * norm;
                  }
                  const rms = Math.sqrt(sumSq / buf.length);
                  const env = Math.min(1, Math.max(0.06, rms * 4.2));
                  setMouthLevel(env);
                  analyserRafRef.current = window.requestAnimationFrame(sampleLoop);
                };
                analyserRafRef.current = window.requestAnimationFrame(sampleLoop);
              } catch {
                usingAnalyser = false;
              }
            }
          }

          const finishOk = () => {
            if (handled) return;
            handled = true;
            stopMouthMeter();
            if (activeAudioResolveRef.current === resolve) {
              activeAudioResolveRef.current = null;
            }
            if (audioRef.current === audio) audioRef.current = null;
            if (seqId === playbackSeqRef.current) {
              setIsSpeaking(false);
              notifyState(returnState);
            }
            resolve(true);
          };

          const handleErr = (err) => {
            if (handled) return;
            handled = true;
            stopMouthMeter();
            if (activeAudioResolveRef.current === resolve) {
              activeAudioResolveRef.current = null;
            }
            if (audioRef.current === audio) audioRef.current = null;
            onFail?.(err);
            resolve(false);
          };

          audio.onplaying = () => {
            if (seqId !== playbackSeqRef.current) {
              audio.pause();
              return;
            }
            setIsSpeaking(true);
            setLastAudioSource(sourceTag);
            notifyState(speakState);
            onStart?.();
            if (!usingAnalyser) {
              startCadenceEnvelope(seqId);
            }
          };
          audio.onended = finishOk;
          audio.onerror = () => handleErr(new Error("audio_error"));

          const p = audio.play();
          if (p && typeof p.catch === "function") {
            p.catch((err) => handleErr(err));
          }
        } catch (err) {
          stopMouthMeter();
          onFail?.(err);
          resolve(false);
        }
      });
    },
    [notifyState, startCadenceEnvelope, stopMouthMeter]
  );

  const speakText = useCallback(
    async (
      text,
      {
        audioKey = "",
        speakState = "speaking",
        returnState = "idle",
        persona = "angku",
        onStart,
      } = {}
    ) => {
      stopListening({ resetState: false });
      stopSpeaking();
      setSpeechError("");

      const cleanText = String(text || "").trim();
      if (!cleanText) {
        onStart?.();
        return false;
      }

      const seqId = playbackSeqRef.current;
      let startFired = false;
      const fireStartOnce = () => {
        if (startFired || seqId !== playbackSeqRef.current) return;
        startFired = true;
        onStart?.();
      };

      // 1. Check explicit static key or exact pre-rendered Neural audioManifest match
      let staticUrl = "";
      const trimmedKey = String(audioKey || "").trim();
      if (trimmedKey) {
        const fname = trimmedKey.endsWith(".mp3") ? trimmedKey : `${trimmedKey}.mp3`;
        staticUrl = fname.startsWith("/") ? fname : `/audio/${fname}`;
      } else {
        const digest = await sha1Prefix16(cleanText);
        if (seqId !== playbackSeqRef.current) return false;
        if (digest && audioManifest[digest]) {
          staticUrl = audioManifest[digest];
        }
      }

      if (staticUrl) {
        let staticFailed = false;
        let autoplayBlocked = false;
        const ok = await playUrlAudio(staticUrl, "static-neural", {
          seqId,
          speakState,
          returnState,
          persona,
          onStart: fireStartOnce,
          onFail: (err) => {
            staticFailed = true;
            if (err?.name === "NotAllowedError") autoplayBlocked = true;
          },
        });
        if (autoplayBlocked) {
          fireStartOnce();
          notifyState(returnState);
          return false;
        }
        if (ok || !staticFailed) return true;
        if (seqId !== playbackSeqRef.current) return false;
      }

      // 2. Check cached live-neural blob first (0ms replay)
      const cacheKey = `${persona}|${cleanText}`;
      let blobUrl = blobCacheRef.current.get(cacheKey) || "";
      if (blobUrl) {
        let blobFailed = false;
        let autoplayBlocked = false;
        const ok = await playUrlAudio(blobUrl, "live-neural-cache", {
          seqId,
          speakState,
          returnState,
          persona,
          onStart: fireStartOnce,
          onFail: (err) => {
            blobFailed = true;
            if (err?.name === "NotAllowedError") autoplayBlocked = true;
          },
        });
        if (autoplayBlocked) {
          fireStartOnce();
          notifyState(returnState);
          return false;
        }
        if (ok || !blobFailed) return true;
        if (seqId !== playbackSeqRef.current) return false;
      }

      // 3. Stream live Neural MP3 progressively (plays on first chunk instead of waiting for full file)
      if (!offlineMode) {
        const streamUrl = apiClient.buildTtsStreamUrl({
          text: cleanText,
          persona,
          offline_mode: offlineMode,
        });
        if (streamUrl) {
          let streamFailed = false;
          let autoplayBlocked = false;
          const ok = await playUrlAudio(streamUrl, "stream-neural", {
            seqId,
            speakState,
            returnState,
            persona,
            crossOrigin: false,
            connectAnalyser: false,
            onStart: fireStartOnce,
            onFail: (err) => {
              streamFailed = true;
              if (err?.name === "NotAllowedError") autoplayBlocked = true;
            },
          });
          if (autoplayBlocked) {
            fireStartOnce();
            notifyState(returnState);
            return false;
          }
          if (ok || !streamFailed) return true;
          if (seqId !== playbackSeqRef.current) return false;
        }

        // 4. Backup non-stream POST /api/tts Blob synthesis
        const blob = await apiClient.synthesizeSpeech({
          text: cleanText,
          persona,
          offline_mode: offlineMode,
        });
        if (seqId !== playbackSeqRef.current) return false;
        if (blob) {
          blobUrl = URL.createObjectURL(blob);
          blobCacheRef.current.set(cacheKey, blobUrl);
          let blobFailed = false;
          const ok = await playUrlAudio(blobUrl, "live-neural", {
            seqId,
            speakState,
            returnState,
            persona,
            onStart: fireStartOnce,
            onFail: () => {
              blobFailed = true;
            },
          });
          if (ok || !blobFailed) return true;
          if (seqId !== playbackSeqRef.current) return false;
        }
      }

      // 5. Offline / zero-network sentence-paced prosody fallback
      return speakWithProsodyFallback(cleanText, {
        speakState,
        returnState,
        persona,
        seqId,
        onStart: fireStartOnce,
      });
    },
    [
      notifyState,
      offlineMode,
      playUrlAudio,
      speakWithProsodyFallback,
      stopListening,
      stopSpeaking,
    ]
  );

  const startListening = useCallback(
    ({ onResult, onFinal } = {}) => {
      stopSpeaking();
      setSpeechError("");

      const RecognitionCtor = getSpeechRecognitionCtor();
      if (!RecognitionCtor) {
        setSpeechError(
          "Browser belum mendukung mikrofon otomatis. Ketik pertanyaan atau pilih tombol contoh saja!"
        );
        return false;
      }

      stopListening({ resetState: false, discard: true });
      manualStopRef.current = false;
      gotFinalRef.current = false;
      finalSentRef.current = false;
      transcriptRef.current = "";

      try {
        const recognition = new RecognitionCtor();
        recognition.lang = "id-ID";
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;
        recognitionRef.current = recognition;

        const commitFinal = (text) => {
          const clean = String(text || "").trim();
          if (!clean || finalSentRef.current) return;
          finalSentRef.current = true;
          gotFinalRef.current = true;
          onFinal?.(clean);
        };

        recognition.onstart = () => {
          if (manualStopRef.current) return;
          setIsListening(true);
          setTranscript("");
          transcriptRef.current = "";
          notifyState("listening");
        };

        recognition.onresult = (event) => {
          let finalized = "";
          let interim = "";
          for (let i = 0; i < event.results.length; i += 1) {
            const res = event.results[i];
            const chunk = res?.[0]?.transcript || "";
            if (res.isFinal) finalized += ` ${chunk}`;
            else interim += ` ${chunk}`;
          }
          const combined = `${finalized} ${interim}`.replace(/\s+/g, " ").trim();
          transcriptRef.current = combined;
          setTranscript(combined);
          const hasFinal = Boolean(finalized.trim()) && !interim.trim();
          onResult?.(combined, hasFinal);
          if (hasFinal && combined) {
            commitFinal(combined);
          }
        };

        recognition.onerror = (event) => {
          const errCode = event?.error || "unknown";
          if (errCode === "not-allowed" || errCode === "service-not-allowed") {
            setSpeechError(
              "Izin mikrofon belum aktif. Izinkan akses mic di ikon gembok/alamat browser lalu coba lagi."
            );
          } else if (errCode === "audio-capture") {
            setSpeechError(
              "Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain."
            );
          } else if (errCode === "network") {
            setSpeechError(
              "Layanan pengenalan suara browser terputus. Pastikan koneksi internet aktif saat memakai mic."
            );
          } else if (errCode === "no-speech") {
            setSpeechError(
              "Suara belum terdengar. Pastikan mic benar-benar aktif & bicara lebih dekat."
            );
          } else if (errCode !== "aborted") {
            setSpeechError(`Gagal mengenali suara (${errCode}). Coba ulang atau ketik langsung.`);
          }
          setIsListening(false);
          recognitionRef.current = null;
          if (!finalSentRef.current) {
            notifyState("idle");
          }
        };

        recognition.onend = () => {
          const buffered = transcriptRef.current.trim();
          setIsListening(false);
          recognitionRef.current = null;
          // If Chromium ended with heard interim text before marking isFinal, still deliver it
          if (buffered && !finalSentRef.current) {
            commitFinal(buffered);
            return;
          }
          if (!finalSentRef.current) {
            notifyState("idle");
          }
        };

        recognition.start();
        return true;
      } catch (err) {
        const name = err?.name || "start-failed";
        setSpeechError(
          `Mikrofon belum siap (${name}). Tunggu sebentar lalu klik ulang atau ketik langsung.`
        );
        setIsListening(false);
        recognitionRef.current = null;
        notifyState("idle");
        return false;
      }
    },
    [notifyState, stopListening, stopSpeaking]
  );

  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      stopListening();
      stopSpeaking();
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, [stopListening, stopSpeaking]);

  return {
    isListening,
    isSpeaking,
    mouthLevel,
    transcript,
    speechError,
    lastAudioSource,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  };
}


import { useEffect, useId, useRef } from "react";
import { AngkuEngine } from "./angkuEngine";
import { getExpressionMeta, resolveExpressionKey } from "./angkuExpressions";

/**
 * Interactive 60fps SVG Character Companion (<AngkuParesoAvatar />).
 * Supports dual-channel articulation: independent facial/body pose (`avatarState`)
 * combined with synchronized lip-sync (`isSpeaking` + live `mouthLevel`).
 */
export default function AngkuParesoAvatar({
  avatarState = "idle",
  isSpeaking = false,
  mouthLevel = 0,
  camera = "bust",
  gestureSignal = null,
  pointerGaze = true,
  className = "",
}) {
  const reactId = useId();
  const safeUid = `ap${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const prevExprRef = useRef(resolveExpressionKey(avatarState));
  const lastGestureSeqRef = useRef(-1);

  const resolvedExpr = resolveExpressionKey(avatarState);
  const meta = getExpressionMeta(resolvedExpr);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return undefined;

    const engine = new AngkuEngine(el, {
      uid: safeUid,
      initialExpression: resolvedExpr,
      initialCamera: camera,
    });
    engineRef.current = engine;

    if (resolvedExpr === "idle") {
      engine.triggerWave();
    }

    return () => {
      engine.stop();
      engineRef.current = null;
      el.innerHTML = "";
    };
  }, [safeUid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    engineRef.current?.setCamera(camera);
  }, [camera]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setExpression(resolvedExpr);

    if (prevExprRef.current !== resolvedExpr) {
      prevExprRef.current = resolvedExpr;
      if (resolvedExpr === "angry") engine.triggerHeadShake();
      else if (resolvedExpr === "laughing") engine.triggerChuckle();
      else if (
        resolvedExpr === "happy" ||
        resolvedExpr === "confused" ||
        resolvedExpr === "celebrating"
      ) {
        engine.triggerNod();
      } else if (resolvedExpr === "thinking") {
        engine.triggerBlink();
      }
    }
  }, [resolvedExpr]);

  useEffect(() => {
    engineRef.current?.setSpeakingState(isSpeaking, mouthLevel);
  }, [isSpeaking, mouthLevel]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !gestureSignal || gestureSignal.seq === lastGestureSeqRef.current) {
      return;
    }
    lastGestureSeqRef.current = gestureSignal.seq;
    switch (gestureSignal.type) {
      case "wave":
        engine.triggerWave();
        break;
      case "nod":
        engine.triggerNod();
        break;
      case "blink":
        engine.triggerBlink();
        break;
      case "emphasis":
        engine.triggerEmphasis();
        break;
      case "shake":
        engine.triggerHeadShake();
        break;
      case "chuckle":
        engine.triggerChuckle();
        break;
      default:
        break;
    }
  }, [gestureSignal]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return undefined;
    engine.setCursorGaze(pointerGaze);
    if (!pointerGaze || typeof window === "undefined") return undefined;

    let raf = 0;
    let latestEvent = null;

    const handleMove = (ev) => {
      latestEvent = ev;
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const e = latestEvent;
        const host = mountRef.current;
        if (!e || !host || !engineRef.current) return;
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.4;
        const nx = (e.clientX - cx) / Math.max(240, window.innerWidth * 0.42);
        const ny = (e.clientY - cy) / Math.max(180, window.innerHeight * 0.42);
        engineRef.current.setPointerNormalized(nx, ny);
      });
    };

    const handleReset = () => {
      engineRef.current?.setPointerNormalized(0, 0);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleReset);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleReset);
    };
  }, [pointerGaze]);

  return (
    <div
      ref={mountRef}
      role="img"
      aria-label={`Angku Pareso (${meta.label})`}
      className={`select-none ${className}`}
    />
  );
}


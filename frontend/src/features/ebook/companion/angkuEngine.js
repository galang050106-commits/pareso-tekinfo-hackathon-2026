import {
  CAMERA_PRESETS,
  EXPRESSION_MAP,
  resolveExpressionKey,
} from "./angkuExpressions";
import { buildAngkuSvg } from "./angkuSvg";

class SpringChannel {
  constructor(initial, stiffness, damping) {
    this.value = initial;
    this.target = initial;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  step(dt, instant) {
    if (instant) {
      this.value = this.target;
      this.velocity = 0;
      return this.value;
    }
    const force = (this.target - this.value) * this.stiffness;
    const drag = this.velocity * this.damping;
    this.velocity += (force - drag) * dt;
    this.value += this.velocity * dt;
    return this.value;
  }

  impulse(deltaV) {
    this.velocity += deltaV;
  }
}

const BONE_TUNING = {
  bodyY: [170, 18],
  bodyScaleX: [180, 19],
  bodyScaleY: [180, 19],
  torsoRot: [125, 16],
  headX: [130, 16],
  headY: [130, 16],
  headRot: [108, 13.5],
  peciShiftY: [90, 11],
  peciRot: [78, 10],
  gazeX: [220, 22],
  gazeY: [220, 22],
  eyeOpen: [290, 26],
  happyEye: [210, 22],
  browLY: [190, 20],
  browRY: [190, 20],
  browLRot: [180, 19],
  browRRot: [180, 19],
  browLArch: [180, 19],
  browRArch: [180, 19],
  cheekBlush: [110, 16],
  mustacheY: [200, 21],
  mustacheSpread: [180, 19],
  mouthSmile: [200, 20],
  mouthOpen: [280, 23],
  mouthWidth: [200, 20],
  rShoulderX: [140, 16],
  rShoulderY: [140, 16],
  rUpper: [118, 14.5],
  rElbow: [110, 13.2],
  rWrist: [135, 14.5],
  rHandLock: [150, 18],
  lShoulderX: [140, 16],
  lShoulderY: [140, 16],
  lUpper: [106, 14],
  lElbow: [102, 13.2],
  lHandLock: [150, 18],
  lanternGround: [165, 20],
  accentListen: [140, 18],
  accentThink: [140, 18],
  accentHint: [165, 19],
  accentAngry: [185, 19],
  accentLaugh: [180, 18],
  accentCelebrate: [155, 18],
  lampGlow: [120, 18],
  waveAmp: [90, 15],
  speakPulse: [110, 16],
  hopAmp: [95, 15],
  nodAmp: [95, 15],
};

function clamp(num, min, max) {
  return Math.min(max, Math.max(min, num));
}

function wrapDeg(deg) {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export class AngkuEngine {
  constructor(
    mountEl,
    { uid = "ap", initialExpression = "idle", initialCamera = "full" } = {}
  ) {
    this.mountEl = mountEl;
    const safe = String(uid || "ap").replace(/[^a-zA-Z0-9_-]/g, "") || "ap";
    const p = `${safe}_`;
    this.prefix = p;

    mountEl.innerHTML = buildAngkuSvg(safe);
    this.svg = mountEl.querySelector(`#${p}Svg`);

    const q = (suffix) => mountEl.querySelector(`#${p}${suffix}`);

    this.el = {
      groundShadow: q("GroundShadow"),
      floorLantern: q("FloorLantern"),
      root: q("Root"),
      torso: q("Torso"),
      sarung: q("Sarung"),
      head: q("Head"),
      peci: q("Peci"),
      blushL: q("BlushL"),
      blushR: q("BlushR"),
      crowFeet: q("CrowFeet"),
      eyesOpen: q("EyesOpen"),
      eyesHappy: q("EyesHappy"),
      pupilL: q("PupilL"),
      pupilR: q("PupilR"),
      lidL: q("LidL"),
      lidR: q("LidR"),
      lidEdgeL: q("LidEdgeL"),
      lidEdgeR: q("LidEdgeR"),
      browL: q("BrowL"),
      browR: q("BrowR"),
      browPathL: q("BrowPathL"),
      browPathR: q("BrowPathR"),
      mustache: q("Mustache"),
      mouthFill: q("MouthFill"),
      mouthClipPath: q("MouthClipPath"),
      mouthTeeth: q("MouthTeeth"),
      mouthTongue: q("MouthTongue"),
      mouthOutline: q("MouthOutline"),
      mouthLine: q("MouthLine"),
      foreheadLines: q("ForeheadLines"),
      armROutlineBack: q("ArmROutlineBack"),
      armLOutlineBack: q("ArmLOutlineBack"),
      armR: q("ArmR"),
      armRForeOut: q("ArmRForeOutline"),
      armRForeFill: q("ArmRForeFill"),
      handR: q("HandR"),
      armL: q("ArmL"),
      armLForeOut: q("ArmLForeOutline"),
      armLForeFill: q("ArmLForeFill"),
      handL: q("HandL"),
      handLanternPivot: q("HandLanternPivot"),
      handLantern: q("HandLantern"),
      accentListen: q("AccentListen"),
      accentThink: q("AccentThink"),
      accentHint: q("AccentHint"),
      accentAngry: q("AccentAngry"),
      accentLaugh: q("AccentLaugh"),
      accentCelebrate: q("AccentCelebrate"),
      flames: mountEl.querySelectorAll("[data-flame]"),
      halos: mountEl.querySelectorAll(".lantern-halo"),
      listenArc1: mountEl.querySelector(".listen-arc-1"),
      listenArc2: mountEl.querySelector(".listen-arc-2"),
      thinkDots: [
        mountEl.querySelector(".think-dot-1"),
        mountEl.querySelector(".think-dot-2"),
        mountEl.querySelector(".think-dot-3"),
      ],
      celebStars: [
        mountEl.querySelector(".celeb-star-1"),
        mountEl.querySelector(".celeb-star-2"),
        mountEl.querySelector(".celeb-star-3"),
        mountEl.querySelector(".celeb-star-4"),
      ],
    };

    this.handRGroups = {};
    mountEl.querySelectorAll("[data-hand-r]").forEach((node) => {
      this.handRGroups[node.getAttribute("data-hand-r")] = node;
    });
    this.handLGroups = {};
    mountEl.querySelectorAll("[data-hand-l]").forEach((node) => {
      this.handLGroups[node.getAttribute("data-hand-l")] = node;
    });

    const resolvedInit = resolveExpressionKey(initialExpression);
    this.currentExpr = EXPRESSION_MAP[resolvedInit] || EXPRESSION_MAP.idle;

    this.handRAlpha = {};
    Object.keys(this.handRGroups).forEach((name) => {
      this.handRAlpha[name] = name === this.currentExpr.handR ? 1 : 0;
    });
    this.handLAlpha = {};
    Object.keys(this.handLGroups).forEach((name) => {
      this.handLAlpha[name] = name === this.currentExpr.handL ? 1 : 0;
    });

    this.springs = {};
    Object.keys(this.currentExpr.pose).forEach((key) => {
      const tune = BONE_TUNING[key] || [140, 18];
      this.springs[key] = new SpringChannel(
        this.currentExpr.pose[key],
        tune[0],
        tune[1]
      );
    });

    const camPreset = CAMERA_PRESETS[initialCamera] || CAMERA_PRESETS.full;
    this.camSprings = camPreset.viewBox.map((val) => new SpringChannel(val, 120, 18));

    this.lampSwing = 0;
    this.lampVel = 0;
    this.prevHandTorque = 0;

    this.cursorGazeEnabled = true;
    this.pointerX = 0;
    this.pointerY = 0;
    this.smoothTransitions = true;
    this.speed = 1;

    // Evaluate reduced-motion media preference before assigning paused state
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    this.paused = Boolean(this.reducedMotion);

    this.ttsSpeaking = false;
    this.ttsEnvelope = 0;

    this.clock = 0;
    this.lastFrame = 0;
    this.rafId = 0;

    this.nextBlinkAt = 2.4;
    this.blinkProgress = -1;
    this.blinkQueue = 0;

    this.nodTimer = 0;
    this.waveTimer = 0;
    this.shakeTimer = 0;

    this._onFrame = this._onFrame.bind(this);
    this._updateHandAlpha(1, true);
    this._applyCamera();
    this._render(0, 0, !this.paused);
    this.start();
  }

  start() {
    if (this.rafId) return;
    this.lastFrame = performance.now();
    this.rafId = window.requestAnimationFrame(this._onFrame);
  }

  stop() {
    if (!this.rafId) return;
    window.cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (!this.paused) {
      this.lastFrame = performance.now();
    }
  }

  setCursorGaze(enabled) {
    this.cursorGazeEnabled = Boolean(enabled);
    if (!this.cursorGazeEnabled) {
      this.pointerX = 0;
      this.pointerY = 0;
    }
  }

  setPointerNormalized(nx, ny) {
    this.pointerX = clamp(Number(nx) || 0, -1, 1);
    this.pointerY = clamp(Number(ny) || 0, -1, 1);
  }

  setCamera(presetKey) {
    const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.full;
    for (let i = 0; i < 4; i += 1) {
      this.camSprings[i].target = preset.viewBox[i];
      if (!this.smoothTransitions) {
        this.camSprings[i].value = preset.viewBox[i];
        this.camSprings[i].velocity = 0;
      }
    }
    if (this.paused) {
      this._applyCamera();
    }
  }

  setSpeakingState(isSpeaking, envelope) {
    this.ttsSpeaking = Boolean(isSpeaking);
    if (typeof envelope === "number") {
      this.ttsEnvelope = clamp(envelope, 0, 1);
    } else if (!this.ttsSpeaking) {
      this.ttsEnvelope = 0;
    }
  }

  setExpression(key, snapImmediate = false) {
    const resolvedKey = resolveExpressionKey(key);
    const expr = EXPRESSION_MAP[resolvedKey];
    if (!expr) return;
    const changed = expr.key !== this.currentExpr.key;
    this.currentExpr = expr;

    Object.keys(expr.pose).forEach((prop) => {
      if (this.springs[prop]) {
        this.springs[prop].target = expr.pose[prop];
      }
    });

    if (snapImmediate || this.paused) {
      Object.keys(this.springs).forEach((prop) => {
        this.springs[prop].step(0.016, true);
      });
      this._updateHandAlpha(1, true);
      this._render(this.clock, 0, !this.paused);
      return;
    }

    if (changed && this.smoothTransitions) {
      this.springs.headRot.impulse(expr.key === "listening" ? -28 : 22);
      this.springs.bodyY.impulse(expr.key === "celebrating" ? -110 : 32);
      this.lampVel += expr.key === "speaking" ? -140 : 85;
    }
  }

  triggerBlink() {
    if (this.blinkProgress < 0) {
      this.blinkProgress = 0;
    }
    if (this.paused) {
      this.blinkProgress = 0.45;
      this._render(this.clock, 0, false);
      window.setTimeout(() => {
        this.blinkProgress = -1;
        this._render(this.clock, 0, !this.paused);
      }, 120);
    }
  }

  triggerNod() {
    this.nodTimer = 0.72;
    if (this.smoothTransitions && !this.paused) {
      this.springs.headY.impulse(65);
      this.springs.peciShiftY.impulse(30);
    }
  }

  triggerWave() {
    this.waveTimer = 1.15;
    if (this.smoothTransitions && !this.paused) {
      this.springs.rElbow.impulse(120);
    }
  }

  triggerEmphasis() {
    if (this.paused || !this.smoothTransitions) return;
    this.springs.browLY.impulse(-42);
    this.springs.browRY.impulse(-42);
    this.springs.headY.impulse(34);
    this.lampVel += 45;
  }

  triggerHeadShake() {
    this.shakeTimer = 0.62;
    if (this.smoothTransitions && !this.paused) {
      this.springs.headRot.impulse(42);
      this.lampVel -= 65;
    }
  }

  triggerChuckle() {
    if (this.paused || !this.smoothTransitions) return;
    this.springs.bodyY.impulse(-95);
    this.springs.headRot.impulse(-38);
    this.springs.peciShiftY.impulse(-42);
    this.lampVel += 90;
  }

  _updateHandAlpha(dt, instant) {
    const rate = instant ? 1 : Math.min(1, dt * 11.5);
    const targetR = this.currentExpr.handR;
    const targetL = this.currentExpr.handL;

    Object.keys(this.handRGroups).forEach((name) => {
      const goal = name === targetR ? 1 : 0;
      this.handRAlpha[name] += (goal - this.handRAlpha[name]) * rate;
      if (Math.abs(goal - this.handRAlpha[name]) < 0.004) {
        this.handRAlpha[name] = goal;
      }
      const a = this.handRAlpha[name];
      const g = this.handRGroups[name];
      g.setAttribute("opacity", a.toFixed(3));
      const scale = 0.86 + 0.14 * a;
      g.setAttribute("transform", `scale(${scale.toFixed(3)} ${scale.toFixed(3)})`);
    });

    Object.keys(this.handLGroups).forEach((name) => {
      const goal = name === targetL ? 1 : 0;
      this.handLAlpha[name] += (goal - this.handLAlpha[name]) * rate;
      if (Math.abs(goal - this.handLAlpha[name]) < 0.004) {
        this.handLAlpha[name] = goal;
      }
      const a = this.handLAlpha[name];
      const g = this.handLGroups[name];
      g.setAttribute("opacity", a.toFixed(3));
      const scale = 0.86 + 0.14 * a;
      const fx = name === "neutralL" || name === "cheerL" || name === "lantern" ? -1 : 1;
      g.setAttribute(
        "transform",
        `scale(${(fx * scale).toFixed(3)} ${scale.toFixed(3)})`
      );
    });
  }

  _applyCamera() {
    if (!this.svg) return;
    const x = this.camSprings[0].value.toFixed(2);
    const y = this.camSprings[1].value.toFixed(2);
    const w = this.camSprings[2].value.toFixed(2);
    const h = this.camSprings[3].value.toFixed(2);
    this.svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
  }

  _onFrame(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
    this.lastFrame = now;

    const motionActive = !this.paused;
    const instant = !this.smoothTransitions;

    if (motionActive) {
      this.clock += rawDt * this.speed;
    }

    const simDt = motionActive ? Math.min(0.035, rawDt * this.speed) : rawDt;

    Object.keys(this.springs).forEach((key) => {
      this.springs[key].step(simDt, instant);
    });
    for (let i = 0; i < 4; i += 1) {
      this.camSprings[i].step(rawDt, instant);
    }
    this._applyCamera();
    this._updateHandAlpha(rawDt * this.speed, instant);

    if (motionActive) {
      this._stepBlink(rawDt * this.speed);
      if (this.nodTimer > 0) this.nodTimer = Math.max(0, this.nodTimer - rawDt * this.speed);
      if (this.waveTimer > 0) this.waveTimer = Math.max(0, this.waveTimer - rawDt * this.speed);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - rawDt * this.speed);
    }

    this._render(this.clock, simDt, motionActive);
    this.rafId = window.requestAnimationFrame(this._onFrame);
  }

  _stepBlink(dt) {
    if (this.blinkProgress >= 0) {
      this.blinkProgress += dt / 0.16;
      if (this.blinkProgress >= 1) {
        this.blinkProgress = -1;
        if (this.blinkQueue > 0) {
          this.blinkQueue -= 1;
          this.nextBlinkAt = this.clock + 0.14;
        } else {
          this.nextBlinkAt = this.clock + 2.4 + Math.random() * 2.8;
          if (Math.random() < 0.22) this.blinkQueue = 1;
        }
      }
    } else if (this.clock >= this.nextBlinkAt && this.springs.happyEye.value < 0.55) {
      this.blinkProgress = 0;
    }
  }

  _render(t, dt, motionActive) {
    const s = this.springs;
    const idleOn = motionActive ? 1 : 0;

    const breath = Math.sin(t * 1.85) * idleOn;
    const breathLag = Math.sin(t * 1.85 - 0.55) * idleOn;
    const swaySlow = Math.sin(t * 0.92) * idleOn;

    const hopCycle = Math.abs(Math.sin(t * 5.2)) * s.hopAmp.value * idleOn;
    const laughBounce = s.accentLaugh
      ? s.accentLaugh.value * Math.abs(Math.sin(t * 9.8)) * 3.8 * idleOn
      : 0;
    const nodPulse = this.nodTimer > 0 ? Math.sin(this.nodTimer * Math.PI * 3.2) * 6.5 : 0;
    const extraWave = this.waveTimer > 0 ? Math.sin(this.waveTimer * Math.PI * 6.5) * 16 : 0;

    const rootY = s.bodyY.value - hopCycle - laughBounce + breath * -2.2;
    const squashFactor = hopCycle * 0.004;
    const rootSx = s.bodyScaleX.value - squashFactor * 0.55;
    const rootSy = s.bodyScaleY.value + squashFactor;

    this.el.root?.setAttribute(
      "transform",
      `translate(210 512) translate(0 ${rootY.toFixed(2)}) scale(${rootSx.toFixed(4)} ${rootSy.toFixed(4)}) translate(-210 -512)`
    );

    const shadowRx = clamp(92 - hopCycle * 1.4 - breath * 1.2, 72, 102);
    const shadowOp = clamp(1 - hopCycle * 0.025, 0.55, 1);
    this.el.groundShadow?.setAttribute("rx", shadowRx.toFixed(2));
    this.el.groundShadow?.setAttribute("opacity", shadowOp.toFixed(3));

    const torsoRot = s.torsoRot.value + swaySlow * 0.9;
    this.el.torso?.setAttribute(
      "transform",
      `translate(210 322) rotate(${torsoRot.toFixed(2)}) translate(-210 -322)`
    );
    this.el.sarung?.setAttribute(
      "transform",
      `translate(210 322) rotate(${(-torsoRot * 0.35).toFixed(2)}) translate(-210 -322)`
    );

    const gazeTrackX = this.cursorGazeEnabled ? this.pointerX : 0;
    const gazeTrackY = this.cursorGazeEnabled ? this.pointerY : 0;

    const headNodAuto = Math.sin(t * 2.4) * s.nodAmp.value * idleOn;
    const shakePulse =
      this.shakeTimer > 0
        ? Math.sin(this.shakeTimer * Math.PI * 10.5) * 5.2 * (this.shakeTimer / 0.62)
        : 0;
    const headX = s.headX.value + gazeTrackX * 2.2 + shakePulse * 0.45;
    const headY = s.headY.value + breathLag * -1.8 + nodPulse * 0.55 + gazeTrackY * 1.2;
    const laughTilt = s.accentLaugh
      ? s.accentLaugh.value * Math.sin(t * 9.8) * 3.2 * idleOn
      : 0;
    const headRot =
      s.headRot.value +
      swaySlow * 1.4 +
      headNodAuto +
      nodPulse * 0.65 +
      shakePulse +
      laughTilt +
      gazeTrackX * 3.8;

    this.el.head?.setAttribute(
      "transform",
      `translate(${headX.toFixed(2)} ${headY.toFixed(2)}) translate(210 196) rotate(${headRot.toFixed(2)}) translate(-210 -196)`
    );

    const peciY = s.peciShiftY.value + Math.sin(t * 1.85 - 0.95) * -0.9 * idleOn;
    const peciRot = s.peciRot.value + Math.sin(t * 0.92 - 0.45) * 0.7 * idleOn;
    this.el.peci?.setAttribute(
      "transform",
      `translate(0 ${peciY.toFixed(2)}) translate(0 -98) rotate(${peciRot.toFixed(2)}) translate(0 98)`
    );

    const thinkDriftX = s.accentThink.value * Math.sin(t * 1.4) * 1.1 * idleOn;
    const pupilDx = clamp(s.gazeX.value + gazeTrackX * 3.4 + thinkDriftX, -4.6, 4.6);
    const pupilDy = clamp(s.gazeY.value + gazeTrackY * 2.6, -4.2, 3.2);
    this.el.pupilL?.setAttribute(
      "transform",
      `translate(${(-22 + pupilDx).toFixed(2)} ${(-64 + pupilDy).toFixed(2)})`
    );
    this.el.pupilR?.setAttribute(
      "transform",
      `translate(${(22 + pupilDx).toFixed(2)} ${(-64 + pupilDy).toFixed(2)})`
    );

    const blinkAmt = this.blinkProgress >= 0 ? Math.sin(this.blinkProgress * Math.PI) : 0;
    const openRatio = clamp(s.eyeOpen.value * (1 - blinkAmt), 0, 1.1);
    const lidOffset = (1 - clamp(openRatio, 0, 1)) * 21;
    const lidY = -94 + lidOffset;
    const lidEdgeY = -72 + lidOffset;

    this.el.lidL?.setAttribute("y", lidY.toFixed(2));
    this.el.lidR?.setAttribute("y", lidY.toFixed(2));
    this.el.lidEdgeL?.setAttribute(
      "d",
      `M-33 ${lidEdgeY.toFixed(2)}Q-22 ${(lidEdgeY + 2.5).toFixed(2)} -11 ${lidEdgeY.toFixed(2)}`
    );
    this.el.lidEdgeR?.setAttribute(
      "d",
      `M11 ${lidEdgeY.toFixed(2)}Q22 ${(lidEdgeY + 2.5).toFixed(2)} 33 ${lidEdgeY.toFixed(2)}`
    );

    const happyEye = clamp(s.happyEye.value, 0, 1);
    this.el.eyesOpen?.setAttribute("opacity", (1 - happyEye).toFixed(3));
    this.el.eyesHappy?.setAttribute("opacity", happyEye.toFixed(3));
    this.el.crowFeet?.setAttribute("opacity", (0.35 + happyEye * 0.55).toFixed(3));

    const blushOp = clamp(s.cheekBlush.value, 0.2, 0.96);
    this.el.blushL?.setAttribute("opacity", blushOp.toFixed(3));
    this.el.blushR?.setAttribute("opacity", blushOp.toFixed(3));

    const speakWeight = this.ttsSpeaking ? 1 : s.speakPulse.value;
    const browBounce =
      speakWeight * (Math.sin(t * 7.8) * 1.4 + Math.sin(t * 3.1) * 0.9) * idleOn;

    const browLY = s.browLY.value + browBounce;
    const browRY = s.browRY.value + browBounce;
    this.el.browL?.setAttribute(
      "transform",
      `translate(-23 ${(-82 + browLY).toFixed(2)}) rotate(${s.browLRot.value.toFixed(2)})`
    );
    this.el.browR?.setAttribute(
      "transform",
      `translate(23 ${(-82 + browRY).toFixed(2)}) rotate(${s.browRRot.value.toFixed(2)})`
    );

    const archL = s.browLArch.value;
    const archR = s.browRArch.value;
    this.el.browPathL?.setAttribute(
      "d",
      `M-13 2Q-1 ${(-6 - archL).toFixed(2)} 12 0C14 1 13 5.5 10 5Q-1 ${(0.5 - archL * 0.55).toFixed(2)} -10 6C-13 7.5 -15 3.5 -13 2Z`
    );
    this.el.browPathR?.setAttribute(
      "d",
      `M-12 0Q1 ${(-6 - archR).toFixed(2)} 13 2C15 3.5 13 7.5 10 6Q1 ${(0.5 - archR * 0.55).toFixed(2)} -10 5C-13 5.5 -14 1 -12 0Z`
    );
    this.el.foreheadLines?.setAttribute(
      "transform",
      `translate(0 ${(browBounce * 0.35 + (browLY + browRY) * 0.14).toFixed(2)})`
    );

    let mouthOpen = s.mouthOpen.value;
    if (this.ttsSpeaking) {
      const autoCadence =
        0.25 +
        0.55 *
          Math.abs(Math.sin(t * 11.2) * 0.65 + Math.sin(t * 17.5) * 0.35);
      mouthOpen = clamp(
        this.ttsEnvelope > 0.04 ? this.ttsEnvelope : autoCadence,
        0.08,
        0.96
      );
    }

    const mSmile = s.mouthSmile.value;
    const mHalfW = 14.5 * s.mouthWidth.value;
    const mTopY = -31 + (1 - mSmile) * 3;
    const mMidTopY = mTopY + mSmile * 4;
    const mBotY = mMidTopY + 3 + mouthOpen * 16.5;

    if (mouthOpen > 0.11) {
      const d = `M${(-mHalfW).toFixed(2)} ${mTopY.toFixed(2)} Q0 ${mMidTopY.toFixed(2)} ${mHalfW.toFixed(2)} ${mTopY.toFixed(2)} Q0 ${mBotY.toFixed(2)} ${(-mHalfW).toFixed(2)} ${mTopY.toFixed(2)} Z`;
      const fillOp = clamp((mouthOpen - 0.08) / 0.14, 0, 1);
      this.el.mouthFill?.setAttribute("d", d);
      this.el.mouthClipPath?.setAttribute("d", d);
      this.el.mouthOutline?.setAttribute("d", d);
      this.el.mouthFill?.setAttribute("opacity", fillOp.toFixed(3));
      this.el.mouthOutline?.setAttribute("opacity", fillOp.toFixed(3));
      this.el.mouthLine?.setAttribute("opacity", (1 - fillOp).toFixed(3));

      const tw = mHalfW * 0.72;
      const tTop = (mTopY + mMidTopY) * 0.5 + 0.8;
      this.el.mouthTeeth?.setAttribute(
        "d",
        `M${(-tw).toFixed(2)} ${tTop.toFixed(2)} Q0 ${(tTop + 2.5).toFixed(2)} ${tw.toFixed(2)} ${tTop.toFixed(2)} L${(tw * 0.84).toFixed(2)} ${(tTop + 3.4).toFixed(2)} Q0 ${(tTop + 5.2).toFixed(2)} ${(-tw * 0.84).toFixed(2)} ${(tTop + 3.4).toFixed(2)} Z`
      );
      this.el.mouthTeeth?.setAttribute(
        "opacity",
        (fillOp * clamp(mouthOpen * 1.6, 0, 1)).toFixed(3)
      );

      const tongueY = mBotY - 5.2;
      this.el.mouthTongue?.setAttribute("cx", "0");
      this.el.mouthTongue?.setAttribute("cy", tongueY.toFixed(2));
      this.el.mouthTongue?.setAttribute("rx", (mHalfW * 0.44).toFixed(2));
      this.el.mouthTongue?.setAttribute(
        "ry",
        clamp(mouthOpen * 5.2, 2.2, 5.4).toFixed(2)
      );
      this.el.mouthTongue?.setAttribute(
        "opacity",
        (fillOp * clamp((mouthOpen - 0.2) * 2.2, 0, 0.92)).toFixed(3)
      );
    } else {
      this.el.mouthFill?.setAttribute("opacity", "0");
      this.el.mouthTeeth?.setAttribute("opacity", "0");
      this.el.mouthTongue?.setAttribute("opacity", "0");
      this.el.mouthOutline?.setAttribute("opacity", "0");
      this.el.mouthLine?.setAttribute("opacity", "1");
    }

    const lineCurveY = -29 + mSmile * 8;
    this.el.mouthLine?.setAttribute(
      "d",
      `M${(-mHalfW * 0.9).toFixed(2)} ${mTopY.toFixed(2)} Q0 ${lineCurveY.toFixed(2)} ${(mHalfW * 0.9).toFixed(2)} ${mTopY.toFixed(2)}`
    );

    const stacheBob = mouthOpen * speakWeight * -1.4;
    this.el.mustache?.setAttribute(
      "transform",
      `translate(0 ${(-37 + s.mustacheY.value + stacheBob).toFixed(2)}) scale(${s.mustacheSpread.value.toFixed(3)} 1)`
    );

    const waveOsc = Math.sin(t * 4.8) * s.waveAmp.value * idleOn + extraWave;
    const speakArmGesture = speakWeight * Math.sin(t * 3.8) * 5.5 * idleOn;
    const rSx = 146 + s.rShoulderX.value;
    const rSy = 220 + s.rShoulderY.value + breath * -1.6;
    const rUpper = s.rUpper.value + speakArmGesture * 0.5;
    const rElbow = s.rElbow.value + waveOsc * 0.72 + speakArmGesture;
    const rWrist = s.rWrist.value + waveOsc * 0.45;

    this.el.armROutlineBack?.setAttribute(
      "transform",
      `translate(${rSx.toFixed(2)} ${rSy.toFixed(2)}) rotate(${rUpper.toFixed(2)})`
    );
    this.el.armR?.setAttribute(
      "transform",
      `translate(${rSx.toFixed(2)} ${rSy.toFixed(2)}) rotate(${rUpper.toFixed(2)})`
    );
    this.el.armRForeOut?.setAttribute(
      "transform",
      `translate(0 58) rotate(${rElbow.toFixed(2)})`
    );
    this.el.armRForeFill?.setAttribute(
      "transform",
      `translate(0 58) rotate(${rElbow.toFixed(2)})`
    );

    const rHandCounter = -(torsoRot + rUpper + rElbow) + rWrist;
    const rHandLock = clamp(s.rHandLock.value, 0, 1);
    const rHandRot = rHandCounter + wrapDeg(180 - rHandCounter) * (1 - rHandLock);
    this.el.handR?.setAttribute(
      "transform",
      `translate(0 58) rotate(${rHandRot.toFixed(2)})`
    );

    const celebWaveL =
      s.accentCelebrate.value * Math.sin(t * 4.8 + 0.6) * 8 * idleOn;
    const lSx = 274 + s.lShoulderX.value;
    const lSy = 220 + s.lShoulderY.value + breath * -1.6;
    const lUpper = s.lUpper.value - breath * 1.1;
    const lElbow = s.lElbow.value - celebWaveL;

    this.el.armLOutlineBack?.setAttribute(
      "transform",
      `translate(${lSx.toFixed(2)} ${lSy.toFixed(2)}) rotate(${lUpper.toFixed(2)})`
    );
    this.el.armL?.setAttribute(
      "transform",
      `translate(${lSx.toFixed(2)} ${lSy.toFixed(2)}) rotate(${lUpper.toFixed(2)})`
    );
    this.el.armLForeOut?.setAttribute(
      "transform",
      `translate(0 58) rotate(${lElbow.toFixed(2)})`
    );
    this.el.armLForeFill?.setAttribute(
      "transform",
      `translate(0 58) rotate(${lElbow.toFixed(2)})`
    );

    const lHandCounter = -(torsoRot + lUpper + lElbow);
    const lHandLock = clamp(s.lHandLock.value, 0, 1);
    const lHandRot = lHandCounter + wrapDeg(180 - lHandCounter) * (1 - lHandLock);
    this.el.handL?.setAttribute(
      "transform",
      `translate(0 58) rotate(${lHandRot.toFixed(2)})`
    );

    if (motionActive && dt > 0) {
      const netArmAngle = torsoRot + lUpper + lElbow;
      const deltaAngle = netArmAngle - this.prevHandTorque;
      this.prevHandTorque = netArmAngle;
      const breeze = Math.sin(t * 1.5) * 2.2;
      const swingForce = (breeze - this.lampSwing) * 26 - deltaAngle * 4.2;
      this.lampVel += swingForce * dt;
      this.lampVel *= Math.pow(0.18, dt);
      this.lampSwing = clamp(this.lampSwing + this.lampVel * dt, -22, 22);
    }

    const lanternGround = clamp(s.lanternGround.value, 0, 1);
    this.el.handLanternPivot?.setAttribute(
      "transform",
      `translate(0 19) rotate(${this.lampSwing.toFixed(2)})`
    );
    this.el.handLantern?.setAttribute("opacity", (1 - lanternGround).toFixed(3));
    this.el.floorLantern?.setAttribute("opacity", lanternGround.toFixed(3));
    this.el.floorLantern?.setAttribute(
      "transform",
      `translate(332 ${(462 - lanternGround * 14).toFixed(2)}) scale(${(0.9 + lanternGround * 0.1).toFixed(3)})`
    );

    const flickerScaleY =
      1 + (Math.sin(t * 11.4) * 0.09 + Math.sin(t * 19.7) * 0.05) * idleOn;
    const flickerScaleX = 1 - Math.sin(t * 11.4) * 0.04 * idleOn;
    const flickerLean = Math.sin(t * 6.8) * 3.5 * idleOn;
    this.el.flames.forEach((flame) => {
      flame.setAttribute(
        "transform",
        `translate(0 52) rotate(${flickerLean.toFixed(2)}) scale(${flickerScaleX.toFixed(3)} ${flickerScaleY.toFixed(3)}) translate(0 -52)`
      );
    });
    const haloOp = clamp(
      s.lampGlow.value * (0.86 + Math.sin(t * 6.8) * 0.1 * idleOn),
      0.3,
      1
    );
    this.el.halos.forEach((halo) => {
      halo.setAttribute("opacity", haloOp.toFixed(3));
    });

    const aListen = clamp(s.accentListen.value, 0, 1);
    this.el.accentListen?.setAttribute("opacity", aListen.toFixed(3));
    if (aListen > 0.02) {
      const w1 = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5));
      const w2 = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 5 - 1.1));
      this.el.listenArc1?.setAttribute("opacity", w1.toFixed(3));
      this.el.listenArc2?.setAttribute("opacity", (w2 * 0.75).toFixed(3));
    }

    const aThink = clamp(s.accentThink.value, 0, 1);
    this.el.accentThink?.setAttribute("opacity", aThink.toFixed(3));
    if (aThink > 0.02) {
      this.el.thinkDots.forEach((dot, idx) => {
        const dy = Math.sin(t * 2.8 - idx * 0.85) * 3.5 * idleOn;
        dot?.setAttribute("transform", `translate(0 ${dy.toFixed(2)})`);
      });
    }

    const aHint = clamp(s.accentHint.value, 0, 1);
    this.el.accentHint?.setAttribute("opacity", aHint.toFixed(3));
    if (aHint > 0.02) {
      const sc = 0.92 + 0.16 * Math.sin(t * 4.2) * idleOn;
      this.el.accentHint?.setAttribute(
        "transform",
        `translate(3 -50) scale(${sc.toFixed(3)})`
      );
    }

    if (this.el.accentAngry && s.accentAngry) {
      const aAngry = clamp(s.accentAngry.value, 0, 1);
      this.el.accentAngry.setAttribute("opacity", aAngry.toFixed(3));
      if (aAngry > 0.02) {
        const pulse = 0.9 + 0.18 * Math.abs(Math.sin(t * 7.2)) * idleOn;
        this.el.accentAngry.setAttribute(
          "transform",
          `translate(64 -106) scale(${pulse.toFixed(3)})`
        );
      }
    }

    if (this.el.accentLaugh && s.accentLaugh) {
      const aLaugh = clamp(s.accentLaugh.value, 0, 1);
      this.el.accentLaugh.setAttribute("opacity", aLaugh.toFixed(3));
      if (aLaugh > 0.02) {
        const jiggle = Math.sin(t * 10.5) * 2.5 * idleOn;
        this.el.accentLaugh.setAttribute(
          "transform",
          `translate(0 ${jiggle.toFixed(2)})`
        );
      }
    }

    const aCeleb = clamp(s.accentCelebrate.value, 0, 1);
    this.el.accentCelebrate?.setAttribute("opacity", aCeleb.toFixed(3));
    if (aCeleb > 0.02) {
      const coords = [
        [-86, -96],
        [86, -104],
        [-96, -42],
        [94, -46],
      ];
      this.el.celebStars.forEach((star, idx) => {
        const pulse = 0.82 + 0.28 * Math.sin(t * 5.2 + idx * 1.45) * idleOn;
        const rot = Math.sin(t * 2.6 + idx) * 14 * idleOn;
        const cx = coords[idx][0];
        const cy = coords[idx][1] + Math.sin(t * 3.4 + idx) * 4 * idleOn;
        star?.setAttribute(
          "transform",
          `translate(${cx} ${cy.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${pulse.toFixed(3)})`
        );
      });
    }
  }
}


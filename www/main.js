import init, {
  compute_detail_scale,
  compute_rotation,
  build_path_string,
  compute_particles,
} from "./pkg/math_shape_wasm.js";

const GALLERY_STEPS = 200;
const VIEWER_STEPS = 480;

const SVG_NS = "http://www.w3.org/2000/svg";
const gallery = document.querySelector("#gallery");
const viewerModal = document.querySelector("#viewer-modal");
const viewerBackdrop = document.querySelector("#viewer-backdrop");
const viewer = document.querySelector("#viewer");
const viewerGroup = document.querySelector("#viewer-group");
const viewerPath = document.querySelector("#viewer-path");
const viewerTitle = document.querySelector("#viewer-title");
const viewerTag = document.querySelector("#viewer-tag");
const viewerDesc = document.querySelector("#viewer-desc");
const viewerControls = document.querySelector("#viewer-controls");
const viewerFormula = document.querySelector("#viewer-formula");
const viewerCode = document.querySelector("#viewer-code code");
const viewerCopy = document.querySelector("#viewer-copy");
const viewerClose = document.querySelector("#viewer-close");
const viewerReset = document.querySelector("#viewer-reset");
const langEnButton = document.querySelector("#lang-en");
const langZhButton = document.querySelector("#lang-zh");
const heroEyebrow = document.querySelector("#hero-eyebrow");
const heroTitle = document.querySelector("#hero-title");
const viewerControlsLabel = document.querySelector("#viewer-controls-label");
const viewerFormulaLabel = document.querySelector("#viewer-formula-label");
const viewerCodeLabel = document.querySelector("#viewer-code-label");
let openAnimationFrame = 0;
let currentLanguage = "en";

let instances;
let viewerParticles;
let activeInstance = null;
let activeViewerConfig = null;

const UI_TEXT = {
  en: {
    heroEyebrow: "Mathematical Curve Motion",
    heroTitle: "A Gallery of Mathematical Loading Animations",
    galleryLabel: "Mathematical curve animation gallery",
    controls: "Controls",
    formula: "Formula",
    code: "Code",
    reset: "Reset",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Failed",
    close: "Close",
    ariaOpen: "Open enlarged preview and code for",
  },
  zh: {
    heroEyebrow: "Mathematical Curve Motion",
    heroTitle: "基于数学曲线的加载动画集",
    galleryLabel: "数学曲线动画画廊",
    controls: "配置项",
    formula: "公式",
    code: "代码",
    reset: "重置",
    copy: "复制",
    copied: "已复制",
    copyFailed: "复制失败",
    close: "关闭",
    ariaOpen: "查看放大预览与代码：",
  },
};

const CONTROL_DEFS = [
  { key: "particleCount", labelEn: "Particles", labelZh: "粒子数", min: 24, max: 140, step: 1 },
  { key: "trailSpan", labelEn: "Trail", labelZh: "尾迹长度", min: 0.12, max: 0.68, step: 0.01 },
  { key: "durationMs", labelEn: "Loop", labelZh: "循环时长", min: 2400, max: 12000, step: 100 },
  { key: "pulseDurationMs", labelEn: "Pulse", labelZh: "呼吸时长", min: 1800, max: 10000, step: 100 },
  { key: "rotationDurationMs", labelEn: "Rotate", labelZh: "旋转时长", min: 6000, max: 60000, step: 500 },
  { key: "strokeWidth", labelEn: "Stroke", labelZh: "轨迹粗细", min: 2.5, max: 7.5, step: 0.1 },
];

const curves = [
  {
    name: "Original Thinking",
    tag: "Custom Rose Trail",
    descriptionEn: "The base circle is carved by a sevenfold cosine term, so the trail blooms into a rotating seven-petal ring.",
    descriptionZh: "基础圆周叠加了 7 倍频余弦项，所以轨迹会长成一个旋转中的七瓣花环。",
    baseRadius: 7,
    detailAmplitude: 3,
    petalCount: 7,
    curveScale: 3.9,
    controls: [
      { key: "baseRadius", labelEn: "Base radius", labelZh: "基础半径", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelZh: "细节振幅", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "Petals", labelZh: "花瓣数", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelZh: "缩放", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + (${config.baseRadius.toFixed(1)} cos t - ${config.detailAmplitude.toFixed(1)}s cos ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + (${config.baseRadius.toFixed(1)} sin t - ${config.detailAmplitude.toFixed(1)}s sin ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        "s = detailScale(time)",
      ].join("\n");
    },
    rotate: true,
    particleCount: 64,
    trailSpan: 0.38,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const petals = Math.round(config.petalCount);
      const x = config.baseRadius * Math.cos(t) - config.detailAmplitude * detailScale * Math.cos(petals * t);
      const y = config.baseRadius * Math.sin(t) - config.detailAmplitude * detailScale * Math.sin(petals * t);
      return { x: 50 + x * config.curveScale, y: 50 + y * config.curveScale };
    },
    curveId: 0,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.baseRadius, cfg.detailAmplitude, cfg.petalCount, cfg.curveScale]);
    },
  },
  {
    name: "Thinking Five",
    tag: "Custom Rose Trail",
    descriptionEn: "Replacing the sevenfold term with a fivefold term reduces the inner loops, giving the curve a cleaner five-petal rhythm.",
    descriptionZh: "把 7 倍频项换成 5 倍频后，内部环绕圈减少，整条轨迹会呈现更简洁的五瓣节奏。",
    baseRadius: 7,
    detailAmplitude: 3,
    petalCount: 5,
    curveScale: 3.9,
    controls: [
      { key: "baseRadius", labelEn: "Base radius", labelZh: "基础半径", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelZh: "细节振幅", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "Petals", labelZh: "花瓣数", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelZh: "缩放", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + (${config.baseRadius.toFixed(1)} cos t - ${config.detailAmplitude.toFixed(1)}s cos ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + (${config.baseRadius.toFixed(1)} sin t - ${config.detailAmplitude.toFixed(1)}s sin ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        "s = detailScale(time)",
      ].join("\n");
    },
    rotate: true,
    particleCount: 62,
    trailSpan: 0.38,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const petals = Math.round(config.petalCount);
      const x = config.baseRadius * Math.cos(t) - config.detailAmplitude * detailScale * Math.cos(petals * t);
      const y = config.baseRadius * Math.sin(t) - config.detailAmplitude * detailScale * Math.sin(petals * t);
      return { x: 50 + x * config.curveScale, y: 50 + y * config.curveScale };
    },
    curveId: 1,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.baseRadius, cfg.detailAmplitude, cfg.petalCount, cfg.curveScale]);
    },
  },
  {
    name: "Thinking Nine",
    tag: "Custom Rose Trail",
    descriptionEn: "A ninefold term packs more inner turns into the same orbit, so the floral ring feels denser and more finely braided.",
    descriptionZh: "9 倍频项会把更多小回环压进同一圈轨道里，所以花环会更密、更细。",
    baseRadius: 7,
    detailAmplitude: 3,
    petalCount: 9,
    curveScale: 3.9,
    controls: [
      { key: "baseRadius", labelEn: "Base radius", labelZh: "基础半径", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelZh: "细节振幅", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "Petals", labelZh: "花瓣数", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelZh: "缩放", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + (${config.baseRadius.toFixed(1)} cos t - ${config.detailAmplitude.toFixed(1)}s cos ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + (${config.baseRadius.toFixed(1)} sin t - ${config.detailAmplitude.toFixed(1)}s sin ${Math.round(config.petalCount)}t) * ${config.curveScale.toFixed(1)}`,
        "s = detailScale(time)",
      ].join("\n");
    },
    rotate: true,
    particleCount: 68,
    trailSpan: 0.39,
    durationMs: 4700,
    rotationDurationMs: 30000,
    pulseDurationMs: 4200,
    strokeWidth: 5.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const petals = Math.round(config.petalCount);
      const x = config.baseRadius * Math.cos(t) - config.detailAmplitude * detailScale * Math.cos(petals * t);
      const y = config.baseRadius * Math.sin(t) - config.detailAmplitude * detailScale * Math.sin(petals * t);
      return { x: 50 + x * config.curveScale, y: 50 + y * config.curveScale };
    },
    curveId: 2,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.baseRadius, cfg.detailAmplitude, cfg.petalCount, cfg.curveScale]);
    },
  },
  {
    name: "Rose Orbit",
    tag: "r = cos(kθ)",
    descriptionEn: "The radius expands and contracts with cos(7t), so the orbit breathes into repeated petals while staying anchored to a circle.",
    descriptionZh: "半径随 cos(7t) 起伏，所以整条轨迹会在圆周上反复鼓起花瓣，同时保持绕圈感。",
    orbitRadius: 7,
    detailAmplitude: 2.7,
    petalCount: 7,
    curveScale: 3.9,
    controls: [
      { key: "orbitRadius", labelEn: "Base radius", labelZh: "基础半径", min: 4, max: 10, step: 0.1 },
      { key: "detailAmplitude", labelEn: "Detail", labelZh: "细节振幅", min: 1, max: 5, step: 0.1 },
      { key: "petalCount", labelEn: "k", labelZh: "k 值", min: 3, max: 12, step: 1 },
      { key: "curveScale", labelEn: "Scale", labelZh: "缩放", min: 2.5, max: 5.5, step: 0.1 },
    ],
    formula(config) {
      return [
        `r(t) = ${config.orbitRadius.toFixed(1)} - ${config.detailAmplitude.toFixed(1)}s cos(${Math.round(config.petalCount)}t)`,
        `x(t) = 50 + cos t · r(t) · ${config.curveScale.toFixed(1)}`,
        `y(t) = 50 + sin t · r(t) · ${config.curveScale.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 72,
    trailSpan: 0.42,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 5.2,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const k = Math.round(config.petalCount);
      const r = config.orbitRadius - config.detailAmplitude * detailScale * Math.cos(k * t);
      return { x: 50 + Math.cos(t) * r * config.curveScale, y: 50 + Math.sin(t) * r * config.curveScale };
    },
    curveId: 3,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.orbitRadius, cfg.detailAmplitude, cfg.petalCount, cfg.curveScale]);
    },
  },
  {
    name: "Rose Curve",
    tag: "r = a cos(kθ)",
    descriptionEn: "Using r = a cos(5t) creates five evenly spaced lobes, and the breathing multiplier gently swells each petal in and out.",
    descriptionZh: "使用 r = a cos(5t) 会得到五个均匀分布的花瓣，再叠加呼吸倍率后，每片花瓣都会轻微胀缩。",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseK: 5,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelZh: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelZh: "a 呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelZh: "基础呼吸", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelZh: "呼吸增量", min: 0, max: 0.8, step: 0.01 },
      { key: "roseK", labelEn: "k", labelZh: "k 值", min: 2, max: 10, step: 1 },
      { key: "roseScale", labelEn: "Scale", labelZh: "缩放", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(${Math.round(config.roseK)}t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 78,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 4.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const k = Math.round(config.roseK);
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(k * t);
      return { x: 50 + Math.cos(t) * r * config.roseScale, y: 50 + Math.sin(t) * r * config.roseScale };
    },
    curveId: 4,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.roseA, cfg.roseABoost, cfg.roseBreathBase, cfg.roseBreathBoost, cfg.roseK, cfg.roseScale]);
    },
  },
  {
    name: "Rose Two",
    tag: "r = a cos(2θ)",
    descriptionEn: "With k = 2, the cosine radius forms broad opposing petals, and the breathing factor makes the center pulse like the original.",
    descriptionZh: "当 k = 2 时，余弦半径会生成一组宽阔的对称花瓣，呼吸倍率则让中心像原版一样鼓动。",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelZh: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelZh: "a 呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelZh: "基础呼吸", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelZh: "呼吸增量", min: 0, max: 0.8, step: 0.01 },
      { key: "roseScale", labelEn: "Scale", labelZh: "缩放", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(2t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 74,
    trailSpan: 0.3,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4300,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(2 * t);
      return { x: 50 + Math.cos(t) * r * config.roseScale, y: 50 + Math.sin(t) * r * config.roseScale };
    },
    curveId: 5,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.roseA, cfg.roseABoost, cfg.roseBreathBase, cfg.roseBreathBoost, cfg.roseScale]);
    },
  },
  {
    name: "Rose Three",
    tag: "r = a cos(3θ)",
    descriptionEn: "With k = 3, the curve resolves into three rotating petals, and the inner breathing keeps the motion from feeling mathematically rigid.",
    descriptionZh: "当 k = 3 时，曲线会落成三瓣旋转结构，而内层呼吸感会让它不只是静态的数学图形。",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelZh: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelZh: "a 呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelZh: "基础呼吸", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelZh: "呼吸增量", min: 0, max: 0.8, step: 0.01 },
      { key: "roseScale", labelEn: "Scale", labelZh: "缩放", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(3t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 76,
    trailSpan: 0.31,
    durationMs: 5300,
    rotationDurationMs: 28000,
    pulseDurationMs: 4400,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(3 * t);
      return { x: 50 + Math.cos(t) * r * config.roseScale, y: 50 + Math.sin(t) * r * config.roseScale };
    },
    curveId: 6,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.roseA, cfg.roseABoost, cfg.roseBreathBase, cfg.roseBreathBoost, cfg.roseScale]);
    },
  },
  {
    name: "Rose Four",
    tag: "r = a cos(4θ)",
    descriptionEn: "With k = 4, the petals settle into a balanced cross-like rose, and the breathing core adds the same soft pulse as the original loader.",
    descriptionZh: "当 k = 4 时，花瓣会落成更均衡的十字型玫瑰，而内圆呼吸让它保留原版那种轻微脉动。",
    roseA: 9.2,
    roseABoost: 0.6,
    roseBreathBase: 0.72,
    roseBreathBoost: 0.28,
    roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelZh: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelZh: "a 呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelZh: "基础呼吸", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelZh: "呼吸增量", min: 0, max: 0.8, step: 0.01 },
      { key: "roseScale", labelEn: "Scale", labelZh: "缩放", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `r(t) = (${config.roseA.toFixed(1)} + ${config.roseABoost.toFixed(2)}s)(${config.roseBreathBase.toFixed(2)} + ${config.roseBreathBoost.toFixed(2)}s) cos(4t)`,
        `x(t) = 50 + cos t · r(t) · ${config.roseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.roseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 78,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4500,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.roseA + detailScale * config.roseABoost;
      const r = a * (config.roseBreathBase + detailScale * config.roseBreathBoost) * Math.cos(4 * t);
      return { x: 50 + Math.cos(t) * r * config.roseScale, y: 50 + Math.sin(t) * r * config.roseScale };
    },
    curveId: 7,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.roseA, cfg.roseABoost, cfg.roseBreathBase, cfg.roseBreathBoost, cfg.roseScale]);
    },
  },
  {
    name: "Lissajous Drift",
    tag: "x = sin(at), y = sin(bt)",
    descriptionEn: "Different sine frequencies on x and y make the path cross itself repeatedly, producing the woven feel of an oscilloscope trace.",
    descriptionZh: "x 和 y 使用不同频率的正弦后，路径会不断交叉回绕，所以会呈现示波器一样的编织感。",
    lissajousAmp: 24,
    lissajousAmpBoost: 6,
    lissajousAX: 3,
    lissajousBY: 4,
    lissajousPhase: 1.57,
    lissajousYScale: 0.92,
    controls: [
      { key: "lissajousAmp", labelEn: "Amplitude", labelZh: "振幅", min: 8, max: 36, step: 0.5 },
      { key: "lissajousAmpBoost", labelEn: "Amp pulse", labelZh: "振幅呼吸", min: 0, max: 12, step: 0.1 },
      { key: "lissajousAX", labelEn: "a", labelZh: "a", min: 1, max: 8, step: 1 },
      { key: "lissajousBY", labelEn: "b", labelZh: "b", min: 1, max: 8, step: 1 },
      { key: "lissajousYScale", labelEn: "Y scale", labelZh: "Y 缩放", min: 0.4, max: 1.4, step: 0.01 },
    ],
    formula(config) {
      return [
        `A = ${config.lissajousAmp.toFixed(1)} + ${config.lissajousAmpBoost.toFixed(1)}s`,
        `x(t) = 50 + sin(${Math.round(config.lissajousAX)}t + ${config.lissajousPhase.toFixed(2)}) · A`,
        `y(t) = 50 + sin(${Math.round(config.lissajousBY)}t) · ${config.lissajousYScale.toFixed(2)}A`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 68,
    trailSpan: 0.34,
    durationMs: 6000,
    rotationDurationMs: 36000,
    pulseDurationMs: 5400,
    strokeWidth: 4.7,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const amp = config.lissajousAmp + detailScale * config.lissajousAmpBoost;
      return {
        x: 50 + Math.sin(Math.round(config.lissajousAX) * t + config.lissajousPhase) * amp,
        y: 50 + Math.sin(Math.round(config.lissajousBY) * t) * (amp * config.lissajousYScale),
      };
    },
    curveId: 8,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.lissajousAmp, cfg.lissajousAmpBoost, cfg.lissajousAX, cfg.lissajousBY, cfg.lissajousPhase, cfg.lissajousYScale]);
    },
  },
  {
    name: "Lemniscate Bloom",
    tag: "Bernoulli Lemniscate",
    descriptionEn: "The 1 + sin²t denominator pinches the center while preserving two lobes, so the curve naturally reads as a breathing infinity sign.",
    descriptionZh: "分母里的 1 + sin²t 会把中间收紧、两侧保留双环，因此它天然像一个会呼吸的无限符号。",
    lemniscateA: 20,
    lemniscateBoost: 7,
    controls: [
      { key: "lemniscateA", labelEn: "a", labelZh: "a", min: 8, max: 30, step: 0.5 },
      { key: "lemniscateBoost", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 12, step: 0.1 },
    ],
    formula(config) {
      return [
        `a = ${config.lemniscateA.toFixed(1)} + ${config.lemniscateBoost.toFixed(1)}s`,
        "x(t) = 50 + a cos t / (1 + sin² t)",
        "y(t) = 50 + a sin t cos t / (1 + sin² t)",
      ].join("\n");
    },
    rotate: false,
    particleCount: 70,
    trailSpan: 0.4,
    durationMs: 5600,
    rotationDurationMs: 34000,
    pulseDurationMs: 5000,
    strokeWidth: 4.8,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const scale = config.lemniscateA + detailScale * config.lemniscateBoost;
      const denom = 1 + Math.sin(t) ** 2;
      return { x: 50 + (scale * Math.cos(t)) / denom, y: 50 + (scale * Math.sin(t) * Math.cos(t)) / denom };
    },
    curveId: 9,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.lemniscateA, cfg.lemniscateBoost]);
    },
  },
  {
    name: "Hypotrochoid Loop",
    tag: "Inner Spirograph",
    descriptionEn: "The rolling-circle terms create nested turns and offsets, so the path feels like a compact spirograph traced by a machine.",
    descriptionZh: "滚动圆项会叠出嵌套回环和偏移卷曲，因此整条路径会像机械画出来的紧凑内旋轮线。",
    spiroR: 8.2,
    spiror: 2.7,
    spirorBoost: 0.45,
    spirod: 4.8,
    spirodBoost: 1.2,
    spiroScale: 3.05,
    controls: [
      { key: "spiroR", labelEn: "R", labelZh: "R", min: 4, max: 12, step: 0.1 },
      { key: "spiror", labelEn: "r", labelZh: "r", min: 1, max: 5, step: 0.1 },
      { key: "spirod", labelEn: "d", labelZh: "d", min: 1, max: 8, step: 0.1 },
      { key: "spiroScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 4.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + ((R-r) cos t + d cos((R-r)t/r)) · ${config.spiroScale.toFixed(2)}`,
        `y(t) = 50 + ((R-r) sin t - d sin((R-r)t/r)) · ${config.spiroScale.toFixed(2)}`,
        `R = ${config.spiroR.toFixed(1)}, r = ${config.spiror.toFixed(1)} + ${config.spirorBoost.toFixed(2)}s, d = ${config.spirod.toFixed(1)} + ${config.spirodBoost.toFixed(1)}s`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 82,
    trailSpan: 0.46,
    durationMs: 7600,
    rotationDurationMs: 42000,
    pulseDurationMs: 6200,
    strokeWidth: 4.6,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const r = config.spiror + detailScale * config.spirorBoost;
      const d = config.spirod + detailScale * config.spirodBoost;
      const x = (config.spiroR - r) * Math.cos(t) + d * Math.cos(((config.spiroR - r) / r) * t);
      const y = (config.spiroR - r) * Math.sin(t) - d * Math.sin(((config.spiroR - r) / r) * t);
      return { x: 50 + x * config.spiroScale, y: 50 + y * config.spiroScale };
    },
    curveId: 10,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.spiroR, cfg.spiror, cfg.spirorBoost, cfg.spirod, cfg.spirodBoost, cfg.spiroScale]);
    },
  },
  {
    name: "Three-Petal Spiral",
    tag: "R = 3, r = 1, d = 3",
    descriptionEn: "This rolling-circle setup resolves into three large looping petals, all breathing together like a compact spiral flower.",
    descriptionZh: "这组滚动圆参数会展开成 3 个大回环，而且整组圆环会像原版一样统一呼吸，像一朵紧凑的三瓣螺旋花。",
    spiralR: 3,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelZh: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelZh: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelZh: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelZh: "缩放", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 82,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return { x: 50 + baseX * scale, y: 50 + baseY * scale };
    },
    curveId: 11,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.spiralR, cfg.spiralr, cfg.spirald, cfg.spiralScale, cfg.spiralBreath]);
    },
  },
  {
    name: "Four-Petal Spiral",
    tag: "R = 4, r = 1, d = 3",
    descriptionEn: "With R = 4, the rolling-circle path settles into four looping petals, rotating and breathing as one ring.",
    descriptionZh: "当 R = 4 时，滚动圆路径会稳定成 4 个回环花瓣，并且整组会一起旋转、一起呼吸。",
    spiralR: 4,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelZh: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelZh: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelZh: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelZh: "缩放", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 84,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return { x: 50 + baseX * scale, y: 50 + baseY * scale };
    },
    curveId: 12,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.spiralR, cfg.spiralr, cfg.spirald, cfg.spiralScale, cfg.spiralBreath]);
    },
  },
  {
    name: "Five-Petal Spiral",
    tag: "R = 5, r = 1, d = 3",
    descriptionEn: "With R = 5, the loop count increases to five petals, giving the spiral flower a denser and more ornate rhythm.",
    descriptionZh: "当 R = 5 时，回环数量会变成 5 个花瓣，整朵螺旋花会显得更密、更华丽。",
    spiralR: 5,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelZh: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelZh: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelZh: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelZh: "缩放", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 85,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return { x: 50 + baseX * scale, y: 50 + baseY * scale };
    },
    curveId: 13,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.spiralR, cfg.spiralr, cfg.spirald, cfg.spiralScale, cfg.spiralBreath]);
    },
  },
  {
    name: "Six-Petal Spiral",
    tag: "R = 6, r = 1, d = 3",
    descriptionEn: "The rolling-circle path splits into six petals, and the whole ring breathes in one unified pulse like the original loader.",
    descriptionZh: "滚动圆路径会展开成六个花瓣，而且整组圆环会像原版一样以统一节奏一起呼吸缩放。",
    spiralR: 6,
    spiralr: 1,
    spirald: 3,
    spiralScale: 2.2,
    spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelZh: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelZh: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelZh: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelZh: "缩放", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1, step: 0.05 },
    ],
    formula(config) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${config.spiralScale.toFixed(2)} + ${config.spiralBreath.toFixed(2)}s`,
        "(x, y) = 50 + u(t) · m(t)",
        `R = ${config.spiralR.toFixed(1)}, r = ${config.spiralr.toFixed(1)}, d = ${config.spirald.toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 86,
    trailSpan: 0.34,
    durationMs: 4600,
    rotationDurationMs: 28000,
    pulseDurationMs: 4200,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const d = config.spirald + detailScale * 0.25;
      const baseX = (config.spiralR - config.spiralr) * Math.cos(t) + d * Math.cos(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const baseY = (config.spiralR - config.spiralr) * Math.sin(t) - d * Math.sin(((config.spiralR - config.spiralr) / config.spiralr) * t);
      const scale = config.spiralScale + detailScale * config.spiralBreath;
      return { x: 50 + baseX * scale, y: 50 + baseY * scale };
    },
    curveId: 14,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.spiralR, cfg.spiralr, cfg.spirald, cfg.spiralScale, cfg.spiralBreath]);
    },
  },
  {
    name: "Butterfly Phase",
    tag: "Butterfly Curve",
    descriptionEn: "Exponential and high-frequency cosine terms stretch the wings unevenly, giving the path its unmistakably fluttering butterfly shape.",
    descriptionZh: "指数项和高频余弦会把两侧翅膀不均匀地拉开，所以整条轨迹会像蝴蝶一样拍动。",
    butterflyTurns: 12,
    butterflyScale: 4.6,
    butterflyPulse: 0.45,
    butterflyCosWeight: 2,
    butterflyPower: 5,
    controls: [
      { key: "butterflyTurns", labelEn: "Turns", labelZh: "圈数", min: 6, max: 18, step: 0.5 },
      { key: "butterflyScale", labelEn: "Scale", labelZh: "缩放", min: 2.5, max: 7, step: 0.05 },
      { key: "butterflyPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1.2, step: 0.01 },
      { key: "butterflyCosWeight", labelEn: "Cos weight", labelZh: "余弦权重", min: 0.5, max: 4, step: 0.05 },
      { key: "butterflyPower", labelEn: "Power", labelZh: "幂次", min: 2, max: 8, step: 1 },
    ],
    formula(config) {
      return [
        `u = ${config.butterflyTurns.toFixed(1)}t`,
        `B(u) = e^{cos u} - ${config.butterflyCosWeight.toFixed(2)} cos 4u - sin^${Math.round(config.butterflyPower)}(u/12)`,
        `x(t) = 50 + sin u · B(u) · (${config.butterflyScale.toFixed(2)} + ${config.butterflyPulse.toFixed(2)}s)`,
        `y(t) = 50 + cos u · B(u) · (${config.butterflyScale.toFixed(2)} + ${config.butterflyPulse.toFixed(2)}s)`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 88,
    trailSpan: 0.32,
    durationMs: 9000,
    rotationDurationMs: 50000,
    pulseDurationMs: 7000,
    strokeWidth: 4.4,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * config.butterflyTurns;
      const s =
        Math.exp(Math.cos(t)) -
        config.butterflyCosWeight * Math.cos(4 * t) -
        Math.sin(t / 12) ** Math.round(config.butterflyPower);
      const scale = config.butterflyScale + detailScale * config.butterflyPulse;
      return { x: 50 + Math.sin(t) * s * scale, y: 50 + Math.cos(t) * s * scale };
    },
    curveId: 15,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.butterflyTurns, cfg.butterflyScale, cfg.butterflyPulse, cfg.butterflyCosWeight, cfg.butterflyPower]);
    },
  },
  {
    name: "Cardioid Glow",
    tag: "Cardioid",
    descriptionEn: "Because r = a(1 - cos t) collapses to zero at one side and swells on the other, the curve reads like a soft pulsing heart wave.",
    descriptionZh: "由于 r = a(1 - cos t) 会在一侧收成尖点、另一侧鼓起，所以这条曲线会像温和起伏的心形脉冲。",
    cardioidA: 8.4,
    cardioidPulse: 0.8,
    cardioidScale: 2.15,
    controls: [
      { key: "cardioidA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "cardioidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "cardioidScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.cardioidA.toFixed(1)} + ${config.cardioidPulse.toFixed(2)}s`,
        "r(t) = a(1 - cos t)",
        `x(t) = 50 + cos t · r(t) · ${config.cardioidScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.cardioidScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 72,
    trailSpan: 0.36,
    durationMs: 6200,
    rotationDurationMs: 36000,
    pulseDurationMs: 5200,
    strokeWidth: 4.9,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.cardioidA + detailScale * config.cardioidPulse;
      const r = a * (1 - Math.cos(t));
      return { x: 50 + Math.cos(t) * r * config.cardioidScale, y: 50 + Math.sin(t) * r * config.cardioidScale };
    },
    curveId: 16,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.cardioidA, cfg.cardioidPulse, cfg.cardioidScale]);
    },
  },
  {
    name: "Cardioid Heart",
    tag: "r = a(1 + cosθ)",
    descriptionEn: "Starting from r = a(1 + cos t) and rotating the coordinates turns the textbook cardioid into a more legible upright heart.",
    descriptionZh: "从 r = a(1 + cos t) 出发，再把坐标整体旋转后，标准心形线就会变成更直观的竖向爱心。",
    cardioidA: 8.8,
    cardioidPulse: 0.8,
    cardioidScale: 2.15,
    controls: [
      { key: "cardioidA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "cardioidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "cardioidScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.cardioidA.toFixed(1)} + ${config.cardioidPulse.toFixed(2)}s`,
        "r(t) = a(1 + cos t)",
        "x'(t) = -sin t · r(t)",
        `y'(t) = -cos t · r(t), m = ${config.cardioidScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 74,
    trailSpan: 0.36,
    durationMs: 6200,
    rotationDurationMs: 36000,
    pulseDurationMs: 5200,
    strokeWidth: 4.9,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.cardioidA + detailScale * config.cardioidPulse;
      const r = a * (1 + Math.cos(t));
      const baseX = Math.cos(t) * r;
      const baseY = Math.sin(t) * r;
      return { x: 50 - baseY * config.cardioidScale, y: 50 - baseX * config.cardioidScale };
    },
    curveId: 17,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.cardioidA, cfg.cardioidPulse, cfg.cardioidScale]);
    },
  },
  {
    name: "Heart Wave",
    tag: "f(x) Heart Wave",
    descriptionEn: "The x^(2/3) envelope supplies the heart outline, while sin(bπx) fills its interior with adjustable horizontal ripples.",
    descriptionZh: "x^(2/3) 负责给出爱心外轮廓，sin(bπx) 则把可调密度的横向波纹填进心形内部。",
    heartWaveB: 6.4,
    heartWaveRoot: 3.3,
    heartWaveAmp: 0.9,
    heartWaveScaleX: 23.2,
    heartWaveScaleY: 24.5,
    controls: [
      { key: "heartWaveB", labelEn: "b", labelZh: "b", min: 2, max: 12, step: 0.1 },
      { key: "heartWaveRoot", labelEn: "Root span", labelZh: "根号范围", min: 2.2, max: 4.2, step: 0.05 },
      { key: "heartWaveAmp", labelEn: "Wave amp", labelZh: "波纹振幅", min: 0.3, max: 1.6, step: 0.05 },
      { key: "heartWaveScaleX", labelEn: "X scale", labelZh: "X 缩放", min: 14, max: 30, step: 0.1 },
      { key: "heartWaveScaleY", labelEn: "Y scale", labelZh: "Y 缩放", min: 14, max: 34, step: 0.1 },
    ],
    formula(config) {
      return [
        `f(x) = |x|^(2/3) + ${config.heartWaveAmp.toFixed(2)}√(${config.heartWaveRoot.toFixed(2)} - x²) sin(${config.heartWaveB.toFixed(1)}πx)`,
        `screenX = 50 + x · ${config.heartWaveScaleX.toFixed(1)}`,
        `screenY = 18 + (1.75 - f(x))(${config.heartWaveScaleY.toFixed(1)} + 1.5s)`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 104,
    trailSpan: 0.18,
    durationMs: 8400,
    rotationDurationMs: 22000,
    pulseDurationMs: 5600,
    strokeWidth: 3.9,
    point(progress, detailScale, config) {
      const xLimit = Math.sqrt(config.heartWaveRoot);
      const x = -xLimit + progress * xLimit * 2;
      const safeRoot = Math.max(0, config.heartWaveRoot - x * x);
      const b = config.heartWaveB;
      const wave = config.heartWaveAmp * Math.sqrt(safeRoot) * Math.sin(b * Math.PI * x);
      const curve = Math.pow(Math.abs(x), 2 / 3);
      const y = curve + wave;
      const scaleX = config.heartWaveScaleX;
      const scaleY = config.heartWaveScaleY + detailScale * 1.5;
      return { x: 50 + x * scaleX, y: 18 + (1.75 - y) * scaleY };
    },
    curveId: 18,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.heartWaveB, cfg.heartWaveRoot, cfg.heartWaveAmp, cfg.heartWaveScaleX, cfg.heartWaveScaleY]);
    },
  },
  {
    name: "Spiral Search",
    tag: "Archimedean Spiral",
    descriptionEn: "A fast-growing angle combined with a cosine-modulated radius creates a spiral that opens out and closes cleanly back into itself.",
    descriptionZh: "快速增长的角度配合被余弦调制的半径，会形成向外展开又能平顺闭合的螺旋轨迹。",
    searchTurns: 4,
    searchBaseRadius: 8,
    searchRadiusAmp: 8.5,
    searchPulse: 2.4,
    searchScale: 1,
    controls: [
      { key: "searchTurns", labelEn: "Turns", labelZh: "圈数", min: 2, max: 8, step: 0.1 },
      { key: "searchBaseRadius", labelEn: "Base radius", labelZh: "基础半径", min: 2, max: 16, step: 0.1 },
      { key: "searchRadiusAmp", labelEn: "Radius amp", labelZh: "半径振幅", min: 2, max: 16, step: 0.1 },
      { key: "searchPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 6, step: 0.1 },
      { key: "searchScale", labelEn: "Scale", labelZh: "缩放", min: 0.5, max: 1.8, step: 0.05 },
    ],
    formula(config) {
      return [
        `θ(t) = ${config.searchTurns.toFixed(1)}t`,
        `r(t) = ${config.searchBaseRadius.toFixed(1)} + (1 - cos t)(${config.searchRadiusAmp.toFixed(1)} + ${config.searchPulse.toFixed(1)}s)`,
        `x(t) = 50 + cos θ · r(t) · ${config.searchScale.toFixed(2)}`,
        `y(t) = 50 + sin θ · r(t) · ${config.searchScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 86,
    trailSpan: 0.28,
    durationMs: 7800,
    rotationDurationMs: 44000,
    pulseDurationMs: 6800,
    strokeWidth: 4.3,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const angle = t * config.searchTurns;
      const radius =
        config.searchBaseRadius +
        (1 - Math.cos(t)) * (config.searchRadiusAmp + detailScale * config.searchPulse);
      return { x: 50 + Math.cos(angle) * radius * config.searchScale, y: 50 + Math.sin(angle) * radius * config.searchScale };
    },
    curveId: 19,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.searchTurns, cfg.searchBaseRadius, cfg.searchRadiusAmp, cfg.searchPulse, cfg.searchScale]);
    },
  },
  {
    name: "Fourier Flow",
    tag: "Fourier Curve",
    descriptionEn: "Several sine and cosine components interfere with one another, so the shape keeps mutating like a living waveform.",
    descriptionZh: "多组正弦和余弦彼此干涉后，轮廓会持续变形，看起来像一条有生命的信号波。",
    fourierX1: 17,
    fourierX3: 7.5,
    fourierX5: 3.2,
    fourierY1: 15,
    fourierY2: 8.2,
    fourierY4: 4.2,
    fourierMixBase: 1,
    fourierMixPulse: 0.16,
    controls: [
      { key: "fourierX1", labelEn: "x cos1", labelZh: "x 一阶", min: 4, max: 24, step: 0.1 },
      { key: "fourierX3", labelEn: "x cos3", labelZh: "x 三阶", min: 0, max: 14, step: 0.1 },
      { key: "fourierX5", labelEn: "x sin5", labelZh: "x 五阶", min: 0, max: 10, step: 0.1 },
      { key: "fourierY1", labelEn: "y sin1", labelZh: "y 一阶", min: 4, max: 24, step: 0.1 },
      { key: "fourierY2", labelEn: "y sin2", labelZh: "y 二阶", min: 0, max: 14, step: 0.1 },
      { key: "fourierY4", labelEn: "y cos4", labelZh: "y 四阶", min: 0, max: 10, step: 0.1 },
      { key: "fourierMixPulse", labelEn: "Mix pulse", labelZh: "混合呼吸", min: 0, max: 0.8, step: 0.01 },
    ],
    formula(config) {
      return [
        `x(t) = 50 + ${config.fourierX1.toFixed(1)} cos t + ${config.fourierX3.toFixed(1)} cos(3t + 0.6m) + ${config.fourierX5.toFixed(1)} sin(5t - 0.4)`,
        `y(t) = 50 + ${config.fourierY1.toFixed(1)} sin t + ${config.fourierY2.toFixed(1)} sin(2t + 0.25) - ${config.fourierY4.toFixed(1)} cos(4t - 0.5m)`,
        `m = ${config.fourierMixBase.toFixed(2)} + ${config.fourierMixPulse.toFixed(2)}s`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 92,
    trailSpan: 0.31,
    durationMs: 8400,
    rotationDurationMs: 44000,
    pulseDurationMs: 6800,
    strokeWidth: 4.2,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const mix = config.fourierMixBase + detailScale * config.fourierMixPulse;
      const x =
        config.fourierX1 * Math.cos(t) +
        config.fourierX3 * Math.cos(3 * t + 0.6 * mix) +
        config.fourierX5 * Math.sin(5 * t - 0.4);
      const y =
        config.fourierY1 * Math.sin(t) +
        config.fourierY2 * Math.sin(2 * t + 0.25) -
        config.fourierY4 * Math.cos(4 * t - 0.5 * mix);
      return { x: 50 + x, y: 50 + y };
    },
    curveId: 20,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.fourierX1, cfg.fourierX3, cfg.fourierX5, cfg.fourierY1, cfg.fourierY2, cfg.fourierY4, cfg.fourierMixBase, cfg.fourierMixPulse]);
    },
  },
  {
    name: "Epitrochoid Whirl",
    tag: "Outer Spirograph",
    descriptionEn: "A circle rolling outside another traces looping petals that reach outward, unlike the inward-coiling hypotrochoid.",
    descriptionZh: "一个圆在另一个圆外部滚动，画出向外伸展的回环花瓣，与内旋轮线的向内卷曲形成对比。",
    epiR: 5,
    epir: 2,
    epid: 3,
    epiScale: 2.0,
    epiPulse: 0.4,
    controls: [
      { key: "epiR", labelEn: "R", labelZh: "R", min: 2, max: 10, step: 1 },
      { key: "epir", labelEn: "r", labelZh: "r", min: 1, max: 4, step: 1 },
      { key: "epid", labelEn: "d", labelZh: "d", min: 1, max: 6, step: 0.1 },
      { key: "epiScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 4, step: 0.05 },
      { key: "epiPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1.5, step: 0.05 },
    ],
    formula(config) {
      const loops = epitrochoidLoops(config.epiR, config.epir);
      return [
        `R = ${config.epiR.toFixed(0)}, r = ${config.epir.toFixed(0)}, d = ${config.epid.toFixed(1)} + ${config.epiPulse.toFixed(2)}s`,
        `t ∈ [0, 2π · ${loops}]`,
        `x(t) = 50 + ((R+r) cos t - d cos((R+r)t/r)) · ${config.epiScale.toFixed(2)}`,
        `y(t) = 50 + ((R+r) sin t - d sin((R+r)t/r)) · ${config.epiScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 80,
    trailSpan: 0.38,
    durationMs: 6400,
    rotationDurationMs: 32000,
    pulseDurationMs: 5200,
    strokeWidth: 4.5,
    point(progress, detailScale, config) {
      const loops = epitrochoidLoops(config.epiR, config.epir);
      const t = progress * Math.PI * 2 * loops;
      const d = config.epid + detailScale * config.epiPulse;
      const sum = config.epiR + config.epir;
      const ratio = sum / config.epir;
      const x = sum * Math.cos(t) - d * Math.cos(ratio * t);
      const y = sum * Math.sin(t) - d * Math.sin(ratio * t);
      return { x: 50 + x * config.epiScale, y: 50 + y * config.epiScale };
    },
    curveId: 21,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.epiR, cfg.epir, cfg.epid, cfg.epiScale, cfg.epiPulse]);
    },
  },
  {
    name: "Astroid Star",
    tag: "x^(2/3) + y^(2/3)",
    descriptionEn: "The cube of cosine and sine squeeze a circle into a four-pointed star with inward-curving sides.",
    descriptionZh: "对余弦和正弦取立方会把圆压成一个四角内凹的星形。",
    astroidA: 8,
    astroidPulse: 1.5,
    astroidScale: 3.2,
    controls: [
      { key: "astroidA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "astroidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 3, step: 0.1 },
      { key: "astroidScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.astroidA.toFixed(1)} + ${config.astroidPulse.toFixed(1)}s`,
        `x(t) = 50 + a cos³ t · ${config.astroidScale.toFixed(2)}`,
        `y(t) = 50 + a sin³ t · ${config.astroidScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 68,
    trailSpan: 0.35,
    durationMs: 5000,
    rotationDurationMs: 30000,
    pulseDurationMs: 4600,
    strokeWidth: 5.0,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.astroidA + detailScale * config.astroidPulse;
      const x = a * Math.cos(t) ** 3;
      const y = a * Math.sin(t) ** 3;
      return { x: 50 + x * config.astroidScale, y: 50 + y * config.astroidScale };
    },
    curveId: 22,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.astroidA, cfg.astroidPulse, cfg.astroidScale]);
    },
  },
  {
    name: "Deltoid Blade",
    tag: "3-Cusp Hypocycloid",
    descriptionEn: "Three cusps create a rounded triangular shape as the inner circle traces at one-third the outer radius.",
    descriptionZh: "内圆半径为外圆的三分之一时，会画出三个尖角形成的圆润三角形。",
    deltoidA: 5,
    deltoidPulse: 1.0,
    deltoidScale: 2.2,
    controls: [
      { key: "deltoidA", labelEn: "a", labelZh: "a", min: 2, max: 8, step: 0.1 },
      { key: "deltoidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2.5, step: 0.1 },
      { key: "deltoidScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 4, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.deltoidA.toFixed(1)} + ${config.deltoidPulse.toFixed(1)}s`,
        `x(t) = 50 + (2a cos t + a cos 2t) · ${config.deltoidScale.toFixed(2)}`,
        `y(t) = 50 + (2a sin t - a sin 2t) · ${config.deltoidScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 70,
    trailSpan: 0.34,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4400,
    strokeWidth: 5.0,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.deltoidA + detailScale * config.deltoidPulse;
      const x = 2 * a * Math.cos(t) + a * Math.cos(2 * t);
      const y = 2 * a * Math.sin(t) - a * Math.sin(2 * t);
      return { x: 50 + x * config.deltoidScale, y: 50 + y * config.deltoidScale };
    },
    curveId: 23,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.deltoidA, cfg.deltoidPulse, cfg.deltoidScale]);
    },
  },
  {
    name: "Nephroid Pulse",
    tag: "2-Cusp Epicycloid",
    descriptionEn: "Two soft cusps form a kidney shape when the rolling circle has half the fixed circle's radius.",
    descriptionZh: "当滚动圆半径为固定圆的一半时，会生成两个柔和尖点组成的肾形轮廓。",
    nephroidA: 3.5,
    nephroidPulse: 0.6,
    nephroidScale: 2.4,
    controls: [
      { key: "nephroidA", labelEn: "a", labelZh: "a", min: 2, max: 6, step: 0.1 },
      { key: "nephroidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1.5, step: 0.05 },
      { key: "nephroidScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 4, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.nephroidA.toFixed(1)} + ${config.nephroidPulse.toFixed(2)}s`,
        `x(t) = 50 + (3a cos t - a cos 3t) · ${config.nephroidScale.toFixed(2)}`,
        `y(t) = 50 + (3a sin t - a sin 3t) · ${config.nephroidScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 72,
    trailSpan: 0.36,
    durationMs: 5600,
    rotationDurationMs: 30000,
    pulseDurationMs: 4800,
    strokeWidth: 4.8,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.nephroidA + detailScale * config.nephroidPulse;
      const x = 3 * a * Math.cos(t) - a * Math.cos(3 * t);
      const y = 3 * a * Math.sin(t) - a * Math.sin(3 * t);
      return { x: 50 + x * config.nephroidScale, y: 50 + y * config.nephroidScale };
    },
    curveId: 24,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.nephroidA, cfg.nephroidPulse, cfg.nephroidScale]);
    },
  },
  {
    name: "Limacon Loop",
    tag: "r = a + b cos θ",
    descriptionEn: "When b exceeds a, the polar radius dips negative, folding the curve inward to create a small inner loop.",
    descriptionZh: "当 b 超过 a 时，极径会变为负值，让曲线向内折叠出一个小内环。",
    limaconA: 4,
    limaconB: 7,
    limaconPulse: 1.2,
    limaconScale: 2.2,
    controls: [
      { key: "limaconA", labelEn: "a", labelZh: "a", min: 1, max: 8, step: 0.1 },
      { key: "limaconB", labelEn: "b", labelZh: "b", min: 2, max: 12, step: 0.1 },
      { key: "limaconPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 3, step: 0.1 },
      { key: "limaconScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `b = ${config.limaconB.toFixed(1)} + ${config.limaconPulse.toFixed(1)}s`,
        `r(t) = ${config.limaconA.toFixed(1)} + b cos t`,
        `x(t) = 50 + cos t · r(t) · ${config.limaconScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.limaconScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 74,
    trailSpan: 0.36,
    durationMs: 6000,
    rotationDurationMs: 34000,
    pulseDurationMs: 5000,
    strokeWidth: 4.7,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const b = config.limaconB + detailScale * config.limaconPulse;
      const r = config.limaconA + b * Math.cos(t);
      return { x: 50 + Math.cos(t) * r * config.limaconScale, y: 50 + Math.sin(t) * r * config.limaconScale };
    },
    curveId: 25,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.limaconA, cfg.limaconB, cfg.limaconPulse, cfg.limaconScale]);
    },
  },
  {
    name: "Superellipse",
    tag: "|x|^n + |y|^n = 1",
    descriptionEn: "Raising the exponent above 2 inflates a circle into a rounded square whose corners soften with the pulse.",
    descriptionZh: "将指数升到 2 以上会把圆膨胀成圆角方形，呼吸效果会让四角更加柔和。",
    superA: 8,
    superN: 4,
    superPulse: 0.8,
    superScale: 3.0,
    controls: [
      { key: "superA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "superN", labelEn: "n", labelZh: "n", min: 0.5, max: 8, step: 0.1 },
      { key: "superPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "superScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.superA.toFixed(1)} + ${config.superPulse.toFixed(2)}s, n = ${config.superN.toFixed(1)}`,
        `r(θ) = a / (|cos θ|^n + |sin θ|^n)^(1/n)`,
        `x(θ) = 50 + r cos θ · ${config.superScale.toFixed(2)}`,
        `y(θ) = 50 + r sin θ · ${config.superScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 66,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 32000,
    pulseDurationMs: 4800,
    strokeWidth: 5.0,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.superA + detailScale * config.superPulse;
      const n = config.superN;
      const cosT = Math.cos(t);
      const sinT = Math.sin(t);
      const denom = Math.pow(Math.pow(Math.abs(cosT), n) + Math.pow(Math.abs(sinT), n), 1 / n);
      const r = denom > 1e-12 ? a / denom : a;
      return { x: 50 + r * cosT * config.superScale, y: 50 + r * sinT * config.superScale };
    },
    curveId: 26,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.superA, cfg.superN, cfg.superPulse, cfg.superScale]);
    },
  },
  {
    name: "Cassini Oval",
    tag: "Cassini Curve",
    descriptionEn: "The product-of-distances definition creates a peanut-shaped loop that gradually rounds out as the breathing ratio shifts.",
    descriptionZh: "基于距离之积定义的曲线会形成花生形回环，随着呼吸倍率变化轮廓逐渐变圆。",
    cassiniA: 5,
    cassiniB: 6,
    cassiniPulse: 1.5,
    cassiniScale: 3.5,
    controls: [
      { key: "cassiniA", labelEn: "a", labelZh: "a", min: 2, max: 10, step: 0.1 },
      { key: "cassiniB", labelEn: "b", labelZh: "b", min: 2, max: 14, step: 0.1 },
      { key: "cassiniPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 4, step: 0.1 },
      { key: "cassiniScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 5.5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.cassiniA.toFixed(1)}, b = ${config.cassiniB.toFixed(1)} + ${config.cassiniPulse.toFixed(1)}s`,
        "r² = a² cos 2t + sqrt(a⁴ cos² 2t + b⁴ - a⁴)",
        `x(t) = 50 + cos t · r · ${config.cassiniScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r · ${config.cassiniScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: false,
    particleCount: 72,
    trailSpan: 0.38,
    durationMs: 5800,
    rotationDurationMs: 36000,
    pulseDurationMs: 5200,
    strokeWidth: 4.8,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.cassiniA;
      const b = config.cassiniB + detailScale * config.cassiniPulse;
      const a2 = a * a;
      const a4 = a2 * a2;
      const b4 = b * b * b * b;
      const cos2t = Math.cos(2 * t);
      const r2 = a2 * cos2t + Math.sqrt(Math.max(0, a4 * cos2t * cos2t + b4 - a4));
      const r = Math.sqrt(Math.max(0, r2));
      return { x: 50 + Math.cos(t) * r * config.cassiniScale, y: 50 + Math.sin(t) * r * config.cassiniScale };
    },
    curveId: 27,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.cassiniA, cfg.cassiniB, cfg.cassiniPulse, cfg.cassiniScale]);
    },
  },
  {
    name: "Sin Rose",
    tag: "r = a sin(kθ)",
    descriptionEn: "Using sine instead of cosine rotates each petal by half a period, and the petal count doubles when k is even.",
    descriptionZh: "用正弦替代余弦会把每片花瓣旋转半个周期，当 k 为偶数时花瓣数量翻倍。",
    sinRoseA: 9,
    sinRoseABoost: 1.5,
    sinRoseK: 4,
    sinRoseScale: 3.0,
    controls: [
      { key: "sinRoseA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "sinRoseABoost", labelEn: "a boost", labelZh: "a 呼吸量", min: 0, max: 3, step: 0.1 },
      { key: "sinRoseK", labelEn: "k", labelZh: "k 值", min: 2, max: 10, step: 1 },
      { key: "sinRoseScale", labelEn: "Scale", labelZh: "缩放", min: 2, max: 5, step: 0.05 },
    ],
    formula(config) {
      return [
        `a = ${config.sinRoseA.toFixed(1)} + ${config.sinRoseABoost.toFixed(1)}s`,
        `r(t) = a sin(${Math.round(config.sinRoseK)}t)`,
        `x(t) = 50 + cos t · r(t) · ${config.sinRoseScale.toFixed(2)}`,
        `y(t) = 50 + sin t · r(t) · ${config.sinRoseScale.toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 76,
    trailSpan: 0.33,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 4.5,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const a = config.sinRoseA + detailScale * config.sinRoseABoost;
      const k = Math.round(config.sinRoseK);
      const r = a * Math.sin(k * t);
      return { x: 50 + Math.cos(t) * r * config.sinRoseScale, y: 50 + Math.sin(t) * r * config.sinRoseScale };
    },
    curveId: 28,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.sinRoseA, cfg.sinRoseABoost, cfg.sinRoseK, cfg.sinRoseScale]);
    },
  },
  {
    name: "Artemis II TLI",
    tag: "Free-Return Trajectory",
    descriptionEn: "The Artemis II free-return trajectory: an asymmetric lemniscate with a large Earth-side arc and a tight lunar slingshot loop, plus 16 gravitational perturbation harmonics per point.",
    descriptionZh: "Artemis II 自由返回轨道：非对称双纽线构成宽阔的地球弧与紧凑的月球弹弓回环，每点叠加 16 层引力微扰谐波。",
    tliScale: 24,
    tliAsymmetry: -0.55,
    tliTilt: 0.15,
    tliBreath: 2.5,
    tliPerturb: 0.08,
    tliHarmonics: 16,
    controls: [
      { key: "tliScale", labelEn: "Scale", labelZh: "轨道尺度", min: 12, max: 36, step: 0.5 },
      { key: "tliAsymmetry", labelEn: "Asymmetry", labelZh: "非对称度", min: -0.8, max: 0, step: 0.01 },
      { key: "tliTilt", labelEn: "Tilt", labelZh: "轨道倾角", min: -0.5, max: 0.5, step: 0.01 },
      { key: "tliBreath", labelEn: "Breath", labelZh: "呼吸幅度", min: 0, max: 5, step: 0.1 },
      { key: "tliPerturb", labelEn: "Perturb", labelZh: "引力微扰", min: 0, max: 0.3, step: 0.005 },
      { key: "tliHarmonics", labelEn: "Harmonics", labelZh: "谐波数", min: 2, max: 32, step: 1 },
    ],
    formula(config) {
      const n = Math.round(config.tliHarmonics);
      return [
        `S = ${config.tliScale.toFixed(1)} + ${config.tliBreath.toFixed(1)}s, A = ${config.tliAsymmetry.toFixed(2)}`,
        `base_x = cos t / (1+sin²t) · (1+A cos t) · S`,
        `base_y = sin t cos t / (1+sin²t) · (1+A cos t) · S`,
        `+ Sigma(k=2..${n + 1}) ${config.tliPerturb.toFixed(3)}S/k² [cos,sin](kt+...)`,
        `rotated by ${config.tliTilt.toFixed(2)} rad`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 100,
    trailSpan: 0.3,
    durationMs: 10000,
    rotationDurationMs: 60000,
    pulseDurationMs: 8000,
    strokeWidth: 3.8,
    point(progress, detailScale, config) {
      const t = progress * Math.PI * 2;
      const scale = config.tliScale + detailScale * config.tliBreath;
      const sinT = Math.sin(t);
      const cosT = Math.cos(t);
      const denom = 1 + sinT * sinT;
      const asym = 1 + config.tliAsymmetry * cosT;
      let bx = cosT / denom * asym * scale;
      let by = sinT * cosT / denom * asym * scale;
      const n = Math.round(config.tliHarmonics);
      for (let k = 2; k <= n + 1; k++) {
        const amp = config.tliPerturb * scale / (k * k);
        bx += amp * Math.cos(k * t + k * 0.3);
        by += amp * Math.sin(k * t + k * 0.7);
      }
      const cosTilt = Math.cos(config.tliTilt);
      const sinTilt = Math.sin(config.tliTilt);
      return {
        x: 50 + bx * cosTilt - by * sinTilt,
        y: 50 + bx * sinTilt + by * cosTilt,
      };
    },
    curveId: 29,
    paramsFromConfig(cfg) {
      return new Float64Array([cfg.tliScale, cfg.tliAsymmetry, cfg.tliTilt, cfg.tliBreath, cfg.tliPerturb, cfg.tliHarmonics]);
    },
  },
];

function createCard(config) {
  const article = document.createElement("article");
  article.className = "curve-card";
  article.tabIndex = 0;
  article.setAttribute("role", "button");

  article.innerHTML = `
    <div class="curve-frame"></div>
    <div class="curve-meta">
      <h2 class="curve-title">${config.name}</h2>
      <span class="curve-tag">${config.tag}</span>
    </div>
    <p class="curve-desc"></p>
  `;

  const frame = article.querySelector(".curve-frame");
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "curve-svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");

  const group = document.createElementNS(SVG_NS, "g");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", String(config.strokeWidth));
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("opacity", "0.1");

  group.appendChild(path);
  svg.appendChild(group);
  frame.appendChild(svg);

  const particles = Array.from({ length: config.particleCount }, () => {
    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("fill", "currentColor");
    group.appendChild(circle);
    return circle;
  });

  return {
    article,
    config,
    group,
    path,
    particles,
    startTime: performance.now(),
    phaseOffset: Math.random(),
  };
}

function getDescription(config) {
  return currentLanguage === "zh" ? config.descriptionZh : config.descriptionEn;
}

function formatControlValue(key, value) {
  if (key.endsWith("Ms")) {
    return `${(value / 1000).toFixed(1)}s`;
  }

  if (key === "trailSpan" || key === "strokeWidth" || !Number.isInteger(value)) {
    return Number(value).toFixed(2);
  }

  return `${Math.round(value)}`;
}

function createViewerConfig(config) {
  return {
    ...config,
    point: config.point,
    formula: config.formula,
    paramsFromConfig: config.paramsFromConfig,
  };
}

function renderControls(config) {
  viewerControls.innerHTML = "";

  const controls = [...CONTROL_DEFS, ...(config.controls ?? [])];

  controls.forEach((control) => {
    const wrap = document.createElement("label");
    wrap.className = "viewer-control";
    wrap.innerHTML = `
      <div class="viewer-control-head">
        <span class="viewer-control-label">${currentLanguage === "zh" ? control.labelZh : control.labelEn}</span>
        <span class="viewer-control-value" data-value-key="${control.key}">
          ${formatControlValue(control.key, config[control.key])}
        </span>
      </div>
      <input
        type="range"
        min="${control.min}"
        max="${control.max}"
        step="${control.step}"
        value="${config[control.key]}"
        data-key="${control.key}"
      />
    `;
    viewerControls.appendChild(wrap);
  });
}

function formatFormula(config) {
  if (typeof config.formula === "function") {
    return config.formula(config);
  }

  return config.formula;
}

function syncViewerMeta(config) {
  viewerFormula.textContent = formatFormula(config);
  viewerCode.textContent = formatCurveCode(config);
  viewerPath.setAttribute("stroke-width", String(config.strokeWidth));
  renderControls(config);
}

function formatCurveCode(config) {
  const pointSource = config.point.toString().replace(/^point/, "function point");
  const controls = config.controls ?? [];
  const customLines = controls.map((control) => `  ${control.key}: ${config[control.key]},`);
  return [
    `const curve = {`,
    `  name: "${config.name}",`,
    `  tag: "${config.tag}",`,
    `  rotate: ${config.rotate},`,
    `  particleCount: ${config.particleCount},`,
    `  trailSpan: ${config.trailSpan},`,
    `  durationMs: ${config.durationMs},`,
    `  rotationDurationMs: ${config.rotationDurationMs},`,
    `  pulseDurationMs: ${config.pulseDurationMs},`,
    `  strokeWidth: ${config.strokeWidth},`,
    ...customLines,
    `};`,
    ``,
    pointSource,
  ].join("\n");
}

function epitrochoidLoops(R, r) {
  const ratio = (R + r) / r;
  for (let q = 1; q <= 20; q++) {
    const product = ratio * q;
    if (Math.abs(product - Math.round(product)) < 0.01) return q;
  }
  return 10;
}

function getDetailScale(time, config, phaseOffset) {
  return compute_detail_scale(time, phaseOffset, config.pulseDurationMs);
}

function getRotation(time, config, phaseOffset) {
  return compute_rotation(time, phaseOffset, config.rotationDurationMs, config.rotate);
}

function buildPath(config, detailScale, steps = VIEWER_STEPS) {
  return build_path_string(config.curveId, config.paramsFromConfig(config), detailScale, steps);
}

function applyLanguage() {
  const ui = UI_TEXT[currentLanguage];
  document.documentElement.lang = currentLanguage === "zh" ? "zh-CN" : "en";
  heroEyebrow.textContent = ui.heroEyebrow;
  heroTitle.textContent = ui.heroTitle;
  gallery.setAttribute("aria-label", ui.galleryLabel);
  viewerControlsLabel.textContent = ui.controls;
  viewerFormulaLabel.textContent = ui.formula;
  viewerCodeLabel.textContent = ui.code;
  viewerReset.textContent = ui.reset;
  viewerCopy.textContent = ui.copy;
  viewerClose.textContent = ui.close;
  langEnButton.classList.toggle("is-active", currentLanguage === "en");
  langZhButton.classList.toggle("is-active", currentLanguage === "zh");

  instances.forEach((instance) => {
    const desc = instance.article.querySelector(".curve-desc");
    if (desc) {
      desc.textContent = getDescription(instance.config);
    }
    instance.article.setAttribute(
      "aria-label",
      currentLanguage === "zh"
        ? `${ui.ariaOpen}${instance.config.name}`
        : `${ui.ariaOpen} ${instance.config.name}`
    );
  });

  if (activeInstance) {
    viewerDesc.textContent = getDescription(activeInstance.config);
  }
}

function setActiveInstance(instance) {
  activeInstance = instance;
  document.body.classList.add("modal-open");
  if (openAnimationFrame) {
    cancelAnimationFrame(openAnimationFrame);
    openAnimationFrame = 0;
  }
  const rect = instance.article.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const modalWidth = Math.min(1200, vw - 32);
  const modalHeight = Math.min(vh - 32, vw <= 640 ? vh - 24 : vh - 32);
  const targetLeft = (vw - modalWidth) / 2;
  const targetTop = (vh - modalHeight) / 2;
  const scaleX = Math.max(0.18, rect.width / modalWidth);
  const scaleY = Math.max(0.18, rect.height / modalHeight);
  viewer.style.setProperty("--viewer-translate-x", `${rect.left - targetLeft}px`);
  viewer.style.setProperty("--viewer-translate-y", `${rect.top - targetTop}px`);
  viewer.style.setProperty("--viewer-scale", `${Math.min(scaleX, scaleY)}`);
  viewerModal.classList.remove("is-open");
  viewerModal.classList.add("is-entering");
  viewerModal.setAttribute("aria-hidden", "false");
  viewerTitle.textContent = instance.config.name;
  viewerTag.textContent = instance.config.tag;
  viewerDesc.textContent = getDescription(instance.config);
  activeViewerConfig = createViewerConfig(instance.config);
  syncViewerMeta(activeViewerConfig);

  instances.forEach((item) => {
    item.article.classList.toggle("is-active", item === instance);
    item.article.setAttribute("aria-pressed", item === instance ? "true" : "false");
  });

  openAnimationFrame = requestAnimationFrame(() => {
    openAnimationFrame = requestAnimationFrame(() => {
      viewerModal.classList.add("is-open");
      viewerModal.classList.remove("is-entering");
      openAnimationFrame = 0;
    });
  });
}

function clearActiveInstance() {
  activeInstance = null;
  document.body.classList.remove("modal-open");
  if (openAnimationFrame) {
    cancelAnimationFrame(openAnimationFrame);
    openAnimationFrame = 0;
  }
  viewerModal.classList.remove("is-open");
  viewerModal.classList.remove("is-entering");
  viewerModal.setAttribute("aria-hidden", "true");
  instances.forEach((item) => {
    item.article.classList.remove("is-active");
    item.article.setAttribute("aria-pressed", "false");
  });
  viewerTitle.textContent = "";
  viewerTag.textContent = "";
  viewerDesc.textContent = "";
  viewerControls.innerHTML = "";
  viewerFormula.textContent = "";
  viewerCode.textContent = "";
  viewerPath.setAttribute("d", "");
  activeViewerConfig = null;
}

function renderInstance(instance, now) {
  const time = now - instance.startTime;
  const { config, group, path, particles, phaseOffset } = instance;
  const progress =
    ((time + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  const detailScale = getDetailScale(time, config, phaseOffset);
  const rotation = getRotation(time, config, phaseOffset);
  const params = config.paramsFromConfig(config);

  group.setAttribute("transform", `rotate(${rotation} 50 50)`);
  path.setAttribute("d", buildPath(config, detailScale, GALLERY_STEPS));

  const pd = compute_particles(
    config.curveId,
    params,
    progress,
    detailScale,
    config.particleCount,
    config.trailSpan
  );

  for (let i = 0, len = particles.length; i < len; i++) {
    const base = i * 4;
    const node = particles[i];
    node.setAttribute("cx", pd[base].toFixed(2));
    node.setAttribute("cy", pd[base + 1].toFixed(2));
    node.setAttribute("r", pd[base + 2].toFixed(2));
    node.setAttribute("opacity", pd[base + 3].toFixed(3));
  }
}

function renderViewer(now) {
  if (!activeInstance) {
    return;
  }

  const time = now - activeInstance.startTime;
  const { phaseOffset } = activeInstance;
  const config = activeViewerConfig ?? activeInstance.config;
  const progress =
    ((time + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  const detailScale = getDetailScale(time, config, phaseOffset);
  const rotation = getRotation(time, config, phaseOffset);

  viewerGroup.setAttribute("transform", `rotate(${rotation} 50 50)`);
  viewerPath.setAttribute("d", buildPath(config, detailScale));

  const pd = compute_particles(
    config.curveId,
    config.paramsFromConfig(config),
    progress,
    detailScale,
    config.particleCount,
    config.trailSpan
  );

  const count = config.particleCount;
  for (let i = 0, len = viewerParticles.length; i < len; i++) {
    const node = viewerParticles[i];
    if (i >= count) {
      node.setAttribute("opacity", "0");
      continue;
    }
    const base = i * 4;
    node.setAttribute("cx", pd[base].toFixed(2));
    node.setAttribute("cy", pd[base + 1].toFixed(2));
    node.setAttribute("r", (pd[base + 2] * 1.35).toFixed(2));
    node.setAttribute("opacity", Math.min(1, pd[base + 3] + 0.04).toFixed(3));
  }
}

const visibleInstances = new Set();

function tick(now) {
  visibleInstances.forEach((instance) => renderInstance(instance, now));
  renderViewer(now);
  window.requestAnimationFrame(tick);
}

async function main() {
  await init();

  instances = curves.map((config) => {
    const instance = createCard(config);
    gallery.appendChild(instance.article);
    return instance;
  });

  viewerParticles = Array.from({ length: 120 }, () => {
    const circle = document.createElementNS(SVG_NS, "circle");
    circle.setAttribute("fill", "currentColor");
    viewerGroup.appendChild(circle);
    return circle;
  });

  instances.forEach((instance) => {
    const open = () => setActiveInstance(instance);
    instance.article.addEventListener("click", open);
    instance.article.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });

  viewerClose.addEventListener("click", () => {
    clearActiveInstance();
  });

  viewerCopy.addEventListener("click", async () => {
    if (!activeInstance || !activeViewerConfig) {
      return;
    }

    const textToCopy = [
      `${activeViewerConfig.name}`,
      "",
      "Formula",
      formatFormula(activeViewerConfig),
      "",
      "Code",
      formatCurveCode(activeViewerConfig),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(textToCopy);
      viewerCopy.textContent = UI_TEXT[currentLanguage].copied;
      window.setTimeout(() => {
        viewerCopy.textContent = UI_TEXT[currentLanguage].copy;
      }, 1400);
    } catch (_error) {
      viewerCopy.textContent = UI_TEXT[currentLanguage].copyFailed;
      window.setTimeout(() => {
        viewerCopy.textContent = UI_TEXT[currentLanguage].copy;
      }, 1400);
    }
  });

  langEnButton.addEventListener("click", () => {
    currentLanguage = "en";
    applyLanguage();
    if (activeViewerConfig) {
      renderControls(activeViewerConfig);
    }
  });

  langZhButton.addEventListener("click", () => {
    currentLanguage = "zh";
    applyLanguage();
    if (activeViewerConfig) {
      renderControls(activeViewerConfig);
    }
  });

  viewerReset.addEventListener("click", () => {
    if (!activeInstance) {
      return;
    }

    activeViewerConfig = createViewerConfig(activeInstance.config);
    syncViewerMeta(activeViewerConfig);
  });

  viewerControls.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !activeViewerConfig) {
      return;
    }

    const { key } = target.dataset;
    if (!key) {
      return;
    }

    const nextValue = key === "particleCount"
      ? Math.round(Number(target.value))
      : Number(target.value);

    activeViewerConfig[key] = nextValue;

    const valueEl = viewerControls.querySelector(`[data-value-key="${key}"]`);
    if (valueEl) {
      valueEl.textContent = formatControlValue(key, nextValue);
    }

    viewerFormula.textContent = formatFormula(activeViewerConfig);
    viewerCode.textContent = formatCurveCode(activeViewerConfig);
    viewerPath.setAttribute("stroke-width", String(activeViewerConfig.strokeWidth));
  });

  viewerBackdrop.addEventListener("click", () => {
    clearActiveInstance();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeInstance) {
      clearActiveInstance();
    }
  });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const instance = entry.target._instance;
      if (entry.isIntersecting) {
        visibleInstances.add(instance);
      } else {
        visibleInstances.delete(instance);
      }
    }
  }, { rootMargin: "100px" });

  instances.forEach((instance) => {
    instance.article._instance = instance;
    observer.observe(instance.article);
  });

  applyLanguage();
  window.requestAnimationFrame(tick);
}

main();

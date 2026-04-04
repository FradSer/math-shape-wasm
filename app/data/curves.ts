export interface ControlDef {
  key: string;
  labelEn: string;
  labelZh: string;
  min: number;
  max: number;
  step: number;
}

export interface CurveConfig {
  name: string;
  tag: string;
  descriptionEn: string;
  descriptionZh: string;
  controls: ControlDef[];
  formula: (config: CurveConfig) => string;
  rotate: boolean;
  particleCount: number;
  trailSpan: number;
  durationMs: number;
  rotationDurationMs: number;
  pulseDurationMs: number;
  strokeWidth: number;
  curveId: number;
  paramsFromConfig: (cfg: CurveConfig) => Float64Array;
  [key: string]: unknown;
}

function epitrochoidLoops(R: number, r: number): number {
  const ratio = (R + r) / r;
  for (let q = 1; q <= 20; q++) {
    const product = ratio * q;
    if (Math.abs(product - Math.round(product)) < 0.01) return q;
  }
  return 10;
}

export const curves: CurveConfig[] = [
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
    formula(config: CurveConfig) {
      return [
        `x(t) = 50 + (${(config.baseRadius as number).toFixed(1)} cos t - ${(config.detailAmplitude as number).toFixed(1)}s cos ${Math.round(config.petalCount as number)}t) * ${(config.curveScale as number).toFixed(1)}`,
        `y(t) = 50 + (${(config.baseRadius as number).toFixed(1)} sin t - ${(config.detailAmplitude as number).toFixed(1)}s sin ${Math.round(config.petalCount as number)}t) * ${(config.curveScale as number).toFixed(1)}`,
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
    curveId: 0,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.baseRadius as number, cfg.detailAmplitude as number, cfg.petalCount as number, cfg.curveScale as number]);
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
    formula(config: CurveConfig) {
      return [
        `x(t) = 50 + (${(config.baseRadius as number).toFixed(1)} cos t - ${(config.detailAmplitude as number).toFixed(1)}s cos ${Math.round(config.petalCount as number)}t) * ${(config.curveScale as number).toFixed(1)}`,
        `y(t) = 50 + (${(config.baseRadius as number).toFixed(1)} sin t - ${(config.detailAmplitude as number).toFixed(1)}s sin ${Math.round(config.petalCount as number)}t) * ${(config.curveScale as number).toFixed(1)}`,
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
    curveId: 1,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.baseRadius as number, cfg.detailAmplitude as number, cfg.petalCount as number, cfg.curveScale as number]);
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
    formula(config: CurveConfig) {
      return [
        `x(t) = 50 + (${(config.baseRadius as number).toFixed(1)} cos t - ${(config.detailAmplitude as number).toFixed(1)}s cos ${Math.round(config.petalCount as number)}t) * ${(config.curveScale as number).toFixed(1)}`,
        `y(t) = 50 + (${(config.baseRadius as number).toFixed(1)} sin t - ${(config.detailAmplitude as number).toFixed(1)}s sin ${Math.round(config.petalCount as number)}t) * ${(config.curveScale as number).toFixed(1)}`,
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
    curveId: 2,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.baseRadius as number, cfg.detailAmplitude as number, cfg.petalCount as number, cfg.curveScale as number]);
    },
  },
  {
    name: "Rose Orbit",
    tag: "r = cos(k\u03b8)",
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
    formula(config: CurveConfig) {
      return [
        `r(t) = ${(config.orbitRadius as number).toFixed(1)} - ${(config.detailAmplitude as number).toFixed(1)}s cos(${Math.round(config.petalCount as number)}t)`,
        `x(t) = 50 + cos t \u00b7 r(t) \u00b7 ${(config.curveScale as number).toFixed(1)}`,
        `y(t) = 50 + sin t \u00b7 r(t) \u00b7 ${(config.curveScale as number).toFixed(1)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 72,
    trailSpan: 0.42,
    durationMs: 5200,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 5.2,
    curveId: 3,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.orbitRadius as number, cfg.detailAmplitude as number, cfg.petalCount as number, cfg.curveScale as number]);
    },
  },
  {
    name: "Rose Curve",
    tag: "r = a cos(k\u03b8)",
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
    formula(config: CurveConfig) {
      return [
        `r(t) = (${(config.roseA as number).toFixed(1)} + ${(config.roseABoost as number).toFixed(2)}s)(${(config.roseBreathBase as number).toFixed(2)} + ${(config.roseBreathBoost as number).toFixed(2)}s) cos(${Math.round(config.roseK as number)}t)`,
        `x(t) = 50 + cos t \u00b7 r(t) \u00b7 ${(config.roseScale as number).toFixed(2)}`,
        `y(t) = 50 + sin t \u00b7 r(t) \u00b7 ${(config.roseScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true,
    particleCount: 78,
    trailSpan: 0.32,
    durationMs: 5400,
    rotationDurationMs: 28000,
    pulseDurationMs: 4600,
    strokeWidth: 4.5,
    curveId: 4,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.roseA as number, cfg.roseABoost as number, cfg.roseBreathBase as number, cfg.roseBreathBoost as number, cfg.roseK as number, cfg.roseScale as number]);
    },
  },
  ...[
    { name: "Rose Two", tag: "r = a cos(2\u03b8)", k: 2, descEn: "With k = 2, the cosine radius forms broad opposing petals, and the breathing factor makes the center pulse like the original.", descZh: "当 k = 2 时，余弦半径会生成一组宽阔的对称花瓣，呼吸倍率则让中心像原版一样鼓动。", pc: 74, ts: 0.3, dur: 5200, pulse: 4300, id: 5 },
    { name: "Rose Three", tag: "r = a cos(3\u03b8)", k: 3, descEn: "With k = 3, the curve resolves into three rotating petals, and the inner breathing keeps the motion from feeling mathematically rigid.", descZh: "当 k = 3 时，曲线会落成三瓣旋转结构，而内层呼吸感会让它不只是静态的数学图形。", pc: 76, ts: 0.31, dur: 5300, pulse: 4400, id: 6 },
    { name: "Rose Four", tag: "r = a cos(4\u03b8)", k: 4, descEn: "With k = 4, the petals settle into a balanced cross-like rose, and the breathing core adds the same soft pulse as the original loader.", descZh: "当 k = 4 时，花瓣会落成更均衡的十字型玫瑰，而内圆呼吸让它保留原版那种轻微脉动。", pc: 78, ts: 0.32, dur: 5400, pulse: 4500, id: 7 },
  ].map(({ name, tag, k, descEn, descZh, pc, ts, dur, pulse, id }) => ({
    name, tag,
    descriptionEn: descEn,
    descriptionZh: descZh,
    roseA: 9.2, roseABoost: 0.6, roseBreathBase: 0.72, roseBreathBoost: 0.28, roseScale: 3.25,
    controls: [
      { key: "roseA", labelEn: "a", labelZh: "a", min: 5, max: 14, step: 0.1 },
      { key: "roseABoost", labelEn: "a boost", labelZh: "a 呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "roseBreathBase", labelEn: "Base pulse", labelZh: "基础呼吸", min: 0.3, max: 1.2, step: 0.01 },
      { key: "roseBreathBoost", labelEn: "Pulse boost", labelZh: "呼吸增量", min: 0, max: 0.8, step: 0.01 },
      { key: "roseScale", labelEn: "Scale", labelZh: "缩放", min: 2, max: 5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `r(t) = (${(config.roseA as number).toFixed(1)} + ${(config.roseABoost as number).toFixed(2)}s)(${(config.roseBreathBase as number).toFixed(2)} + ${(config.roseBreathBoost as number).toFixed(2)}s) cos(${k}t)`,
        `x(t) = 50 + cos t \u00b7 r(t) \u00b7 ${(config.roseScale as number).toFixed(2)}`,
        `y(t) = 50 + sin t \u00b7 r(t) \u00b7 ${(config.roseScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true, particleCount: pc, trailSpan: ts, durationMs: dur, rotationDurationMs: 28000, pulseDurationMs: pulse, strokeWidth: 4.6, curveId: id,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.roseA as number, cfg.roseABoost as number, cfg.roseBreathBase as number, cfg.roseBreathBoost as number, cfg.roseScale as number]);
    },
  } as CurveConfig)),
  {
    name: "Lissajous Drift",
    tag: "x = sin(at), y = sin(bt)",
    descriptionEn: "Different sine frequencies on x and y make the path cross itself repeatedly, producing the woven feel of an oscilloscope trace.",
    descriptionZh: "x 和 y 使用不同频率的正弦后，路径会不断交叉回绕，所以会呈现示波器一样的编织感。",
    lissajousAmp: 24, lissajousAmpBoost: 6, lissajousAX: 3, lissajousBY: 4, lissajousPhase: 1.57, lissajousYScale: 0.92,
    controls: [
      { key: "lissajousAmp", labelEn: "Amplitude", labelZh: "振幅", min: 8, max: 36, step: 0.5 },
      { key: "lissajousAmpBoost", labelEn: "Amp pulse", labelZh: "振幅呼吸", min: 0, max: 12, step: 0.1 },
      { key: "lissajousAX", labelEn: "a", labelZh: "a", min: 1, max: 8, step: 1 },
      { key: "lissajousBY", labelEn: "b", labelZh: "b", min: 1, max: 8, step: 1 },
      { key: "lissajousYScale", labelEn: "Y scale", labelZh: "Y 缩放", min: 0.4, max: 1.4, step: 0.01 },
    ],
    formula(config: CurveConfig) {
      return [
        `A = ${(config.lissajousAmp as number).toFixed(1)} + ${(config.lissajousAmpBoost as number).toFixed(1)}s`,
        `x(t) = 50 + sin(${Math.round(config.lissajousAX as number)}t + ${(config.lissajousPhase as number).toFixed(2)}) \u00b7 A`,
        `y(t) = 50 + sin(${Math.round(config.lissajousBY as number)}t) \u00b7 ${(config.lissajousYScale as number).toFixed(2)}A`,
      ].join("\n");
    },
    rotate: false, particleCount: 68, trailSpan: 0.34, durationMs: 6000, rotationDurationMs: 36000, pulseDurationMs: 5400, strokeWidth: 4.7, curveId: 8,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.lissajousAmp as number, cfg.lissajousAmpBoost as number, cfg.lissajousAX as number, cfg.lissajousBY as number, cfg.lissajousPhase as number, cfg.lissajousYScale as number]);
    },
  },
  {
    name: "Lemniscate Bloom",
    tag: "Bernoulli Lemniscate",
    descriptionEn: "The 1 + sin\u00b2t denominator pinches the center while preserving two lobes, so the curve naturally reads as a breathing infinity sign.",
    descriptionZh: "分母里的 1 + sin\u00b2t 会把中间收紧、两侧保留双环，因此它天然像一个会呼吸的无限符号。",
    lemniscateA: 20, lemniscateBoost: 7,
    controls: [
      { key: "lemniscateA", labelEn: "a", labelZh: "a", min: 8, max: 30, step: 0.5 },
      { key: "lemniscateBoost", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 12, step: 0.1 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.lemniscateA as number).toFixed(1)} + ${(config.lemniscateBoost as number).toFixed(1)}s`,
        "x(t) = 50 + a cos t / (1 + sin\u00b2 t)",
        "y(t) = 50 + a sin t cos t / (1 + sin\u00b2 t)",
      ].join("\n");
    },
    rotate: false, particleCount: 70, trailSpan: 0.4, durationMs: 5600, rotationDurationMs: 34000, pulseDurationMs: 5000, strokeWidth: 4.8, curveId: 9,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.lemniscateA as number, cfg.lemniscateBoost as number]);
    },
  },
  {
    name: "Hypotrochoid Loop",
    tag: "Inner Spirograph",
    descriptionEn: "The rolling-circle terms create nested turns and offsets, so the path feels like a compact spirograph traced by a machine.",
    descriptionZh: "滚动圆项会叠出嵌套回环和偏移卷曲，因此整条路径会像机械画出来的紧凑内旋轮线。",
    spiroR: 8.2, spiror: 2.7, spirorBoost: 0.45, spirod: 4.8, spirodBoost: 1.2, spiroScale: 3.05,
    controls: [
      { key: "spiroR", labelEn: "R", labelZh: "R", min: 4, max: 12, step: 0.1 },
      { key: "spiror", labelEn: "r", labelZh: "r", min: 1, max: 5, step: 0.1 },
      { key: "spirod", labelEn: "d", labelZh: "d", min: 1, max: 8, step: 0.1 },
      { key: "spiroScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 4.5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `x(t) = 50 + ((R-r) cos t + d cos((R-r)t/r)) \u00b7 ${(config.spiroScale as number).toFixed(2)}`,
        `y(t) = 50 + ((R-r) sin t - d sin((R-r)t/r)) \u00b7 ${(config.spiroScale as number).toFixed(2)}`,
        `R = ${(config.spiroR as number).toFixed(1)}, r = ${(config.spiror as number).toFixed(1)} + ${(config.spirorBoost as number).toFixed(2)}s, d = ${(config.spirod as number).toFixed(1)} + ${(config.spirodBoost as number).toFixed(1)}s`,
      ].join("\n");
    },
    rotate: false, particleCount: 82, trailSpan: 0.46, durationMs: 7600, rotationDurationMs: 42000, pulseDurationMs: 6200, strokeWidth: 4.6, curveId: 10,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.spiroR as number, cfg.spiror as number, cfg.spirorBoost as number, cfg.spirod as number, cfg.spirodBoost as number, cfg.spiroScale as number]);
    },
  },
  ...[
    { name: "Three-Petal Spiral", tag: "R = 3, r = 1, d = 3", descEn: "This rolling-circle setup resolves into three large looping petals, all breathing together like a compact spiral flower.", descZh: "这组滚动圆参数会展开成 3 个大回环，而且整组圆环会像原版一样统一呼吸，像一朵紧凑的三瓣螺旋花。", R: 3, pc: 82, id: 11 },
    { name: "Four-Petal Spiral", tag: "R = 4, r = 1, d = 3", descEn: "With R = 4, the rolling-circle path settles into four looping petals, rotating and breathing as one ring.", descZh: "当 R = 4 时，滚动圆路径会稳定成 4 个回环花瓣，并且整组会一起旋转、一起呼吸。", R: 4, pc: 84, id: 12 },
    { name: "Five-Petal Spiral", tag: "R = 5, r = 1, d = 3", descEn: "With R = 5, the loop count increases to five petals, giving the spiral flower a denser and more ornate rhythm.", descZh: "当 R = 5 时，回环数量会变成 5 个花瓣，整朵螺旋花会显得更密、更华丽。", R: 5, pc: 85, id: 13 },
    { name: "Six-Petal Spiral", tag: "R = 6, r = 1, d = 3", descEn: "The rolling-circle path splits into six petals, and the whole ring breathes in one unified pulse like the original loader.", descZh: "滚动圆路径会展开成六个花瓣，而且整组圆环会像原版一样以统一节奏一起呼吸缩放。", R: 6, pc: 86, id: 14 },
  ].map(({ name, tag, descEn, descZh, R, pc, id }) => ({
    name, tag, descriptionEn: descEn, descriptionZh: descZh,
    spiralR: R, spiralr: 1, spirald: 3, spiralScale: 2.2, spiralBreath: 0.45,
    controls: [
      { key: "spiralR", labelEn: "R", labelZh: "R", min: 2, max: 8, step: 1 },
      { key: "spiralr", labelEn: "r", labelZh: "r", min: 1, max: 3, step: 0.1 },
      { key: "spirald", labelEn: "d", labelZh: "d", min: 1, max: 5, step: 0.1 },
      { key: "spiralScale", labelEn: "Scale", labelZh: "缩放", min: 1.2, max: 3.5, step: 0.05 },
      { key: "spiralBreath", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        "u(t) = ((R-r) cos t + d cos((R-r)t/r), (R-r) sin t - d sin((R-r)t/r))",
        `m(t) = ${(config.spiralScale as number).toFixed(2)} + ${(config.spiralBreath as number).toFixed(2)}s`,
        "(x, y) = 50 + u(t) \u00b7 m(t)",
        `R = ${(config.spiralR as number).toFixed(1)}, r = ${(config.spiralr as number).toFixed(1)}, d = ${(config.spirald as number).toFixed(1)}`,
      ].join("\n");
    },
    rotate: true, particleCount: pc, trailSpan: 0.34, durationMs: 4600, rotationDurationMs: 28000, pulseDurationMs: 4200, strokeWidth: 4.4, curveId: id,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.spiralR as number, cfg.spiralr as number, cfg.spirald as number, cfg.spiralScale as number, cfg.spiralBreath as number]);
    },
  } as CurveConfig)),
  {
    name: "Butterfly Phase",
    tag: "Butterfly Curve",
    descriptionEn: "Exponential and high-frequency cosine terms stretch the wings unevenly, giving the path its unmistakably fluttering butterfly shape.",
    descriptionZh: "指数项和高频余弦会把两侧翅膀不均匀地拉开，所以整条轨迹会像蝴蝶一样拍动。",
    butterflyTurns: 12, butterflyScale: 4.6, butterflyPulse: 0.45, butterflyCosWeight: 2, butterflyPower: 5,
    controls: [
      { key: "butterflyTurns", labelEn: "Turns", labelZh: "圈数", min: 6, max: 18, step: 0.5 },
      { key: "butterflyScale", labelEn: "Scale", labelZh: "缩放", min: 2.5, max: 7, step: 0.05 },
      { key: "butterflyPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1.2, step: 0.01 },
      { key: "butterflyCosWeight", labelEn: "Cos weight", labelZh: "余弦权重", min: 0.5, max: 4, step: 0.05 },
      { key: "butterflyPower", labelEn: "Power", labelZh: "幂次", min: 2, max: 8, step: 1 },
    ],
    formula(config: CurveConfig) {
      return [
        `u = ${(config.butterflyTurns as number).toFixed(1)}t`,
        `B(u) = e^{cos u} - ${(config.butterflyCosWeight as number).toFixed(2)} cos 4u - sin^${Math.round(config.butterflyPower as number)}(u/12)`,
        `x(t) = 50 + sin u \u00b7 B(u) \u00b7 (${(config.butterflyScale as number).toFixed(2)} + ${(config.butterflyPulse as number).toFixed(2)}s)`,
        `y(t) = 50 + cos u \u00b7 B(u) \u00b7 (${(config.butterflyScale as number).toFixed(2)} + ${(config.butterflyPulse as number).toFixed(2)}s)`,
      ].join("\n");
    },
    rotate: false, particleCount: 88, trailSpan: 0.32, durationMs: 9000, rotationDurationMs: 50000, pulseDurationMs: 7000, strokeWidth: 4.4, curveId: 15,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.butterflyTurns as number, cfg.butterflyScale as number, cfg.butterflyPulse as number, cfg.butterflyCosWeight as number, cfg.butterflyPower as number]);
    },
  },
  {
    name: "Cardioid Glow",
    tag: "Cardioid",
    descriptionEn: "Because r = a(1 - cos t) collapses to zero at one side and swells on the other, the curve reads like a soft pulsing heart wave.",
    descriptionZh: "由于 r = a(1 - cos t) 会在一侧收成尖点、另一侧鼓起，所以这条曲线会像温和起伏的心形脉冲。",
    cardioidA: 8.4, cardioidPulse: 0.8, cardioidScale: 2.15,
    controls: [
      { key: "cardioidA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "cardioidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "cardioidScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.cardioidA as number).toFixed(1)} + ${(config.cardioidPulse as number).toFixed(2)}s`,
        "r(t) = a(1 - cos t)",
        `x(t) = 50 + cos t \u00b7 r(t) \u00b7 ${(config.cardioidScale as number).toFixed(2)}`,
        `y(t) = 50 + sin t \u00b7 r(t) \u00b7 ${(config.cardioidScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: false, particleCount: 72, trailSpan: 0.36, durationMs: 6200, rotationDurationMs: 36000, pulseDurationMs: 5200, strokeWidth: 4.9, curveId: 16,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.cardioidA as number, cfg.cardioidPulse as number, cfg.cardioidScale as number]);
    },
  },
  {
    name: "Cardioid Heart",
    tag: "r = a(1 + cos\u03b8)",
    descriptionEn: "Starting from r = a(1 + cos t) and rotating the coordinates turns the textbook cardioid into a more legible upright heart.",
    descriptionZh: "从 r = a(1 + cos t) 出发，再把坐标整体旋转后，标准心形线就会变成更直观的竖向爱心。",
    cardioidA: 8.8, cardioidPulse: 0.8, cardioidScale: 2.15,
    controls: [
      { key: "cardioidA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "cardioidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "cardioidScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.cardioidA as number).toFixed(1)} + ${(config.cardioidPulse as number).toFixed(2)}s`,
        "r(t) = a(1 + cos t)",
        "x'(t) = -sin t \u00b7 r(t)",
        `y'(t) = -cos t \u00b7 r(t), m = ${(config.cardioidScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: false, particleCount: 74, trailSpan: 0.36, durationMs: 6200, rotationDurationMs: 36000, pulseDurationMs: 5200, strokeWidth: 4.9, curveId: 17,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.cardioidA as number, cfg.cardioidPulse as number, cfg.cardioidScale as number]);
    },
  },
  {
    name: "Heart Wave",
    tag: "f(x) Heart Wave",
    descriptionEn: "The x^(2/3) envelope supplies the heart outline, while sin(b\u03c0x) fills its interior with adjustable horizontal ripples.",
    descriptionZh: "x^(2/3) 负责给出爱心外轮廓，sin(b\u03c0x) 则把可调密度的横向波纹填进心形内部。",
    heartWaveB: 6.4, heartWaveRoot: 3.3, heartWaveAmp: 0.9, heartWaveScaleX: 23.2, heartWaveScaleY: 24.5,
    controls: [
      { key: "heartWaveB", labelEn: "b", labelZh: "b", min: 2, max: 12, step: 0.1 },
      { key: "heartWaveRoot", labelEn: "Root span", labelZh: "根号范围", min: 2.2, max: 4.2, step: 0.05 },
      { key: "heartWaveAmp", labelEn: "Wave amp", labelZh: "波纹振幅", min: 0.3, max: 1.6, step: 0.05 },
      { key: "heartWaveScaleX", labelEn: "X scale", labelZh: "X 缩放", min: 14, max: 30, step: 0.1 },
      { key: "heartWaveScaleY", labelEn: "Y scale", labelZh: "Y 缩放", min: 14, max: 34, step: 0.1 },
    ],
    formula(config: CurveConfig) {
      return [
        `f(x) = |x|^(2/3) + ${(config.heartWaveAmp as number).toFixed(2)}\u221a(${(config.heartWaveRoot as number).toFixed(2)} - x\u00b2) sin(${(config.heartWaveB as number).toFixed(1)}\u03c0x)`,
        `screenX = 50 + x \u00b7 ${(config.heartWaveScaleX as number).toFixed(1)}`,
        `screenY = 18 + (1.75 - f(x))(${(config.heartWaveScaleY as number).toFixed(1)} + 1.5s)`,
      ].join("\n");
    },
    rotate: false, particleCount: 104, trailSpan: 0.18, durationMs: 8400, rotationDurationMs: 22000, pulseDurationMs: 5600, strokeWidth: 3.9, curveId: 18,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.heartWaveB as number, cfg.heartWaveRoot as number, cfg.heartWaveAmp as number, cfg.heartWaveScaleX as number, cfg.heartWaveScaleY as number]);
    },
  },
  {
    name: "Spiral Search",
    tag: "Archimedean Spiral",
    descriptionEn: "A fast-growing angle combined with a cosine-modulated radius creates a spiral that opens out and closes cleanly back into itself.",
    descriptionZh: "快速增长的角度配合被余弦调制的半径，会形成向外展开又能平顺闭合的螺旋轨迹。",
    searchTurns: 4, searchBaseRadius: 8, searchRadiusAmp: 8.5, searchPulse: 2.4, searchScale: 1,
    controls: [
      { key: "searchTurns", labelEn: "Turns", labelZh: "圈数", min: 2, max: 8, step: 0.1 },
      { key: "searchBaseRadius", labelEn: "Base radius", labelZh: "基础半径", min: 2, max: 16, step: 0.1 },
      { key: "searchRadiusAmp", labelEn: "Radius amp", labelZh: "半径振幅", min: 2, max: 16, step: 0.1 },
      { key: "searchPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 6, step: 0.1 },
      { key: "searchScale", labelEn: "Scale", labelZh: "缩放", min: 0.5, max: 1.8, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `\u03b8(t) = ${(config.searchTurns as number).toFixed(1)}t`,
        `r(t) = ${(config.searchBaseRadius as number).toFixed(1)} + (1 - cos t)(${(config.searchRadiusAmp as number).toFixed(1)} + ${(config.searchPulse as number).toFixed(1)}s)`,
        `x(t) = 50 + cos \u03b8 \u00b7 r(t) \u00b7 ${(config.searchScale as number).toFixed(2)}`,
        `y(t) = 50 + sin \u03b8 \u00b7 r(t) \u00b7 ${(config.searchScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: false, particleCount: 86, trailSpan: 0.28, durationMs: 7800, rotationDurationMs: 44000, pulseDurationMs: 6800, strokeWidth: 4.3, curveId: 19,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.searchTurns as number, cfg.searchBaseRadius as number, cfg.searchRadiusAmp as number, cfg.searchPulse as number, cfg.searchScale as number]);
    },
  },
  {
    name: "Fourier Flow",
    tag: "Fourier Curve",
    descriptionEn: "Several sine and cosine components interfere with one another, so the shape keeps mutating like a living waveform.",
    descriptionZh: "多组正弦和余弦彼此干涉后，轮廓会持续变形，看起来像一条有生命的信号波。",
    fourierX1: 17, fourierX3: 7.5, fourierX5: 3.2, fourierY1: 15, fourierY2: 8.2, fourierY4: 4.2, fourierMixBase: 1, fourierMixPulse: 0.16,
    controls: [
      { key: "fourierX1", labelEn: "x cos1", labelZh: "x 一阶", min: 4, max: 24, step: 0.1 },
      { key: "fourierX3", labelEn: "x cos3", labelZh: "x 三阶", min: 0, max: 14, step: 0.1 },
      { key: "fourierX5", labelEn: "x sin5", labelZh: "x 五阶", min: 0, max: 10, step: 0.1 },
      { key: "fourierY1", labelEn: "y sin1", labelZh: "y 一阶", min: 4, max: 24, step: 0.1 },
      { key: "fourierY2", labelEn: "y sin2", labelZh: "y 二阶", min: 0, max: 14, step: 0.1 },
      { key: "fourierY4", labelEn: "y cos4", labelZh: "y 四阶", min: 0, max: 10, step: 0.1 },
      { key: "fourierMixPulse", labelEn: "Mix pulse", labelZh: "混合呼吸", min: 0, max: 0.8, step: 0.01 },
    ],
    formula(config: CurveConfig) {
      return [
        `x(t) = 50 + ${(config.fourierX1 as number).toFixed(1)} cos t + ${(config.fourierX3 as number).toFixed(1)} cos(3t + 0.6m) + ${(config.fourierX5 as number).toFixed(1)} sin(5t - 0.4)`,
        `y(t) = 50 + ${(config.fourierY1 as number).toFixed(1)} sin t + ${(config.fourierY2 as number).toFixed(1)} sin(2t + 0.25) - ${(config.fourierY4 as number).toFixed(1)} cos(4t - 0.5m)`,
        `m = ${(config.fourierMixBase as number).toFixed(2)} + ${(config.fourierMixPulse as number).toFixed(2)}s`,
      ].join("\n");
    },
    rotate: false, particleCount: 92, trailSpan: 0.31, durationMs: 8400, rotationDurationMs: 44000, pulseDurationMs: 6800, strokeWidth: 4.2, curveId: 20,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.fourierX1 as number, cfg.fourierX3 as number, cfg.fourierX5 as number, cfg.fourierY1 as number, cfg.fourierY2 as number, cfg.fourierY4 as number, cfg.fourierMixBase as number, cfg.fourierMixPulse as number]);
    },
  },
  {
    name: "Epitrochoid Whirl",
    tag: "Outer Spirograph",
    descriptionEn: "A circle rolling outside another traces looping petals that reach outward, unlike the inward-coiling hypotrochoid.",
    descriptionZh: "一个圆在另一个圆外部滚动，画出向外伸展的回环花瓣，与内旋轮线的向内卷曲形成对比。",
    epiR: 5, epir: 2, epid: 3, epiScale: 2.0, epiPulse: 0.4,
    controls: [
      { key: "epiR", labelEn: "R", labelZh: "R", min: 2, max: 10, step: 1 },
      { key: "epir", labelEn: "r", labelZh: "r", min: 1, max: 4, step: 1 },
      { key: "epid", labelEn: "d", labelZh: "d", min: 1, max: 6, step: 0.1 },
      { key: "epiScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 4, step: 0.05 },
      { key: "epiPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1.5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      const loops = epitrochoidLoops(config.epiR as number, config.epir as number);
      return [
        `R = ${(config.epiR as number).toFixed(0)}, r = ${(config.epir as number).toFixed(0)}, d = ${(config.epid as number).toFixed(1)} + ${(config.epiPulse as number).toFixed(2)}s`,
        `t \u2208 [0, 2\u03c0 \u00b7 ${loops}]`,
        `x(t) = 50 + ((R+r) cos t - d cos((R+r)t/r)) \u00b7 ${(config.epiScale as number).toFixed(2)}`,
        `y(t) = 50 + ((R+r) sin t - d sin((R+r)t/r)) \u00b7 ${(config.epiScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true, particleCount: 80, trailSpan: 0.38, durationMs: 6400, rotationDurationMs: 32000, pulseDurationMs: 5200, strokeWidth: 4.5, curveId: 21,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.epiR as number, cfg.epir as number, cfg.epid as number, cfg.epiScale as number, cfg.epiPulse as number]);
    },
  },
  {
    name: "Astroid Star",
    tag: "x^(2/3) + y^(2/3)",
    descriptionEn: "The cube of cosine and sine squeeze a circle into a four-pointed star with inward-curving sides.",
    descriptionZh: "对余弦和正弦取立方会把圆压成一个四角内凹的星形。",
    astroidA: 8, astroidPulse: 1.5, astroidScale: 3.2,
    controls: [
      { key: "astroidA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "astroidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 3, step: 0.1 },
      { key: "astroidScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.astroidA as number).toFixed(1)} + ${(config.astroidPulse as number).toFixed(1)}s`,
        `x(t) = 50 + a cos\u00b3 t \u00b7 ${(config.astroidScale as number).toFixed(2)}`,
        `y(t) = 50 + a sin\u00b3 t \u00b7 ${(config.astroidScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true, particleCount: 68, trailSpan: 0.35, durationMs: 5000, rotationDurationMs: 30000, pulseDurationMs: 4600, strokeWidth: 5.0, curveId: 22,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.astroidA as number, cfg.astroidPulse as number, cfg.astroidScale as number]);
    },
  },
  {
    name: "Deltoid Blade",
    tag: "3-Cusp Hypocycloid",
    descriptionEn: "Three cusps create a rounded triangular shape as the inner circle traces at one-third the outer radius.",
    descriptionZh: "内圆半径为外圆的三分之一时，会画出三个尖角形成的圆润三角形。",
    deltoidA: 5, deltoidPulse: 1.0, deltoidScale: 2.2,
    controls: [
      { key: "deltoidA", labelEn: "a", labelZh: "a", min: 2, max: 8, step: 0.1 },
      { key: "deltoidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2.5, step: 0.1 },
      { key: "deltoidScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 4, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.deltoidA as number).toFixed(1)} + ${(config.deltoidPulse as number).toFixed(1)}s`,
        `x(t) = 50 + (2a cos t + a cos 2t) \u00b7 ${(config.deltoidScale as number).toFixed(2)}`,
        `y(t) = 50 + (2a sin t - a sin 2t) \u00b7 ${(config.deltoidScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true, particleCount: 70, trailSpan: 0.34, durationMs: 5200, rotationDurationMs: 28000, pulseDurationMs: 4400, strokeWidth: 5.0, curveId: 23,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.deltoidA as number, cfg.deltoidPulse as number, cfg.deltoidScale as number]);
    },
  },
  {
    name: "Nephroid Pulse",
    tag: "2-Cusp Epicycloid",
    descriptionEn: "Two soft cusps form a kidney shape when the rolling circle has half the fixed circle's radius.",
    descriptionZh: "当滚动圆半径为固定圆的一半时，会生成两个柔和尖点组成的肾形轮廓。",
    nephroidA: 3.5, nephroidPulse: 0.6, nephroidScale: 2.4,
    controls: [
      { key: "nephroidA", labelEn: "a", labelZh: "a", min: 2, max: 6, step: 0.1 },
      { key: "nephroidPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 1.5, step: 0.05 },
      { key: "nephroidScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 4, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.nephroidA as number).toFixed(1)} + ${(config.nephroidPulse as number).toFixed(2)}s`,
        `x(t) = 50 + (3a cos t - a cos 3t) \u00b7 ${(config.nephroidScale as number).toFixed(2)}`,
        `y(t) = 50 + (3a sin t - a sin 3t) \u00b7 ${(config.nephroidScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true, particleCount: 72, trailSpan: 0.36, durationMs: 5600, rotationDurationMs: 30000, pulseDurationMs: 4800, strokeWidth: 4.8, curveId: 24,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.nephroidA as number, cfg.nephroidPulse as number, cfg.nephroidScale as number]);
    },
  },
  {
    name: "Limacon Loop",
    tag: "r = a + b cos \u03b8",
    descriptionEn: "When b exceeds a, the polar radius dips negative, folding the curve inward to create a small inner loop.",
    descriptionZh: "当 b 超过 a 时，极径会变为负值，让曲线向内折叠出一个小内环。",
    limaconA: 4, limaconB: 7, limaconPulse: 1.2, limaconScale: 2.2,
    controls: [
      { key: "limaconA", labelEn: "a", labelZh: "a", min: 1, max: 8, step: 0.1 },
      { key: "limaconB", labelEn: "b", labelZh: "b", min: 2, max: 12, step: 0.1 },
      { key: "limaconPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 3, step: 0.1 },
      { key: "limaconScale", labelEn: "Scale", labelZh: "缩放", min: 1, max: 3.5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `b = ${(config.limaconB as number).toFixed(1)} + ${(config.limaconPulse as number).toFixed(1)}s`,
        `r(t) = ${(config.limaconA as number).toFixed(1)} + b cos t`,
        `x(t) = 50 + cos t \u00b7 r(t) \u00b7 ${(config.limaconScale as number).toFixed(2)}`,
        `y(t) = 50 + sin t \u00b7 r(t) \u00b7 ${(config.limaconScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: false, particleCount: 74, trailSpan: 0.36, durationMs: 6000, rotationDurationMs: 34000, pulseDurationMs: 5000, strokeWidth: 4.7, curveId: 25,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.limaconA as number, cfg.limaconB as number, cfg.limaconPulse as number, cfg.limaconScale as number]);
    },
  },
  {
    name: "Superellipse",
    tag: "|x|^n + |y|^n = 1",
    descriptionEn: "Raising the exponent above 2 inflates a circle into a rounded square whose corners soften with the pulse.",
    descriptionZh: "将指数升到 2 以上会把圆膨胀成圆角方形，呼吸效果会让四角更加柔和。",
    superA: 8, superN: 4, superPulse: 0.8, superScale: 3.0,
    controls: [
      { key: "superA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "superN", labelEn: "n", labelZh: "n", min: 0.5, max: 8, step: 0.1 },
      { key: "superPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 2, step: 0.05 },
      { key: "superScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.superA as number).toFixed(1)} + ${(config.superPulse as number).toFixed(2)}s, n = ${(config.superN as number).toFixed(1)}`,
        "r(\u03b8) = a / (|cos \u03b8|^n + |sin \u03b8|^n)^(1/n)",
        `x(\u03b8) = 50 + r cos \u03b8 \u00b7 ${(config.superScale as number).toFixed(2)}`,
        `y(\u03b8) = 50 + r sin \u03b8 \u00b7 ${(config.superScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true, particleCount: 66, trailSpan: 0.32, durationMs: 5400, rotationDurationMs: 32000, pulseDurationMs: 4800, strokeWidth: 5.0, curveId: 26,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.superA as number, cfg.superN as number, cfg.superPulse as number, cfg.superScale as number]);
    },
  },
  {
    name: "Cassini Oval",
    tag: "Cassini Curve",
    descriptionEn: "The product-of-distances definition creates a peanut-shaped loop that gradually rounds out as the breathing ratio shifts.",
    descriptionZh: "基于距离之积定义的曲线会形成花生形回环，随着呼吸倍率变化轮廓逐渐变圆。",
    cassiniA: 5, cassiniB: 6, cassiniPulse: 1.5, cassiniScale: 3.5,
    controls: [
      { key: "cassiniA", labelEn: "a", labelZh: "a", min: 2, max: 10, step: 0.1 },
      { key: "cassiniB", labelEn: "b", labelZh: "b", min: 2, max: 14, step: 0.1 },
      { key: "cassiniPulse", labelEn: "Pulse", labelZh: "呼吸量", min: 0, max: 4, step: 0.1 },
      { key: "cassiniScale", labelEn: "Scale", labelZh: "缩放", min: 1.5, max: 5.5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.cassiniA as number).toFixed(1)}, b = ${(config.cassiniB as number).toFixed(1)} + ${(config.cassiniPulse as number).toFixed(1)}s`,
        "r\u00b2 = a\u00b2 cos 2t + sqrt(a\u2074 cos\u00b2 2t + b\u2074 - a\u2074)",
        `x(t) = 50 + cos t \u00b7 r \u00b7 ${(config.cassiniScale as number).toFixed(2)}`,
        `y(t) = 50 + sin t \u00b7 r \u00b7 ${(config.cassiniScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: false, particleCount: 72, trailSpan: 0.38, durationMs: 5800, rotationDurationMs: 36000, pulseDurationMs: 5200, strokeWidth: 4.8, curveId: 27,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.cassiniA as number, cfg.cassiniB as number, cfg.cassiniPulse as number, cfg.cassiniScale as number]);
    },
  },
  {
    name: "Sin Rose",
    tag: "r = a sin(k\u03b8)",
    descriptionEn: "Using sine instead of cosine rotates each petal by half a period, and the petal count doubles when k is even.",
    descriptionZh: "用正弦替代余弦会把每片花瓣旋转半个周期，当 k 为偶数时花瓣数量翻倍。",
    sinRoseA: 9, sinRoseABoost: 1.5, sinRoseK: 4, sinRoseScale: 3.0,
    controls: [
      { key: "sinRoseA", labelEn: "a", labelZh: "a", min: 4, max: 14, step: 0.1 },
      { key: "sinRoseABoost", labelEn: "a boost", labelZh: "a 呼吸量", min: 0, max: 3, step: 0.1 },
      { key: "sinRoseK", labelEn: "k", labelZh: "k 值", min: 2, max: 10, step: 1 },
      { key: "sinRoseScale", labelEn: "Scale", labelZh: "缩放", min: 2, max: 5, step: 0.05 },
    ],
    formula(config: CurveConfig) {
      return [
        `a = ${(config.sinRoseA as number).toFixed(1)} + ${(config.sinRoseABoost as number).toFixed(1)}s`,
        `r(t) = a sin(${Math.round(config.sinRoseK as number)}t)`,
        `x(t) = 50 + cos t \u00b7 r(t) \u00b7 ${(config.sinRoseScale as number).toFixed(2)}`,
        `y(t) = 50 + sin t \u00b7 r(t) \u00b7 ${(config.sinRoseScale as number).toFixed(2)}`,
      ].join("\n");
    },
    rotate: true, particleCount: 76, trailSpan: 0.33, durationMs: 5400, rotationDurationMs: 28000, pulseDurationMs: 4600, strokeWidth: 4.5, curveId: 28,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.sinRoseA as number, cfg.sinRoseABoost as number, cfg.sinRoseK as number, cfg.sinRoseScale as number]);
    },
  },
  {
    name: "Artemis II TLI",
    tag: "Free-Return Trajectory",
    descriptionEn: "The Artemis II free-return trajectory: an asymmetric lemniscate with a large Earth-side arc and a tight lunar slingshot loop, plus 16 gravitational perturbation harmonics per point.",
    descriptionZh: "Artemis II 自由返回轨道：非对称双纽线构成宽阔的地球弧与紧凑的月球弹弓回环，每点叠加 16 层引力微扰谐波。",
    tliScale: 24, tliAsymmetry: -0.55, tliTilt: 0.15, tliBreath: 2.5, tliPerturb: 0.08, tliHarmonics: 16,
    controls: [
      { key: "tliScale", labelEn: "Scale", labelZh: "轨道尺度", min: 12, max: 36, step: 0.5 },
      { key: "tliAsymmetry", labelEn: "Asymmetry", labelZh: "非对称度", min: -0.8, max: 0, step: 0.01 },
      { key: "tliTilt", labelEn: "Tilt", labelZh: "轨道倾角", min: -0.5, max: 0.5, step: 0.01 },
      { key: "tliBreath", labelEn: "Breath", labelZh: "呼吸幅度", min: 0, max: 5, step: 0.1 },
      { key: "tliPerturb", labelEn: "Perturb", labelZh: "引力微扰", min: 0, max: 0.3, step: 0.005 },
      { key: "tliHarmonics", labelEn: "Harmonics", labelZh: "谐波数", min: 2, max: 32, step: 1 },
    ],
    formula(config: CurveConfig) {
      const n = Math.round(config.tliHarmonics as number);
      return [
        `S = ${(config.tliScale as number).toFixed(1)} + ${(config.tliBreath as number).toFixed(1)}s, A = ${(config.tliAsymmetry as number).toFixed(2)}`,
        "base_x = cos t / (1+sin\u00b2t) \u00b7 (1+A cos t) \u00b7 S",
        "base_y = sin t cos t / (1+sin\u00b2t) \u00b7 (1+A cos t) \u00b7 S",
        `+ Sigma(k=2..${n + 1}) ${(config.tliPerturb as number).toFixed(3)}S/k\u00b2 [cos,sin](kt+...)`,
        `rotated by ${(config.tliTilt as number).toFixed(2)} rad`,
      ].join("\n");
    },
    rotate: true, particleCount: 100, trailSpan: 0.3, durationMs: 10000, rotationDurationMs: 60000, pulseDurationMs: 8000, strokeWidth: 3.8, curveId: 29,
    paramsFromConfig(cfg: CurveConfig) {
      return new Float64Array([cfg.tliScale as number, cfg.tliAsymmetry as number, cfg.tliTilt as number, cfg.tliBreath as number, cfg.tliPerturb as number, cfg.tliHarmonics as number]);
    },
  },
];

import type { CurveConfig } from "~/data/curves";

const GALLERY_STEPS = 200;
const VIEWER_STEPS = 480;

interface SvgAttributeTarget {
  setAttribute: (name: string, value: string) => void;
}

export interface WasmModule {
  default: () => Promise<unknown>;
  compute_detail_scale: (time: number, phaseOffset: number, pulseDurationMs: number) => number;
  compute_rotation: (time: number, phaseOffset: number, rotationDurationMs: number, rotate: boolean) => number;
  build_path_string: (curveId: number, params: Float64Array, detailScale: number, steps: number) => string;
  compute_particles: (
    curveId: number,
    params: Float64Array,
    progress: number,
    detailScale: number,
    particleCount: number,
    trailSpan: number,
  ) => Float64Array;
}

export interface CardInstance {
  config: CurveConfig;
  params: Float64Array;
  group: SvgAttributeTarget;
  path: SvgAttributeTarget;
  particles: SvgAttributeTarget[];
  startTime: number;
  phaseOffset: number;
  visible: boolean;
}

export interface ViewerInstance {
  config: CurveConfig;
  params: Float64Array;
  group: SvgAttributeTarget;
  path: SvgAttributeTarget;
  particles: SvgAttributeTarget[];
  startTime: number;
  phaseOffset: number;
}

interface AnimatedInstanceShape {
  config: CurveConfig;
  group: SvgAttributeTarget;
  path: SvgAttributeTarget;
  particles: SvgAttributeTarget[];
  startTime: number;
  phaseOffset: number;
}

function buildParams(config: CurveConfig) {
  return config.paramsFromConfig(config);
}

function computeProgress(time: number, phaseOffset: number, durationMs: number) {
  return ((time + phaseOffset * durationMs) % durationMs) / durationMs;
}

export function createCardInstance(shape: AnimatedInstanceShape): CardInstance {
  return {
    ...shape,
    params: buildParams(shape.config),
    visible: false,
  };
}

export function createViewerInstance(shape: AnimatedInstanceShape): ViewerInstance {
  return {
    ...shape,
    params: buildParams(shape.config),
  };
}

export function syncViewerInstanceConfig(instance: ViewerInstance, config: CurveConfig) {
  instance.config = config;
  instance.params = buildParams(config);
}

export function renderCardFrame(instance: CardInstance, now: number, wasm: WasmModule) {
  const time = now - instance.startTime;
  const { config, group, path, particles, phaseOffset, params } = instance;
  const progress = computeProgress(time, phaseOffset, config.durationMs);
  const detailScale = wasm.compute_detail_scale(time, phaseOffset, config.pulseDurationMs);
  const rotation = wasm.compute_rotation(time, phaseOffset, config.rotationDurationMs, config.rotate);

  group.setAttribute("transform", `rotate(${rotation} 50 50)`);
  path.setAttribute("d", wasm.build_path_string(config.curveId, params, detailScale, GALLERY_STEPS));

  const particleData = wasm.compute_particles(
    config.curveId,
    params,
    progress,
    detailScale,
    config.particleCount,
    config.trailSpan,
  );

  for (let i = 0, len = particles.length; i < len; i++) {
    const base = i * 4;
    particles[i].setAttribute("cx", particleData[base].toFixed(2));
    particles[i].setAttribute("cy", particleData[base + 1].toFixed(2));
    particles[i].setAttribute("r", particleData[base + 2].toFixed(2));
    particles[i].setAttribute("opacity", particleData[base + 3].toFixed(3));
  }
}

export function renderViewerFrame(instance: ViewerInstance, now: number, wasm: WasmModule) {
  const time = now - instance.startTime;
  const { config, group, path, particles, phaseOffset, params } = instance;
  const progress = computeProgress(time, phaseOffset, config.durationMs);
  const detailScale = wasm.compute_detail_scale(time, phaseOffset, config.pulseDurationMs);
  const rotation = wasm.compute_rotation(time, phaseOffset, config.rotationDurationMs, config.rotate);

  group.setAttribute("transform", `rotate(${rotation} 50 50)`);
  path.setAttribute("d", wasm.build_path_string(config.curveId, params, detailScale, VIEWER_STEPS));

  const particleData = wasm.compute_particles(
    config.curveId,
    params,
    progress,
    detailScale,
    config.particleCount,
    config.trailSpan,
  );

  for (let i = 0, len = particles.length; i < len; i++) {
    if (i >= config.particleCount) {
      particles[i].setAttribute("opacity", "0");
      continue;
    }

    const base = i * 4;
    particles[i].setAttribute("cx", particleData[base].toFixed(2));
    particles[i].setAttribute("cy", particleData[base + 1].toFixed(2));
    particles[i].setAttribute("r", (particleData[base + 2] * 1.35).toFixed(2));
    particles[i].setAttribute("opacity", Math.min(1, particleData[base + 3] + 0.04).toFixed(3));
  }
}

import { describe, expect, it, vi } from "vitest";
import type { CurveConfig } from "~/data/curves";
import {
  createCardInstance,
  createViewerInstance,
  renderCardFrame,
  renderViewerFrame,
  syncViewerInstanceConfig,
} from "~/lib/curve-animation";

function createAttributeTarget() {
  return {
    setAttribute: vi.fn(),
  };
}

function createCurveConfig(overrides: Partial<CurveConfig> = {}) {
  const paramsFromConfig = vi.fn((config: CurveConfig) => new Float64Array([
    config.curveId,
    config.particleCount,
    config.trailSpan,
    config.strokeWidth,
  ]));

  const config = {
    name: "Test curve",
    tag: "Test",
    descriptionEn: "Test description",
    descriptionZh: "测试说明",
    controls: [],
    formula: () => "x(t) = 0",
    rotate: true,
    particleCount: 2,
    trailSpan: 0.4,
    durationMs: 4000,
    rotationDurationMs: 12000,
    pulseDurationMs: 3000,
    strokeWidth: 2.5,
    curveId: 99,
    paramsFromConfig,
    ...overrides,
  } as CurveConfig;

  return { config, paramsFromConfig };
}

function createWasmModule() {
  return {
    default: vi.fn(async () => undefined),
    compute_detail_scale: vi.fn(() => 0.72),
    compute_rotation: vi.fn(() => 18),
    build_path_string: vi.fn(() => "M 0 0 L 10 10"),
    compute_particles: vi.fn((_: number, __: Float64Array, ___: number, ____: number, particleCount: number) => {
      const values = new Float64Array(particleCount * 4);
      for (let i = 0; i < particleCount; i++) {
        const base = i * 4;
        values[base] = i + 1;
        values[base + 1] = i + 2;
        values[base + 2] = i + 0.5;
        values[base + 3] = 0.5 + i * 0.1;
      }
      return values;
    }),
  };
}

describe("curve animation", () => {
  it("reuses gallery params across frames instead of rebuilding them", () => {
    const { config, paramsFromConfig } = createCurveConfig();
    const group = createAttributeTarget();
    const path = createAttributeTarget();
    const particles = [createAttributeTarget(), createAttributeTarget()];
    const wasm = createWasmModule();

    const instance = createCardInstance({
      config,
      group,
      path,
      particles,
      startTime: 0,
      phaseOffset: 0,
    });

    renderCardFrame(instance, 100, wasm);
    renderCardFrame(instance, 250, wasm);

    expect(paramsFromConfig).toHaveBeenCalledTimes(1);
    expect(wasm.build_path_string).toHaveBeenNthCalledWith(1, config.curveId, instance.params, 0.72, 200);
    expect(wasm.build_path_string).toHaveBeenNthCalledWith(2, config.curveId, instance.params, 0.72, 200);
    expect(wasm.compute_particles).toHaveBeenNthCalledWith(1, config.curveId, instance.params, 0.025, 0.72, config.particleCount, config.trailSpan);
    expect(wasm.compute_particles).toHaveBeenNthCalledWith(2, config.curveId, instance.params, 0.0625, 0.72, config.particleCount, config.trailSpan);
  });

  it("recomputes viewer params only when the viewer config changes", () => {
    const { config, paramsFromConfig } = createCurveConfig();
    const group = createAttributeTarget();
    const path = createAttributeTarget();
    const particles = [
      createAttributeTarget(),
      createAttributeTarget(),
      createAttributeTarget(),
    ];
    const wasm = createWasmModule();

    const instance = createViewerInstance({
      config,
      group,
      path,
      particles,
      startTime: 0,
      phaseOffset: 0,
    });
    const initialParams = instance.params;

    renderViewerFrame(instance, 200, wasm);

    const nextConfig = {
      ...config,
      particleCount: 1,
      trailSpan: 0.25,
    };

    syncViewerInstanceConfig(instance, nextConfig);
    renderViewerFrame(instance, 400, wasm);

    expect(paramsFromConfig).toHaveBeenCalledTimes(2);
    expect(nextConfig.paramsFromConfig).toBe(paramsFromConfig);
    expect(initialParams).not.toBe(instance.params);
    expect(wasm.build_path_string).toHaveBeenNthCalledWith(1, config.curveId, initialParams, 0.72, 480);
    expect(wasm.build_path_string).toHaveBeenNthCalledWith(2, nextConfig.curveId, instance.params, 0.72, 480);
    expect(particles[1].setAttribute).toHaveBeenCalledWith("opacity", "0");
    expect(particles[2].setAttribute).toHaveBeenCalledWith("opacity", "0");
  });
});

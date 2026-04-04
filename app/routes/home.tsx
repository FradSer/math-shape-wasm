import { useState, useEffect, useRef, useCallback } from "react";
import { curves } from "~/data/curves";
import type { CurveConfig } from "~/data/curves";
import type { Language } from "~/data/i18n";
import { UI_TEXT } from "~/data/i18n";
import { CurveCard } from "~/components/CurveCard";
import type { CardInstance } from "~/components/CurveCard";
import { ViewerModal } from "~/components/ViewerModal";
import type { ViewerInstance } from "~/components/ViewerModal";

const GALLERY_STEPS = 200;
const VIEWER_STEPS = 480;

interface WasmModule {
  default: () => Promise<unknown>;
  compute_detail_scale: (time: number, phaseOffset: number, pulseDurationMs: number) => number;
  compute_rotation: (time: number, phaseOffset: number, rotationDurationMs: number, rotate: boolean) => number;
  build_path_string: (curveId: number, params: Float64Array, detailScale: number, steps: number) => string;
  compute_particles: (curveId: number, params: Float64Array, progress: number, detailScale: number, particleCount: number, trailSpan: number) => Float64Array;
}

function renderCardInstance(inst: CardInstance, now: number, wasm: WasmModule) {
  const time = now - inst.startTime;
  const { config, group, path, particles, phaseOffset } = inst;
  const progress = ((time + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  const detailScale = wasm.compute_detail_scale(time, phaseOffset, config.pulseDurationMs);
  const rotation = wasm.compute_rotation(time, phaseOffset, config.rotationDurationMs, config.rotate);
  const params = config.paramsFromConfig(config);

  group.setAttribute("transform", `rotate(${rotation} 50 50)`);
  path.setAttribute("d", wasm.build_path_string(config.curveId, params, detailScale, GALLERY_STEPS));

  const pd = wasm.compute_particles(config.curveId, params, progress, detailScale, config.particleCount, config.trailSpan);
  for (let i = 0, len = particles.length; i < len; i++) {
    const base = i * 4;
    particles[i].setAttribute("cx", pd[base].toFixed(2));
    particles[i].setAttribute("cy", pd[base + 1].toFixed(2));
    particles[i].setAttribute("r", pd[base + 2].toFixed(2));
    particles[i].setAttribute("opacity", pd[base + 3].toFixed(3));
  }
}

function renderViewerInstance(inst: ViewerInstance, now: number, wasm: WasmModule) {
  const time = now - inst.startTime;
  const { config, group, path, particles, phaseOffset } = inst;
  const progress = ((time + phaseOffset * config.durationMs) % config.durationMs) / config.durationMs;
  const detailScale = wasm.compute_detail_scale(time, phaseOffset, config.pulseDurationMs);
  const rotation = wasm.compute_rotation(time, phaseOffset, config.rotationDurationMs, config.rotate);

  group.setAttribute("transform", `rotate(${rotation} 50 50)`);
  path.setAttribute("d", wasm.build_path_string(config.curveId, config.paramsFromConfig(config), detailScale, VIEWER_STEPS));

  const pd = wasm.compute_particles(config.curveId, config.paramsFromConfig(config), progress, detailScale, config.particleCount, config.trailSpan);
  const count = config.particleCount;
  for (let i = 0, len = particles.length; i < len; i++) {
    if (i >= count) {
      particles[i].setAttribute("opacity", "0");
      continue;
    }
    const base = i * 4;
    particles[i].setAttribute("cx", pd[base].toFixed(2));
    particles[i].setAttribute("cy", pd[base + 1].toFixed(2));
    particles[i].setAttribute("r", (pd[base + 2] * 1.35).toFixed(2));
    particles[i].setAttribute("opacity", Math.min(1, pd[base + 3] + 0.04).toFixed(3));
  }
}

export default function HomePage() {
  const [language, setLanguage] = useState<Language>("en");
  const [activeCurveIndex, setActiveCurveIndex] = useState<number | null>(null);
  const [cardRect, setCardRect] = useState<DOMRect | null>(null);
  const [wasmReady, setWasmReady] = useState(false);

  const wasmRef = useRef<WasmModule | null>(null);
  const cardRefs = useRef<Map<number, CardInstance>>(new Map());
  const viewerInstanceRef = useRef<ViewerInstance | null>(null);
  const activeStartTimeRef = useRef(0);
  const activePhaseRef = useRef(0);

  const ui = UI_TEXT[language];
  const languageButtonClass = (active: boolean) => [
    "rounded-full px-3 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.2em] transition duration-200 ease-out",
    active
      ? "bg-panel-strong text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      : "text-mist/75 hover:bg-panel-soft/45 hover:text-ink",
  ].join(" ");
  const socialLinkClass = [
    "inline-flex items-center justify-center gap-2 rounded-full border border-line/75 bg-panel/72 px-3.5 py-2",
    "text-sm font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-sm transition duration-200 ease-out",
    "hover:-translate-y-0.5 hover:border-mist/30 hover:bg-panel-strong/80",
  ].join(" ");

  // Load WASM on client
  useEffect(() => {
    (async () => {
      try {
        const mod = await import("../../pkg/math_shape_wasm.js") as WasmModule;
        await mod.default();
        wasmRef.current = mod;
        setWasmReady(true);
      } catch (err) {
        console.error("Failed to load WASM:", err);
      }
    })();
  }, []);

  // Animation loop
  useEffect(() => {
    if (!wasmReady) return;
    const wasm = wasmRef.current!;
    let frame: number;

    function tick(now: number) {
      cardRefs.current.forEach((inst) => {
        if (inst.visible) renderCardInstance(inst, now, wasm);
      });
      if (viewerInstanceRef.current) {
        renderViewerInstance(viewerInstanceRef.current, now, wasm);
      }
      frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [wasmReady]);

  const openViewer = useCallback((curveIndex: number, rect: DOMRect) => {
    const inst = cardRefs.current.get(curves[curveIndex].curveId);
    activeStartTimeRef.current = inst?.startTime ?? performance.now();
    activePhaseRef.current = inst?.phaseOffset ?? Math.random();
    setCardRect(rect);
    setActiveCurveIndex(curveIndex);
  }, []);

  const closeViewer = useCallback(() => {
    setActiveCurveIndex(null);
    setCardRect(null);
  }, []);

  return (
    <main className="min-h-screen px-4 pb-12 pt-7 sm:px-6 sm:pb-16 sm:pt-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 lg:gap-10">
        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <div
              className="inline-flex items-center gap-1 rounded-full border border-line/75 bg-panel-soft/30 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
              role="group"
              aria-label="Language switch"
            >
              <button
                className={languageButtonClass(language === "en")}
                type="button"
                onClick={() => setLanguage("en")}
              >
                EN
              </button>
              <button
                className={languageButtonClass(language === "zh")}
                type="button"
                onClick={() => setLanguage("zh")}
              >
                中文
              </button>
            </div>
            <a className={socialLinkClass} href="https://x.com/xin_pai88825" target="_blank" rel="noreferrer">
              <svg className="size-[0.95rem] shrink-0" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M18.9 2H22l-6.77 7.74L23 22h-6.1l-4.77-6.24L6.67 22H3.56l7.24-8.28L1 2h6.26l4.31 5.7L18.9 2Zm-1.09 18h1.72L6.32 3.9H4.47L17.81 20Z" />
              </svg>
              X
            </a>
            <a className={socialLinkClass} href="https://www.xiaohongshu.com/user/profile/5a2e96aab1da1465364b727b" target="_blank" rel="noreferrer">
              <svg
                className="size-[0.95rem] shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 7.2c2.2-1.8 4.3-2.8 6.3-3.1" />
                <path d="M11.4 5.2c.8 2 .9 4.2.1 6.3" />
                <path d="M7.4 11.2c2.2-1.1 4.5-1.4 6.8-.9" />
                <path d="M5.2 15.6c4.2-1.4 8.7-1 13.6 1.2" />
                <path d="M5 18.6h14" />
              </svg>
              <span className="whitespace-nowrap">小红书</span>
            </a>
            <a className={socialLinkClass} href="https://github.com/Paidax01/math-curve-loaders" target="_blank" rel="noreferrer">
              <svg className="size-[0.95rem] shrink-0" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.36 6.84 9.71.5.1.68-.22.68-.5 0-.24-.01-1.03-.01-1.87-2.78.62-3.37-1.21-3.37-1.21-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.58 2.35 1.13 2.92.86.09-.67.35-1.13.63-1.39-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05A9.33 9.33 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.95.68 1.92 0 1.39-.01 2.5-.01 2.84 0 .28.18.61.69.5A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
              </svg>
              GitHub
            </a>
          </div>

          <div className="space-y-4">
            <p className="flex flex-wrap items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.32em] text-mist/74">
              <span>{ui.heroEyebrow}</span>
              <a
                className="rounded-full border border-signal/35 bg-signal/10 px-2.5 py-1 text-[0.65rem] tracking-[0.16em] text-signal transition duration-200 ease-out hover:bg-signal/18 hover:text-ink"
                href="https://webassembly.org/"
                target="_blank"
                rel="noreferrer"
              >
                Wasm
              </a>
            </p>
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-ink sm:text-6xl lg:max-w-4xl lg:text-[4.25rem] lg:leading-[1.02]">
              {ui.heroTitle}
            </h1>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label={ui.galleryLabel}>
          {curves.map((curve, index) => (
            <CurveCard
              key={curve.curveId}
              curve={curve}
              language={language}
              isActive={activeCurveIndex === index}
              cardRefs={cardRefs}
              onSelect={(rect) => openViewer(index, rect)}
            />
          ))}
        </section>
      </div>

      {activeCurveIndex !== null && (
        <ViewerModal
          curve={curves[activeCurveIndex]}
          cardRect={cardRect}
          language={language}
          viewerInstanceRef={viewerInstanceRef}
          startTime={activeStartTimeRef.current}
          phaseOffset={activePhaseRef.current}
          onClose={closeViewer}
        />
      )}
    </main>
  );
}

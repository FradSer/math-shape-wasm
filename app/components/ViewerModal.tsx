import { useEffect, useRef, useState, useCallback } from "react";
import type { CurveConfig } from "~/data/curves";
import type { Language } from "~/data/i18n";
import { UI_TEXT, CONTROL_DEFS } from "~/data/i18n";
import {
  createViewerInstance,
  syncViewerInstanceConfig,
} from "~/lib/curve-animation";
import type { ViewerInstance } from "~/lib/curve-animation";

interface ViewerModalProps {
  curve: CurveConfig;
  language: Language;
  viewerInstanceRef: React.RefObject<ViewerInstance | null>;
  startTime: number;
  phaseOffset: number;
  onClose: () => void;
}

function formatControlValue(key: string, value: number): string {
  if (key.endsWith("Ms")) return `${(value / 1000).toFixed(1)}s`;
  if (key === "trailSpan" || key === "strokeWidth" || !Number.isInteger(value)) return Number(value).toFixed(2);
  return `${Math.round(value)}`;
}

function formatFormula(config: CurveConfig): string {
  if (typeof config.formula === "function") return config.formula(config);
  return String(config.formula);
}

function formatCurveCode(config: CurveConfig): string {
  const controls = config.controls ?? [];
  const customLines = controls.map((c) => `  ${c.key}: ${config[c.key]},`);
  return [
    "const curve = {",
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
    "};",
  ].join("\n");
}

const MAX_VIEWER_PARTICLES = 120;

export function ViewerModal({
  curve,
  language,
  viewerInstanceRef,
  startTime,
  phaseOffset,
  onClose,
}: ViewerModalProps) {
  const [viewerConfig, setViewerConfig] = useState<CurveConfig>(() => ({ ...curve }));
  const [copyLabel, setCopyLabel] = useState<string | null>(null);

  const groupRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const particleRefs = useRef<SVGCircleElement[]>([]);

  const ui = UI_TEXT[language];
  const pillButtonClass = [
    "inline-flex cursor-pointer items-center justify-center rounded-full border border-line/80 bg-panel px-3 py-1.5",
    "text-[0.69rem] font-medium uppercase tracking-[0.14em] text-mist transition-[color,background-color,border-color,transform] duration-150 ease-out",
    "hover:border-line hover:bg-panel-strong hover:text-ink active:scale-[0.98]",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night",
  ].join(" ");

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Register viewer instance for animation loop
  useEffect(() => {
    if (!groupRef.current || !pathRef.current) return;
    viewerInstanceRef.current = createViewerInstance({
      config: viewerConfig,
      group: groupRef.current,
      path: pathRef.current,
      particles: particleRefs.current,
      startTime,
      phaseOffset,
    });
    return () => { viewerInstanceRef.current = null; };
  }, []);

  // Keep instance config in sync
  useEffect(() => {
    if (viewerInstanceRef.current) {
      syncViewerInstanceConfig(viewerInstanceRef.current, viewerConfig);
    }
  }, [viewerConfig]);

  // Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleControlChange = useCallback((key: string, value: number) => {
    setViewerConfig((prev) => {
      const next = { ...prev, [key]: value };
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    setViewerConfig({ ...curve });
  }, [curve]);

  const handleCopy = useCallback(async () => {
    const text = [
      viewerConfig.name,
      "",
      "Formula",
      formatFormula(viewerConfig),
      "",
      "Code",
      formatCurveCode(viewerConfig),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel(ui.copied);
    } catch {
      setCopyLabel(ui.copyFailed);
    }
    setTimeout(() => setCopyLabel(null), 1400);
  }, [viewerConfig, ui]);

  const allControls = [...CONTROL_DEFS, ...(viewerConfig.controls ?? [])];
  const desc = language === "zh" ? viewerConfig.descriptionZh : viewerConfig.descriptionEn;

  return (
    <main className="min-h-screen px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-7">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-7 lg:gap-9">
        <div className="flex justify-end">
          <button className={pillButtonClass} type="button" onClick={onClose}>
            {ui.close}
          </button>
        </div>

        <div
          className="grid w-full gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.92fr)]"
          role="region"
          aria-labelledby="viewer-title"
        >
          <div className="shell-surface min-w-0 p-5 sm:p-6">
            <div className="stage-surface min-h-[14rem] sm:min-h-[18rem]">
              <svg
                className="aspect-square w-full max-w-[15rem] overflow-visible text-ink/90"
                aria-hidden="true"
                viewBox="0 0 100 100"
                fill="none"
              >
                <g ref={groupRef}>
                  <path
                    ref={pathRef}
                    stroke="currentColor"
                    strokeWidth={viewerConfig.strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.1"
                  />
                  {Array.from({ length: MAX_VIEWER_PARTICLES }, (_, i) => (
                    <circle
                      key={i}
                      ref={(el) => { if (el) particleRefs.current[i] = el; }}
                      fill="currentColor"
                    />
                  ))}
                </g>
              </svg>
            </div>
            <div className="mt-5">
              <div className="prose max-w-none prose-headings:mb-0 prose-headings:font-medium prose-headings:tracking-tight prose-headings:text-ink prose-p:my-0 prose-p:max-w-[58ch] prose-p:text-[0.98rem] prose-p:leading-7 prose-p:text-mist/88 prose-p:text-pretty">
                <p className="!mb-2.5 !text-[0.68rem] !font-medium !uppercase !tracking-[0.18em] !text-mist/80">
                  {viewerConfig.tag}
                </p>
                <h2 id="viewer-title" className="!m-0 !text-[clamp(1.65rem,3vw,2.35rem)]">
                  {viewerConfig.name}
                </h2>
                <p className="!mt-3">{desc}</p>
              </div>

              <div className="not-prose mt-7 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-mist/80">{ui.controls}</p>
                  <button className={pillButtonClass} type="button" onClick={handleReset}>
                    {ui.reset}
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {allControls.map((control) => (
                    <label
                      key={control.key}
                      className={[
                        "flex cursor-pointer flex-col gap-3 rounded-[0.95rem] border border-line/65 bg-panel-soft/50 p-3.5",
                        "transition-[border-color,background-color,box-shadow] duration-150 ease-out",
                        "hover:border-line hover:bg-panel-soft/70",
                        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal/60 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-night",
                      ].join(" ")}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-sm font-medium leading-6 text-mist/90">
                          {language === "zh" ? control.labelZh : control.labelEn}
                        </span>
                        <span className="font-mono text-[0.78rem] tabular-nums tracking-[0.08em] text-ink">
                          {formatControlValue(control.key, viewerConfig[control.key] as number)}
                        </span>
                      </div>
                      <input
                        className="w-full accent-signal focus:outline-none"
                        type="range"
                        min={control.min}
                        max={control.max}
                        step={control.step}
                        value={viewerConfig[control.key] as number}
                        onChange={(e) => {
                          const v = control.key === "particleCount"
                            ? Math.round(Number(e.target.value))
                            : Number(e.target.value);
                          handleControlChange(control.key, v);
                        }}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <aside className="shell-surface min-w-0 overflow-auto p-4 sm:p-5">
            <div className="not-prose mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-mist/80">{ui.code}</p>
              <button className={pillButtonClass} type="button" onClick={handleCopy}>
                {copyLabel ?? ui.copy}
              </button>
            </div>

            <pre className="not-prose code-surface overflow-auto p-4 sm:p-5">
              <code className="font-mono text-[0.8rem] leading-7 text-ink">{formatCurveCode(viewerConfig)}</code>
            </pre>

            <div className="not-prose mt-4 flex flex-col gap-2">
              <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-mist/80">{ui.formula}</p>
              <pre className="code-surface whitespace-pre-wrap p-4 font-mono text-[0.8rem] leading-7 text-ink">
                {formatFormula(viewerConfig)}
              </pre>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

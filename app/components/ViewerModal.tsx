import { useEffect, useRef, useState, useCallback } from "react";
import type { CurveConfig } from "~/data/curves";
import type { Language } from "~/data/i18n";
import { UI_TEXT, CONTROL_DEFS } from "~/data/i18n";

export interface ViewerInstance {
  config: CurveConfig;
  group: SVGGElement;
  path: SVGPathElement;
  particles: SVGCircleElement[];
  startTime: number;
  phaseOffset: number;
}

interface ViewerModalProps {
  curve: CurveConfig;
  cardRect: DOMRect | null;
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
  cardRect,
  language,
  viewerInstanceRef,
  startTime,
  phaseOffset,
  onClose,
}: ViewerModalProps) {
  const [viewerConfig, setViewerConfig] = useState<CurveConfig>(() => ({ ...curve }));
  const [isOpen, setIsOpen] = useState(false);
  const [copyLabel, setCopyLabel] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const particleRefs = useRef<SVGCircleElement[]>([]);
  const openFrameRef = useRef(0);

  const ui = UI_TEXT[language];

  // Register viewer instance for animation loop
  useEffect(() => {
    if (!groupRef.current || !pathRef.current) return;
    viewerInstanceRef.current = {
      config: viewerConfig,
      group: groupRef.current,
      path: pathRef.current,
      particles: particleRefs.current,
      startTime,
      phaseOffset,
    };
    return () => { viewerInstanceRef.current = null; };
  }, []);

  // Keep instance config in sync
  useEffect(() => {
    if (viewerInstanceRef.current) {
      viewerInstanceRef.current.config = viewerConfig;
    }
  }, [viewerConfig]);

  // Open animation
  useEffect(() => {
    document.body.classList.add("modal-open");
    const el = viewerRef.current;
    if (el && cardRect) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const modalWidth = Math.min(1200, vw - 32);
      const modalHeight = Math.min(vh - 32, vw <= 640 ? vh - 24 : vh - 32);
      const targetLeft = (vw - modalWidth) / 2;
      const targetTop = (vh - modalHeight) / 2;
      const scaleX = Math.max(0.18, cardRect.width / modalWidth);
      const scaleY = Math.max(0.18, cardRect.height / modalHeight);
      el.style.setProperty("--viewer-translate-x", `${cardRect.left - targetLeft}px`);
      el.style.setProperty("--viewer-translate-y", `${cardRect.top - targetTop}px`);
      el.style.setProperty("--viewer-scale", `${Math.min(scaleX, scaleY)}`);
    }

    openFrameRef.current = requestAnimationFrame(() => {
      openFrameRef.current = requestAnimationFrame(() => {
        setIsOpen(true);
        openFrameRef.current = 0;
      });
    });

    return () => {
      document.body.classList.remove("modal-open");
      if (openFrameRef.current) cancelAnimationFrame(openFrameRef.current);
    };
  }, []);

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
    <div
      ref={modalRef}
      className={`viewer-modal${isOpen ? " is-open" : " is-entering"}`}
      aria-hidden="false"
    >
      <div className="viewer-backdrop" onClick={onClose} />
      <section
        ref={viewerRef}
        className="viewer"
        aria-live="polite"
        role="dialog"
        aria-modal="true"
        aria-labelledby="viewer-title"
      >
        <div className="viewer-preview">
          <div className="viewer-stage">
            <svg className="viewer-svg" aria-hidden="true" viewBox="0 0 100 100" fill="none">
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
          <div className="viewer-copy">
            <p className="viewer-tag">{viewerConfig.tag}</p>
            <h2 id="viewer-title" className="viewer-title">{viewerConfig.name}</h2>
            <p className="viewer-desc">{desc}</p>
            <div className="viewer-controls-block">
              <div className="viewer-section-head">
                <p className="viewer-code-label">{ui.controls}</p>
                <button className="viewer-reset" type="button" onClick={handleReset}>
                  {ui.reset}
                </button>
              </div>
              <div className="viewer-controls">
                {allControls.map((control) => (
                  <label key={control.key} className="viewer-control">
                    <div className="viewer-control-head">
                      <span className="viewer-control-label">
                        {language === "zh" ? control.labelZh : control.labelEn}
                      </span>
                      <span className="viewer-control-value">
                        {formatControlValue(control.key, viewerConfig[control.key] as number)}
                      </span>
                    </div>
                    <input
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

        <aside className="viewer-code-panel">
          <div className="viewer-code-head">
            <p className="viewer-code-label">{ui.code}</p>
            <div className="viewer-actions">
              <button className="viewer-close" type="button" onClick={handleCopy}>
                {copyLabel ?? ui.copy}
              </button>
              <button className="viewer-close" type="button" onClick={onClose}>
                {ui.close}
              </button>
            </div>
          </div>
          <pre className="viewer-code"><code>{formatCurveCode(viewerConfig)}</code></pre>
          <div className="viewer-formula-block viewer-formula-panel">
            <p className="viewer-code-label">{ui.formula}</p>
            <pre className="viewer-formula">{formatFormula(viewerConfig)}</pre>
          </div>
        </aside>
      </section>
    </div>
  );
}

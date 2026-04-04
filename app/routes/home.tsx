import { useState, useEffect, useRef, useCallback } from "react";
import { curves } from "~/data/curves";
import type { Language } from "~/data/i18n";
import { UI_TEXT } from "~/data/i18n";
import { CurveCard } from "~/components/CurveCard";
import { ViewerModal } from "~/components/ViewerModal";
import {
  renderCardFrame,
  renderViewerFrame,
} from "~/lib/curve-animation";
import type {
  CardInstance,
  ViewerInstance,
  WasmModule,
} from "~/lib/curve-animation";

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
  const focusRingClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night";
  const languageButtonClass = (active: boolean) => [
    "cursor-pointer rounded-full px-3 py-1.5 text-[0.69rem] font-medium uppercase tracking-[0.16em] transition-colors duration-150 ease-out",
    focusRingClass,
    active
      ? "bg-white/14 text-ink ring-1 ring-inset ring-white/15"
      : "text-mist/90 hover:bg-white/8 hover:text-ink active:bg-white/12",
  ].join(" ");
  const socialLinkClass = [
    "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line/80 bg-panel px-3 py-1.5",
    "text-[0.78rem] font-medium text-mist transition-[color,background-color,border-color,transform] duration-150 ease-out",
    "hover:border-line hover:bg-panel-strong hover:text-ink active:scale-[0.98]",
    focusRingClass,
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
        if (inst.visible) renderCardFrame(inst, now, wasm);
      });
      if (viewerInstanceRef.current) {
        renderViewerFrame(viewerInstanceRef.current, now, wasm);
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
    <main className="min-h-screen px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-7">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-7 lg:gap-9">
        <section className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-end gap-2">
            <div
              className="inline-flex items-center gap-1 rounded-full border border-line/80 bg-panel p-1 ring-1 ring-inset ring-white/5"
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

          <div className="space-y-3">
            <p className="flex flex-wrap items-center gap-2 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-mist/80">
              <span>{ui.heroEyebrow}</span>
              <a
                className={[
                  "inline-flex cursor-pointer rounded-full border border-line/80 bg-panel px-2.5 py-1 text-[0.64rem] tracking-[0.14em] text-mist",
                  "transition-[color,background-color,border-color] duration-150 ease-out hover:border-line hover:bg-panel-strong hover:text-ink active:bg-panel-soft",
                  focusRingClass,
                ].join(" ")}
                href="https://webassembly.org/"
                target="_blank"
                rel="noreferrer"
              >
                Wasm
              </a>
            </p>
            <h1 className="text-balance text-3xl font-medium tracking-[-0.03em] text-ink sm:text-5xl lg:max-w-3xl lg:text-[3.6rem] lg:leading-[1.04]">
              {ui.heroTitle}
            </h1>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label={ui.galleryLabel}>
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

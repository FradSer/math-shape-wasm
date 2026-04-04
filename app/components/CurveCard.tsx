import { useEffect, useRef } from "react";
import type { CurveConfig } from "~/data/curves";
import type { Language } from "~/data/i18n";
import { UI_TEXT } from "~/data/i18n";
import { createCardInstance } from "~/lib/curve-animation";
import type { CardInstance } from "~/lib/curve-animation";

interface CurveCardProps {
  curve: CurveConfig;
  language: Language;
  isActive: boolean;
  cardRefs: React.RefObject<Map<number, CardInstance>>;
  onSelect: (rect: DOMRect) => void;
}

export function CurveCard({ curve, language, isActive, cardRefs, onSelect }: CurveCardProps) {
  const articleRef = useRef<HTMLElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const particleRefs = useRef<SVGCircleElement[]>([]);
  const articleClassName = [
    "group flex h-full cursor-pointer flex-col rounded-[1.1rem] border border-line/80 bg-panel p-4 text-left text-ink",
    "shadow-[0_12px_40px_rgba(0,0,0,0.35)] transition-[border-color,background-color,box-shadow] duration-150 ease-out",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night",
    isActive
      ? "border-signal/35 bg-panel-strong ring-1 ring-inset ring-white/8"
      : "hover:border-line hover:bg-panel-strong hover:shadow-[0_16px_48px_rgba(0,0,0,0.45)] active:scale-[0.99]",
  ].join(" ");

  useEffect(() => {
    const instance = createCardInstance({
      config: curve,
      group: groupRef.current!,
      path: pathRef.current!,
      particles: particleRefs.current,
      startTime: performance.now(),
      phaseOffset: Math.random(),
    });
    cardRefs.current!.set(curve.curveId, instance);

    const observer = new IntersectionObserver(
      ([entry]) => { instance.visible = entry.isIntersecting; },
      { rootMargin: "100px" },
    );
    observer.observe(articleRef.current!);

    return () => {
      observer.disconnect();
      cardRefs.current!.delete(curve.curveId);
    };
  }, []);

  const desc = language === "zh" ? curve.descriptionZh : curve.descriptionEn;

  return (
    <article
      ref={articleRef}
      className={articleClassName}
      tabIndex={0}
      role="button"
      aria-pressed={isActive}
      aria-label={`${UI_TEXT[language].ariaOpen} ${curve.name}`}
      onClick={() => onSelect(articleRef.current!.getBoundingClientRect())}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(articleRef.current!.getBoundingClientRect());
        }
      }}
    >
      <div className="stage-surface min-h-[10.5rem] sm:min-h-[11rem]">
        <svg
          className="size-[7.35rem] overflow-visible text-ink/88 transition-colors duration-150 ease-out"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <g ref={groupRef}>
            <path
              ref={pathRef}
              stroke="currentColor"
              strokeWidth={curve.strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.1"
            />
            {Array.from({ length: curve.particleCount }, (_, i) => (
              <circle
                key={i}
                ref={(el) => { if (el) particleRefs.current[i] = el; }}
                fill="currentColor"
              />
            ))}
          </g>
        </svg>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <h2 className="text-[1.02rem] font-medium leading-snug tracking-[-0.02em] text-ink">{curve.name}</h2>
        <span className="shrink-0 pt-0.5 text-[0.66rem] font-medium uppercase tracking-[0.16em] text-mist/80">
          {curve.tag}
        </span>
      </div>
      <p className="mt-2 max-w-[34ch] text-pretty text-[0.94rem] leading-6 text-mist/90">{desc}</p>
    </article>
  );
}

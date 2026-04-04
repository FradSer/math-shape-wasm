import { useEffect, useRef } from "react";
import type { CurveConfig } from "~/data/curves";
import type { Language } from "~/data/i18n";
import { UI_TEXT } from "~/data/i18n";

export interface CardInstance {
  config: CurveConfig;
  group: SVGGElement;
  path: SVGPathElement;
  particles: SVGCircleElement[];
  startTime: number;
  phaseOffset: number;
  visible: boolean;
}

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
    "group flex h-full flex-col rounded-[1.45rem] border border-line/80 bg-panel/88 p-4 text-left text-ink",
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_60px_rgba(3,4,11,0.42)] backdrop-blur-sm transition duration-200 ease-out",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-signal/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night",
    isActive
      ? "-translate-y-0.5 border-ink/20 bg-panel-strong/95"
      : "hover:-translate-y-0.5 hover:border-mist/30 hover:bg-panel-strong/90",
  ].join(" ");

  useEffect(() => {
    const instance: CardInstance = {
      config: curve,
      group: groupRef.current!,
      path: pathRef.current!,
      particles: particleRefs.current,
      startTime: performance.now(),
      phaseOffset: Math.random(),
      visible: false,
    };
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
      <div className="stage-surface min-h-[11rem] sm:min-h-[11.5rem]">
        <svg
          className="size-[7.875rem] overflow-visible text-ink/95 transition duration-500 ease-out group-hover:scale-[1.03]"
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
        <h2 className="text-lg font-semibold leading-snug tracking-[-0.02em] text-ink">{curve.name}</h2>
        <span className="shrink-0 pt-1 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-mist/75">
          {curve.tag}
        </span>
      </div>
      <p className="mt-2 max-w-[32ch] text-pretty text-[0.98rem] leading-7 text-mist/82">{desc}</p>
    </article>
  );
}

import { useEffect, useRef } from "react";
import type { CurveConfig } from "~/data/curves";
import type { Language } from "~/data/i18n";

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
      className={`curve-card${isActive ? " is-active" : ""}`}
      tabIndex={0}
      role="button"
      aria-pressed={isActive}
      onClick={() => onSelect(articleRef.current!.getBoundingClientRect())}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(articleRef.current!.getBoundingClientRect());
        }
      }}
    >
      <div className="curve-frame">
        <svg className="curve-svg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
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
      <div className="curve-meta">
        <h2 className="curve-title">{curve.name}</h2>
        <span className="curve-tag">{curve.tag}</span>
      </div>
      <p className="curve-desc">{desc}</p>
    </article>
  );
}

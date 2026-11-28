'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

/**
 * Надпись пером, как имена в wedinst: SVG-текст, разбитый на буквы. Сам ничего
 * не анимирует — useOblakaMotion находит буквы по data-letter и прорисовывает
 * обводку каждой по очереди, затем буква наливается чернилами.
 *
 * Надпись всегда в одну строку: если не помещается, компонент измеряет текст
 * и уменьшает кегль ровно настолько, чтобы влезла (росчерки не обрезаются).
 */
export function Handwritten({ text, className = '' }: { text: string; className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const [fit, setFit] = useState(1);
  const fitRef = useRef(1);

  useEffect(() => {
    const svg = svgRef.current;
    const label = textRef.current;
    if (!svg || !label) return;

    let alive = true;
    const measure = () => {
      if (!alive) return;
      const available = svg.getBoundingClientRect().width;
      // Ширина текста пропорциональна кеглю: делим на текущий коэффициент — получаем ширину при базовом.
      const natural = label.getComputedTextLength() / fitRef.current;
      if (available === 0 || natural === 0) return;
      // 8% запаса: росчерки каллиграфии выходят за расчётную ширину.
      const next = Math.min(1, (available * 0.92) / natural);
      if (Math.abs(next - fitRef.current) > 0.005) {
        fitRef.current = next;
        setFit(next);
      }
    };

    // До загрузки шрифта ширина считалась бы по запасному.
    document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => {
      alive = false;
      observer.disconnect();
    };
  }, [text]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <svg
        ref={svgRef}
        className={`o-hand ${className}`}
        style={{ '--fit': fit } as CSSProperties}
        aria-hidden="true"
        focusable="false"
        data-hand
      >
        <text ref={textRef} x="50%" y="50%" textAnchor="middle" dominantBaseline="central">
          {Array.from(text).map((letter, index) => (
            <tspan key={`${letter}-${index}`} data-letter>
              {letter}
            </tspan>
          ))}
        </text>
      </svg>
    </>
  );
}

'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useIntro } from '@/components/providers/IntroProvider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { useMusic } from '@/components/providers/MusicProvider';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/lib/motion';

/*
 * Конверт из синей бумаги на весь экран. Четыре клапана сходятся к центру:
 * снизу нижний, на нём боковые, поверх всех — верхний. Верхний главный: он больше,
 * заходит ниже центра и отбрасывает тень на остальные; на его кончике — сургучная печать.
 * Кончики клапанов в центре скруглены, у каждого клапана — мягкая тень и светлая кромка.
 *
 * Формы считаются в пикселях под размер экрана (clip-path: path), поэтому скругления
 * ровные на любом устройстве. До первого кадра на клиенте работают запасные
 * треугольники из CSS (polygon) — конверт виден сразу.
 *
 * По касанию печать вдавливается, верхний клапан поднимается к гостю и уходит вверх,
 * следом боковые раскрываются в стороны и нижний опускается. Только 3D-transform
 * и opacity: видеокарта поворачивает четыре готовых слоя, ничего не перерисовывается.
 */

type Side = 'top' | 'bottom' | 'left' | 'right';
type Pt = [number, number];

/** Многоугольник со скруглёнными вершинами: у каждой вершины свой радиус (0 — острый угол). */
function roundedPath(points: Pt[], radii: number[]): string {
  const n = points.length;
  const at = (i: number) => points[(i + n) % n]!;
  const toward = (from: Pt, to: Pt, r: number): Pt => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const k = Math.min(r, len / 2) / len;
    return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
  };
  const f = (p: Pt) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  let d = '';
  for (let i = 0; i < n; i++) {
    const v = at(i);
    const r = radii[i] ?? 0;
    if (!r) {
      d += `${i ? 'L' : 'M'} ${f(v)} `;
      continue;
    }
    const a = toward(v, at(i - 1), r);
    const b = toward(v, at(i + 1), r);
    d += `${i ? 'L' : 'M'} ${f(a)} Q ${f(v)} ${f(b)} `;
  }
  return `${d}Z`;
}

interface Shape {
  w: number;
  h: number;
  face: Record<Side, string>;
  back: Record<Side, string>;
  /** Кончик верхнего клапана в долях высоты — там печать. */
  tip: number;
}

/**
 * Формы клапанов под экран w×h. Верх и низ симметричны: видимые кромки нижней части —
 * зеркало верхнего клапана (те же «плечи» по бокам, тот же угол к центру).
 * На узком экране плечи ниже — кончик мягче.
 */
function buildShape(w: number, h: number): Shape {
  const narrow = w / h < 0.75;
  const tip = narrow ? 0.58 : 0.57;
  const t = tip * h; // кончик верхнего клапана
  const s = (narrow ? 0.3 : 0.17) * h; // плечи верхнего клапана
  const R = Math.min(w, h) * 0.07; // радиус кончиков в центре
  const cx = w / 2;
  const reach = w * 0.045; // боковые клапаны заходят за центр (под верхним клапаном)

  // Зеркало верхней кромки: от (0, h−s) к (cx, h−t). Нижняя кромка бокового клапана лежит
  // на этой же линии, продолжаясь за центр, — поэтому видимый «V» снизу повторяет верхний.
  const mirrorTipY = h - t;
  const lowEdgeY = (x: number) => h - s + ((s - t) * x) / cx;
  const sideTipY = lowEdgeY(cx + reach);

  const polys: Record<Side, { pts: Pt[]; r: number[] }> = {
    top: { pts: [[0, 0], [w, 0], [w, s], [cx, t], [0, s]], r: [0, 0, 0, R, 0] },
    bottom: { pts: [[0, h], [0, h - s], [cx, mirrorTipY], [w, h - s], [w, h]], r: [0, 0, R, 0, 0] },
    left: { pts: [[0, 0], [cx + reach, sideTipY], [0, h - s]], r: [0, R, 0] },
    right: { pts: [[w, 0], [w, h - s], [cx - reach, sideTipY]], r: [0, 0, R] },
  };
  // Изнанка повёрнута на 180° вокруг центра слоя: зеркалим форму, чтобы после поворота она совпала.
  const mirror = (side: Side, [x, y]: Pt): Pt => (side === 'left' || side === 'right' ? [w - x, y] : [x, h - y]);
  const face = {} as Record<Side, string>;
  const back = {} as Record<Side, string>;
  (Object.keys(polys) as Side[]).forEach((side) => {
    const { pts, r } = polys[side];
    face[side] = roundedPath(pts, r);
    back[side] = roundedPath(
      pts.map((p) => mirror(side, p)),
      r,
    );
  });
  return { w, h, face, back, tip };
}

function useShape() {
  const [shape, setShape] = useState<Shape | null>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setShape(buildShape(window.innerWidth, window.innerHeight)));
    };
    update();
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', update);
    };
  }, []);
  return shape;
}

/** Клапан: тень на нижележащие клапаны, лицо, изнанка, светлая кромка сгиба. */
function Flap({ side, shape, children }: { side: Side; shape: Shape | null; children?: ReactNode }) {
  const clip = (d?: string): CSSProperties | undefined => (d ? { clipPath: `path("${d}")` } : undefined);
  const d = shape?.face[side];
  return (
    <div className={`o-flap o-flap--${side}`}>
      {d && side !== 'bottom' && (
        // Нижний клапан лежит на самом дне — тени ему отбрасывать не на что.
        <svg className="o-flap-shadow" viewBox={`0 0 ${shape!.w} ${shape!.h}`} aria-hidden="true">
          <defs>
            <filter id={`o-shadow-${side}`} x="-5%" y="-5%" width="110%" height="110%">
              <feGaussianBlur stdDeviation={side === 'top' ? 9 : 7} />
            </filter>
          </defs>
          <path
            d={d}
            fill={side === 'top' ? 'rgb(2 6 30 / 0.45)' : 'rgb(2 6 30 / 0.32)'}
            filter={`url(#o-shadow-${side})`}
            transform={side === 'top' ? 'translate(0 7)' : 'translate(0 4)'}
          />
        </svg>
      )}
      <div className="o-flap-face" style={clip(d)}>
        <div className="o-flap-dim" />
      </div>
      <div className="o-flap-back" style={clip(shape?.back[side])} />
      {d && (
        <svg className="o-flap-edge" viewBox={`0 0 ${shape!.w} ${shape!.h}`} aria-hidden="true">
          <path d={d} fill="none" stroke="rgb(175 195 255 / 0.28)" strokeWidth="1" />
        </svg>
      )}
      {children}
    </div>
  );
}

export function Envelope() {
  const { t } = useLocale();
  const { phase, setPhase } = useIntro();
  const { start: startMusic } = useMusic();
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const shape = useShape();

  function open() {
    const el = root.current;
    if (!el || phase !== 'sealed') return;
    setPhase('opening');
    // Музыка стартует синхронно, внутри обработчика касания: иначе браузер заблокирует звук.
    startMusic();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#cbbfff');

    const q = gsap.utils.selector(el);
    if (reduced) {
      setPhase('opened');
      gsap.to(el, { opacity: 0, duration: 0.4, onComplete: () => setGone(true) });
      return;
    }

    // CSS-«дыхание» печати и мигание подписи иначе перебили бы анимацию открытия.
    el.classList.add('is-opening');
    const tl = gsap.timeline({ onComplete: () => setGone(true) });
    tl.to(q('.o-env-hint'), { opacity: 0, duration: 0.25 }, 0)
      // печать вдавливается и отпускает
      .to(q('.o-seal img'), { scale: 0.9, duration: 0.16, ease: 'power2.in' }, 0)
      .to(q('.o-seal img'), { scale: 1, duration: 0.35, ease: 'back.out(3)' }, 0.16)
      // верхний клапан поднимается к гостю и переворачивается вверх, за край экрана
      .to(q('.o-flap--top'), { rotateX: 178, duration: 1.35, ease: 'power2.inOut' }, 0.35)
      // тень и кромка гаснут, когда клапан отрывается от бумаги: в повороте они не нужны и лишь нагружают видеокарту
      .to(q('.o-flap--top .o-flap-shadow, .o-flap--top .o-flap-edge'), { autoAlpha: 0, duration: 0.3 }, 0.35)
      // боковые раскрываются в стороны, нижний опускается; клапаны темнеют, уходя от света
      .to(q('.o-flap--left'), { rotateY: -112, duration: 1.3, ease: 'power2.inOut' }, 0.95)
      .to(q('.o-flap--right'), { rotateY: 112, duration: 1.3, ease: 'power2.inOut' }, 0.95)
      .to(q('.o-flap--left .o-flap-shadow, .o-flap--right .o-flap-shadow, .o-flap--left .o-flap-edge, .o-flap--right .o-flap-edge, .o-flap--bottom .o-flap-edge'), { autoAlpha: 0, duration: 0.3 }, 0.95)
      .to(q('.o-flap--bottom'), { rotateX: -112, duration: 1.25, ease: 'power2.inOut' }, 1.1)
      .to(q('.o-flap--left .o-flap-dim, .o-flap--right .o-flap-dim, .o-flap--bottom .o-flap-dim'), { opacity: 0.5, duration: 1.1, ease: 'power1.in' }, 1)
      // за клапанами небо — запускаем первый экран
      .add(() => setPhase('opened'), 1.25)
      .to(el, { opacity: 0, duration: 0.45, ease: 'power1.out' }, 2.0);
  }

  if (gone) return null;

  return (
    <div ref={root} className="o-env" data-intro style={shape ? ({ '--tip': `${shape.tip * 100}%` } as CSSProperties) : undefined}>
      <Flap side="bottom" shape={shape} />
      <Flap side="left" shape={shape} />
      <Flap side="right" shape={shape} />
      <Flap side="top" shape={shape}>
        <div className="o-seal">
          <div className="o-seal-inner">
            <Image src="/oblaka/seal.webp" width={520} height={520} alt="" sizes="200px" priority />
          </div>
        </div>
      </Flap>
      <p className="o-env-hint" aria-hidden="true">
        {t.oblaka.tapSeal}
      </p>
      <button type="button" className="o-env-button" onClick={open} disabled={phase !== 'sealed'}>
        <span className="sr-only">{t.intro.open}</span>
      </button>
    </div>
  );
}

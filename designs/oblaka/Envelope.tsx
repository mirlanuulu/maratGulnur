'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useIntro } from '@/components/providers/IntroProvider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { useMusic } from '@/components/providers/MusicProvider';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/lib/motion';

/*
 * Конверт из синей бумаги, который открывается как двери. Клапаны сходятся к центру,
 * на правой створке у стыка — сургучная печать. По касанию печать вдавливается,
 * створки распахиваются наружу, к гостю, и за ними лавандовое небо с облаками.
 * Только 3D-transform: GPU поворачивает две готовые картинки, ничего не перерисовывается.
 */

/** Клапаны конверта на одной створке: стык справа, клапаны сходятся к его середине. */
function Flaps() {
  return (
    <svg className="o-flaps" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {/* верхний клапан — чуть светлее, на него падает свет */}
      <polygon points="0,0 100,0 100,50" fill="rgb(255 255 255 / 0.045)" />
      {/* нижний клапан — в тени верхних */}
      <polygon points="0,100 100,100 100,50" fill="rgb(2 6 30 / 0.2)" />
      {/* сгибы: светлая кромка и тень под ней */}
      <g fill="none" vectorEffect="non-scaling-stroke">
        <line x1="0" y1="0" x2="100" y2="50" stroke="rgb(2 6 30 / 0.45)" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="0" x2="100" y2="50" stroke="rgb(170 190 255 / 0.28)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="100" x2="100" y2="50" stroke="rgb(2 6 30 / 0.5)" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
        <line x1="0" y1="100" x2="100" y2="50" stroke="rgb(170 190 255 / 0.22)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

export function Envelope() {
  const { t } = useLocale();
  const { phase, setPhase } = useIntro();
  const { start: startMusic } = useMusic();
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  function open() {
    const el = root.current;
    if (!el || phase !== 'sealed') return;
    setPhase('opening');
    // Музыка стартует синхронно, внутри обработчика касания: иначе браузер заблокирует звук.
    startMusic();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#b2a3f4');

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
      // створки распахиваются наружу, к гостю, и уходят за края экрана; от света темнеют
      .to(q('.o-door--left'), { rotateY: -108, duration: 1.9, ease: 'power2.inOut' }, 0.3)
      .to(q('.o-door--right'), { rotateY: 108, duration: 1.9, ease: 'power2.inOut' }, 0.36)
      .to(q('.o-door-shade'), { opacity: 0.55, duration: 1.6, ease: 'power1.in' }, 0.4)
      // за створками открывается небо — запускаем первый экран
      .add(() => setPhase('opened'), 0.75)
      .to(el, { opacity: 0, duration: 0.45, ease: 'power1.out' }, 1.85);
  }

  if (gone) return null;

  return (
    <div ref={root} className="o-env" data-intro>
      <div className="o-door o-door--left">
        <div className="o-door-face">
          <Flaps />
          <div className="o-door-shade" />
        </div>
        <div className="o-door-face o-door-face--back" />
      </div>
      <div className="o-door o-door--right">
        <div className="o-door-face">
          <Flaps />
          <div className="o-door-shade" />
        </div>
        <div className="o-door-face o-door-face--back" />
        <div className="o-seal">
          <div className="o-seal-inner">
            <Image src="/oblaka/seal.webp" width={520} height={520} alt="" sizes="200px" priority />
          </div>
        </div>
      </div>
      <p className="o-env-hint" aria-hidden="true">
        {t.oblaka.tapSeal}
      </p>
      <button type="button" className="o-env-button" onClick={open} disabled={phase !== 'sealed'}>
        <span className="sr-only">{t.intro.open}</span>
      </button>
    </div>
  );
}

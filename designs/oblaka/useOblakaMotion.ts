'use client';

import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

/*
 * Все движения «Облаков» в одном месте, по data-атрибутам разметки:
 *   data-write   — строка пишется «пером»: маска открывает её слева направо;
 *   data-reveal  — проявляется снизу вверх один раз;
 *   data-drift   — облако первого экрана медленно плывёт к центру при прокрутке;
 *   data-ribbon  — лента под бантом растягивается от узла к краям;
 *   data-fly     — птица пересекает экран вместе с прокруткой;
 *   data-float   — иллюстрация чуть плывёт навстречу прокрутке;
 *   data-enter   — облако первого экрана въезжает сбоку, когда открылись двери.
 *
 * Плавность: только transform, opacity и clip-path; облака и птицы привязаны
 * к прокрутке через scrub с небольшим сглаживанием, поэтому не дёргаются.
 */

const MOTION_OK = '(prefers-reduced-motion: no-preference)';
const HIDDEN_LINE = 'inset(-20% 100% -20% -2%)';
const SHOWN_LINE = 'inset(-20% -2% -20% -2%)';

/** Длина «росчерка» зависит от длины строки: короткое слово пишется быстрее. */
const writeDuration = (el: Element) => Math.min(2.2, 0.45 + (el.textContent?.length ?? 6) * 0.075);

export function useOblakaMotion(root: RefObject<HTMLElement | null>, opened: boolean) {
  // До открытия: всё, что будет появляться, прячется. Конверт закрывает страницу, вспышки нет.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.set('[data-write]', { clipPath: HIDDEN_LINE });
        gsap.set('[data-reveal]', { opacity: 0, y: 34 });
        gsap.set('[data-enter="left"]', { xPercent: -70, opacity: 0 });
        gsap.set('[data-enter="right"]', { xPercent: 70, opacity: 0 });
        gsap.set('[data-hero-bird]', { opacity: 0 });
        gsap.set('[data-ribbon]', { scaleX: 0 });
      });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!opened) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const hero = root.current?.querySelector('[data-hero]');

        /* ---------- первый экран: облака въезжают, надписи пишутся по очереди ---------- */
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
        intro.to('[data-enter]', { xPercent: 0, opacity: 1, duration: 2.2, stagger: 0.12 }, 0);
        // строка-приглашение → имена пером (между ними «&») → черта, дата, место
        intro.to(hero?.querySelectorAll('[data-reveal="first"]') ?? [], { opacity: 1, y: 0, duration: 1.1 }, 0.3);
        const lines = hero?.querySelectorAll('[data-write]') ?? [];
        const amp = hero?.querySelector('.o-amp');
        let at = 0.85;
        lines.forEach((line, i) => {
          const d = writeDuration(line);
          intro.to(line, { clipPath: SHOWN_LINE, duration: d, ease: 'power1.inOut' }, at);
          at += d * 0.8;
          if (i === 0 && amp) {
            intro.to(amp, { opacity: 1, y: 0, duration: 0.8 }, at - 0.2);
            at += 0.35;
          }
        });
        const rest = [...(hero?.querySelectorAll('[data-reveal]') ?? [])].filter(
          (el) => el !== amp && el.getAttribute('data-reveal') !== 'first',
        );
        intro.to(rest, { opacity: 1, y: 0, duration: 1.1, stagger: 0.18 }, at - 0.15);
        // Голубь влетает слева и остаётся парить у облака.
        intro.fromTo(
          '[data-hero-bird]',
          { opacity: 0, x: () => -window.innerWidth * 0.6, y: () => window.innerHeight * 0.12 },
          { opacity: 1, x: 0, y: 0, duration: 3.2, ease: 'power2.out' },
          0.6,
        );

        /* ---------- ниже первого экрана: по прокрутке ---------- */
        gsap.utils.toArray<HTMLElement>('[data-write]').forEach((line) => {
          if (hero?.contains(line)) return;
          gsap.to(line, {
            clipPath: SHOWN_LINE,
            duration: writeDuration(line),
            ease: 'power1.inOut',
            scrollTrigger: { trigger: line, start: 'top 86%', once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          if (hero?.contains(el)) return;
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 1.15,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          });
        });

        // Лента под бантом растягивается от узла к краям экрана.
        gsap.utils.toArray<HTMLElement>('[data-ribbon]').forEach((ribbon) => {
          gsap.to(ribbon, {
            scaleX: 1,
            duration: 1.6,
            ease: 'power2.inOut',
            scrollTrigger: { trigger: ribbon, start: 'top 85%', once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((cloud) => {
          const dir = cloud.dataset.drift === 'left' ? 1 : -1;
          gsap.fromTo(
            cloud,
            { xPercent: -dir * 12, yPercent: 14 },
            {
              xPercent: dir * 6,
              yPercent: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: cloud.closest('section') ?? cloud,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            },
          );
        });

        gsap.utils.toArray<HTMLElement>('[data-fly]').forEach((bird) => {
          const toRight = bird.dataset.fly === 'right';
          const from = () => (toRight ? -bird.offsetWidth * 1.2 : window.innerWidth + bird.offsetWidth * 0.2);
          const to = () => (toRight ? window.innerWidth + bird.offsetWidth * 0.2 : -bird.offsetWidth * 1.2);
          const flight = {
            trigger: bird.closest('section') ?? bird,
            start: 'top 80%',
            end: 'bottom 20%',
            scrub: 1.2,
            invalidateOnRefresh: true,
          };
          // Через экран — ровно, по высоте — волной: две анимации разных свойств на одной прокрутке.
          gsap.fromTo(bird, { x: from }, { x: to, ease: 'none', scrollTrigger: flight });
          gsap.fromTo(
            bird,
            { y: 30 },
            { keyframes: { y: [30, -26, 8, -34], easeEach: 'sine.inOut' }, ease: 'none', scrollTrigger: { ...flight } },
          );
        });

        gsap.utils.toArray<HTMLElement>('[data-float]').forEach((art) => {
          gsap.fromTo(
            art,
            { yPercent: 8, rotate: -1.5 },
            {
              yPercent: -8,
              rotate: 1.5,
              ease: 'none',
              scrollTrigger: { trigger: art, start: 'top bottom', end: 'bottom top', scrub: 1 },
            },
          );
        });
      });

      // Меньше движения: всё сразу на местах.
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set('[data-write]', { clipPath: 'none' });
        gsap.set('[data-reveal], [data-enter], [data-hero-bird]', { opacity: 1, y: 0, xPercent: 0, x: 0 });
        gsap.set('[data-ribbon]', { scaleX: 1 });
      });
    },
    { scope: root, dependencies: [opened] },
  );

  // Шрифты и картинки догрузились — пересчитать точки срабатывания.
  useEffect(() => {
    if (!opened) return;
    let alive = true;
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh());
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      alive = false;
      window.removeEventListener('load', onLoad);
    };
  }, [opened]);
}

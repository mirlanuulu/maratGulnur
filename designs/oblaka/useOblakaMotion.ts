'use client';

import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { penHide, penShow, penWrite } from './pen';

/*
 * Все движения «Облаков» в одном месте, по data-атрибутам разметки:
 *   data-write   — строка пишется пером: мягкий кончик идёт по буквам в ритме руки (pen.ts);
 *   data-reveal  — проявляется снизу вверх один раз;
 *   data-drift   — букет первого экрана чуть всплывает при прокрутке;
 *   data-ribbon  — лента под бантом растягивается от узла к краям;
 *   data-fly     — птица пересекает экран вместе с прокруткой;
 *   data-float   — иллюстрация чуть плывёт навстречу прокрутке;
 *   data-enter   — цветы первого экрана появляются, когда открылись двери:
 *                  гирлянды спускаются сверху (down), букет поднимается снизу (up).
 *
 * Плавность: только transform, opacity и маска одной строки; цветы и птицы привязаны
 * к прокрутке через scrub с небольшим сглаживанием, поэтому не дёргаются.
 */

const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export function useOblakaMotion(root: RefObject<HTMLElement | null>, opened: boolean) {
  // До открытия: всё, что будет появляться, прячется. Конверт закрывает страницу, вспышки нет.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('[data-write]', root.current).forEach(penHide);
        gsap.set('[data-reveal]', { opacity: 0, y: 34 });
        // на первом экране всё проступает тише: короткий подъём
        gsap.set('[data-hero] [data-reveal]', { y: 10 });
        gsap.set('[data-hero] .o-divider span', { scaleX: 0 });
        gsap.set('[data-hero] .o-divider i', { opacity: 0, scale: 0.4 });
        gsap.set('[data-enter="down"]', { yPercent: -45, opacity: 0 });
        gsap.set('[data-enter="up"]', { yPercent: 35, opacity: 0 });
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

      mm.add(MOTION_OK, (ctx) => {
        const hero = root.current?.querySelector('[data-hero]');

        /* ---------- первый экран: цветы, затем строки одна за другой, имена пером ---------- */
        const intro = gsap.timeline({ defaults: { ease: 'sine.out' } });
        intro.to('[data-enter]', { yPercent: 0, opacity: 1, duration: 2.4, ease: 'power2.out', stagger: 0.12 }, 0);
        const reveal = (sel: string) => [...(hero?.querySelectorAll(sel) ?? [])];
        // строка-приглашение проступает медленно, почти без движения
        intro.to(reveal('[data-reveal="first"]'), { opacity: 1, y: 0, duration: 1.8 }, 0.5);

        // Имена и «&» пишутся пером по очереди. Позиции букв меряются, когда шрифт уже загружен.
        const writeNames = () => {
          let at = 1.5;
          reveal('[data-write]').forEach((line, i) => {
            const pen = penWrite(line as HTMLElement, i === 1 ? 0.8 : 1);
            intro.add(pen, at);
            // следующая строка начинается, когда эта почти дописана: рука уже тянется дальше
            at += pen.duration() - 0.15;
          });
          // черта расходится от точки, следом дата и место
          intro.to(reveal('.o-divider i'), { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' }, at);
          intro.to(reveal('.o-divider span'), { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, at + 0.1);
          intro.to(reveal('.o-hero-date, .o-kicker--venue'), { opacity: 1, y: 0, duration: 1.4, stagger: 0.3 }, at + 0.55);
        };
        if (document.fonts?.status === 'loaded' || !document.fonts) writeNames();
        else document.fonts.ready.then(() => ctx.add(writeNames));
        // Голубь влетает слева и остаётся парить у облака.
        intro.fromTo(
          '[data-hero-bird]',
          { opacity: 0, x: () => -window.innerWidth * 0.6, y: () => window.innerHeight * 0.12 },
          { opacity: 1, x: 0, y: 0, duration: 3.2, ease: 'power2.out' },
          0.6,
        );

        /* ---------- ниже первого экрана: по прокрутке ---------- */
        // Заголовки секций пишутся пером, когда доходят до экрана.
        gsap.utils.toArray<HTMLElement>('[data-write]').forEach((line) => {
          if (hero?.contains(line)) return;
          ScrollTrigger.create({
            trigger: line,
            start: 'top 86%',
            once: true,
            onEnter: () => ctx.add(() => penWrite(line)),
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

        gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((flora) => {
          gsap.fromTo(
            flora,
            { yPercent: 0 },
            {
              yPercent: -22,
              ease: 'none',
              scrollTrigger: { trigger: flora.closest('section') ?? flora, start: 'top top', end: 'bottom top', scrub: 0.9 },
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
          // Когда листают назад, птица летит обратно: разворачиваем её головой вперёд.
          // Смотрим на само движение (оно сглажено), а не на прокрутку — иначе разворот опережал бы полёт.
          let last = 0;
          gsap.fromTo(
            bird,
            { x: from },
            {
              x: to,
              ease: 'none',
              scrollTrigger: flight,
              onUpdate() {
                const now = this.progress();
                if (Math.abs(now - last) > 0.002) bird.classList.toggle('is-back', now < last);
                last = now;
              },
            },
          );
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
        gsap.utils.toArray<HTMLElement>('[data-write]', root.current).forEach(penShow);
        gsap.set('[data-hero] .o-divider span, [data-hero] .o-divider i', { scaleX: 1, scale: 1, opacity: 1 });
        gsap.set('[data-reveal], [data-enter], [data-hero-bird]', { opacity: 1, y: 0, yPercent: 0, x: 0 });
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

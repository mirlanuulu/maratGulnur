'use client';

import { useEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
/*
 * Все движения «Облаков» в одном месте, по data-атрибутам разметки:
 *   data-hand    — надпись пером, как имена в wedinst: у каждой буквы сначала
 *                  прорисовывается контур, затем она наливается чернилами (Handwritten.tsx);
 *   data-reveal  — проявляется снизу вверх один раз;
 *   data-drift   — букет первого экрана чуть всплывает при прокрутке;
 *   data-ribbon  — лента под бантом растягивается от узла к краям;
 *   data-fly     — птица пересекает экран вместе с прокруткой;
 *   data-float   — иллюстрация чуть плывёт навстречу прокрутке;
 *   data-enter   — цветы первого экрана появляются, когда открылись двери:
 *                  гирлянды спускаются сверху (down), букет поднимается снизу (up).
 *
 * Плавность и своевременность:
 *   — анимируются transform, opacity и обводка букв SVG (перерисовывается только надпись);
 *   — появления по прокрутке собраны пачками (ScrollTrigger.batch);
 *   — блоки появляются, когда показались снизу (видно подъём), за 0,95 с, по очереди;
 *     надписи пишутся пером, как только показались;
 *   — гость листает быстрее анимации — недоигранное ускоряется вчетверо,
 *     пролистал рывком — сразу доводится до конца.
 */

const MOTION_OK = '(prefers-reduced-motion: no-preference)';

/** Длина штриха обводки в кеглях: с запасом длиннее любого контура буквы. */
const DASH_PER_EM = 14;
/** Пауза между буквами пера, секунды: на первом экране — как в wedinst, в заголовках чуть спокойнее. */
const STEP_HERO = 0.085;
const STEP_TITLE = 0.1;

const lettersOf = (hand: Element) => gsap.utils.toArray<SVGTSpanElement>('[data-letter]', hand);

/** Спрятать надпись до письма: ни обводки, ни заливки. */
function hideHand(hand: Element) {
  const letters = lettersOf(hand);
  const [sample] = letters;
  if (!sample) return;
  const dash = parseFloat(getComputedStyle(sample).fontSize) * DASH_PER_EM;
  gsap.set(letters, { strokeDasharray: dash, strokeDashoffset: dash, strokeOpacity: 0, fillOpacity: 0 });
}

/** Показать надпись сразу (меньше движения или гость пролистал её рывком). */
function showHand(hand: Element) {
  const letters = lettersOf(hand);
  gsap.killTweensOf(letters);
  gsap.set(letters, { strokeDashoffset: 0, strokeOpacity: 0, fillOpacity: 1 });
}

/**
 * Письмо пером, как в wedinst: обводка каждой буквы прорисовывается по очереди,
 * следом буква наливается чернилами, затем обводка гаснет — остаётся обычный текст.
 */
function writeHand(hand: Element, step: number) {
  const letters = lettersOf(hand);
  return gsap
    .timeline({ defaults: { ease: 'power2.out' } })
    .to(letters, { strokeOpacity: 1, duration: 0.05, ease: 'none', stagger: step }, 0)
    .to(letters, { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut', stagger: step }, 0)
    .to(letters, { fillOpacity: 1, duration: 0.5, stagger: step }, 0.5)
    .to(letters, { strokeOpacity: 0, duration: 0.4, stagger: step }, 0.9);
}

/** Довести анимации элементов до конца сразу (гость пролистал блок раньше, чем он проявился). */
const finish = (targets: Element[]) => gsap.getTweensOf(targets).forEach((tween) => tween.progress(1));

export function useOblakaMotion(root: RefObject<HTMLElement | null>, opened: boolean) {
  // До открытия: всё, что будет появляться, прячется. Конверт закрывает страницу, вспышки нет.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<Element>('[data-hand]', root.current).forEach(hideHand);
        gsap.set('[data-reveal]', { opacity: 0, y: 36 });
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

      mm.add(MOTION_OK, () => {
        const hero = root.current?.querySelector('[data-hero]');
        const inHero = (sel: string) => [...(hero?.querySelectorAll(sel) ?? [])];
        const outsideHero = (sel: string) => gsap.utils.toArray<HTMLElement>(sel).filter((el) => !hero?.contains(el));

        /* ---------- первый экран: цветы, строка-приглашение, имена пером ---------- */
        const intro = gsap.timeline({ defaults: { ease: 'power2.out' } });
        intro.to('[data-enter]', { yPercent: 0, opacity: 1, duration: 1.8, stagger: 0.1 }, 0);
        intro.to(inHero('[data-reveal="first"]'), { opacity: 1, y: 0, duration: 1 }, 0.3);
        // имена и «&» пишутся пером подряд: следующая надпись начинается,
        // когда у предыдущей прорисована последняя буква
        let at = 0.7;
        inHero('[data-hand]').forEach((hand) => {
          intro.add(writeHand(hand, STEP_HERO), at);
          at += lettersOf(hand).length * STEP_HERO + 0.15;
        });
        // черта расходится от точки, следом дата и место — пока имена наливаются чернилами
        intro.to(inHero('.o-divider i'), { opacity: 1, scale: 1, duration: 0.45 }, at + 0.3);
        intro.to(inHero('.o-divider span'), { scaleX: 1, duration: 0.8, ease: 'power2.inOut' }, at + 0.35);
        intro.to(inHero('.o-hero-date, .o-kicker--venue'), { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, at + 0.5);
        // Голубь и бабочка влетают слева и остаются парить.
        intro.fromTo(
          '[data-hero-bird]',
          { opacity: 0, x: () => -window.innerWidth * 0.6, y: () => window.innerHeight * 0.12 },
          { opacity: 1, x: 0, y: 0, duration: 2.6, ease: 'power2.out', stagger: 0.25 },
          0.4,
        );

        /* ---------- ниже первого экрана: пачками, вовремя ---------- */
        const hands = outsideHero('[data-hand]');
        const handTimelines = new Map<Element, gsap.core.Timeline>();
        ScrollTrigger.batch(hands, {
          // как только надпись показалась снизу — её видно с первой буквы
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            batch.forEach((hand, i) => handTimelines.set(hand, writeHand(hand, STEP_TITLE).delay(i * 0.25))),
        });

        const reveals = outsideHero('[data-reveal]');
        ScrollTrigger.batch(reveals, {
          // Видимое появление: стартует, когда блок уже показался снизу, и заметно поднимается.
          // power3.out набирает почти всё в первой половине — к середине экрана блок уже на месте.
          start: 'top 94%',
          once: true,
          onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.95, ease: 'power3.out', stagger: 0.12 }),
        });

        // Гость листает быстрее анимации: блок уже у верхней части экрана, а ещё проявляется —
        // доигрываем его вчетверо быстрее. При обычной прокрутке сюда доходят уже готовые блоки.
        ScrollTrigger.batch([...hands, ...reveals], {
          start: 'top 42%',
          once: true,
          onEnter: (batch) => {
            gsap.getTweensOf(batch).forEach((tween) => tween.isActive() && tween.timeScale(4));
            batch.forEach((el) => handTimelines.get(el)?.timeScale(4));
          },
        });

        // Лента под бантом растягивается от узла к краям экрана.
        const ribbons = gsap.utils.toArray<HTMLElement>('[data-ribbon]');
        ScrollTrigger.batch(ribbons, {
          start: 'top bottom',
          once: true,
          onEnter: (batch) => gsap.to(batch, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }),
        });

        // Пролистали рывком: всё, что выше экрана, — сразу на местах, ничего не догоняет гостя.
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (self) => {
            if (Math.abs(self.getVelocity()) < 2500) return;
            const passed = [...hands, ...reveals, ...ribbons].filter((el) => el.getBoundingClientRect().bottom < 0);
            if (!passed.length) return;
            passed
              .filter((el) => el.hasAttribute('data-hand'))
              .forEach((hand) => {
                handTimelines.get(hand)?.progress(1);
                showHand(hand);
              });
            gsap.set(passed.filter((el) => el.hasAttribute('data-reveal')), { opacity: 1, y: 0 });
            gsap.set(passed.filter((el) => el.hasAttribute('data-ribbon')), { scaleX: 1 });
            finish(passed);
          },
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
        gsap.utils.toArray<Element>('[data-hand]', root.current).forEach(showHand);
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

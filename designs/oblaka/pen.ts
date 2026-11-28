import { gsap } from '@/lib/gsap';

/*
 * Письмо пером. Строку закрывает маска с мягким краем — это кончик пера с чернилами.
 * Кончик идёт по буквам в ритме руки: широкая буква пишется дольше узкой,
 * между словами перо на миг отрывается. Позиции букв меряются по самому тексту,
 * поэтому ритм совпадает с настоящими буквами каллиграфии.
 *
 * Анимируется одна CSS-переменная --pen у одной строки: перерисовывается
 * только эта строка, без пересчёта раскладки страницы.
 */

/** Ширина мягкого края — «чернила растекаются» за пером, в кеглях. */
const FEATHER_EM = 0.42;
/** Сколько времени у пера уходит на кегль ширины буквы. */
const SECONDS_PER_EM = 0.24;
/** Перо на миг отрывается между буквами и подольше — между словами. */
const LETTER_LIFT = 0.025;
const WORD_LIFT = 0.16;

/** Скрыть строку до письма: перо стоит левее первой буквы. */
export function penHide(el: HTMLElement) {
  el.classList.add('o-pen');
  el.style.setProperty('--pen', '-9999px');
}

/** Показать строку сразу, без письма (меньше движения или нет анимаций). */
export function penShow(el: HTMLElement) {
  el.classList.remove('o-pen');
  el.style.removeProperty('--pen');
}

/** Буквы строки с их правыми краями относительно самой строки. */
function measure(el: HTMLElement) {
  const box = el.getBoundingClientRect();
  const letters: { right: number; width: number; space: boolean; top: number }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width && !/\s/.test(text[i]!)) continue;
      letters.push({ right: r.right - box.left, width: r.width, space: /\s/.test(text[i]!), top: r.top });
    }
  }
  return { width: box.width, letters };
}

/** Временная шкала письма строки. Позиции меряются в момент вызова. */
export function penWrite(el: HTMLElement, speed = 1): gsap.core.Timeline {
  const font = parseFloat(getComputedStyle(el).fontSize) || 32;
  const feather = font * FEATHER_EM;
  const { width, letters } = measure(el);
  const pen = { x: -feather };
  const tl = gsap.timeline({
    onUpdate: () => el.style.setProperty('--pen', `${pen.x}px`),
    onComplete: () => penShow(el),
  });
  tl.set(el, { '--pen': `${-feather}px` });

  // Строка перенеслась на две — тогда просто ровный проход: ритм по буквам здесь не читается.
  const multiline = letters.some((l) => Math.abs(l.top - (letters[0]?.top ?? 0)) > font * 0.6);
  if (multiline || letters.length === 0) {
    tl.to(pen, { x: width + feather, duration: (0.6 + width / font / 6) / speed, ease: 'sine.inOut' });
    return tl;
  }

  letters.forEach((letter, i) => {
    if (letter.space) {
      tl.to({}, { duration: WORD_LIFT / speed });
      return;
    }
    const duration = (0.06 + (letter.width / font) * SECONDS_PER_EM) / speed;
    // Кончик пера проходит букву и чуть заходит за неё: правый край буквы уже под чернилами.
    tl.to(pen, { x: letter.right + feather * 0.55, duration, ease: 'sine.inOut' });
    if (i < letters.length - 1 && !letters[i + 1]!.space) tl.to({}, { duration: LETTER_LIFT / speed });
  });
  // Последний росчерк дописывается и чернила «высыхают».
  tl.to(pen, { x: width + feather * 2, duration: 0.35 / speed, ease: 'power1.out' });
  return tl;
}

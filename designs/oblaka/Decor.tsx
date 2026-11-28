import Image from 'next/image';
import type { CSSProperties } from 'react';

/*
 * Облака и птицы. Двигает их useOblakaMotion по data-атрибутам:
 * облако дрейфует при прокрутке (data-drift), птица пересекает экран (data-fly).
 * Облака и птиц можно зеркалить, чтобы рядом не стояли одинаковые.
 */

const CLOUDS = {
  1: { src: '/oblaka/cloud-1.webp', width: 1080, height: 599 },
  2: { src: '/oblaka/cloud-2.webp', width: 1080, height: 599 },
  3: { src: '/oblaka/cloud-3.webp', width: 1080, height: 642 },
} as const;

interface CloudProps {
  kind: keyof typeof CLOUDS;
  side: 'left' | 'right';
  flip?: boolean;
  small?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Первый экран: облако «въезжает» сбоку, когда открываются двери. */
  enter?: boolean;
  priority?: boolean;
}

export function Cloud({ kind, side, flip, small, className = '', style, enter, priority }: CloudProps) {
  const cloud = CLOUDS[kind];
  return (
    <div
      aria-hidden="true"
      data-drift={side}
      className={['o-cloud', `o-cloud--${side}`, small ? 'o-cloud--small' : '', flip ? 'o-flip' : '', className].join(' ')}
      style={style}
    >
      <div className="o-cloud-enter" data-enter={enter ? side : undefined}>
        <Image
          src={cloud.src}
          width={cloud.width}
          height={cloud.height}
          alt=""
          sizes="(max-width: 600px) 82vw, 760px"
          priority={priority}
        />
      </div>
    </div>
  );
}

/** Рисованный голубь смотрит вправо, второй — влево: поворачиваем по направлению полёта. */
const BIRDS = {
  sketch: { src: '/oblaka/dove-sketch.webp', width: 640, height: 640, faces: 'right' },
  dove: { src: '/oblaka/dove.webp', width: 400, height: 275, faces: 'left' },
} as const;

interface BirdProps {
  kind: keyof typeof BIRDS;
  /** Куда летит. */
  to: 'left' | 'right';
  top: string;
  small?: boolean;
}

export function Bird({ kind, to, top, small }: BirdProps) {
  const bird = BIRDS[kind];
  return (
    <div
      aria-hidden="true"
      data-fly={to}
      className={['o-bird', small ? 'o-bird--small' : '', bird.faces !== to ? 'o-flip' : ''].join(' ')}
      style={{ top }}
    >
      {/* Без взмахов: птицу и так ведёт прокрутка, а вторая анимация внутри стоила кадров. */}
      <Image src={bird.src} width={bird.width} height={bird.height} alt="" sizes="140px" />
    </div>
  );
}

const ART = {
  bow: { src: '/oblaka/bow.webp', width: 460, height: 791, sizes: '180px' },
  rings: { src: '/oblaka/rings.webp', width: 760, height: 433, sizes: '300px' },
  cake: { src: '/oblaka/cake.webp', width: 620, height: 919, sizes: '(max-width: 760px) 42vw, 280px' },
  flowers: { src: '/oblaka/flowers.webp', width: 760, height: 899, sizes: '300px' },
  fountain: { src: '/oblaka/fountain.webp', width: 960, height: 820, sizes: '(max-width: 600px) 78vw, 420px' },
  seal: { src: '/oblaka/seal.webp', width: 520, height: 520, sizes: '120px' },
} as const;

/**
 * Иллюстрация секции: появляется при прокрутке и слегка «плывёт» (data-float).
 * Бант не плывёт: он завязан на ленте, которая стоит на месте.
 */
export function Art({ kind, className, float = true }: { kind: keyof typeof ART; className: string; float?: boolean }) {
  const art = ART[kind];
  return (
    // Два слоя: внешний плывёт при прокрутке, внутренний один раз проявляется — анимации не спорят за transform.
    <div aria-hidden="true" className={`o-illustration ${className}`} data-float={float ? '' : undefined}>
      <div data-reveal="art">
        <Image src={art.src} width={art.width} height={art.height} alt="" sizes={art.sizes} />
      </div>
    </div>
  );
}

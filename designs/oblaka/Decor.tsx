import Image from 'next/image';

/*
 * Цветы первого экрана и птицы. Двигает их useOblakaMotion по data-атрибутам:
 * цветы появляются, когда открываются двери (data-enter), букет всплывает при
 * прокрутке (data-drift), птица пересекает экран (data-fly).
 * Гирлянду и птиц можно зеркалить, чтобы слева и справа было симметрично.
 */

const FLORA = {
  garland: { src: '/oblaka/garland.webp', width: 310, height: 963, sizes: '(max-width: 600px) 28vw, 230px' },
  roses: { src: '/oblaka/roses.webp', width: 698, height: 399, sizes: '(max-width: 760px) 88vw, 640px' },
} as const;

interface FloraProps {
  kind: keyof typeof FLORA;
  className: string;
  flip?: boolean;
  /** Откуда появляется, когда открываются двери: гирлянда — сверху, букет — снизу. */
  enter: 'down' | 'up';
  /** Букет при прокрутке чуть всплывает. */
  drift?: boolean;
}

export function Flora({ kind, className, flip, enter, drift }: FloraProps) {
  const flora = FLORA[kind];
  return (
    <div aria-hidden="true" data-drift={drift ? 'up' : undefined} className={`o-flora ${className} ${flip ? 'o-flip' : ''}`}>
      <div data-enter={enter}>
        {/* гирлянда колышется от ветра: CSS-поворот от точки крепления */}
        <div className={kind === 'garland' ? 'o-sway' : undefined}>
          <Image src={flora.src} width={flora.width} height={flora.height} alt="" sizes={flora.sizes} priority />
        </div>
      </div>
    </div>
  );
}

/**
 * Кто летит: рисованный голубь смотрит вправо, второй голубь и бабочка — влево;
 * поворачиваем по направлению полёта.
 */
const BIRDS = {
  sketch: { src: '/oblaka/dove-sketch.webp', width: 640, height: 640, faces: 'right' },
  dove: { src: '/oblaka/dove.webp', width: 400, height: 275, faces: 'left' },
  butterfly: { src: '/oblaka/butterfly.webp', width: 320, height: 342, faces: 'left' },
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
      className={[
        'o-bird',
        kind === 'butterfly' ? 'o-bird--butterfly' : '',
        small ? 'o-bird--small' : '',
        bird.faces !== to ? 'o-flip' : '',
      ].join(' ')}
      style={{ top }}
    >
      {/* Голубей ведёт сама прокрутка, без взмахов. Бабочка порхает: крылья сжимаются
          по ширине — одно свойство transform, его рисует видеокарта. */}
      {/* o-face разворачивается, когда гость листает назад: птица летит головой вперёд */}
      <div className="o-face">
        {kind === 'butterfly' ? (
          <div className="o-wingbeat">
            <Image src={bird.src} width={bird.width} height={bird.height} alt="" sizes="90px" />
          </div>
        ) : (
          <Image src={bird.src} width={bird.width} height={bird.height} alt="" sizes="140px" />
        )}
      </div>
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

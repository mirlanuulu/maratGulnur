'use client';

import Image from 'next/image';
import { Fragment, useRef } from 'react';
import { useInvite } from '@/components/providers/InviteProvider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatEventDate, mapLinks } from '@/lib/invite';
import { twoDigits, useCountdown } from '@/lib/useCountdown';
import { Art, Bird, Flora } from './Decor';

/* ================= ПЕРВЫЙ ЭКРАН ================= */

/**
 * Первый экран: облака в верхних углах и гряда облаков снизу, голубь у левого облака.
 * В центре — строка-приглашение заглавными, имена пером через «&», черта с точкой,
 * дата и место. Облака въезжают с боков, когда открываются двери.
 */
export function Hero() {
  const invite = useInvite();
  const { t, pick } = useLocale();
  const [first, second] = invite.couple;
  const date = formatEventDate(invite.event, t);

  return (
    <section className="o-section o-hero" data-hero>
      {/* Цветочные гирлянды свисают из верхних углов, внизу — букет роз. */}
      <Flora kind="garland" className="o-flora--garland-left" enter="down" />
      <Flora kind="garland" className="o-flora--garland-right" flip enter="down" />
      <Flora kind="roses" className="o-flora--roses" enter="up" drift />

      {/* Голубь влетает, когда открываются двери, и парит между гирляндами. */}
      <div aria-hidden="true" className="o-bird o-bird--small" data-hero-bird style={{ top: '9%', left: 'auto', right: '30%' }}>
        <div className="o-hero-dove-float">
          <div className="o-bird-flap">
            <Image src="/oblaka/dove-sketch.webp" width={640} height={640} alt="" sizes="100px" priority />
          </div>
        </div>
      </div>

      {/* Бабочка порхает у левой гирлянды, будто прилетела на цветы. */}
      <div aria-hidden="true" className="o-bird o-bird--butterfly o-hero-butterfly" data-hero-bird>
        <div className="o-hero-dove-float">
          <div className="o-wingbeat">
            <Image src="/oblaka/butterfly.webp" width={320} height={342} alt="" sizes="70px" priority />
          </div>
        </div>
      </div>

      <div className="o-column">
        <p className="o-kicker" data-reveal="first">
          {t.oblaka.invited[0]}
          <br />
          {t.oblaka.invited[1]}
        </p>
        <h1 className="o-script o-names">
          <span className="o-write" data-write>
            {pick(first.name)}
          </span>
          <span className="o-amp o-write" data-write>
            &amp;
          </span>
          <span className="o-write" data-write>
            {pick(second.name)}
          </span>
        </h1>
        <div className="o-divider" aria-hidden="true">
          <span />
          <i />
          <span />
        </div>
        <p className="o-hero-date" data-reveal>
          <time dateTime={`${invite.event.date}T${invite.event.time}${invite.event.utcOffset}`}>{date.full}</time>
        </p>
        <p className="o-kicker o-kicker--venue" data-reveal>
          {pick(invite.venue.name)} · {pick(invite.venue.city)}
        </p>
      </div>
    </section>
  );
}

/* ================= ПРИГЛАШЕНИЕ ================= */

export function Invitation() {
  const invite = useInvite();
  const { t, pick } = useLocale();
  const date = formatEventDate(invite.event, t);

  return (
    <section className="o-section o-invitation">
      <Bird kind="sketch" to="right" top="8%" />
      <div className="o-column">
        {/* Бант завязан на атласной ленте: лента «развязывается» от центра к краям экрана. */}
        <div className="o-bow-wrap">
          <div className="o-ribbon" aria-hidden="true" data-ribbon />
          <Art kind="bow" className="o-bow" float={false} />
        </div>
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.oblaka.dear}
          </span>
        </h2>
        <p className="o-text" data-reveal>
          {pick(invite.event.invitation)}
        </p>
        <p className="o-text" data-reveal style={{ marginTop: '1.75rem' }}>
          {date.full}, {date.weekday}, {date.time}
        </p>
      </div>
    </section>
  );
}

/* ================= ТАЙМЕР ================= */

/** Завиток в углу картуша: два тонких скруглённых угла и листок. */
function Flourish({ corner }: { corner: 'tl' | 'tr' | 'bl' | 'br' }) {
  return (
    <svg className={`o-flourish o-flourish--${corner}`} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M1 47V20Q1 1 20 1h27" />
      <path d="M8 47V24Q8 8 24 8h23" />
      <path d="M14 14q9 1 11 11q-9-1-11-11Z" className="o-flourish-leaf" />
      <circle cx="30" cy="30" r="1.6" className="o-flourish-leaf" />
    </svg>
  );
}

export function Countdown() {
  const { event } = useInvite();
  const { t } = useLocale();
  const root = useRef<HTMLDivElement>(null);
  // До гидрации left === null: вместо цифр прочерки.
  const { started, left } = useCountdown(event, root);

  const units = [
    { value: left?.days, label: t.countdown.days },
    { value: left?.hours, label: t.countdown.hours },
    { value: left?.minutes, label: t.countdown.minutes },
    { value: left?.seconds, label: t.countdown.seconds },
  ];

  return (
    <section className="o-section o-band o-band--navy">
      <div className="o-column">
        <Art kind="rings" className="o-rings" />
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.countdown.title}
          </span>
        </h2>
        {/* Картуш, как в старинной рукописи: двойная золотая рамка, завитки в углах,
            цифры пером и ромбы между ними. */}
        <div ref={root} className="o-cartouche" role="timer" aria-live="off" data-reveal>
          {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
            <Flourish key={corner} corner={corner} />
          ))}
          {started ? (
            <p className="o-script o-countdown-started">{t.countdown.started}</p>
          ) : (
            <div className="o-countdown">
              {units.map(({ value, label }, i) => (
                <Fragment key={i}>
                  {i > 0 && <span className="o-countdown-sep" aria-hidden="true" />}
                  <div className="o-countdown-unit">
                    <span className="o-countdown-value">{value === undefined ? '—' : twoDigits(value)}</span>
                    <span className="o-countdown-label">{label(value ?? 0)}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ================= ПРОГРАММА ================= */

export function Program() {
  const { program } = useInvite();
  const { pick, t } = useLocale();

  return (
    <section className="o-section o-section--wide o-band o-band--ivory">
      <Bird kind="dove" to="left" top="4%" />
      <div className="o-column">
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.program.title}
          </span>
        </h2>
        <div className="o-program-wrap">
          <Art kind="cake" className="o-cake" />
          <ol className="o-program">
            {program.map((item) => (
              <li key={item.time + item.title.ru} className="o-program-item" data-reveal>
                <span className="o-program-time">{item.time}</span>
                <span>
                  <span className="o-program-title">{pick(item.title)}</span>
                  {item.note && <span className="o-program-note">{pick(item.note)}</span>}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ================= ДРЕСС-КОД ================= */

export function DressCode() {
  const { dressCode } = useInvite();
  const { pick, t } = useLocale();

  return (
    <section className="o-section o-band o-band--sky">
      <Bird kind="butterfly" to="right" top="22%" />
      <div className="o-column">
        <Art kind="flowers" className="o-flowers" />
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.dressCode.title}
          </span>
        </h2>
        <ul className="o-swatches" data-reveal>
          {dressCode.colors.map((color) => (
            <li key={color.value} className="o-swatch">
              <span className="o-swatch-dot" style={{ background: color.value }} />
              {pick(color.name)}
            </li>
          ))}
        </ul>
        <p className="o-text" data-reveal>
          {pick(dressCode.note)}
        </p>
      </div>
    </section>
  );
}

/* ================= МЕСТО ================= */

export function Venue() {
  const { venue } = useInvite();
  const { pick, t } = useLocale();
  const links = mapLinks(venue);

  return (
    <section className="o-section o-band o-band--powder">
      <Bird kind="sketch" to="left" top="58%" small />
      <Bird kind="butterfly" to="right" top="8%" small />
      <div className="o-column">
        <Art kind="fountain" className="o-fountain" />
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.venue.title}
          </span>
        </h2>
        <div data-reveal>
          <p className="o-venue-name">{pick(venue.name)}</p>
          <p className="o-venue-address">
            {pick(venue.city)}, {pick(venue.address)}
          </p>
          <div className="o-buttons">
            <a className="o-button" href={links.twoGis} target="_blank" rel="noopener noreferrer">
              {t.venue.open2gis}
            </a>
            <a className="o-button o-button--quiet" href={links.googleMaps} target="_blank" rel="noopener noreferrer">
              {t.venue.openGoogle}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ================= ФИНАЛ ================= */

export function Finale() {
  const invite = useInvite();
  const { t, pick } = useLocale();
  const [first, second] = invite.couple;

  return (
    <section className="o-section o-finale o-band o-band--lilac">
      <Bird kind="dove" to="right" top="12%" small />
      <div className="o-column">
        <p className="o-script o-waiting">
          <span className="o-write" data-write>
            {t.oblaka.waiting}
          </span>
        </p>
        <p className="o-script o-finale-names">
          <span className="o-write" data-write>
            {pick(first.name)} {t.hero.and} {pick(second.name)}
          </span>
        </p>
        <Art kind="seal" className="o-finale-seal" />
      </div>
    </section>
  );
}

export function Footer() {
  const { studio } = useInvite();
  const { t } = useLocale();
  return (
    <footer className="o-footer">
      {t.footer.madeBefore}{' '}
      <a href={studio.url} target="_blank" rel="noopener noreferrer">
        glee
      </a>
      {t.footer.madeAfter}
    </footer>
  );
}

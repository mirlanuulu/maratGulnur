'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { useInvite } from '@/components/providers/InviteProvider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { formatEventDate, mapLinks } from '@/lib/invite';
import { twoDigits, useCountdown } from '@/lib/useCountdown';
import { Art, Bird, Cloud } from './Decor';

/* ================= ПЕРВЫЙ ЭКРАН ================= */

/** «Вы приглашены на свадьбу», имена пером и маленькая дата. Облака въезжают с боков. */
export function Hero() {
  const invite = useInvite();
  const { t, pick } = useLocale();
  const [first, second] = invite.couple;
  const date = formatEventDate(invite.event, t);
  const dots = [twoDigits(date.day), twoDigits(date.month), date.year].join(' · ');

  return (
    <section className="o-section o-hero" data-hero>
      <Cloud kind={3} side="left" flip small className="o-cloud--hero-c" enter priority />
      <Cloud kind={1} side="right" className="o-cloud--hero-b" enter priority />
      <Cloud kind={2} side="left" flip className="o-cloud--hero-a" enter priority />

      {/* Голубь влетает, когда открываются двери, и парит рядом с облаком. */}
      <div aria-hidden="true" className="o-bird" data-hero-bird style={{ top: '13%', left: 'auto', right: '9%' }}>
        <div className="o-hero-dove-float">
          <div className="o-bird-flap">
            <Image src="/oblaka/dove-sketch.webp" width={640} height={640} alt="" sizes="140px" priority />
          </div>
        </div>
      </div>

      <div className="o-column">
        <h1 className="o-script" style={{ margin: 0 }}>
          <span className="o-invited">
            <span className="o-write" data-write>
              {t.oblaka.invited[0]}
            </span>
            <span className="o-write" data-write>
              {t.oblaka.invited[1]}
            </span>
          </span>
          <span className="o-names" style={{ display: 'block' }}>
            <span className="o-write" data-write>
              {pick(first.name)}
            </span>
            <span className="o-names-and" data-reveal>
              {t.hero.and}
            </span>
            <span className="o-write" data-write>
              {pick(second.name)}
            </span>
          </span>
        </h1>
        <p className="o-date" data-reveal>
          <time dateTime={`${invite.event.date}T${invite.event.time}${invite.event.utcOffset}`}>{dots}</time>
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
    <section className="o-section">
      <Cloud kind={3} side="right" style={{ top: '18%' }} />
      <Bird kind="sketch" to="right" top="8%" />
      <div className="o-column">
        <Art kind="bow" className="o-bow" />
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.oblaka.dear}
          </span>
        </h2>
        <p className="o-text" data-reveal>
          {pick(invite.event.invitation)}
        </p>
        <p className="o-text" data-reveal style={{ marginTop: '1.25rem' }}>
          {date.full}, {date.weekday}, {date.time}
        </p>
      </div>
    </section>
  );
}

/* ================= ТАЙМЕР ================= */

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
    <section className="o-section">
      <Cloud kind={1} side="left" flip style={{ top: '4%' }} />
      <div className="o-column">
        <Art kind="rings" className="o-rings" />
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.countdown.title}
          </span>
        </h2>
        <div ref={root} className="o-countdown" role="timer" aria-live="off" data-reveal>
          {started ? (
            <p className="o-countdown-started">{t.countdown.started}</p>
          ) : (
            units.map(({ value, label }, i) => (
              <div key={i} className="o-countdown-unit">
                <span className="o-countdown-value">{value === undefined ? '—' : twoDigits(value)}</span>
                <span className="o-countdown-label">{label(value ?? 0)}</span>
              </div>
            ))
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
    <section className="o-section o-section--wide">
      <Cloud kind={2} side="right" style={{ top: '10%' }} />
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
    <section className="o-section">
      <Cloud kind={3} side="left" flip style={{ top: '30%' }} />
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
    <section className="o-section">
      <Cloud kind={1} side="right" style={{ top: '6%' }} />
      <Bird kind="sketch" to="left" top="58%" small />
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
    <section className="o-section o-finale">
      <Cloud kind={1} side="left" flip />
      <Cloud kind={2} side="right" />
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

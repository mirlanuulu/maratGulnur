'use client';

import { useId, type Ref } from 'react';
import { SIDES } from '@/config/types';
import { useInvite } from '@/components/providers/InviteProvider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { RSVP_LIMITS } from '@/lib/rsvp';
import { useRsvpForm } from '@/lib/useRsvpForm';
import { Cloud } from './Decor';

/** Пара вариантов-«таблеток»: радио внутри подписи, выбор не дёргает прокрутку. */
function Choice<T extends string>({
  name,
  options,
  value,
  onChange,
  label,
  firstRef,
}: {
  name: string;
  options: readonly T[];
  value: T | null;
  onChange: (option: T) => void;
  label: (option: T) => string;
  firstRef?: Ref<HTMLInputElement>;
}) {
  return (
    <div className="o-choices">
      {options.map((option, i) => (
        <label key={String(option)} className="o-choice">
          <input
            ref={i === 0 ? firstRef : undefined}
            type="radio"
            name={name}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          {label(option)}
        </label>
      ))}
    </div>
  );
}

/**
 * Анкета гостя. Ответ уходит паре в Telegram (app/api/rsvp).
 * Вопроса «приду / не смогу» нет: отправленный ответ и значит «приду».
 */
export function Rsvp() {
  const invite = useInvite();
  const { t, locale } = useLocale();
  const ids = useId();
  const askSide = invite.rsvp.sides.ask;
  const form = useRsvpForm({ locale, maxGuests: invite.rsvp.maxGuests, askSide, attendance: 'yes' });
  const { refs, name, side, attending, guests, wish, invalid, status, sending, maxGuests } = form;

  return (
    <section className="o-section" id="rsvp">
      <Cloud kind={2} side="left" flip style={{ top: '2%' }} />
      <div className="o-column">
        <h2 className="o-script o-title">
          <span className="o-write" data-write>
            {t.rsvp.title}
          </span>
        </h2>

        {status === 'sent' ? (
          <div ref={refs.thanks} tabIndex={-1} role="status" className="o-thanks">
            <p className="o-script o-thanks-title">{t.rsvp.thanksYes.title}</p>
            <p className="o-text o-thanks-text">{t.rsvp.thanksYes.text}</p>
          </div>
        ) : (
          <form noValidate onSubmit={form.submit} className="o-form" data-reveal>
            {/* Ловушка для спам-ботов: человек это поле не видит, сервер такие ответы отбрасывает. */}
            <input ref={refs.trap} type="text" name="rsvp_check" tabIndex={-1} autoComplete="off" aria-hidden className="sr-only" />

            <div className="o-field">
              <label htmlFor={`${ids}-name`} className="o-label">
                {t.rsvp.name}
              </label>
              <input
                ref={refs.name}
                id={`${ids}-name`}
                type="text"
                autoComplete="name"
                maxLength={RSVP_LIMITS.name}
                value={name}
                onChange={(event) => form.setName(event.target.value)}
                aria-invalid={invalid.name}
                aria-describedby={invalid.name ? `${ids}-name-error` : undefined}
                className="o-input"
              />
              {invalid.name && (
                <p id={`${ids}-name-error`} className="o-error">
                  {t.rsvp.nameRequired}
                </p>
              )}
            </div>

            {askSide && (
              <fieldset className="o-field" aria-describedby={invalid.side ? `${ids}-side-error` : undefined}>
                <legend className="o-label">{t.rsvp.side.question}</legend>
                <Choice
                  name={`${ids}-side`}
                  options={SIDES}
                  value={side}
                  onChange={form.chooseSide}
                  label={(option) => t.rsvp.side[option]}
                  firstRef={refs.firstSide}
                />
                {invalid.side && (
                  <p id={`${ids}-side-error`} className="o-error">
                    {t.rsvp.side.required}
                  </p>
                )}
              </fieldset>
            )}

            {attending && (
              <div className="o-field">
                <span id={`${ids}-guests`} className="o-label">
                  {t.rsvp.guests}
                </span>
                <div role="group" aria-labelledby={`${ids}-guests`} className="o-stepper">
                  <button type="button" aria-label={t.rsvp.guestsLess} disabled={guests <= 1} onClick={form.removeGuest}>
                    −
                  </button>
                  <output aria-live="polite">{guests}</output>
                  <button type="button" aria-label={t.rsvp.guestsMore} disabled={guests >= maxGuests} onClick={form.addGuest}>
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="o-field">
              <label htmlFor={`${ids}-wish`} className="o-label">
                {t.rsvp.wish}
              </label>
              <textarea
                id={`${ids}-wish`}
                rows={3}
                maxLength={RSVP_LIMITS.wish}
                placeholder={t.rsvp.wishPlaceholder}
                value={wish}
                onChange={(event) => form.setWish(event.target.value)}
                className="o-input o-textarea"
              />
            </div>

            <div className="o-submit">
              <button type="submit" className="o-button" aria-busy={sending} disabled={sending}>
                {sending ? t.rsvp.sending : t.rsvp.submit}
              </button>
              <p role="alert" className="o-error">
                {status === 'error' ? t.rsvp.error : ''}
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

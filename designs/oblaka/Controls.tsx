'use client';

import { useIntro } from '@/components/providers/IntroProvider';
import { useInvite } from '@/components/providers/InviteProvider';
import { useLocale } from '@/components/providers/LocaleProvider';
import { useMusic } from '@/components/providers/MusicProvider';
import { dictionaries } from '@/locales';

/** Переключатель языка в углу; виден и поверх конверта. */
export function LanguageToggle() {
  const { languages } = useInvite();
  const { locale, setLocale, t } = useLocale();
  if (languages.available.length < 2) return null;

  return (
    <div role="group" aria-label={t.langSwitcher} className="o-lang">
      {languages.available.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={code === locale}
          aria-label={dictionaries[code].langName}
          onClick={() => setLocale(code)}
        >
          {dictionaries[code].langLabel}
        </button>
      ))}
    </div>
  );
}

/** Музыка включается касанием по печати; здесь её можно выключить и включить снова. */
export function MusicToggle() {
  const { t } = useLocale();
  const { phase } = useIntro();
  const { status, toggle } = useMusic();
  if (phase !== 'opened' || status === 'idle') return null;

  const playing = status === 'playing';
  return (
    <button type="button" className="o-music" aria-pressed={playing} aria-label={playing ? t.music.off : t.music.on} onClick={toggle}>
      <span className="o-music-bars" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
    </button>
  );
}

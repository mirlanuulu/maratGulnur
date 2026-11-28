import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { invite } from '@/config/invite';
import { formatEventDate } from '@/lib/invite';
import { dictionaries } from '@/locales';

/*
 * Картинка, которую WhatsApp, Telegram и Instagram показывают рядом со ссылкой:
 * лавандовое небо, цветочные гирлянды по краям, имена пером. Собирается один раз при сборке.
 */

const locale = invite.languages.default;
const t = dictionaries[locale];
const [first, second] = invite.couple;

export const alt = t.meta.title(first.name[locale], second.name[locale]);
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  // Те же шрифты, что на сайте, но в TTF: генератор картинок не читает woff2. Цветы — PNG по той же причине.
  const [script, text, garlandLeft, garlandRight, roses] = await Promise.all([
    readFile(join(process.cwd(), 'assets', 'fonts', 'GreatVibes-Regular.ttf')),
    readFile(join(process.cwd(), 'assets', 'fonts', 'CormorantGaramond-Medium.ttf')),
    readFile(join(process.cwd(), 'assets', 'og', 'garland-left.png')),
    readFile(join(process.cwd(), 'assets', 'og', 'garland-right.png')),
    readFile(join(process.cwd(), 'assets', 'og', 'roses.png')),
  ]);
  const date = formatEventDate(invite.event, t);
  const ink = '#1d2766';
  const src = (png: Buffer) => `data:image/png;base64,${png.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage:
            'radial-gradient(ellipse 60% 55% at 50% 48%, rgba(241,237,255,0.9), rgba(241,237,255,0) 72%), linear-gradient(to bottom, #cbbfff, #c4b7fc 55%, #b2a3f4)',
          color: ink,
          fontFamily: 'Text',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(garlandLeft)} width={170} height={528} alt="" style={{ position: 'absolute', left: 10, top: -12 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(garlandRight)} width={170} height={528} alt="" style={{ position: 'absolute', right: 10, top: -12 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(roses)} width={330} height={188} alt="" style={{ position: 'absolute', left: 435, bottom: -96 }} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: 20, letterSpacing: 5, textTransform: 'uppercase', color: '#4a4f8f' }}>
            {t.oblaka.invited.join(' ')}
          </div>
          <div style={{ fontFamily: 'Script', fontSize: 118, lineHeight: 1.1, marginTop: 14, color: '#3f3595' }}>
            {`${first.name[locale]} & ${second.name[locale]}`}
          </div>
          <div style={{ marginTop: 18, fontSize: 38, letterSpacing: 6 }}>{`${date.full} · ${invite.venue.city[locale]}`}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Script', data: script, style: 'normal', weight: 400 },
        { name: 'Text', data: text, style: 'normal', weight: 500 },
      ],
    },
  );
}

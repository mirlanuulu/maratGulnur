import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { invite } from '@/config/invite';
import { formatEventDate } from '@/lib/invite';
import { dictionaries } from '@/locales';

/*
 * Картинка, которую WhatsApp, Telegram и Instagram показывают рядом со ссылкой:
 * лавандовое небо, облака по краям, имена пером. Собирается один раз при сборке.
 */

const locale = invite.languages.default;
const t = dictionaries[locale];
const [first, second] = invite.couple;

export const alt = t.meta.title(first.name[locale], second.name[locale]);
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpengraphImage() {
  // Те же шрифты, что на сайте, но в TTF: генератор картинок не читает woff2. Облака — PNG по той же причине.
  const [script, text, cloudA, cloudB] = await Promise.all([
    readFile(join(process.cwd(), 'assets', 'fonts', 'GreatVibes-Regular.ttf')),
    readFile(join(process.cwd(), 'assets', 'fonts', 'CormorantGaramond-Medium.ttf')),
    readFile(join(process.cwd(), 'assets', 'og', 'cloud-left.png')),
    readFile(join(process.cwd(), 'assets', 'og', 'cloud-right.png')),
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
          background: '#b2a3f4',
          color: ink,
          fontFamily: 'Text',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(cloudA)} width={560} height={311} alt="" style={{ position: 'absolute', left: -150, bottom: -40 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src(cloudB)} width={520} height={289} alt="" style={{ position: 'absolute', right: -140, top: -30 }} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: 22, letterSpacing: 6, textTransform: 'uppercase', color: '#4a4f8f' }}>
            {t.oblaka.invited.join(' ')}
          </div>
          <div style={{ fontFamily: 'Script', fontSize: 150, lineHeight: 1.1, marginTop: 14, color: '#3f3595' }}>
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

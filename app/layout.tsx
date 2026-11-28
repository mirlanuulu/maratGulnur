import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { invite } from '@/config/invite';
import { InviteProvider } from '@/components/providers/InviteProvider';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { oblakaFontVariables } from '@/designs/oblaka/fonts';
import { inviteMetadata } from '@/lib/metadata';
import '@/designs/oblaka/oblaka.css';

/*
 * Приглашение «Облака»: синий бумажный конверт открывается как двери,
 * за ним лавандовое небо с облаками, птицами и надписями пером.
 * Контент — заказ из /config/invite.ts.
 */

export const metadata: Metadata = inviteMetadata(invite);

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  // Пока конверт закрыт, панель браузера в цвет бумаги; после — в цвет неба.
  themeColor: '#1b2a63',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={invite.languages.default} className={oblakaFontVariables}>
      <body>
        <InviteProvider invite={invite}>
          <LocaleProvider>{children}</LocaleProvider>
        </InviteProvider>
      </body>
    </html>
  );
}

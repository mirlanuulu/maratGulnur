'use client';

import { useEffect, useRef, useState } from 'react';
import { IntroProvider, useIntro } from '@/components/providers/IntroProvider';
import { MusicProvider } from '@/components/providers/MusicProvider';
import { LanguageToggle, MusicToggle } from './Controls';
import { Envelope } from './Envelope';
import { Rsvp } from './Rsvp';
import { Countdown, DressCode, Finale, Footer, Hero, Invitation, Program, Venue } from './Sections';
import { useOblakaMotion } from './useOblakaMotion';

/**
 * «Облака»: синий конверт-двери → лавандовое небо. Пока гость листает, облака плывут
 * к центру, птицы пролетают мимо, надписи появляются «пером».
 */
function Invite() {
  const { phase } = useIntro();
  const root = useRef<HTMLElement>(null);
  // Без JavaScript конверт не открыть, поэтому inert ставится только после гидрации.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  useOblakaMotion(root, phase === 'opened');

  return (
    <>
      {/* Без JavaScript конверт не открыть: приглашение показывается сразу. */}
      <noscript>
        <style>{'[data-intro]{display:none}'}</style>
      </noscript>
      <Envelope />
      <LanguageToggle />
      <MusicToggle />
      <main ref={root} className="o-main" inert={hydrated && phase !== 'opened'}>
        <Hero />
        <Invitation />
        <Countdown />
        <Program />
        <DressCode />
        <Venue />
        <Rsvp />
        <Finale />
        <Footer />
      </main>
    </>
  );
}

export function OblakaInvite() {
  return (
    <MusicProvider>
      <IntroProvider>
        <Invite />
      </IntroProvider>
    </MusicProvider>
  );
}

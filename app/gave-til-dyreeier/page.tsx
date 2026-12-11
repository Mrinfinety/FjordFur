import type { Metadata } from 'next';
import GaveSide from './GaveSide';

export const metadata: Metadata = {
  title: 'Gave til hundeeier eller katteeier: personlig portrett',
  description: 'Gi bort et portrett av hunden eller katten deres. Last opp et bilde, se portrettet etter omtrent ett minutt og betal bare hvis det ble bra. Kan sendes rett til mottakeren.',
  alternates: { canonical: '/gave-til-dyreeier' },
  openGraph: {
    title: 'Gi bort et portrett av hunden eller katten deres',
    description: 'Alt du trenger er et bilde. Se portrettet før du betaler. Trykkes som plakat og kan sendes rett til mottakeren.',
    url: '/gave-til-dyreeier',
    siteName: 'FjordFur',
    locale: 'nb_NO',
    type: 'website',
  },
};

export default function Side() {
  return <GaveSide />;
}

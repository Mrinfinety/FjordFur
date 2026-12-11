import type { Metadata } from 'next';
import MinneSide from './MinneSide';

export const metadata: Metadata = {
  title: 'Minneportrett av hund eller katt',
  description: 'Et portrett til minne om hunden eller katten din, malt ut fra et bilde du allerede har. Du ser det før du bestemmer deg. Gratis å prøve, trykkes som plakat.',
  alternates: { canonical: '/minneportrett' },
  openGraph: {
    title: 'Et portrett til minne om en god venn',
    description: 'Malt ut fra et bilde du allerede har. Du ser portrettet før du bestemmer deg, og kan ta den tiden du trenger.',
    url: '/minneportrett',
    siteName: 'FjordFur',
    locale: 'nb_NO',
    type: 'website',
  },
};

export default function Side() {
  return <MinneSide />;
}

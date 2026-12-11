import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Om oss',
  description: 'FjordFur lager personlige portretter av hunder og katter. Du laster opp et bilde, ser portrettet før du betaler, og får det trykket som plakat.',
  alternates: { canonical: '/om-oss' },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }

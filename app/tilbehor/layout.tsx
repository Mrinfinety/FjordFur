import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Tilbehør til hund og katt',
  description: 'Praktisk tilbehør til hund og katt fra FjordFur. Gratis frakt over 499 kr.',
  alternates: { canonical: '/tilbehor' },
};
export default function Layout({ children }: { children: React.ReactNode }) { return <>{children}</>; }

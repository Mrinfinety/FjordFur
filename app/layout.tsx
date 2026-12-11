import type { Metadata } from "next";
import "./globals.css";
import CookieBanner from "@/app/components/CookieBanner";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://fjordfur.com'),
  other: {
    'trustpilot-one-time-domain-verification-id': '7f8f1900-eb82-4a08-bd77-e43c0bbb9e42',
  },
  title: {
    default: 'FjordFur — Personlig portrett av hunden eller katten din',
    template: '%s | FjordFur',
  },
  description: 'Last opp et bilde av hunden eller katten din og se portrettet på ett minutt. Trykkes som plakat og sendes hjem til deg. Gratis å prøve.',
  keywords: ['dyreportrett', 'hundeportrett', 'katteportrett', 'portrett av hund', 'personlig gave hundeeier', 'plakat kjæledyr'],
  openGraph: {
    title: 'FjordFur — Personlig dyreportrett som plakat',
    description: 'Last opp et bilde av hunden eller katten din og se portrettet på ett minutt. Trykkes som plakat og sendes hjem til deg. Gratis å prøve.',
    url: 'https://fjordfur.com',
    siteName: 'FjordFur',
    locale: 'nb_NO',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'FjordFur — Personlig dyreportrett som plakat',
    description: 'Last opp et bilde av hunden eller katten din og se portrettet på ett minutt. Trykkes som plakat og sendes hjem til deg. Gratis å prøve.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="no">
      <body>
        {children}
        <CookieBanner />
        <Analytics />
      </body>
    </html>
  );
}
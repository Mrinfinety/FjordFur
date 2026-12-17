import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://cf.cjdropshipping.com https://oss-cf.cjdropshipping.com; connect-src *;",
          },
          {
            // Hindrer at siden vises i en <iframe> på andre domener (klikk-kapring)
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            // Hindrer at nettleseren gjetter filtyper (MIME-sniffing)
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            // Begrenser hvor mye URL-info som sendes til andre nettsteder
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
      {
        // Statiske medie-/font-filer endres sjelden – la nettleser/CDN
        // cache dem en god stund (med stale-while-revalidate i bakgrunnen).
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico|woff|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        // Skjult visning (app/s). Innholdet ligger kryptert i skisse-data/ og
        // kan bare leses med nøkkelen i lenka. Holdes ute av søk, og får hente
        // to bilder og et kart som butikkens CSP ellers stopper.
        source: '/s/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
          {
            key: 'Referrer-Policy',
            value: 'no-referrer',
          },
          {
            key: 'Cache-Control',
            value: 'private, max-age=600',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://thumb.wikimedia.org https://wms.geonorge.no; media-src 'self'; connect-src 'self';",
          },
        ],
      },
    ];
  },
  // De krypterte filene leses fra disk av ruta i app/s og må følge med den.
  outputFileTracingIncludes: {
    '/s/\\[nokkel\\]/\\[\\.\\.\\.sti\\]': ['./skisse-data/**/*'],
    '/s/**': ['./skisse-data/**/*'],
  },
};

export default nextConfig;
import type { NextConfig } from "next";

// Rutene som behandler bilder med sharp. Biblioteket laster libvips fra en egen
// pakke ved kjøring, og den filen må følge med funksjonen ut til Vercel.
const SHARP_FILER = ['./node_modules/@img/sharp-libvips-linux-x64/**/*', './node_modules/@img/sharp-linux-x64/**/*'];

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    '/api/portrett/lag': SHARP_FILER,
    '/api/webhook': SHARP_FILER,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://cf.cjdropshipping.com https://oss-cf.cjdropshipping.com; connect-src *;",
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
    ];
  },
};

export default nextConfig;
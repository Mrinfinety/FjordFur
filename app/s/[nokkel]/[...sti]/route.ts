// Skjult visning. Filene ligger kryptert (AES-256-GCM) i skisse-data/, og
// nøkkelen står bare i lenka. Uten lenka kan ingen lese innholdet, heller ikke
// fra koden her. Feil nøkkel eller ukjent fil gir 404.
//
// Fjernes ved å slette denne mappa, skisse-data/ og de to innslagene i
// next.config.ts.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const TYPER: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  gif: 'image/gif',
  ico: 'image/x-icon',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff2: 'font/woff2',
};

const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://thumb.wikimedia.org https://wms.geonorge.no; media-src 'self'; connect-src 'self';";

// Film hentes i biter. Hver bit holdes godt under grensa for hvor stort et svar kan være.
const BIT = 1024 * 1024;

const sha = (tekst: string) =>
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(tekst));

const hex = (b: ArrayBuffer) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');

const finnesIkke = () =>
  new Response('Not found', {
    status: 404,
    headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' },
  });

export async function GET(
  req: Request,
  { params }: { params: Promise<{ nokkel: string; sti: string[] }> }
) {
  const { nokkel, sti } = await params;

  if (!/^[A-Za-z0-9_-]{24,80}$/.test(nokkel)) return finnesIkke();
  if (
    !Array.isArray(sti) ||
    sti.length > 6 ||
    sti.some((del) => !/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(del))
  ) {
    return finnesIkke();
  }

  const filsti = sti.join('/');
  const id = hex(await sha('f:' + nokkel + ':' + filsti)).slice(0, 40);

  const pakke = await readFile(path.join(process.cwd(), 'skisse-data', id + '.bin')).catch(
    () => null
  );
  if (!pakke || pakke.length < 29) return finnesIkke();

  // Pakka er: 12 byte startverdi, så innholdet, så 16 byte kontrollmerke.
  const raa = new Uint8Array(pakke);
  let klar: ArrayBuffer;
  try {
    const aes = await crypto.subtle.importKey('raw', await sha('k:' + nokkel), 'AES-GCM', false, [
      'decrypt',
    ]);
    klar = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raa.slice(0, 12) }, aes, raa.slice(12));
  } catch {
    return finnesIkke();
  }

  const endelse = filsti.includes('.') ? filsti.slice(filsti.lastIndexOf('.') + 1).toLowerCase() : '';
  const hode: Record<string, string> = {
    'Content-Type': TYPER[endelse] ?? 'application/octet-stream',
    'Cache-Control': 'private, max-age=600',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': CSP,
    'Accept-Ranges': 'bytes',
  };

  const total = klar.byteLength;
  const treff = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') ?? '');
  if (treff && (treff[1] || treff[2])) {
    let fra: number;
    let til: number;
    if (treff[1]) {
      fra = parseInt(treff[1], 10);
      til = treff[2] ? parseInt(treff[2], 10) : total - 1;
    } else {
      fra = Math.max(0, total - parseInt(treff[2], 10));
      til = total - 1;
    }
    if (fra >= total || til < fra) {
      return new Response(null, {
        status: 416,
        headers: { ...hode, 'Content-Range': `bytes */${total}` },
      });
    }
    til = Math.min(til, total - 1, fra + BIT - 1);
    return new Response(klar.slice(fra, til + 1), {
      status: 206,
      headers: {
        ...hode,
        'Content-Range': `bytes ${fra}-${til}/${total}`,
        'Content-Length': String(til - fra + 1),
      },
    });
  }

  return new Response(klar, { headers: { ...hode, 'Content-Length': String(total) } });
}

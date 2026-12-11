// Kall mot Vercel AI Gateway: sjekk av kundens bilde og selve portrettgenereringen.
// Autentisering: AI_GATEWAY_API_KEY hvis satt, ellers OIDC-tokenet Vercel legger
// på hver forespørsel i drift.

import sharp from 'sharp';
import type { Stil } from './portrett';

const GATEWAY = 'https://ai-gateway.vercel.sh/v1';

const BILDEMODELL = process.env.PORTRETT_MODELL || 'openai/gpt-image-2';
const SJEKKMODELL = process.env.PORTRETT_SJEKKMODELL || 'anthropic/claude-haiku-5.5';

/** Bildemodellen svarte med en feil. `status` skiller kontofeil fra forbigående feil. */
export class GatewayFeil extends Error {
  constructor(public status: number, public svar: string) {
    super(`Bildemodellen svarte ${status}: ${svar}`);
  }

  /** Feil som ikke går over av seg selv: ugyldig nøkkel, manglende kort eller tom kreditt. */
  get gjelderKontoen() {
    return this.status === 401 || this.status === 402 || this.status === 403;
  }
}

export function gatewayNokkel(req: Request): string | null {
  return process.env.AI_GATEWAY_API_KEY
    || req.headers.get('x-vercel-oidc-token')
    || process.env.VERCEL_OIDC_TOKEN
    || null;
}

/** Uten nøkkel utenfor drift lager vi et enkelt filter-bilde, så flyten kan testes. */
export function erTestmodus(nokkel: string | null) {
  return !nokkel && process.env.NODE_ENV !== 'production';
}

export interface BildeSjekk {
  ok: boolean;
  /** Kort begrunnelse til kunden når bildet avvises. */
  grunn?: 'ingen_dyr' | 'menneske' | 'uklart';
}

/** Ser etter at bildet faktisk viser et tydelig kjæledyr, før vi bruker penger på et portrett. */
export async function sjekkBilde(jpeg: Buffer, nokkel: string): Promise<BildeSjekk> {
  const res = await fetch(`${GATEWAY}/chat/completions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${nokkel}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: SJEKKMODELL,
      max_tokens: 60,
      messages: [{
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${jpeg.toString('base64')}` } },
          {
            type: 'text',
            text:
              'You screen photos for a pet portrait shop. Answer with exactly one word:\n' +
              'OK – a pet or other animal is clearly visible and is the main subject, and no human face is prominent.\n' +
              'HUMAN – a human face is prominent in the photo.\n' +
              'BLURRY – there is an animal but it is too small, dark, blurry or cropped to paint a good portrait.\n' +
              'NONE – no animal is visible.',
          },
        ],
      }],
    }),
  });
  // Sjekken er en sikring, ikke en port: feiler tjenesten, slipper vi bildet gjennom.
  if (!res.ok) return { ok: true };
  const data = await res.json();
  const svar = String(data.choices?.[0]?.message?.content || '').toUpperCase();
  if (svar.includes('HUMAN')) return { ok: false, grunn: 'menneske' };
  if (svar.includes('BLURRY')) return { ok: false, grunn: 'uklart' };
  if (svar.includes('NONE')) return { ok: false, grunn: 'ingen_dyr' };
  return { ok: true };
}

export async function lagPortrett(jpeg: Buffer, stil: Stil, nokkel: string | null): Promise<Buffer> {
  if (!nokkel) {
    if (process.env.NODE_ENV === 'production') throw new Error('AI Gateway er ikke satt opp.');
    return testPortrett(jpeg, stil);
  }

  const kropp: Record<string, unknown> = {
    model: BILDEMODELL,
    prompt: stil.prompt,
    images: [{ image_url: `data:image/jpeg;base64,${jpeg.toString('base64')}` }],
  };
  if (BILDEMODELL.startsWith('openai/')) {
    // 3:4 som plakatene, og stort nok til at 30 × 40 cm trykkes uten oppskalering av betydning.
    kropp.size = process.env.PORTRETT_STORRELSE || '1536x2048';
    kropp.quality = process.env.PORTRETT_KVALITET || 'medium';
  }

  const res = await fetch(`${GATEWAY}/images/edits`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${nokkel}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(kropp),
  });
  if (!res.ok) {
    const tekst = await res.text().catch(() => '');
    throw new GatewayFeil(res.status, tekst.slice(0, 300));
  }
  const data = await res.json();
  const bilde = data.data?.[0];
  if (bilde?.b64_json) return Buffer.from(bilde.b64_json, 'base64');
  if (bilde?.url) {
    const hentet = await fetch(bilde.url);
    return Buffer.from(await hentet.arrayBuffer());
  }
  throw new Error('Bildemodellen returnerte ikke noe bilde.');
}

/** Kun lokal testing: et tydelig «behandlet» bilde uten å kalle noen modell. */
async function testPortrett(jpeg: Buffer, stil: Stil): Promise<Buffer> {
  let b = sharp(jpeg).resize(1536, 2048, { fit: 'cover' });
  if (stil.id === 'strek') b = b.greyscale().normalise().threshold(120);
  else if (stil.id === 'akvarell') b = b.blur(3).modulate({ brightness: 1.15, saturation: 0.8 });
  else if (stil.id === 'pop') b = b.modulate({ saturation: 2.2 }).median(9);
  else b = b.median(7).modulate({ brightness: 0.9, saturation: 1.2 });
  return b.jpeg({ quality: 90 }).toBuffer();
}

/** Nedskalert kopi med vannmerke – det eneste kunden ser før kjøp. */
export async function lagForhandsvisning(portrett: Buffer): Promise<Buffer> {
  const bredde = 720;
  const hoyde = 960;
  const merke = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${bredde}" height="${hoyde}">
      <defs><pattern id="m" width="260" height="170" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
        <text x="0" y="60" font-family="Georgia, serif" font-size="26" fill="#ffffff" fill-opacity="0.34">FjordFur</text>
        <text x="130" y="145" font-family="Georgia, serif" font-size="26" fill="#000000" fill-opacity="0.16">FjordFur</text>
      </pattern></defs>
      <rect width="100%" height="100%" fill="url(#m)"/>
    </svg>`
  );
  return sharp(portrett)
    .resize(bredde, hoyde, { fit: 'cover' })
    .composite([{ input: merke }])
    .jpeg({ quality: 80 })
    .toBuffer();
}

/** Trykkfil i riktig format: beskjæres til plakatens sideforhold og skaleres opp. */
export async function lagTrykkfil(portrett: Buffer, breddeMm: number, hoydeMm: number): Promise<Buffer> {
  // 200 punkter per tomme, men aldri mer enn 4x opp fra kilden.
  const dpi = 200;
  const bredde = Math.min(Math.round((breddeMm / 25.4) * dpi), 4096);
  const hoyde = Math.round(bredde * (hoydeMm / breddeMm));
  return sharp(portrett)
    .resize(bredde, hoyde, { fit: 'cover', kernel: 'lanczos3' })
    .sharpen({ sigma: 0.6 })
    .jpeg({ quality: 93, chromaSubsampling: '4:4:4' })
    .toBuffer();
}

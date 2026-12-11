import sharp from 'sharp';
import { randomBytes } from 'node:crypto';
import { hentStil, type PortrettPost } from '../../../../lib/portrett';
import { gatewayNokkel, erTestmodus, sjekkBilde, lagPortrett, lagForhandsvisning, GatewayFeil } from '../../../../lib/ai';
import { varsleEier } from '../../../../lib/varsel';
import { lagreFil } from '../../../../lib/lager';
import { kvLagre, kvTell, kvLeggTil } from '../../../../lib/kv';
import { tell } from '../../../../lib/tall';

export const maxDuration = 180;

// Grenser som holder kostnaden under kontroll.
const PER_BESOKENDE_PER_DOGN = Number(process.env.PORTRETT_TAK_PER_BESOKENDE || 6);
const TOTALT_PER_DOGN = Number(process.env.PORTRETT_TAK_PER_DOGN || 150);
const DOGN = 24 * 3600;
const LAGRINGSTID = 30 * DOGN;

function feil(kode: string, status: number) {
  return Response.json({ feil: kode }, { status });
}

export async function POST(req: Request) {
  let skjema: FormData;
  try { skjema = await req.formData(); } catch { return feil('ugyldig', 400); }

  const fil = skjema.get('bilde');
  const stil = hentStil(String(skjema.get('stil') || ''));
  if (!(fil instanceof File) || !stil) return feil('ugyldig', 400);
  if (fil.size > 4_000_000) return feil('for_stort', 413);

  // Les og normaliser bildet. Alt som ikke er et bilde stopper her.
  let jpeg: Buffer;
  try {
    jpeg = await sharp(Buffer.from(await fil.arrayBuffer()))
      .rotate()
      .resize(1536, 1536, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 88 })
      .toBuffer();
  } catch {
    return feil('ikke_bilde', 400);
  }

  const ip = (req.headers.get('x-forwarded-for') || 'ukjent').split(',')[0].trim();
  const dag = new Date().toISOString().slice(0, 10);
  const takBesokende = `tak:ip:${dag}:${ip}`;
  const takAlle = `tak:alle:${dag}`;
  let overBesokende: boolean;
  let overAlle: boolean;
  try {
    overBesokende = await kvTell(takBesokende, DOGN) > PER_BESOKENDE_PER_DOGN;
    overAlle = await kvTell(takAlle, DOGN) > TOTALT_PER_DOGN;
  } catch (err) {
    // Uten databasen kan portrettet verken telles eller kjøpes, så vi stopper før det koster noe.
    console.error('Databasen svarer ikke:', err);
    await varsleEier(
      'database',
      'Butikken får ikke kontakt med databasen',
      'Databasen (Upstash/KV) svarer ikke. Kundene får beskjed om å prøve senere, og ingen kan lage eller kjøpe portretter før dette er rettet.\n\n' +
      `Feilen: ${String((err as { cause?: unknown })?.cause || err).slice(0, 300)}\n\n` +
      'Sjekk at databasen finnes og er koblet til prosjektet under Storage i Vercel.',
    );
    return feil('ikke_satt_opp', 503);
  }
  if (overBesokende) return feil('tak_besokende', 429);
  if (overAlle) return feil('tak_totalt', 429);

  const nokkel = gatewayNokkel(req);
  if (!nokkel && !erTestmodus(nokkel)) return feil('ikke_satt_opp', 503);

  try {
    if (nokkel) {
      const sjekk = await sjekkBilde(jpeg, nokkel);
      if (!sjekk.ok) {
        await tell('bilde_avvist');
        return feil(sjekk.grunn || 'ingen_dyr', 422);
      }
    }

    const portrett = await lagPortrett(jpeg, stil, nokkel);
    const forhandsvisning = await lagForhandsvisning(portrett);

    const id = randomBytes(9).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, 'x');
    const origin = new URL(req.url).origin;
    const [originalUrl, visningUrl] = await Promise.all([
      lagreFil(`${id}-original.jpg`, await sharp(portrett).jpeg({ quality: 95 }).toBuffer(), 'image/jpeg', origin),
      lagreFil(`${id}-visning.jpg`, forhandsvisning, 'image/jpeg', origin),
    ]);

    const post: PortrettPost = {
      id,
      stil: stil.id,
      forhandsvisning: visningUrl,
      original: originalUrl,
      opprettet: Date.now(),
    };
    await kvLagre(`portrett:${id}`, post, LAGRINGSTID);
    await tell('portrett_laget');

    return Response.json({ id, forhandsvisning: visningUrl, stil: stil.id });
  } catch (err) {
    console.error('Portrett feilet:', err);
    await tell('portrett_feilet');
    // Feilen var vår, ikke kundens: forsøket skal ikke telle mot dagens grense.
    await Promise.all([kvLeggTil(takBesokende, -1, DOGN), kvLeggTil(takAlle, -1, DOGN)]).catch(() => {});
    if (err instanceof GatewayFeil && err.gjelderKontoen) {
      await varsleEier(
        'ai-konto',
        'Butikken kan ikke lage portretter',
        `AI-tjenesten avviser forespørslene fra butikken (feil ${err.status}). Kundene får beskjed om at portrettet ikke kunne lages, og ingen kan handle før dette er rettet.\n\n` +
        `Svaret fra tjenesten: ${err.svar}\n\n` +
        'Sjekk betalingskort og kreditt under AI Gateway i Vercel.',
      );
    }
    return feil('generering_feilet', 502);
  }
}

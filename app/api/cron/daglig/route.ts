import { list, del } from '@vercel/blob';
import { hentTall } from '../../../../lib/tall';
import { harBlob } from '../../../../lib/lager';
import { provTrykkKo } from '../../../../lib/trykk';
import { varsleEier } from '../../../../lib/varsel';

// Daglig jobb:
// 1. Sletter portretter og trykkfiler 30 dager etter at de ble laget (lovet i personvernerklæringen).
// 2. Sender ukerapport hver mandag til adressen i miljøvariabelen EIER_EPOST.
// 3. Prøver på nytt å sende betalte ordre som trykkeriet ikke tok imot første gang.
const MAKS_ALDER_MS = 30 * 24 * 3600 * 1000;

export const maxDuration = 60;

async function ryddBilder(): Promise<number> {
  if (!harBlob()) return 0;
  const grense = Date.now() - MAKS_ALDER_MS;
  let slettet = 0;
  let cursor: string | undefined;
  do {
    const side = await list({ prefix: 'portrett/', cursor, limit: 500 });
    const gamle = side.blobs.filter(b => new Date(b.uploadedAt).getTime() < grense).map(b => b.url);
    if (gamle.length) { await del(gamle); slettet += gamle.length; }
    cursor = side.hasMore ? side.cursor : undefined;
  } while (cursor);
  return slettet;
}

function prosent(del: number, av: number) {
  return av > 0 ? `${((del / av) * 100).toFixed(1).replace('.', ',')} %` : '–';
}

function endring(naa: number, forrige: number) {
  if (forrige === 0) return naa === 0 ? '' : ' (ny)';
  const p = Math.round(((naa - forrige) / forrige) * 100);
  return ` (${p >= 0 ? '+' : ''}${p} %)`;
}

async function sendUkerapport(mottaker: string) {
  const [uke, forrige] = await Promise.all([hentTall(7), hentTall(7, 7)]);
  // Alle inngangene til portrettmaleren regnes med når vi ser på hvor mange som går videre.
  const besokAlle = uke.besok + uke.besok_gave + uke.besok_minne;
  const rad = (navn: string, verdi: string) =>
    `<tr><td style="padding:7px 0;border-bottom:1px solid #eee;color:#444">${navn}</td><td style="padding:7px 0;border-bottom:1px solid #eee;text-align:right;font-weight:600">${verdi}</td></tr>`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#1a1a18">
      <h1 style="font-family:Georgia,serif;font-size:22px">FjordFur – uka som gikk</h1>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${rad('Omsetning', `${uke.omsetning_kr} kr${endring(uke.omsetning_kr, forrige.omsetning_kr)}`)}
        ${rad('Ordre', `${uke.kjop}${endring(uke.kjop, forrige.kjop)}`)}
        ${rad('Besøk på forsiden', `${uke.besok}${endring(uke.besok, forrige.besok)}`)}
        ${rad('Besøk på gavesiden', `${uke.besok_gave}${endring(uke.besok_gave, forrige.besok_gave)}`)}
        ${rad('Besøk på minnesiden', `${uke.besok_minne}${endring(uke.besok_minne, forrige.besok_minne)}`)}
        ${rad('Valgte et bilde', `${uke.bilde_valgt} · ${prosent(uke.bilde_valgt, besokAlle)} av besøkene`)}
        ${rad('Portretter laget', `${uke.portrett_laget}`)}
        ${rad('Lagt i handlekurven', `${uke.lagt_i_kurv} · ${prosent(uke.lagt_i_kurv, uke.portrett_laget)} av portrettene`)}
        ${rad('Gikk til betaling', `${uke.kasse_startet}`)}
        ${rad('Kjøp per besøk', prosent(uke.kjop, besokAlle))}
        ${rad('Portretter per kjøp', uke.kjop > 0 ? (uke.portrett_laget / uke.kjop).toFixed(1).replace('.', ',') : '–')}
        ${rad('Bilder avvist i sjekken', `${uke.bilde_avvist}`)}
        ${rad('Portretter som feilet', `${uke.portrett_feilet}`)}
        ${rad('Sendte portrettet til seg selv', `${uke.lenke_sendt}`)}
      </table>
      <p style="font-size:12px;color:#888;margin-top:18px">Tallene gjelder de siste sju hele døgnene. Prosenten i parentes er endring fra uka før. «Portretter per kjøp» viser hvor mange gratis forhåndsvisninger hvert salg koster.</p>
    </div>`;

  const svar = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'FjordFur <ordre@fjordfur.com>',
      to: mottaker,
      subject: `FjordFur uke: ${uke.kjop} ordre, ${uke.omsetning_kr} kr`,
      html,
    }),
  });  if (!svar.ok) throw new Error(`E-posttjenesten svarte ${svar.status}`);
}

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Ikke tillatt', { status: 401 });
  }

  const resultat: Record<string, unknown> = {};
  try { resultat.slettet = await ryddBilder(); } catch (err) { console.error('Rydding feilet:', err); resultat.ryddFeil = String(err); }

  try {
    const ko = await provTrykkKo();
    resultat.trykkSendt = ko.sendt;
    resultat.trykkVenter = ko.venter.map(v => v.ordreNr);
    if (ko.venter.length) {
      await varsleEier('trykk-venter', `${ko.venter.length} betalt${ko.venter.length === 1 ? '' : 'e'} ordre venter på trykk`,
        'Disse ordrene er betalt, men trykkeriet har ikke tatt imot dem. Butikken prøver igjen i morgen.\n\n' +
        ko.venter.map(v => `${v.ordreNr}: ${v.feil}`).join('\n\n'));
    }
  } catch (err) { console.error('Trykkøen feilet:', err); resultat.trykkFeil = String(err); }

  if (new Date().getUTCDay() === 1) {
    const mottaker = process.env.EIER_EPOST;
    if (!mottaker) {
      resultat.ukerapport = 'ikke sendt: EIER_EPOST er ikke satt';
    } else {
      try { await sendUkerapport(mottaker); resultat.ukerapport = 'sendt'; } catch (err) { console.error('Ukerapport feilet:', err); resultat.rapportFeil = String(err); }
    }
  }

  return Response.json(resultat);
}

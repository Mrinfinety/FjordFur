// Butikkens egne tall: hvor mange som kommer, lager portrett, legger i kurven og kjøper.
// Bare tellere per dag – ingen informasjon om hvem den besøkende er, og ingen cookies.

import { kvLeggTil, kvTall } from './kv';

export const HENDELSER = [
  'besok',           // forsiden ble åpnet
  'besok_gave',      // gavesiden ble åpnet
  'besok_minne',     // minnesiden ble åpnet
  'bilde_valgt',     // et bilde ble valgt
  'portrett_laget',  // et portrett ble ferdig
  'bilde_avvist',    // bildesjekken stoppet bildet
  'portrett_feilet', // genereringen feilet
  'lagt_i_kurv',     // et portrett ble lagt i handlekurven
  'lenke_sendt',     // kunden sendte portrettet til seg selv på e-post
  'kasse_startet',   // kunden gikk til betaling
  'kjop',            // betalt ordre
  'omsetning_kr',    // sum betalt, i hele kroner

  // Hva som velges når et portrett legges i handlekurven (meldes av nettleseren).
  'vare_ramme_50x70',
  'vare_lerret_50x70',
  'vare_ramme_30x40',
  'vare_lerret_30x40',
  'tillegg_digital', // digital fil krysset av
  'tillegg_ekstra',  // ett lerret til krysset av
  'tekst_brukt',     // navn skrevet på innrammet portrett

  // Samme tall per inngang, så testen kan leses for forsiden, gavesiden og minnesiden hver for seg.
  'kurv_forside',
  'kurv_gave',
  'kurv_minne',
  'kjop_forside',    // betalt ordre der portrettet ble lagt i kurven fra forsiden
  'kjop_gave',
  'kjop_minne',
] as const;

export type Hendelse = (typeof HENDELSER)[number];

/** Hendelser nettleseren selv får melde inn. Resten telles på serveren. */
export const FRA_NETTLESER: Hendelse[] = [
  'besok', 'besok_gave', 'besok_minne', 'bilde_valgt', 'lagt_i_kurv',
  'vare_ramme_50x70', 'vare_lerret_50x70', 'vare_ramme_30x40', 'vare_lerret_30x40',
  'tillegg_digital', 'tillegg_ekstra', 'tekst_brukt',
  'kurv_forside', 'kurv_gave', 'kurv_minne',
];

/** Inngangene testen leses per: forsiden, gavesiden og minnesiden. */
export type Inngang = 'forside' | 'gave' | 'minne';

const LAGRES = 400 * 24 * 3600;

function dagNokkel(dato: Date) {
  return dato.toISOString().slice(0, 10);
}

/** Tellingen skal aldri velte det den teller, derfor svelges feil her. */
export async function tell(hendelse: Hendelse, antall = 1): Promise<void> {
  try {
    await kvLeggTil(`tall:${dagNokkel(new Date())}:${hendelse}`, antall, LAGRES);
  } catch (err) {
    console.error('Telling feilet:', err);
  }
}

/** Summerer hver hendelse over `dager` hele døgn bakover (i dag ikke medregnet). */
export async function hentTall(dager: number, forskyvning = 0): Promise<Record<Hendelse, number>> {
  const sum = Object.fromEntries(HENDELSER.map(h => [h, 0])) as Record<Hendelse, number>;
  const naa = Date.now();
  for (let d = 1 + forskyvning; d <= dager + forskyvning; d++) {
    const dag = dagNokkel(new Date(naa - d * 24 * 3600 * 1000));
    const verdier = await Promise.all(HENDELSER.map(h => kvTall(`tall:${dag}:${h}`)));
    HENDELSER.forEach((h, i) => { sum[h] += verdier[i]; });
  }
  return sum;
}

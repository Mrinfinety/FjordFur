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
] as const;

export type Hendelse = (typeof HENDELSER)[number];

/** Hendelser nettleseren selv får melde inn. Resten telles på serveren. */
export const FRA_NETTLESER: Hendelse[] = ['besok', 'besok_gave', 'besok_minne', 'bilde_valgt', 'lagt_i_kurv'];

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

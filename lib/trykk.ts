// Trykkordre: sending til trykkeriet, og køen av ordre som ikke gikk gjennom første gang.
// En ordre som er betalt skal ikke bli liggende fordi trykkeriet var nede et øyeblikk,
// eller fordi trykkeriet ikke var koblet til ennå. Den daglige jobben prøver køen på nytt.

import { kvHent, kvLagre, kvSlett, kvNokler } from './kv';
import { bestillTrykk, harGelato, type TrykkLinje, type Mottaker } from './gelato';

export interface TrykkOrdre {
  ordreNr: string;
  /** Stripe-økten ordren kom fra. Brukes til å merke steget som fullført. */
  sessionId: string;
  linjer: TrykkLinje[];
  mottaker: Mottaker | null;
}

const LAGRES = 90 * 24 * 3600;
const KO = 'trykk-venter:';

export async function lagreTrykkOrdre(ordre: TrykkOrdre): Promise<void> {
  await kvLagre(`trykk:${ordre.ordreNr}`, ordre, LAGRES);
}

/** Sender ordren til trykkeriet. Kaster feil med en forklaring eieren kan lese. */
export async function sendTilTrykk(ordre: TrykkOrdre): Promise<string> {
  if (!harGelato()) throw new Error('Trykkeriet (Gelato) er ikke koblet til.');
  if (!ordre.mottaker || !ordre.mottaker.adresse1) throw new Error('Ordren mangler leveringsadresse.');
  const svar = await bestillTrykk(ordre.ordreNr, ordre.linjer, ordre.mottaker);
  return svar.id;
}

export async function leggITrykkKo(ordreNr: string, feil: string): Promise<void> {
  await kvLagre(`${KO}${ordreNr}`, { feil: feil.slice(0, 300), siden: Date.now() }, LAGRES);
}

/** Det eieren trenger for å bestille trykket for hånd: filene og hvor de skal. */
export function trykkOppskrift(ordre: TrykkOrdre): string {
  const m = ordre.mottaker;
  const filer = ordre.linjer.map(l => `${l.antall} stk ${l.produktUid}: ${l.filUrl}`).join('\n');
  const adresse = m
    ? [m.navn, m.adresse1, m.adresse2, `${m.postnummer} ${m.poststed}`, m.land].filter(Boolean).join(', ')
    : 'mangler';
  return `Trykkfiler:\n${filer}\n\nLeveres til: ${adresse}`;
}

export interface KoResultat {
  sendt: string[];
  venter: { ordreNr: string; feil: string }[];
}

/** Prøver alle ventende ordre én gang til. Kalles av den daglige jobben. */
export async function provTrykkKo(): Promise<KoResultat> {
  const resultat: KoResultat = { sendt: [], venter: [] };
  for (const nokkel of await kvNokler(KO)) {
    const ordreNr = nokkel.slice(KO.length);
    const ordre = await kvHent<TrykkOrdre>(`trykk:${ordreNr}`);
    if (!ordre) {
      // Ordren er eldre enn lagringstiden. Da er det ingenting igjen å sende.
      await kvSlett(nokkel);
      continue;
    }
    try {
      await sendTilTrykk(ordre);
      await kvSlett(nokkel);
      await kvLagre(`steg:${ordre.sessionId}:trykk`, true, 30 * 24 * 3600);
      resultat.sendt.push(ordreNr);
    } catch (err) {
      resultat.venter.push({ ordreNr, feil: String(err).slice(0, 300) });
    }
  }
  return resultat;
}

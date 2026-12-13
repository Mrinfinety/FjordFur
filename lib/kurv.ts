// Handlekurven slik den ligger i nettleseren (localStorage). Bare til visning:
// kassen regner alle priser på nytt fra lib/portrett.ts og stoler aldri på tallene her.

import type { VareId, RammeFarge, TekstLinje } from './portrett';

export const KURV_NOKKEL = 'fjordfur-cart';
/** Navnet den besøkende har skrevet under rammen. Følger med fra forsiden til bestillingen. */
export const NAVN_NOKKEL = 'fjordfur-navn';

export interface KurvLinje {
  /** Unik per linje i kurven (tidsstempel). */
  id: number;
  /** Visningsnavn, f.eks. «Innrammet portrett, 30 × 40 cm, lys ramme». */
  name: string;
  nameEn?: string;
  /** Pris per stykk slik den ble vist, tillegg medregnet. Kassen regner selv. */
  price: number;
  quantity: number;
  /** Forhåndsvisningen av portrettet (vannmerket). */
  bilde?: string;

  // Portrettlinjer. Linjer uten portrettId er tilbehør fra den gamle butikken.
  portrettId?: string;
  vare?: VareId;
  rammefarge?: RammeFarge;
  tekst?: TekstLinje | null;
  digitalFil?: boolean;
  ekstraLerret?: boolean;
  /** Siden portrettet ble lagt i kurven fra: 'forside', 'gave' eller 'minne'. Bare til butikkens egne tall. */
  inngang?: 'forside' | 'gave' | 'minne';
}

export function lesKurv(): KurvLinje[] {
  try {
    const kurv = JSON.parse(localStorage.getItem(KURV_NOKKEL) || '[]');
    return Array.isArray(kurv) ? kurv : [];
  } catch {
    return [];
  }
}

export function skrivKurv(kurv: KurvLinje[]): void {
  try { localStorage.setItem(KURV_NOKKEL, JSON.stringify(kurv)); } catch {}
}

export function lesKurvAntall(): number {
  return lesKurv().reduce((sum, v) => sum + (v.quantity || 1), 0);
}

export function lesNavn(): TekstLinje {
  try {
    const t = JSON.parse(localStorage.getItem(NAVN_NOKKEL) || 'null');
    if (t && typeof t.navn === 'string') return { navn: t.navn, aar: typeof t.aar === 'string' ? t.aar : '' };
  } catch {}
  return { navn: '', aar: '' };
}

export function skrivNavn(t: TekstLinje): void {
  try { localStorage.setItem(NAVN_NOKKEL, JSON.stringify(t)); } catch {}
}

/**
 * Det nettleseren sender til /api/checkout for hver linje.
 * Portrett: { portrettId, vare, rammefarge, tekst, digitalFil, ekstraLerret, quantity, inngang }.
 * Tilbehør: { id, quantity } som før.
 */
export function tilKasse(kurv: KurvLinje[]) {
  return kurv.map(l => l.portrettId
    ? {
        portrettId: l.portrettId, vare: l.vare, rammefarge: l.rammefarge, tekst: l.tekst ?? null,
        digitalFil: !!l.digitalFil, ekstraLerret: !!l.ekstraLerret, quantity: l.quantity || 1,
        inngang: l.inngang || 'forside',
      }
    : { id: l.id, name: l.name, quantity: l.quantity || 1 });
}

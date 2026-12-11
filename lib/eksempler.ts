// Eksempelportrettene som vises på nettsiden.
// Alle er laget med de samme stilinstruksene som kundenes portretter (STILER i lib/portrett.ts),
// fra eksempelbilder vi selv har laget for formålet (ikke kundebilder).

import type { StilId } from './portrett';

export interface Eksempel {
  /** Filnavn uten endelse i /public/eksempler. */
  fil: string;
  stil: StilId;
  dyr: { no: string; en: string };
}

const golden = { no: 'golden retriever', en: 'golden retriever' };
const skogkatt = { no: 'norsk skogkatt', en: 'Norwegian forest cat' };
const dachs = { no: 'dachshund', en: 'dachshund' };
const collie = { no: 'border collie', en: 'border collie' };

/** Rekkefølgen i rammen på forsiden og gavesiden. */
export const VEGG_EKSEMPLER: Eksempel[] = [
  { fil: 'golden-olje', stil: 'olje', dyr: golden },
  { fil: 'skogkatt-akvarell', stil: 'akvarell', dyr: skogkatt },
  { fil: 'dachs-pop', stil: 'pop', dyr: dachs },
  { fil: 'collie-strek', stil: 'strek', dyr: collie },
];

/** Roligere utvalg til minnesiden. */
export const MINNE_EKSEMPLER: Eksempel[] = [
  { fil: 'collie-akvarell', stil: 'akvarell', dyr: collie },
  { fil: 'skogkatt-akvarell', stil: 'akvarell', dyr: skogkatt },
  { fil: 'golden-olje', stil: 'olje', dyr: golden },
  { fil: 'collie-strek', stil: 'strek', dyr: collie },
];

/** Samme hund i alle fire stiler: brukes i stilvelgeren og i stiloversikten. */
export const STIL_EKSEMPLER: Record<StilId, Eksempel> = {
  olje: { fil: 'golden-olje', stil: 'olje', dyr: golden },
  akvarell: { fil: 'golden-akvarell', stil: 'akvarell', dyr: golden },
  strek: { fil: 'golden-strek', stil: 'strek', dyr: golden },
  pop: { fil: 'golden-pop', stil: 'pop', dyr: golden },
};

/** Stort bilde (840 px bredt) og lite bilde (132 px bredt) for hvert eksempel. */
export const eksempelBilde = (e: Eksempel) => `/eksempler/${e.fil}.webp`;
export const eksempelLite = (e: Eksempel) => `/eksempler/${e.fil}-s.webp`;

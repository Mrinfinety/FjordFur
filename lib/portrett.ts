// Portrettproduktet: stiler, varer, tillegg og priser.
// Alt her er serverens fasit – kassen leser prisene herfra, aldri fra nettleseren.

export type StilId = 'olje' | 'akvarell' | 'strek' | 'pop';

export interface Stil {
  id: StilId;
  navn: string;
  navnEn: string;
  kort: string;
  kortEn: string;
  /** Instruksen bildemodellen får. Engelsk, fordi modellene følger det best. */
  prompt: string;
}

const FELLES =
  'Keep the animal instantly recognisable as the same individual: same breed, coat colours and markings, ' +
  'eye colour, ear shape and expression as in the photo. Show head and chest, centred, with generous space ' +
  'around the animal so the picture can be cropped for framing. Portrait orientation. No text, no letters, ' +
  'no signature, no watermark, no frame, no border. Do not add people, clothing, hats or accessories.';

// Navnene sier «stil», ikke «maleri»: portrettet lages av en bildemodell og selges som trykk.
export const STILER: Stil[] = [
  {
    id: 'olje',
    navn: 'Oljestil',
    navnEn: 'Oil style',
    kort: 'Mørk og klassisk, med synlige penselstrøk',
    kortEn: 'Dark and classic, with visible brushwork',
    prompt:
      'Repaint this pet photo as a classical oil portrait on canvas, in the manner of an old master: ' +
      'rich visible brushstrokes, soft directional light from the left, deep muted background in dark ' +
      'green-brown tones. ' + FELLES,
  },
  {
    id: 'akvarell',
    navn: 'Akvarellstil',
    navnEn: 'Watercolour style',
    kort: 'Lys og myk, på hvit bakgrunn',
    kortEn: 'Light and soft, on a white background',
    prompt:
      'Repaint this pet photo as a loose, luminous watercolour on white cold-press paper: soft wet-on-wet ' +
      'washes, a few crisp details around the eyes and nose, colour bleeding gently into a clean white ' +
      'background with a few light splashes. ' + FELLES,
  },
  {
    id: 'strek',
    navn: 'Strektegning',
    navnEn: 'Line drawing',
    kort: 'Den enkleste: svart strek på kremhvit bakgrunn',
    kortEn: 'The simplest: black line on an off-white background',
    prompt:
      'Redraw this pet photo as an elegant minimal ink line drawing: confident black contour lines of ' +
      'varying weight, very little shading, on a plain warm off-white background. ' + FELLES,
  },
  {
    id: 'pop',
    navn: 'Fargesterk',
    navnEn: 'Bold colour',
    kort: 'Flat og moderne, med sterke farger',
    kortEn: 'Flat and modern, with strong colours',
    prompt:
      'Redraw this pet photo as a modern graphic poster illustration: flat shapes, bold confident colours, ' +
      'clean edges, a single solid background colour that complements the animal\'s coat. ' + FELLES,
  },
];

export function hentStil(id: string): Stil | undefined {
  return STILER.find(s => s.id === id);
}

// ---------------------------------------------------------------------------
// Brytere eieren kan slå om uten å røre resten av koden.
// ---------------------------------------------------------------------------

/**
 * Er butikken mva-registrert? Styrer bare teksten ved prisene:
 * false → «Totalpris. Ingen tillegg i kassen.», true → «inkl. mva.».
 * Slås på den dagen registreringen er gjort (pliktig etter 50 000 kr omsatt på 12 måneder).
 */
export const MVA_REGISTRERT = false;

/**
 * Leveringstid. null = butikken oppgir ikke antall dager, fordi tiden til Norge ikke er målt.
 * Når den er målt, settes én setning her, og den vises på skilt, i handlekurven og på gavesiden.
 */
export const LEVERING_TEKST: { no: string; en: string } | null = null;

/** Land vi leverer til. Bare Norge i testperioden: frakt og mva til andre land er ikke kontrollert. */
export const LEVERINGSLAND = ['NO'] as const;

/**
 * Hvordan trykkfilen forstørres til full størrelse.
 * 'lanczos' = vanlig forstørring (i dag). 'modell' er reservert for en oppskaleringsmodell
 * og er ikke bygget; den legges bare til hvis en prøve på 50 × 70 cm ser uskarp ut.
 */
export const OPPSKALERING: 'lanczos' | 'modell' = 'lanczos';

/**
 * Fraktregelen for tilbehør (varer som ikke er portretter): gratis over 499 kr, ellers 99 kr.
 * Portretter har frakt i Norge med i prisen, så en handlekurv med et portrett betaler aldri frakt.
 */
export const FRI_FRAKT_GRENSE = 499;
export const FRAKT_PRIS = 99;

/** Prisnotatet som står ved alle priser. */
export const PRISNOTAT = MVA_REGISTRERT
  ? { no: 'Prisen er inkl. mva. Frakt i Norge er med.', en: 'Price includes VAT. Shipping in Norway is included.' }
  : { no: 'Totalpris. Frakt i Norge er med, og ingenting legges til i kassen.',
      en: 'Total price. Shipping in Norway is included, and nothing is added at checkout.' };

// ---------------------------------------------------------------------------
// Varene: det portrettet kan bestilles som.
// ---------------------------------------------------------------------------

export type VareId = 'ramme-50x70' | 'lerret-50x70' | 'ramme-30x40' | 'lerret-30x40';
export type VareType = 'lerret' | 'ramme';
export type RammeFarge = 'lys' | 'svart';

export interface Vare {
  id: VareId;
  type: VareType;
  /** Selges varen nå? En vare som er slått av, vises ingen steder og kan ikke bestilles. */
  aktiv: boolean;
  navn: string;
  navnEn: string;
  /** Størrelsen slik den står på skiltet. */
  storrelse: string;
  /** Ytre mål på det som henger på veggen (lerretet, eller papiret i rammen). */
  breddeMm: number;
  hoydeMm: number;
  /** Totalpris i hele kroner, frakt i Norge medregnet. */
  pris: number;
  /** Én linje som sier hva som er med. */
  merknad: string;
  merknadEn: string;
  /**
   * Gelatos produkt-ID per rammefarge (lerret bruker 'ingen').
   * IKKE kontrollert mot Gelatos katalog: må bekreftes med scripts/gelato-sjekk.mjs før første ordre.
   * Kan overstyres med miljøvariabler, se gelatoUidFor().
   */
  gelatoUid: Partial<Record<RammeFarge | 'ingen', string>>;
}

/** Dyrest først: slik står de i velgeren. */
export const VARER: Vare[] = [
  {
    id: 'ramme-50x70', type: 'ramme', aktiv: false,
    navn: 'Innrammet', navnEn: 'Framed', storrelse: '50 × 70 cm',
    breddeMm: 500, hoydeMm: 700, pris: 2290,
    merknad: 'Navn og årstall er med.', merknadEn: 'Name and years are included.',
    gelatoUid: {
      lys: 'framed_poster_mounted_500x700-mm-20x28-inch_natural-wood_wood_w12xt22-mm_plexiglass_500x700-mm-20x28-inch_200-gsm-80lb-uncoated_4-0_ver',
      svart: 'framed_poster_mounted_500x700-mm-20x28-inch_black_wood_w12xt22-mm_plexiglass_500x700-mm-20x28-inch_200-gsm-80lb-uncoated_4-0_ver',
    },
  },
  {
    id: 'lerret-50x70', type: 'lerret', aktiv: true,
    navn: 'Lerret', navnEn: 'Canvas', storrelse: '50 × 70 cm',
    breddeMm: 500, hoydeMm: 700, pris: 1299,
    merknad: 'Kommer ferdig oppspent.', merknadEn: 'Arrives stretched.',
    gelatoUid: { ingen: 'canvas_500x700-mm-20x28-inch_canvas_wood-fsc-slim_4-0_ver' },
  },
  {
    id: 'ramme-30x40', type: 'ramme', aktiv: true,
    navn: 'Innrammet', navnEn: 'Framed', storrelse: '30 × 40 cm',
    breddeMm: 300, hoydeMm: 400, pris: 1099,
    merknad: 'Navn og årstall er med.', merknadEn: 'Name and years are included.',
    gelatoUid: {
      lys: 'framed_poster_mounted_300x400-mm-12x16-inch_natural-wood_wood_w12xt22-mm_plexiglass_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver',
      svart: 'framed_poster_mounted_300x400-mm-12x16-inch_black_wood_w12xt22-mm_plexiglass_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver',
    },
  },
  {
    id: 'lerret-30x40', type: 'lerret', aktiv: true,
    navn: 'Lerret', navnEn: 'Canvas', storrelse: '30 × 40 cm',
    breddeMm: 300, hoydeMm: 400, pris: 899,
    merknad: 'Kommer ferdig oppspent.', merknadEn: 'Arrives stretched.',
    gelatoUid: { ingen: 'canvas_300x400-mm-12x16-inch_canvas_wood-fsc-slim_4-0_ver' },
  },
];

/** Varene som er til salgs nå, dyrest først. */
export const AKTIVE_VARER: Vare[] = VARER.filter(v => v.aktiv);

/** Laveste pris som er til salgs («fra 899 kr»). */
export const FRA_PRIS = Math.min(...AKTIVE_VARER.map(v => v.pris));
/** Laveste pris på innrammet («innrammet med navn fra 1 099 kr»). */
export const FRA_PRIS_RAMME = Math.min(...AKTIVE_VARER.filter(v => v.type === 'ramme').map(v => v.pris));

export const RAMMEFARGER: { id: RammeFarge; navn: string; navnEn: string; farge: string }[] = [
  { id: 'lys', navn: 'Lys ramme', navnEn: 'Light frame', farge: '#C9A26B' },
  { id: 'svart', navn: 'Svart ramme', navnEn: 'Black frame', farge: '#1E1E1C' },
];

/** Bare varer som er til salgs kan hentes. */
export function hentVare(id: string): Vare | undefined {
  return AKTIVE_VARER.find(v => v.id === id);
}

export function erRammeFarge(v: unknown): v is RammeFarge {
  return v === 'lys' || v === 'svart';
}

/**
 * Gelatos produkt-ID for en vare. Miljøvariabler overstyrer koden, så en ID kan rettes uten ny utrulling:
 * GELATO_UID_LERRET_30X40, GELATO_UID_LERRET_50X70, GELATO_UID_RAMME_30X40_LYS, GELATO_UID_RAMME_30X40_SVART, …
 */
export function gelatoUidFor(vare: Vare | Format, farge?: RammeFarge): string {
  // Gammel plakat (se FORMATER nederst). Fjernes sammen med den gamle butikksiden.
  if (!('type' in vare)) return process.env[`GELATO_UID_${vare.id.toUpperCase()}`] || vare.gelatoUid;
  const del = vare.id.replace('-', '_').toUpperCase();
  if (vare.type === 'ramme') {
    const f: RammeFarge = farge ?? 'lys';
    return process.env[`GELATO_UID_${del}_${f.toUpperCase()}`] || vare.gelatoUid[f] || '';
  }
  return process.env[`GELATO_UID_${del}`] || vare.gelatoUid.ingen || '';
}

// ---------------------------------------------------------------------------
// Tillegg: det som kan legges til et portrett i bestillingen.
// ---------------------------------------------------------------------------

/** Digital fil på e-post. Selges bare sammen med et trykk, til privat bruk. */
export const DIGITAL_FIL = {
  id: 'digital-fil' as const,
  pris: 199,
  navn: 'Digital fil på e-post',
  navnEn: 'Digital file by email',
  /** Hvor lenge nedlastingslenken i e-posten virker. */
  lenkeDager: 30,
};

/** Ett lerret til av samme portrett, sendt til samme adresse. */
export const EKSTRA_LERRET = {
  id: 'ekstra-lerret-30x40' as const,
  /** Varen det ekstra lerretet er. */
  vare: 'lerret-30x40' as VareId,
  /** Prisen når det bestilles sammen med et annet trykk av samme portrett. Alene koster det vanlig pris. */
  pris: 699,
  navn: 'Ett lerret til av samme portrett, 30 × 40 cm',
  navnEn: 'One more canvas of the same portrait, 30 × 40 cm',
};

/** Teksten i margen på innrammet portrett. Følger med i prisen. Lerret trykkes uten tekst. */
export const TEKST_MAKS_NAVN = 24;
export const TEKST_MAKS_AAR = 11;

export interface TekstLinje {
  navn: string;
  /** F.eks. «2011–2025». Tom streng når det ikke skal stå årstall. */
  aar: string;
}

/**
 * Rydder teksten som skal trykkes: bare bokstaver, tall, mellomrom, bindestrek, tankestrek og apostrof.
 * Kjøres både i nettleseren (så kunden ser det som blir trykket) og på serveren (som er fasiten).
 */
export function vaskTekst(s: unknown, maks: number): string {
  if (typeof s !== 'string') return '';
  return s
    .normalize('NFC')
    .replace(/[‘’`´]/g, "'")
    .replace(/[^\p{L}\p{N} \-–']/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maks)
    .trim();
}

/** Årstall: «2011-2025» blir «2011–2025» (tankestrek), slik det settes på trykk. */
export function vaskAar(s: unknown): string {
  return vaskTekst(s, TEKST_MAKS_AAR).replace(/\s*[-–]\s*/g, '–');
}

/** Teksten slik den står i margen: «Tinka» eller «Tinka 2010–2024». */
export function tekstPaaTrykk(t: TekstLinje | null | undefined): string {
  if (!t || !t.navn) return '';
  return t.aar ? `${t.navn} ${t.aar}` : t.navn;
}

// ---------------------------------------------------------------------------
// Bestillingen: én linje i handlekurven, og hva den koster.
// ---------------------------------------------------------------------------

/** Det kunden har valgt for ett portrett. Sendes fra handlekurven til kassen, som regner prisen selv. */
export interface PortrettValg {
  portrettId: string;
  vare: VareId;
  rammefarge?: RammeFarge;
  tekst?: TekstLinje | null;
  digitalFil?: boolean;
  ekstraLerret?: boolean;
  antall: number;
}

/** Prisen for ett stykk av en bestillingslinje, tillegg medregnet. */
export function prisForValg(valg: Pick<PortrettValg, 'vare' | 'digitalFil' | 'ekstraLerret'>): number | null {
  const vare = hentVare(valg.vare);
  if (!vare) return null;
  return vare.pris + (valg.digitalFil ? DIGITAL_FIL.pris : 0) + (valg.ekstraLerret ? EKSTRA_LERRET.pris : 0);
}

/** «1 299 kr» – norsk tusenskille med hardt mellomrom. */
export function kr(belop: number): string {
  return `${String(Math.round(belop)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} kr`;
}

/** «NOK 1,299» – for engelsk tekst. */
export function nok(belop: number): string {
  return `NOK ${String(Math.round(belop)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

// ---------------------------------------------------------------------------
// Trykkfilen: hvordan portrettet plasseres på arket.
// ---------------------------------------------------------------------------

/** Innrammet: portrettet står på hvitt ark med marg, og teksten settes i margen under. Mål i mm. */
export const RAMME_ARK: Record<'ramme-30x40' | 'ramme-50x70', {
  bildeB: number; bildeH: number; margSide: number; margTopp: number; margBunn: number; skriftPt: number;
}> = {
  'ramme-30x40': { bildeB: 240, bildeH: 320, margSide: 30, margTopp: 30, margBunn: 50, skriftPt: 22 },
  'ramme-50x70': { bildeB: 390, bildeH: 520, margSide: 55, margTopp: 70, margBunn: 110, skriftPt: 36 },
};

/** Fargen teksten trykkes i. */
export const TEKST_FARGE = '#222222';

export interface PortrettPost {
  id: string;
  stil: StilId;
  /** Vannmerket, nedskalert bilde som vises til kunden. */
  forhandsvisning: string;
  /** Det ferdige bildet i full oppløsning. Deles aldri med nettleseren før kjøp. */
  original: string;
  opprettet: number;
}

// ---------------------------------------------------------------------------
// Gammelt sortiment (plakater). Står her bare til de nye sidene er ferdige,
// slik at butikken som ligger ute fortsatt lar seg bygge. Skal fjernes.
// ---------------------------------------------------------------------------

export type FormatId = '21x30' | '30x40' | '50x70';

export interface Format {
  id: FormatId;
  navn: string;
  breddeMm: number;
  hoydeMm: number;
  pris: number;
  gelatoUid: string;
}

export const FORMATER: Format[] = [
  { id: '21x30', navn: '21 × 30 cm', breddeMm: 210, hoydeMm: 297, pris: 349,
    gelatoUid: 'flat_a4-8x12-inch_200-gsm-80lb-uncoated_4-0_ver' },
  { id: '30x40', navn: '30 × 40 cm', breddeMm: 300, hoydeMm: 400, pris: 449,
    gelatoUid: 'flat_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver' },
  { id: '50x70', navn: '50 × 70 cm', breddeMm: 500, hoydeMm: 700, pris: 599,
    gelatoUid: 'flat_500x700-mm-20x28-inch_200-gsm-80lb-uncoated_4-0_ver' },
];

export function hentFormat(id: string): Format | undefined {
  return FORMATER.find(f => f.id === id);
}

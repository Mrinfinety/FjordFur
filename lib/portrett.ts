// Portrettproduktet: stiler, formater og priser.
// Alt her er serverens fasit – kassen leser prisene herfra, aldri fra nettleseren.

export type StilId = 'olje' | 'akvarell' | 'strek' | 'pop';
export type FormatId = '21x30' | '30x40' | '50x70';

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

export const STILER: Stil[] = [
  {
    id: 'olje',
    navn: 'Oljemaleri',
    navnEn: 'Oil painting',
    kort: 'Klassisk, mørk bakgrunn, synlige penselstrøk',
    kortEn: 'Classic, dark background, visible brushwork',
    prompt:
      'Repaint this pet photo as a classical oil portrait on canvas, in the manner of an old master: ' +
      'rich visible brushstrokes, soft directional light from the left, deep muted background in dark ' +
      'green-brown tones. ' + FELLES,
  },
  {
    id: 'akvarell',
    navn: 'Akvarell',
    navnEn: 'Watercolour',
    kort: 'Lys og luftig, myke fargeoverganger på hvitt papir',
    kortEn: 'Light and airy, soft washes on white paper',
    prompt:
      'Repaint this pet photo as a loose, luminous watercolour on white cold-press paper: soft wet-on-wet ' +
      'washes, a few crisp details around the eyes and nose, colour bleeding gently into a clean white ' +
      'background with a few light splashes. ' + FELLES,
  },
  {
    id: 'strek',
    navn: 'Strektegning',
    navnEn: 'Line drawing',
    kort: 'Enkel svart strek på kremhvit bakgrunn',
    kortEn: 'Simple black line on an off-white background',
    prompt:
      'Redraw this pet photo as an elegant minimal ink line drawing: confident black contour lines of ' +
      'varying weight, very little shading, on a plain warm off-white background. ' + FELLES,
  },
  {
    id: 'pop',
    navn: 'Fargesterk',
    navnEn: 'Bold colour',
    kort: 'Moderne plakat med flate, sterke farger',
    kortEn: 'Modern poster with flat, strong colours',
    prompt:
      'Redraw this pet photo as a modern graphic poster illustration: flat shapes, bold confident colours, ' +
      'clean edges, a single solid background colour that complements the animal\'s coat. ' + FELLES,
  },
];

export interface Format {
  id: FormatId;
  navn: string;
  breddeMm: number;
  hoydeMm: number;
  pris: number;
  /**
   * Gelatos produkt-ID for plakaten. MÅ kontrolleres mot Gelatos katalog før første
   * ordre – kan overstyres med miljøvariabelen GELATO_UID_<format>, f.eks. GELATO_UID_30X40.
   */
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

export function hentStil(id: string): Stil | undefined {
  return STILER.find(s => s.id === id);
}

export function hentFormat(id: string): Format | undefined {
  return FORMATER.find(f => f.id === id);
}

export function gelatoUidFor(format: Format): string {
  const nokkel = `GELATO_UID_${format.id.toUpperCase()}`;
  return process.env[nokkel] || format.gelatoUid;
}

/** Fraktregelen for hele butikken: gratis over 499 kr, ellers 99 kr. */
export const FRI_FRAKT_GRENSE = 499;
export const FRAKT_PRIS = 99;

/** Land vi leverer til. Holdes smalt til fraktkostnaden er kjent for flere. */
export const LEVERINGSLAND = ['NO', 'SE', 'DK'] as const;

export interface PortrettPost {
  id: string;
  stil: StilId;
  /** Vannmerket, nedskalert bilde som vises til kunden. */
  forhandsvisning: string;
  /** Det ferdige bildet i full oppløsning. Deles aldri med nettleseren før kjøp. */
  original: string;
  opprettet: number;
}

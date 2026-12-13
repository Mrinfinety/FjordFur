// Rommene portrettene vises i. Hvert rom er en illustrasjon av en tom vegg med ett møbel,
// og portrettet tegnes oppå i riktig målestokk ut fra møbelets bredde.
// Bildene er laget med en bildemodell (ikke fotografier), og det sier vi der de vises.

export type SceneId = 'gang' | 'sofa' | 'skjenk' | 'pult' | 'stol';

export interface Scene {
  id: SceneId;
  /** Stort bilde (2048 × 1360) og mindre bilde (1200 × 797). Begge har forholdet 3:2. */
  bilde: string;
  bildeLite: string;
  /** Møbelet målestokken regnes fra, og hvor bredt vi sier at det er. */
  mobel: { no: string; en: string };
  mobelCm: number;
  /** Hvor stor del av bildets bredde møbelet dekker (målt i bildet). */
  mobelAndel: number;
  /** Møbelets venstre og høyre kant som andel av bildets bredde (for mållinjen under). */
  mobelFra: number;
  mobelTil: number;
  /** Hele bildets bredde i cm: mobelCm / mobelAndel. */
  bildeCm: number;
  /** Der midten av portrettet henger, som andel av bildets bredde og høyde. */
  hengX: number;
  hengY: number;
  alt: { no: string; en: string };
}

function scene(
  id: SceneId, mobel: Scene['mobel'], mobelCm: number, mobelFra: number, mobelTil: number,
  hengX: number, hengY: number, alt: Scene['alt'],
): Scene {
  const mobelAndel = mobelTil - mobelFra;
  return {
    id, bilde: `/scener/${id}.webp`, bildeLite: `/scener/${id}-m.webp`,
    mobel, mobelCm, mobelAndel, mobelFra, mobelTil,
    bildeCm: mobelCm / mobelAndel, hengX, hengY, alt,
  };
}

export const SCENER: Record<SceneId, Scene> = {
  gang: scene('gang', { no: 'Benken', en: 'The bench' }, 100, 0.294, 0.707, 0.5, 0.36, {
    no: 'Illustrasjon av en gang med en lav trebenk og et hundebånd på en knaggrekke.',
    en: 'Illustration of a hallway with a low wooden bench and a dog lead on a peg rail.',
  }),
  sofa: scene('sofa', { no: 'Sofaen', en: 'The sofa' }, 200, 0.137, 0.843, 0.49, 0.3, {
    no: 'Illustrasjon av en stuevegg over en sofa som er 200 cm bred.',
    en: 'Illustration of a living room wall above a sofa that is 200 cm wide.',
  }),
  skjenk: scene('skjenk', { no: 'Skjenken', en: 'The sideboard' }, 160, 0.214, 0.779, 0.44, 0.3, {
    no: 'Illustrasjon av en vegg over en skjenk med en lampe og noen bøker.',
    en: 'Illustration of a wall above a sideboard with a lamp and a few books.',
  }),
  pult: scene('pult', { no: 'Skrivebordet', en: 'The desk' }, 120, 0.276, 0.688, 0.481, 0.26, {
    no: 'Illustrasjon av en vegg over et skrivebord med en lampe og en plante.',
    en: 'Illustration of a wall above a desk with a lamp and a plant.',
  }),
  stol: scene('stol', { no: 'Lenestolen', en: 'The armchair' }, 90, 0.59, 0.931, 0.31, 0.4, {
    no: 'Illustrasjon av et hjørne med en lenestol og en tom hundekurv med et teppe.',
    en: 'Illustration of a corner with an armchair and an empty dog basket with a blanket.',
  }),
};

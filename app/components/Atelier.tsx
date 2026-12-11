'use client';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../../lib/useLanguage';
import { STILER, FORMATER, type StilId, type FormatId } from '../../lib/portrett';
import Nav from './Nav';
import Bestill, { tellKlient, lesKurvAntall, type BesokHendelse } from './Bestill';

type Fase = 'tom' | 'klar' | 'maler' | 'ferdig';

const FEIL: Record<string, { no: string; en: string }> = {
  ingen_dyr: {
    no: 'Vi fant ikke noe dyr i bildet. Velg et bilde der dyret er godt synlig.',
    en: 'We could not find an animal in the photo. Choose one where your pet is clearly visible.',
  },
  menneske: {
    no: 'Bildet viser en person. Velg et bilde med bare dyret.',
    en: 'The photo shows a person. Choose a photo of only your pet.',
  },
  uklart: {
    no: 'Dyret er for lite, mørkt eller uskarpt i bildet. Prøv et bilde tatt i dagslys, der ansiktet fyller mye av bildet.',
    en: 'Your pet is too small, dark or blurry in the photo. Try one taken in daylight where the face fills much of the frame.',
  },
  ikke_bilde: {
    no: 'Filen kunne ikke leses som et bilde. Bruk JPG, PNG eller HEIC lagret som JPG.',
    en: 'The file could not be read as an image. Use JPG or PNG.',
  },
  for_stort: {
    no: 'Bildet er for stort. Prøv et annet bilde.',
    en: 'The image is too large. Try another one.',
  },
  tak_besokende: {
    no: 'Du har laget så mange portretter vi tillater på ett døgn. Du kan bestille et av dem, eller prøve igjen i morgen.',
    en: 'You have reached today\'s limit for new portraits. You can order one of them, or try again tomorrow.',
  },
  tak_totalt: {
    no: 'Det er stor pågang akkurat nå. Prøv igjen om noen timer.',
    en: 'We are very busy right now. Please try again in a few hours.',
  },
  ikke_satt_opp: {
    no: 'Portrettmaleren er ikke koblet til ennå. Prøv igjen senere.',
    en: 'The portrait painter is not connected yet. Please try again later.',
  },
  generering_feilet: {
    no: 'Portrettet ble ikke ferdig. Trykk «Lag portrett» for å prøve en gang til.',
    en: 'The portrait did not finish. Press “Create portrait” to try again.',
  },
};

const MALER_TEKST = {
  no: ['Ser på bildet …', 'Blander farger …', 'Maler pelsen …', 'Setter lys i øynene …', 'Siste strøk …'],
  en: ['Studying the photo …', 'Mixing colours …', 'Painting the coat …', 'Adding light to the eyes …', 'Final strokes …'],
};

/** Krymper bildet i nettleseren, så opplastingen går fort også på mobilnett. */
async function krympBilde(fil: File): Promise<Blob> {
  const bitmap = await createImageBitmap(fil);
  const maks = 1536;
  const skala = Math.min(1, maks / Math.max(bitmap.width, bitmap.height));
  const lerret = document.createElement('canvas');
  lerret.width = Math.round(bitmap.width * skala);
  lerret.height = Math.round(bitmap.height * skala);
  lerret.getContext('2d')!.drawImage(bitmap, 0, 0, lerret.width, lerret.height);
  return new Promise((resolve, reject) =>
    lerret.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', 0.88)
  );
}

interface Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  tittel: Record<Lang, string>;
  ingress: Record<Lang, string>;
  /** Stilen som er valgt når siden åpnes. */
  startStil?: StilId;
  /** Hvilken inngang besøket telles på, så vi ser hvilke sider som fører til salg. */
  hendelse?: BesokHendelse;
}

/** Veggen med rammen og de tre stegene: bilde, stil, portrett. Brukes på forsiden og anledningssidene. */
export default function Atelier({ lang, setLang, tittel, ingress, startStil = 'olje', hendelse = 'besok' }: Props) {
  const en = lang === 'en';

  const [fase, setFase] = useState<Fase>('tom');
  const [bilde, setBilde] = useState<Blob | null>(null);
  const [bildeUrl, setBildeUrl] = useState<string | null>(null);
  const [stil, setStil] = useState<StilId>(startStil);
  const [portrett, setPortrett] = useState<{ id: string; url: string; stil: StilId } | null>(null);
  const [format, setFormat] = useState<FormatId>('30x40');
  const [feil, setFeil] = useState<string | null>(null);
  const [malerSteg, setMalerSteg] = useState(0);
  const [kurvAntall, setKurvAntall] = useState(0);
  const [drar, setDrar] = useState(false);
  const filInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setKurvAntall(lesKurvAntall());
    tellKlient(hendelse);
  }, []);

  useEffect(() => {
    if (fase !== 'maler') return;
    setMalerSteg(0);
    const t = setInterval(() => setMalerSteg(s => Math.min(s + 1, MALER_TEKST.no.length - 1)), 9000);
    return () => clearInterval(t);
  }, [fase]);

  async function velgFil(fil: File | undefined) {
    if (!fil) return;
    setFeil(null);
    try {
      const krympet = await krympBilde(fil);
      if (bildeUrl) URL.revokeObjectURL(bildeUrl);
      setBilde(krympet);
      setBildeUrl(URL.createObjectURL(krympet));
      setPortrett(null);
      setFase('klar');
      tellKlient('bilde_valgt');
    } catch {
      setFeil(FEIL.ikke_bilde[lang]);
    }
  }

  async function lagPortrett() {
    if (!bilde || fase === 'maler') return;
    setFeil(null);
    setFase('maler');
    try {
      const skjema = new FormData();
      skjema.append('bilde', bilde, 'bilde.jpg');
      skjema.append('stil', stil);
      const res = await fetch('/api/portrett/lag', { method: 'POST', body: skjema });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.id) {
        setFeil((FEIL[data.feil] || FEIL.generering_feilet)[lang]);
        setFase(portrett ? 'ferdig' : 'klar');
        return;
      }
      setPortrett({ id: data.id, url: data.forhandsvisning, stil: data.stil });
      setFase('ferdig');
    } catch {
      setFeil(FEIL.generering_feilet[lang]);
      setFase(portrett ? 'ferdig' : 'klar');
    }
  }

  const valgtFormat = FORMATER.find(f => f.id === format)!;
  const visStil = STILER.find(s => s.id === (fase === 'ferdig' && portrett ? portrett.stil : stil))!;
  const stilEndret = fase === 'ferdig' && portrett && portrett.stil !== stil;

  return (
    <header className="vegg" id="topp">
      <Nav lang={lang} setLang={setLang} kurvAntall={kurvAntall} />

      <div className="atelier">
        <div className="intro">
          <h1>{tittel[lang]}</h1>
          <p className="ingress">{ingress[lang]}</p>
        </div>

        <div className="ramme-kol">
          <div
            className={`ramme${drar ? ' drar' : ''}`}
            onDragOver={e => { e.preventDefault(); setDrar(true); }}
            onDragLeave={() => setDrar(false)}
            onDrop={e => { e.preventDefault(); setDrar(false); velgFil(e.dataTransfer.files?.[0]); }}
          >
            <div className="passepartout">
              <div className="lerret">
                {fase === 'tom' && (
                  <button className="slipp" onClick={() => filInput.current?.click()}>
                    <span className="slipp-tittel">{en ? 'Choose a photo of your pet' : 'Velg et bilde av dyret ditt'}</span>
                    <span className="slipp-hjelp">{en ? 'or drop it here' : 'eller slipp det her'}</span>
                  </button>
                )}
                {fase !== 'tom' && fase !== 'ferdig' && bildeUrl && (
                  <img src={bildeUrl} alt={en ? 'Your photo' : 'Bildet ditt'} className={fase === 'maler' ? 'under-arbeid' : ''} />
                )}
                {fase === 'ferdig' && portrett && (
                  <img src={portrett.url} alt={en ? 'Your portrait' : 'Portrettet ditt'} className="ferdig-bilde" />
                )}
                {fase === 'maler' && (
                  <div className="maler" role="status" aria-live="polite">
                    <span className="pensel" aria-hidden="true" />
                    <span>{MALER_TEKST[lang][malerSteg]}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="skilt">
            {fase === 'ferdig'
              ? `${en ? visStil.navnEn : visStil.navn}, ${valgtFormat.navn}`
              : fase === 'tom'
                ? (en ? 'Your portrait hangs here' : 'Her henger portrettet ditt')
                : (en ? 'Your photo' : 'Bildet ditt')}
          </p>
          {fase === 'ferdig' && (
            <p className="vannmerke-note">
              {en ? 'The FjordFur watermark is not printed.' : 'FjordFur-merket kommer ikke med på trykket.'}
            </p>
          )}
        </div>

        <div className="verktoy">
          <input
            ref={filInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={e => { velgFil(e.target.files?.[0]); e.target.value = ''; }}
          />

          <ol className="steg">
            <li className={fase === 'tom' ? 'aktiv' : 'gjort'}>
              <h2>{en ? 'Photo' : 'Bilde'}</h2>
              <p className="steg-hjelp">
                {en
                  ? 'Daylight, sharp, and the face clearly visible gives the best result.'
                  : 'Dagslys, skarpt og godt synlig ansikt gir best resultat.'}
              </p>
              <button className="knapp sekundar" onClick={() => filInput.current?.click()} disabled={fase === 'maler'}>
                {fase === 'tom' ? (en ? 'Choose photo' : 'Velg bilde') : (en ? 'Change photo' : 'Bytt bilde')}
              </button>
            </li>

            <li className={fase === 'tom' ? '' : 'aktiv'}>
              <h2>{en ? 'Style' : 'Stil'}</h2>
              <div className="stiler" role="radiogroup" aria-label={en ? 'Style' : 'Stil'}>
                {STILER.map(s => (
                  <label key={s.id} className={`stil${stil === s.id ? ' valgt' : ''}`}>
                    <input type="radio" name="stil" value={s.id} checked={stil === s.id}
                      onChange={() => setStil(s.id)} disabled={fase === 'maler'} />
                    <span className={`prove prove-${s.id}`} aria-hidden="true" />
                    <span className="stil-tekst">
                      <span className="stil-navn">{en ? s.navnEn : s.navn}</span>
                      <span className="stil-kort">{en ? s.kortEn : s.kort}</span>
                    </span>
                  </label>
                ))}
              </div>
            </li>

            <li className={fase === 'klar' || fase === 'maler' ? 'aktiv' : ''}>
              <h2>{en ? 'Portrait' : 'Portrett'}</h2>
              <button className="knapp primar" onClick={lagPortrett} disabled={!bilde || fase === 'maler'}>
                {fase === 'maler'
                  ? (en ? 'Painting …' : 'Maler …')
                  : fase === 'ferdig'
                    ? (stilEndret ? (en ? 'Create in the new style' : 'Lag i ny stil') : (en ? 'Create a new version' : 'Lag en ny versjon'))
                    : (en ? 'Create portrait' : 'Lag portrett')}
              </button>
              <ul className="trygghet">
                <li>{en ? 'Free to try, takes about a minute' : 'Gratis å prøve, tar omtrent ett minutt'}</li>
                <li>{en ? 'You see the portrait before you pay' : 'Du ser portrettet før du betaler'}</li>
                <li>{en ? 'New poster if it arrives damaged or misprinted' : 'Ny plakat hvis den kommer frem skadet eller feiltrykket'}</li>
              </ul>
            </li>
          </ol>

          {feil && <p className="feil" role="alert">{feil}</p>}

          {fase === 'ferdig' && portrett && (
            <Bestill portrett={portrett} lang={lang} format={format} settFormat={setFormat} onKurv={setKurvAntall} />
          )}
        </div>
      </div>
    </header>
  );
}

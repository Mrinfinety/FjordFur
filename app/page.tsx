'use client';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../lib/useLanguage';
import { STILER, FORMATER, type StilId, type FormatId } from '../lib/portrett';
import { FF_CSS } from './components/ffStil';
import Bestill, { tellKlient, lesKurvAntall } from './components/Bestill';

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

export default function Forside() {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';

  const [fase, setFase] = useState<Fase>('tom');
  const [bilde, setBilde] = useState<Blob | null>(null);
  const [bildeUrl, setBildeUrl] = useState<string | null>(null);
  const [stil, setStil] = useState<StilId>('olje');
  const [portrett, setPortrett] = useState<{ id: string; url: string; stil: StilId } | null>(null);
  const [format, setFormat] = useState<FormatId>('30x40');
  const [feil, setFeil] = useState<string | null>(null);
  const [malerSteg, setMalerSteg] = useState(0);
  const [kurvAntall, setKurvAntall] = useState(0);
  const [drar, setDrar] = useState(false);
  const filInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setKurvAntall(lesKurvAntall());
    tellKlient('besok');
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
    <div className="ff">
      <style>{FF_CSS}</style>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'Personlig dyreportrett som plakat',
        description: 'Last opp et bilde av hunden eller katten din og få et portrett trykket som plakat.',
        brand: { '@type': 'Brand', name: 'FjordFur' },
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'NOK',
          lowPrice: String(Math.min(...FORMATER.map(f => f.pris))),
          highPrice: String(Math.max(...FORMATER.map(f => f.pris))),
          availability: 'https://schema.org/InStock',
        },
      }) }} />

      <header className="vegg">
        <nav className="nav" aria-label={en ? 'Main' : 'Hovedmeny'}>
          <a className="logo" href="/">Fjord<span>Fur</span></a>
          <div className="nav-lenker">
            <a href="/tilbehor">{en ? 'Accessories' : 'Tilbehør'}</a>
            <a href="/blogg" className="skjul-mobil">{en ? 'Journal' : 'Blogg'}</a>
            <button className="sprak" onClick={() => setLang(en ? 'no' : 'en')} aria-label={en ? 'Bytt til norsk' : 'Switch to English'}>
              {en ? 'Norsk' : 'English'}
            </button>
            <a href="/handlekurv" className="kurv">{en ? 'Cart' : 'Handlekurv'} ({kurvAntall})</a>
          </div>
        </nav>

        <div className="atelier">
          <div className="intro">
            <h1>{en ? 'Your pet, painted and ready for the wall' : 'Kjæledyret ditt, malt og klart for veggen'}</h1>
            <p className="ingress">
              {en
                ? 'Upload a photo and see the portrait in about a minute. You only pay if you like it. We print it as a poster and send it to your door.'
                : 'Last opp et bilde og se portrettet etter omtrent ett minutt. Du betaler bare hvis du liker det. Vi trykker det som plakat og sender det hjem til deg.'}
            </p>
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

      <main>
        <section className="seksjon fakta" aria-labelledby="fakta-tittel">
          <h2 id="fakta-tittel">{en ? 'What you get' : 'Dette får du'}</h2>
          <div className="fakta-rutenett">
            <div>
              <h3>{en ? 'A portrait of your own pet' : 'Et portrett av ditt eget dyr'}</h3>
              <p>
                {en
                  ? 'The portrait is painted digitally from your photo, so markings, eye colour and expression follow your pet. Not happy with it? Create a new version or change style before you order.'
                  : 'Portrettet males digitalt ut fra bildet ditt, så tegninger i pelsen, øyenfarge og uttrykk følger dyret ditt. Ikke fornøyd? Lag en ny versjon eller bytt stil før du bestiller.'}
              </p>
            </div>
            <div>
              <h3>{en ? 'Printed to order on matte paper' : 'Trykket på bestilling, på matt papir'}</h3>
              <p>
                {en
                  ? 'Each poster is printed when you order, on heavy matte paper, and sent rolled or flat in protective packaging. The sizes fit standard frames.'
                  : 'Hver plakat trykkes når du bestiller, på tykt, matt papir, og sendes godt beskyttet. Størrelsene passer i vanlige rammer.'}
              </p>
            </div>
            <div>
              <h3>{en ? 'You see it before you pay' : 'Du ser det før du betaler'}</h3>
              <p>
                {en
                  ? 'Creating a portrait costs nothing. You pay only when you order a print. If the poster arrives damaged or misprinted, we send a new one.'
                  : 'Det koster ingenting å lage et portrett. Du betaler først når du bestiller trykk. Kommer plakaten frem skadet eller med trykkfeil, sender vi en ny.'}
              </p>
            </div>
          </div>
        </section>

        <section className="seksjon" aria-labelledby="anl-tittel">
          <h2 id="anl-tittel">{en ? 'For yourself, as a gift, or in memory' : 'Til deg selv, i gave eller til minne'}</h2>
          <div className="anledninger">
            <div>
              <h3>{en ? 'On your own wall' : 'På din egen vegg'}</h3>
              <p>{en
                ? 'The dog that meets you at the door or the cat that owns the sofa, in a place where you see them every day.'
                : 'Hunden som møter deg i døra eller katten som eier sofaen, på et sted der du ser dem hver dag.'}</p>
            </div>
            <div>
              <h3>{en ? 'A gift for a pet owner' : 'En gave til en dyreeier'}</h3>
              <p>{en
                ? 'All you need is a photo of their pet. At checkout you can have the poster sent straight to the recipient.'
                : 'Alt du trenger er et bilde av dyret deres. I kassen kan du sende plakaten rett hjem til mottakeren.'}</p>
            </div>
            <div>
              <h3>{en ? 'In memory of a pet' : 'Til minne om et dyr'}</h3>
              <p>{en
                ? 'An older photo works too, as long as the face is sharp and clearly visible. Try it first and see whether the portrait feels right.'
                : 'Et eldre bilde fungerer også, så lenge ansiktet er skarpt og godt synlig. Prøv først, og se om portrettet føles riktig.'}</p>
            </div>
          </div>
        </section>

        <section className="seksjon storrelser" aria-labelledby="str-tittel">
          <div className="str-tekst">
            <h2 id="str-tittel">{en ? 'Three sizes, drawn to scale' : 'Tre størrelser, tegnet i riktig forhold'}</h2>
            <p>
              {en
                ? 'The smallest suits a shelf or a desk. The largest fills the wall above a sofa or a bed.'
                : 'Den minste passer på en hylle eller et skrivebord. Den største fyller veggen over en sofa eller en seng.'}
            </p>
            <table>
              <tbody>
                {FORMATER.map(f => (
                  <tr key={f.id}>
                    <th scope="row">{f.navn}</th>
                    <td>{en ? `NOK ${f.pris}` : `${f.pris} kr`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="str-tegning" aria-hidden="true">
            {[...FORMATER].reverse().map(f => (
              <div key={f.id} className="ark" style={{ width: `${f.breddeMm / 5}%`, aspectRatio: `${f.breddeMm} / ${f.hoydeMm}` }}>
                <span>{f.navn}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="seksjon sporsmal" aria-labelledby="spm-tittel">
          <h2 id="spm-tittel">{en ? 'Questions and answers' : 'Spørsmål og svar'}</h2>
          <details>
            <summary>{en ? 'What kind of photo works best?' : 'Hva slags bilde fungerer best?'}</summary>
            <p>{en
              ? 'A sharp photo taken in daylight, at the animal\'s eye level, where the face fills a good part of the picture. Avoid photos where the pet is far away, in motion or partly hidden.'
              : 'Et skarpt bilde tatt i dagslys, i dyrets øyehøyde, der ansiktet fyller en god del av bildet. Unngå bilder der dyret er langt unna, i bevegelse eller delvis skjult.'}</p>
          </details>
          <details>
            <summary>{en ? 'How is the portrait made?' : 'Hvordan lages portrettet?'}</summary>
            <p>{en
              ? 'The portrait is generated by an AI image model from your photo, in the style you choose. That is why it is ready in about a minute, and why you can try several versions before ordering.'
              : 'Portrettet lages av en KI-bildemodell ut fra bildet ditt, i stilen du velger. Derfor er det klart på omtrent ett minutt, og derfor kan du prøve flere versjoner før du bestiller.'}</p>
          </details>
          <details>
            <summary>{en ? 'How long does delivery take?' : 'Hvor lang er leveringstiden?'}</summary>
            <p>{en
              ? 'Posters are printed to order and normally arrive within 5–9 business days. You get a tracking link by email when the parcel ships.'
              : 'Plakatene trykkes på bestilling og kommer normalt frem innen 5–9 virkedager. Du får sporingslenke på e-post når pakken sendes.'}</p>
          </details>
          <details>
            <summary>{en ? 'Can I return a portrait?' : 'Kan jeg angre kjøpet?'}</summary>
            <p>{en
              ? 'A portrait is made to order from your own photo, so the 14-day right of withdrawal does not apply. That is why you see the finished portrait before you pay. If the poster is damaged or misprinted, contact us and we will send a new one.'
              : 'Et portrett lages på bestilling etter ditt eget bilde, og er derfor unntatt angreretten på 14 dager. Derfor får du se det ferdige portrettet før du betaler. Er plakaten skadet eller feiltrykket, tar du kontakt, så sender vi en ny.'}</p>
          </details>
          <details>
            <summary>{en ? 'What happens to my photo?' : 'Hva skjer med bildet mitt?'}</summary>
            <p>{en
              ? 'The photo is used only to create your portrait and is not stored by us afterwards. The finished portrait is kept for 30 days so you can order it, and then deleted. Read more in our '
              : 'Bildet brukes bare til å lage portrettet ditt og lagres ikke hos oss etterpå. Det ferdige portrettet oppbevares i 30 dager slik at du kan bestille det, og slettes deretter. Les mer i '}
              <a href="/personvern">{en ? 'privacy policy' : 'personvernerklæringen'}</a>.</p>
          </details>
        </section>
      </main>

      <footer className="bunn">
        <a className="logo" href="/">Fjord<span>Fur</span></a>
        <nav aria-label={en ? 'Footer' : 'Bunnmeny'}>
          <a href="/tilbehor">{en ? 'Accessories' : 'Tilbehør'}</a>
          <a href="/blogg">{en ? 'Journal' : 'Blogg'}</a>
          <a href="/om-oss">{en ? 'About us' : 'Om oss'}</a>
          <a href="/sporing">{en ? 'Track order' : 'Spor bestilling'}</a>
          <a href="/vilkar">{en ? 'Terms' : 'Vilkår'}</a>
          <a href="/personvern">{en ? 'Privacy' : 'Personvern'}</a>
          <a href="mailto:contact.fjordfur@gmail.com">contact.fjordfur@gmail.com</a>
        </nav>
      </footer>
    </div>
  );
}

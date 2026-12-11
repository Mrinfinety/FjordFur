'use client';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../lib/useLanguage';
import { STILER, FORMATER, FRI_FRAKT_GRENSE, type StilId, type FormatId } from '../lib/portrett';

type Fase = 'tom' | 'klar' | 'maler' | 'ferdig';

interface KurvVare {
  id: number;
  name: string;
  nameEn?: string;
  price: number;
  quantity: number;
  portrettId?: string;
  format?: string;
  bilde?: string;
}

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
  const [lagtTil, setLagtTil] = useState(false);
  const [drar, setDrar] = useState(false);
  const filInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const kurv: KurvVare[] = JSON.parse(localStorage.getItem('fjordfur-cart') || '[]');
      setKurvAntall(kurv.reduce((sum, v) => sum + (v.quantity || 1), 0));
    } catch {}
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
    setLagtTil(false);
    try {
      const krympet = await krympBilde(fil);
      if (bildeUrl) URL.revokeObjectURL(bildeUrl);
      setBilde(krympet);
      setBildeUrl(URL.createObjectURL(krympet));
      setPortrett(null);
      setFase('klar');
    } catch {
      setFeil(FEIL.ikke_bilde[lang]);
    }
  }

  async function lagPortrett() {
    if (!bilde || fase === 'maler') return;
    setFeil(null);
    setLagtTil(false);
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

  function leggIKurv() {
    if (!portrett) return;
    const f = FORMATER.find(x => x.id === format)!;
    const s = STILER.find(x => x.id === portrett.stil)!;
    try {
      const kurv: KurvVare[] = JSON.parse(localStorage.getItem('fjordfur-cart') || '[]');
      const finnes = kurv.find(v => v.portrettId === portrett.id && v.format === f.id);
      if (finnes) finnes.quantity = (finnes.quantity || 1) + 1;
      else kurv.push({
        id: Date.now(),
        name: `Dyreportrett, ${s.navn.toLowerCase()} – ${f.navn}`,
        nameEn: `Pet portrait, ${s.navnEn.toLowerCase()} – ${f.navn}`,
        price: f.pris,
        quantity: 1,
        portrettId: portrett.id,
        format: f.id,
        bilde: portrett.url,
      });
      localStorage.setItem('fjordfur-cart', JSON.stringify(kurv));
      setKurvAntall(kurv.reduce((sum, v) => sum + (v.quantity || 1), 0));
      setLagtTil(true);
    } catch {}
  }

  const valgtFormat = FORMATER.find(f => f.id === format)!;
  const visStil = STILER.find(s => s.id === (fase === 'ferdig' && portrett ? portrett.stil : stil))!;
  const stilEndret = fase === 'ferdig' && portrett && portrett.stil !== stil;

  return (
    <div className="ff">
      <style>{CSS}</style>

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
                <p className="steg-hjelp">
                  {en ? 'Free to try. Takes about a minute.' : 'Gratis å prøve. Tar omtrent ett minutt.'}
                </p>
              </li>
            </ol>

            {feil && <p className="feil" role="alert">{feil}</p>}

            {fase === 'ferdig' && portrett && (
              <div className="bestill">
                <h2>{en ? 'Size' : 'Størrelse'}</h2>
                <div className="formater" role="radiogroup" aria-label={en ? 'Size' : 'Størrelse'}>
                  {FORMATER.map(f => (
                    <label key={f.id} className={`format${format === f.id ? ' valgt' : ''}`}>
                      <input type="radio" name="format" value={f.id} checked={format === f.id}
                        onChange={() => { setFormat(f.id); setLagtTil(false); }} />
                      <span className="format-navn">{f.navn}</span>
                      <span className="format-pris">{en ? `NOK ${f.pris}` : `${f.pris} kr`}</span>
                    </label>
                  ))}
                </div>
                {lagtTil ? (
                  <div className="lagt-til" role="status">
                    <p>{en ? 'Added to cart.' : 'Lagt i handlekurven.'}</p>
                    <a className="knapp primar" href="/handlekurv">{en ? 'Go to cart' : 'Gå til handlekurven'}</a>
                  </div>
                ) : (
                  <button className="knapp primar" onClick={leggIKurv}>
                    {en ? `Add to cart, NOK ${valgtFormat.pris}` : `Legg i handlekurven, ${valgtFormat.pris} kr`}
                  </button>
                )}
                <p className="steg-hjelp">
                  {valgtFormat.pris >= FRI_FRAKT_GRENSE
                    ? (en ? 'Free shipping on this size.' : 'Gratis frakt på denne størrelsen.')
                    : (en ? `Shipping NOK 99. Free over NOK ${FRI_FRAKT_GRENSE}.` : `Frakt 99 kr. Gratis over ${FRI_FRAKT_GRENSE} kr.`)}
                  {' '}
                  {en ? 'Frame not included.' : 'Ramme følger ikke med.'}
                </p>
              </div>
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

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,400..600,50&family=Figtree:wght@400;500;600&display=swap');

.ff {
  --vegg: #1f4a4c;
  --vegg-dyp: #173a3c;
  --messing: #c9a45c;
  --rogn: #d9472f;
  --rogn-dyp: #b93620;
  --skodde: #eef2ee;
  --blekk: #142322;
  --daempet: #5a6b69;
  --display: 'Fraunces', Georgia, serif;
  --tekst: 'Figtree', system-ui, sans-serif;
  font-family: var(--tekst);
  color: var(--blekk);
  background: var(--skodde);
  font-size: 17px;
  line-height: 1.55;
}
.ff *, .ff *::before, .ff *::after { box-sizing: border-box; margin: 0; padding: 0; }
.ff a { color: inherit; }
.ff :focus-visible { outline: 3px solid var(--messing); outline-offset: 3px; border-radius: 2px; }

/* Veggen */
.ff .vegg {
  background:
    radial-gradient(120% 80% at 70% 0%, rgba(255,255,255,0.07), transparent 60%),
    linear-gradient(var(--vegg), var(--vegg-dyp));
  color: #f3f1e8;
  padding: 0 clamp(20px, 5vw, 64px) clamp(48px, 7vw, 96px);
}
.ff .nav {
  display: flex; align-items: center; justify-content: space-between;
  height: 72px; max-width: 1180px; margin: 0 auto;
}
.ff .logo {
  font-family: var(--display); font-size: 24px; font-weight: 500;
  text-decoration: none; letter-spacing: -0.01em;
}
.ff .logo span { color: var(--messing); }
.ff .nav-lenker { display: flex; align-items: center; gap: clamp(14px, 2.4vw, 30px); font-size: 15px; }
.ff .nav-lenker a { text-decoration: none; }
.ff .nav-lenker a:hover, .ff .sprak:hover { text-decoration: underline; text-underline-offset: 4px; }
.ff .sprak { background: none; border: 0; color: inherit; font: inherit; cursor: pointer; }
.ff .kurv { border: 1px solid rgba(243,241,232,0.45); padding: 7px 14px; border-radius: 999px; }

.ff .atelier {
  max-width: 1180px; margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  grid-template-areas: "intro ramme" "verktoy ramme";
  column-gap: clamp(32px, 6vw, 96px);
  align-items: start;
  padding-top: clamp(24px, 5vw, 64px);
}
.ff .intro { grid-area: intro; }
.ff h1 {
  font-family: var(--display);
  font-weight: 400;
  font-size: clamp(38px, 5.6vw, 68px);
  line-height: 1.04;
  letter-spacing: -0.02em;
  max-width: 13ch;
}
.ff .ingress { margin-top: 22px; max-width: 46ch; font-size: 18px; color: #d6dcd3; }

/* Rammen */
.ff .ramme-kol { grid-area: ramme; display: flex; flex-direction: column; align-items: center; position: sticky; top: 24px; }
.ff .ramme {
  width: min(100%, 420px);
  padding: 14px;
  background: linear-gradient(135deg, #dcb873, #a88442 45%, #caa55e 55%, #8f6d33);
  box-shadow:
    inset 0 0 0 1px rgba(0,0,0,0.25),
    inset 0 0 0 5px rgba(255,255,255,0.12),
    0 2px 0 rgba(0,0,0,0.25),
    0 34px 50px -18px rgba(5, 20, 20, 0.75);
}
.ff .ramme.drar { outline: 3px dashed #fff; outline-offset: 6px; }
.ff .passepartout { background: #fbfaf5; padding: clamp(18px, 7%, 34px); box-shadow: inset 0 0 0 1px rgba(0,0,0,0.18); }
.ff .lerret {
  position: relative; aspect-ratio: 3 / 4; overflow: hidden;
  background: #e4e7df;
  box-shadow: inset 0 1px 4px rgba(0,0,0,0.28);
}
.ff .lerret img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ff .lerret img.under-arbeid { filter: grayscale(0.7) contrast(0.9) brightness(1.05); }
.ff .lerret img.ferdig-bilde { animation: ff-avduk 900ms cubic-bezier(.2,.7,.2,1) both; }
@keyframes ff-avduk {
  from { clip-path: inset(0 0 100% 0); filter: saturate(0.3); }
  to { clip-path: inset(0 0 0 0); filter: none; }
}
.ff .slipp {
  position: absolute; inset: 0; width: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  background: none; border: 0; cursor: pointer; color: var(--blekk); font: inherit; padding: 24px; text-align: center;
}
.ff .slipp::before {
  content: ''; position: absolute; inset: 12px; border: 1.5px dashed #9aa8a2;
}
.ff .slipp:hover::before { border-color: var(--vegg); }
.ff .slipp-tittel { font-family: var(--display); font-size: 22px; line-height: 1.2; max-width: 12ch; }
.ff .slipp-hjelp { font-size: 14px; color: var(--daempet); }
.ff .maler {
  position: absolute; left: 0; right: 0; bottom: 0;
  padding: 14px 16px; background: rgba(20,35,34,0.82); color: #fff; font-size: 15px;
  display: flex; align-items: center; gap: 12px;
}
.ff .pensel {
  width: 34px; height: 4px; border-radius: 2px; background: rgba(255,255,255,0.25); position: relative; overflow: hidden; flex-shrink: 0;
}
.ff .pensel::after {
  content: ''; position: absolute; inset: 0; width: 45%; background: var(--messing); border-radius: 2px;
  animation: ff-strok 1.4s ease-in-out infinite alternate;
}
@keyframes ff-strok { from { transform: translateX(-20%); } to { transform: translateX(145%); } }
.ff .skilt {
  margin-top: 22px; padding: 6px 18px;
  font-family: var(--display); font-size: 15px; color: #2b230f;
  background: linear-gradient(#e2c486, #c19c53);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.3);
}
.ff .vannmerke-note { margin-top: 10px; font-size: 14px; color: #c3cdc6; }

/* Stegene */
.ff .verktoy { grid-area: verktoy; margin-top: clamp(28px, 4vw, 48px); max-width: 520px; }
.ff .steg { list-style: none; counter-reset: steg; display: grid; gap: 26px; }
.ff .steg > li { counter-increment: steg; position: relative; padding-left: 52px; }
.ff .steg > li::before {
  content: counter(steg);
  position: absolute; left: 0; top: -3px;
  width: 34px; height: 34px; border-radius: 50%;
  display: grid; place-items: center;
  font-family: var(--display); font-size: 18px;
  border: 1px solid rgba(243,241,232,0.4); color: #f3f1e8;
}
.ff .steg > li.aktiv::before { background: var(--messing); border-color: var(--messing); color: #2b230f; }
.ff .steg > li.gjort::before { content: '✓'; font-family: var(--tekst); font-size: 16px; }
.ff .steg h2, .ff .bestill h2 { font-family: var(--display); font-weight: 500; font-size: 22px; line-height: 1.25; margin-bottom: 8px; }
.ff .steg-hjelp { font-size: 15px; color: #c3cdc6; margin: 0 0 12px; max-width: 44ch; }
.ff .steg .knapp + .steg-hjelp, .ff .bestill .steg-hjelp { margin: 12px 0 0; }

.ff .knapp {
  display: inline-block; font: inherit; font-weight: 600; font-size: 16px;
  padding: 13px 24px; border-radius: 4px; border: 0; cursor: pointer; text-decoration: none; text-align: center;
}
.ff .knapp.primar { background: var(--rogn); color: #fff; }
.ff .knapp.primar:hover:not(:disabled) { background: var(--rogn-dyp); }
.ff .knapp.sekundar { background: transparent; color: #f3f1e8; box-shadow: inset 0 0 0 1.5px rgba(243,241,232,0.6); }
.ff .knapp.sekundar:hover:not(:disabled) { box-shadow: inset 0 0 0 1.5px #fff; }
.ff .knapp:disabled { opacity: 0.45; cursor: not-allowed; }

.ff .stiler { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ff .stil {
  display: flex; align-items: center; gap: 12px; padding: 10px; cursor: pointer;
  border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(243,241,232,0.25);
}
.ff .stil.valgt { background: rgba(243,241,232,0.1); box-shadow: inset 0 0 0 2px var(--messing); }
.ff .stil input, .ff .format input { position: absolute; opacity: 0; pointer-events: none; }
.ff .stil:has(input:focus-visible), .ff .format:has(input:focus-visible) { outline: 3px solid var(--messing); outline-offset: 3px; }
.ff .stil-tekst { display: flex; flex-direction: column; min-width: 0; }
.ff .stil-navn { font-weight: 600; font-size: 16px; }
.ff .stil-kort { font-size: 13px; line-height: 1.35; color: #c3cdc6; }
.ff .prove { width: 44px; height: 56px; flex-shrink: 0; border-radius: 2px; box-shadow: 0 0 0 1px rgba(0,0,0,0.3); }
.ff .prove-olje { background: radial-gradient(60% 50% at 45% 42%, #c98a4b, #6b3f22 55%, #2a2a1c 100%); }
.ff .prove-akvarell { background: radial-gradient(45% 40% at 40% 40%, rgba(88,150,170,0.75), transparent 70%), radial-gradient(40% 35% at 65% 62%, rgba(226,150,120,0.7), transparent 70%), #fbfaf5; }
.ff .prove-strek { background: #f6f2e8 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 56'%3E%3Cpath d='M12 40c-2-9 1-17 7-20l-2-9 7 6c3-1 6 0 8 2l5-7v11c3 5 2 12-2 17' fill='none' stroke='%23111' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / cover; }
.ff .prove-pop { background: conic-gradient(from 210deg at 50% 55%, #f2b632 0 25%, #e4572e 0 55%, #2f6f8f 0 80%, #f2b632 0); }

.ff .feil { margin-top: 22px; padding: 14px 16px; background: #fbe9e5; color: #7a1d0f; border-left: 4px solid var(--rogn); font-size: 16px; }

.ff .bestill { margin-top: 30px; padding-top: 26px; border-top: 1px solid rgba(243,241,232,0.22); }
.ff .formater { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
.ff .format {
  display: flex; flex-direction: column; gap: 2px; padding: 12px; cursor: pointer;
  border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(243,241,232,0.25);
}
.ff .format.valgt { background: rgba(243,241,232,0.1); box-shadow: inset 0 0 0 2px var(--messing); }
.ff .format-navn { font-weight: 600; font-size: 15px; white-space: nowrap; }
.ff .format-pris { font-size: 15px; color: #d6dcd3; font-variant-numeric: tabular-nums; }
.ff .lagt-til { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }

/* Under veggen */
.ff main { padding: 0 clamp(20px, 5vw, 64px); }
.ff .seksjon { max-width: 1180px; margin: 0 auto; padding: clamp(56px, 8vw, 104px) 0; }
.ff .seksjon + .seksjon { border-top: 1px solid #d3dbd4; }
.ff .seksjon h2 { font-family: var(--display); font-weight: 400; font-size: clamp(28px, 3.4vw, 40px); line-height: 1.12; letter-spacing: -0.015em; }
.ff .seksjon h3 { font-family: var(--display); font-weight: 500; font-size: 21px; line-height: 1.25; margin-bottom: 10px; }
.ff .seksjon p { color: #33433f; max-width: 62ch; }
.ff .fakta-rutenett { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 4vw, 56px); margin-top: 36px; }

.ff .storrelser { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(32px, 6vw, 96px); align-items: center; }
.ff .str-tekst p { margin-top: 16px; }
.ff .str-tekst table { margin-top: 26px; border-collapse: collapse; width: 100%; max-width: 340px; font-size: 17px; }
.ff .str-tekst th, .ff .str-tekst td { padding: 10px 0; border-bottom: 1px solid #d3dbd4; text-align: left; font-weight: 500; }
.ff .str-tekst td { text-align: right; font-variant-numeric: tabular-nums; }
.ff .str-tegning { position: relative; width: 100%; max-width: 420px; aspect-ratio: 5 / 7; justify-self: center; }
.ff .ark {
  position: absolute; left: 0; bottom: 0;
  background: #fbfaf5; box-shadow: inset 0 0 0 1.5px var(--vegg), 0 6px 14px -8px rgba(20,35,34,0.5);
}
.ff .ark span { position: absolute; top: 8px; right: 10px; font-size: 13px; color: var(--vegg); font-weight: 600; white-space: nowrap; }

.ff .sporsmal h2 { margin-bottom: 20px; }
.ff .sporsmal details { border-bottom: 1px solid #d3dbd4; max-width: 760px; }
.ff .sporsmal summary { cursor: pointer; padding: 18px 0; font-weight: 600; font-size: 18px; list-style-position: outside; }
.ff .sporsmal details p { padding: 0 0 20px; }
.ff .sporsmal a { text-underline-offset: 3px; }

.ff .bunn {
  background: var(--blekk); color: #cfd8d2;
  padding: 40px clamp(20px, 5vw, 64px);
  display: flex; flex-wrap: wrap; gap: 20px 48px; align-items: baseline; justify-content: space-between;
}
.ff .bunn nav { display: flex; flex-wrap: wrap; gap: 10px 26px; font-size: 15px; }
.ff .bunn nav a { text-decoration: none; }
.ff .bunn nav a:hover { text-decoration: underline; text-underline-offset: 4px; }

@media (max-width: 860px) {
  .ff .atelier { grid-template-columns: 1fr; grid-template-areas: "intro" "ramme" "verktoy"; }
  .ff .ramme-kol { position: static; margin-top: 32px; }
  .ff .ramme { width: min(100%, 340px); }
  .ff .verktoy { max-width: none; }
  .ff .fakta-rutenett, .ff .storrelser { grid-template-columns: 1fr; }
  .ff .str-tegning { max-width: 300px; justify-self: start; }
  .ff .skjul-mobil { display: none; }
}
@media (max-width: 480px) {
  .ff { font-size: 16px; }
  .ff .stiler { grid-template-columns: 1fr; }
  .ff .nav-lenker { gap: 12px; font-size: 14px; }
  .ff .kurv { padding: 6px 11px; }
}
@media (prefers-reduced-motion: reduce) {
  .ff .lerret img.ferdig-bilde, .ff .pensel::after { animation: none; }
}
`;

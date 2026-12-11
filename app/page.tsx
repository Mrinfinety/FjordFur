'use client';
import { useLanguage } from '../lib/useLanguage';
import { FORMATER, STILER } from '../lib/portrett';
import { STIL_EKSEMPLER, eksempelBilde } from '../lib/eksempler';
import { FF_CSS } from './components/ffStil';
import Atelier from './components/Atelier';
import Bunn from './components/Bunn';

const TITTEL = { no: 'Kjæledyret ditt, malt og klart for veggen', en: 'Your pet, painted and ready for the wall' };
const INGRESS = {
  no: 'Last opp et bilde og se portrettet etter omtrent ett minutt. Du betaler bare hvis du liker det. Vi trykker det som plakat og sender det hjem til deg.',
  en: 'Upload a photo and see the portrait in about a minute. You only pay if you like it. We print it as a poster and send it to your door.',
};

export default function Forside() {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';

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

      <Atelier lang={lang} setLang={setLang} tittel={TITTEL} ingress={INGRESS} />

      <main>
        <section className="seksjon" aria-labelledby="stil-tittel">
          <h2 id="stil-tittel">{en ? 'One dog, four ways to hang on the wall' : 'Én hund, fire måter å henge på veggen'}</h2>
          <p className="lede">
            {en
              ? 'Each style gives a different mood. Try as many as you like with your own photo before you decide.'
              : 'Hver stil gir en egen stemning. Prøv så mange du vil med ditt eget bilde før du bestemmer deg.'}
          </p>
          <ul className="stilrekke">
            {STILER.map(s => (
              <li key={s.id}>
                <figure>
                  <img
                    src={eksempelBilde(STIL_EKSEMPLER[s.id])}
                    alt={en
                      ? `Example portrait: ${s.navnEn.toLowerCase()} of a ${STIL_EKSEMPLER[s.id].dyr.en}`
                      : `Eksempelportrett: ${s.navn.toLowerCase()} av en ${STIL_EKSEMPLER[s.id].dyr.no}`}
                    width={840}
                    height={1120}
                    loading="lazy"
                  />
                  <figcaption>
                    <strong>{en ? s.navnEn : s.navn}</strong>
                    <span>{en ? s.kortEn : s.kort}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className="eks-note">
            {en
              ? 'The portraits on this page are examples we have made to show the styles. Yours is made from your own photo.'
              : 'Portrettene på denne siden er eksempler vi har laget for å vise stilene. Ditt lages fra ditt eget bilde.'}
          </p>
          <div className="videre">
            <a className="knapp primar" href="#topp">{en ? 'Try it with your own photo' : 'Prøv med ditt eget bilde'}</a>
          </div>
        </section>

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
              <p><a href="/gave-til-dyreeier">{en ? 'How to give a portrait' : 'Slik gir du bort et portrett'}</a></p>
            </div>
            <div>
              <h3>{en ? 'In memory of a pet' : 'Til minne om et dyr'}</h3>
              <p>{en
                ? 'An older photo works too, as long as the face is sharp and clearly visible. Try it first and see whether the portrait feels right.'
                : 'Et eldre bilde fungerer også, så lenge ansiktet er skarpt og godt synlig. Prøv først, og se om portrettet føles riktig.'}</p>
              <p><a href="/minneportrett">{en ? 'About memorial portraits' : 'Om minneportrett'}</a></p>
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

      <Bunn lang={lang} />
    </div>
  );
}

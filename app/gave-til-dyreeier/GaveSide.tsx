'use client';
import { useLanguage } from '../../lib/useLanguage';
import { FORMATER, FRI_FRAKT_GRENSE, FRAKT_PRIS } from '../../lib/portrett';
import { FF_CSS } from '../components/ffStil';
import Atelier from '../components/Atelier';
import Bunn from '../components/Bunn';

const TITTEL = { no: 'Gi et portrett av dyret deres', en: 'Give a portrait of their pet' };
const INGRESS = {
  no: 'Alt du trenger er et bilde. Last det opp, se portrettet etter omtrent ett minutt, og betal bare hvis det ble bra. Plakaten kan sendes rett hjem til den som skal få den.',
  en: 'All you need is a photo. Upload it, see the portrait in about a minute, and pay only if it turned out well. The poster can be sent straight to the person receiving it.',
};

export default function GaveSide() {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';
  const [liten, mellom, stor] = FORMATER;
  const kr = (n: number) => (en ? `NOK ${n}` : `${n} kr`);

  return (
    <div className="ff">
      <style>{FF_CSS}</style>

      <Atelier lang={lang} setLang={setLang} tittel={TITTEL} ingress={INGRESS} hendelse="besok_gave" />

      <main>
        <section className="seksjon" aria-labelledby="slik-tittel">
          <h2 id="slik-tittel">{en ? 'How to give a portrait' : 'Slik gir du bort et portrett'}</h2>
          <ol className="rekke">
            <li>
              <h3>{en ? 'Get hold of a photo' : 'Få tak i et bilde'}</h3>
              <p>{en
                ? 'Ask for a photo of the dog or cat, or use one you have been sent. A sharp photo in daylight where the face is clearly visible works best.'
                : 'Spør etter et bilde av hunden eller katten, eller bruk et du har fått tilsendt. Et skarpt bilde i dagslys der ansiktet er godt synlig, gir best resultat.'}</p>
            </li>
            <li>
              <h3>{en ? 'Create the portrait' : 'Lag portrettet'}</h3>
              <p>{en
                ? 'Upload the photo at the top of this page and choose a style. You see the result after about a minute and can try another style or a new version before you decide.'
                : 'Last opp bildet øverst på siden og velg stil. Du ser resultatet etter omtrent ett minutt, og kan prøve en annen stil eller en ny versjon før du bestemmer deg.'}</p>
            </li>
            <li>
              <h3>{en ? 'Choose where it goes' : 'Velg hvor det skal sendes'}</h3>
              <p>{en
                ? 'At checkout you enter the delivery address. Use your own if you want to wrap it yourself, or the recipient\'s if it should go straight to them.'
                : 'I kassen skriver du inn leveringsadressen. Bruk din egen hvis du vil pakke det inn selv, eller mottakerens hvis det skal rett hjem til dem.'}</p>
            </li>
          </ol>
        </section>

        <section className="seksjon todelt">
          <div>
            <h2>{en ? 'When to order' : 'Når bør du bestille?'}</h2>
            <p className="lede">{en
              ? 'Posters are printed to order and normally arrive within 5–9 business days. Order two weeks before the day and you have a good margin.'
              : 'Plakatene trykkes på bestilling og kommer normalt frem innen 5–9 virkedager. Bestiller du to uker før dagen, har du god margin.'}</p>
            <p>{en
              ? 'Running late? Send the portrait to your own email from this page and show it on the day. The poster follows when it is printed.'
              : 'Er du sent ute? Send portrettet til din egen e-post fra denne siden og vis det frem på dagen. Plakaten kommer når den er trykket.'}</p>
          </div>
          <div>
            <h2>{en ? 'Which size?' : 'Hvilken størrelse?'}</h2>
            <ul className="punkter">
              <li>{en
                ? `${liten.navn}, ${kr(liten.pris)}. For a shelf, a desk or a small wall.`
                : `${liten.navn}, ${kr(liten.pris)}. Til en hylle, et skrivebord eller en liten vegg.`}</li>
              <li>{en
                ? `${mellom.navn}, ${kr(mellom.pris)}. Fits most homes and is easy to find a frame for.`
                : `${mellom.navn}, ${kr(mellom.pris)}. Passer i de fleste hjem og er lett å finne ramme til.`}</li>
              <li>{en
                ? `${stor.navn}, ${kr(stor.pris)}. Fills the wall above a sofa or a bed.`
                : `${stor.navn}, ${kr(stor.pris)}. Fyller veggen over en sofa eller en seng.`}</li>
            </ul>
            <p>{en
              ? `Shipping is ${kr(FRAKT_PRIS)}, and free on orders over ${kr(FRI_FRAKT_GRENSE)}. The frame is not included. All three sizes fit standard frames.`
              : `Frakt koster ${kr(FRAKT_PRIS)}, og er gratis når du handler for over ${kr(FRI_FRAKT_GRENSE)}. Ramme følger ikke med. Alle tre størrelsene passer i vanlige rammer.`}</p>
          </div>
        </section>

        <section className="seksjon" aria-labelledby="anledning-tittel">
          <h2 id="anledning-tittel">{en ? 'Occasions it suits' : 'Anledninger det passer til'}</h2>
          <div className="fakta-rutenett">
            <div>
              <h3>{en ? 'Christmas and birthdays' : 'Jul og bursdag'}</h3>
              <p>{en
                ? 'For the person who is hard to buy for, but who always shows you pictures of the dog.'
                : 'Til den som er vanskelig å finne gave til, men som alltid viser deg bilder av hunden.'}</p>
            </div>
            <div>
              <h3>{en ? 'A new puppy or kitten' : 'Ny valp eller kattunge'}</h3>
              <p>{en
                ? 'A portrait from the first weeks, before they grow out of the look they have now.'
                : 'Et portrett fra de første ukene, før de vokser fra uttrykket de har nå.'}</p>
            </div>
            <div>
              <h3>{en ? 'A new home' : 'Innflytting'}</h3>
              <p>{en
                ? 'Something for the bare walls that is theirs alone, and not a poster everyone else has.'
                : 'Noe til de nakne veggene som bare er deres, og ikke en plakat alle andre har.'}</p>
            </div>
          </div>
        </section>

        <section className="seksjon sporsmal" aria-labelledby="spm-tittel">
          <h2 id="spm-tittel">{en ? 'Questions about giving a portrait' : 'Spørsmål om å gi bort et portrett'}</h2>
          <details>
            <summary>{en ? 'Can the poster be sent directly to the recipient?' : 'Kan plakaten sendes rett til mottakeren?'}</summary>
            <p>{en
              ? 'Yes. Enter the recipient\'s name and address as the delivery address at checkout. The order confirmation and receipt are sent to your email.'
              : 'Ja. Skriv inn mottakerens navn og adresse som leveringsadresse i kassen. Ordrebekreftelsen og kvitteringen kommer på e-post til deg.'}</p>
          </details>
          <details>
            <summary>{en ? 'What if I do not have a good photo?' : 'Hva om jeg ikke har et godt bilde?'}</summary>
            <p>{en
              ? 'Try the one you have. It costs nothing, and you see straight away whether the portrait works. If the animal is too small, dark or blurry in the photo, you are told so and can try another.'
              : 'Prøv det du har. Det koster ingenting, og du ser med en gang om portrettet fungerer. Er dyret for lite, mørkt eller uskarpt i bildet, får du beskjed og kan prøve et annet.'}</p>
          </details>
          <details>
            <summary>{en ? 'They have two pets. Can both be in the portrait?' : 'De har to dyr. Kan begge være med?'}</summary>
            <p>{en
              ? 'The portrait works best with one animal. If they have two, create one portrait of each and hang them side by side.'
              : 'Portrettet fungerer best med ett dyr. Har de to, kan du lage ett portrett av hvert og henge dem ved siden av hverandre.'}</p>
          </details>
          <details>
            <summary>{en ? 'Can the recipient exchange or return it?' : 'Kan mottakeren bytte eller returnere?'}</summary>
            <p>{en
              ? 'A portrait is made to order from a photo and is therefore exempt from the right of withdrawal. That is why you see the finished portrait before you pay. If the poster arrives damaged or misprinted, we send a new one.'
              : 'Et portrett lages på bestilling etter et bilde, og er derfor unntatt angreretten. Derfor får du se det ferdige portrettet før du betaler. Kommer plakaten frem skadet eller feiltrykket, sender vi en ny.'}</p>
          </details>
          <details>
            <summary>{en ? 'What happens to the photo I upload?' : 'Hva skjer med bildet jeg laster opp?'}</summary>
            <p>{en
              ? 'The photo is used only to create the portrait and is not stored by us afterwards. The finished portrait is kept for 30 days so you can order it, and then deleted. Read more in our '
              : 'Bildet brukes bare til å lage portrettet og lagres ikke hos oss etterpå. Det ferdige portrettet oppbevares i 30 dager slik at du kan bestille det, og slettes deretter. Les mer i '}
              <a href="/personvern">{en ? 'privacy policy' : 'personvernerklæringen'}</a>.</p>
          </details>
          <div className="videre">
            <a className="knapp primar" href="#topp">{en ? 'Create the portrait' : 'Lag portrettet'}</a>
            <a href="/minneportrett">{en ? 'A portrait in memory of a pet' : 'Portrett til minne om et dyr'}</a>
          </div>
        </section>
      </main>

      <Bunn lang={lang} />
    </div>
  );
}

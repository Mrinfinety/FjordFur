'use client';
import { useLanguage } from '../../lib/useLanguage';
import { FORMATER } from '../../lib/portrett';
import { FF_CSS } from '../components/ffStil';
import Atelier from '../components/Atelier';
import { MINNE_EKSEMPLER } from '../../lib/eksempler';
import Bunn from '../components/Bunn';

const TITTEL = { no: 'Til minne om en god venn', en: 'In memory of a good friend' };
const INGRESS = {
  no: 'Et bilde du allerede har, malt som et portrett du kan ha på veggen. Du ser det før du bestemmer deg, og det koster ingenting å prøve.',
  en: 'A photo you already have, painted as a portrait for your wall. You see it before you decide, and it costs nothing to try.',
};

export default function MinneSide() {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';
  const minst = FORMATER[0];
  const storst = FORMATER[FORMATER.length - 1];

  return (
    <div className="ff">
      <style>{FF_CSS}</style>

      <Atelier lang={lang} setLang={setLang} tittel={TITTEL} ingress={INGRESS} startStil="akvarell" hendelse="besok_minne" eksempler={MINNE_EKSEMPLER} />

      <main>
        <section className="seksjon stille" aria-labelledby="bilde-tittel">
          <h2 id="bilde-tittel">{en ? 'The photo you have is usually good enough' : 'Bildet du har er som regel godt nok'}</h2>
          <p className="lede">{en
            ? 'It does not have to be a new photo or a perfect one. What matters is that the face is sharp and clearly visible, and that you recognise the look.'
            : 'Det trenger ikke være et nytt bilde, eller et perfekt et. Det viktige er at ansiktet er skarpt og godt synlig, og at du kjenner igjen blikket.'}</p>
          <ul className="punkter">
            <li>{en
              ? 'Photos from your phone work well, older ones too.'
              : 'Bilder fra mobilen fungerer fint, også eldre bilder.'}</li>
            <li>{en
              ? 'If you only have a paper photo, take a picture of it in daylight, straight on and without glare.'
              : 'Har du bare et papirbilde, kan du ta bilde av det i dagslys, rett forfra og uten gjenskinn.'}</li>
            <li>{en
              ? 'If the animal is too small, dark or blurry, you are told so and can try another photo.'
              : 'Er dyret for lite, mørkt eller uskarpt i bildet, får du beskjed og kan prøve et annet.'}</li>
          </ul>

          <h3>{en ? 'A portrait is an interpretation' : 'Et portrett er en tolkning'}</h3>
          <p>{en
            ? 'The portrait is painted digitally by an AI image model from your photo. Markings, eye colour and expression follow the photo, but it is not a copy. That is why you see it before you order. If it does not feel right, create a new version, try another style or use a different photo.'
            : 'Portrettet males digitalt av en KI-bildemodell ut fra bildet ditt. Tegninger i pelsen, øyenfarge og uttrykk følger bildet, men det er ikke en kopi. Derfor får du se det før du bestiller. Føles det ikke riktig, kan du lage en ny versjon, prøve en annen stil eller bruke et annet bilde.'}</p>
        </section>

        <section className="seksjon stille" aria-labelledby="tid-tittel">
          <h2 id="tid-tittel">{en ? 'Take the time you need' : 'Ta den tiden du trenger'}</h2>
          <p className="lede">{en
            ? 'You do not have to decide today. We keep the portrait for 30 days.'
            : 'Du trenger ikke bestemme deg i dag. Vi tar vare på portrettet i 30 dager.'}</p>
          <p>{en
            ? 'When the portrait is ready, you can send it to your own email or copy a link to it. Look at it again tomorrow, or show it to the others who knew them. You order when it feels right, or not at all.'
            : 'Når portrettet er ferdig, kan du sende det til din egen e-post eller kopiere en lenke til det. Se på det igjen i morgen, eller vis det til de andre som kjente dem. Du bestiller når det føles riktig, eller lar det være.'}</p>

          <h3>{en ? 'For someone who is grieving' : 'Til noen som sørger'}</h3>
          <p>{en
            ? 'A memorial portrait can be a strong gift. If you are unsure whether the time is right, send them the link to the portrait first and let them choose. At checkout you can have the poster sent straight to them.'
            : 'Et minneportrett kan være en sterk gave. Er du usikker på om tiden er riktig, kan du sende lenken til portrettet først, og la dem velge selv. I kassen kan du sende plakaten rett hjem til dem.'}</p>
        </section>

        <section className="seksjon sporsmal" aria-labelledby="spm-tittel">
          <h2 id="spm-tittel">{en ? 'Questions about memorial portraits' : 'Spørsmål om minneportrett'}</h2>
          <details>
            <summary>{en ? 'What does it cost?' : 'Hva koster det?'}</summary>
            <p>{en
              ? `Creating and viewing the portrait is free. You pay only if you order it printed as a poster: from NOK ${minst.pris} for ${minst.navn} to NOK ${storst.pris} for ${storst.navn}.`
              : `Det er gratis å lage og se portrettet. Du betaler bare hvis du bestiller det trykket som plakat: fra ${minst.pris} kr for ${minst.navn} til ${storst.pris} kr for ${storst.navn}.`}</p>
          </details>
          <details>
            <summary>{en ? 'Can a name or dates be printed on the portrait?' : 'Kan navn eller årstall stå på portrettet?'}</summary>
            <p>{en
              ? 'Not yet. The portrait is printed without text.'
              : 'Ikke ennå. Portrettet trykkes uten tekst.'}</p>
          </details>
          <details>
            <summary>{en ? 'Which style suits a memorial portrait?' : 'Hvilken stil passer til et minneportrett?'}</summary>
            <p>{en
              ? 'That is a matter of taste. Watercolour is light and soft, oil painting is darker and more classic, and line drawing is the simplest. Watercolour is selected when you open this page, and you can change it freely.'
              : 'Det er en smakssak. Akvarell er lys og myk, oljemaleri er mørkere og mer klassisk, og strektegning er den enkleste. Akvarell er valgt når du åpner denne siden, og du kan bytte fritt.'}</p>
          </details>
          <details>
            <summary>{en ? 'How long does delivery take?' : 'Hvor lang er leveringstiden?'}</summary>
            <p>{en
              ? 'The poster is printed to order and normally arrives within 5–9 business days. You get a tracking link by email when the parcel ships.'
              : 'Plakaten trykkes på bestilling og kommer normalt frem innen 5–9 virkedager. Du får sporingslenke på e-post når pakken sendes.'}</p>
          </details>
          <details>
            <summary>{en ? 'What happens to my photo?' : 'Hva skjer med bildet mitt?'}</summary>
            <p>{en
              ? 'The photo is used only to create the portrait and is not stored by us afterwards. The finished portrait is kept for 30 days, and then deleted. Read more in our '
              : 'Bildet brukes bare til å lage portrettet og lagres ikke hos oss etterpå. Det ferdige portrettet oppbevares i 30 dager, og slettes deretter. Les mer i '}
              <a href="/personvern">{en ? 'privacy policy' : 'personvernerklæringen'}</a>.</p>
          </details>
          <div className="videre">
            <a className="knapp omriss" href="#topp">{en ? 'Try with a photo' : 'Prøv med et bilde'}</a>
          </div>
        </section>
      </main>

      <Bunn lang={lang} />
    </div>
  );
}

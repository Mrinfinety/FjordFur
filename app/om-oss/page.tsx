'use client';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../lib/useLanguage';
import { FF_CSS } from '../components/ffStil';
import Nav from '../components/Nav';
import Bunn from '../components/Bunn';
import { lesKurvAntall } from '../components/Bestill';

export default function OmOss() {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';
  const [kurvAntall, setKurvAntall] = useState(0);

  useEffect(() => { setKurvAntall(lesKurvAntall()); }, []);

  return (
    <div className="ff">
      <style>{FF_CSS}</style>
      <div className="topp">
        <Nav lang={lang} setLang={setLang} kurvAntall={kurvAntall} />
      </div>

      <main>
        <div className="side">
          <h1>{en ? 'About FjordFur' : 'Om FjordFur'}</h1>

          <section className="seksjon stille" style={{ paddingTop: 28 }}>
            <p className="lede">{en
              ? 'FjordFur makes personal portraits of dogs, cats and other pets. You upload a photo, the portrait is painted digitally in the style you choose, and we print it as a poster and send it to your door.'
              : 'FjordFur lager personlige portretter av hunder, katter og andre kjæledyr. Du laster opp et bilde, portrettet males digitalt i stilen du velger, og vi trykker det som plakat og sender det hjem til deg.'}</p>

            <h3>{en ? 'You see it before you pay' : 'Du ser det før du betaler'}</h3>
            <p>{en
              ? 'Creating a portrait costs nothing. You see the finished result first, and pay only if you want it printed. We think that is the only fair way to sell something that is made for you alone.'
              : 'Det koster ingenting å lage et portrett. Du ser det ferdige resultatet først, og betaler bare hvis du vil ha det trykket. Vi mener det er den eneste rimelige måten å selge noe som lages bare til deg.'}</p>

            <h3>{en ? 'Open about how it is made' : 'Åpne om hvordan det lages'}</h3>
            <p>{en
              ? 'The portraits are created by an AI image model from your photo. No one draws them by hand. That is why a portrait is ready in about a minute, and why you can try several styles before you decide.'
              : 'Portrettene lages av en KI-bildemodell ut fra bildet ditt. Ingen tegner dem for hånd. Derfor er et portrett klart på omtrent ett minutt, og derfor kan du prøve flere stiler før du bestemmer deg.'}</p>

            <h3>{en ? 'Printed when you order' : 'Trykket når du bestiller'}</h3>
            <p>{en
              ? 'We keep no stock of posters. Each one is printed on matte paper when the order comes in, and normally arrives within 5–9 business days. If it arrives damaged or misprinted, we send a new one.'
              : 'Vi har ikke plakater på lager. Hver plakat trykkes på matt papir når bestillingen kommer inn, og kommer normalt frem innen 5–9 virkedager. Kommer den frem skadet eller feiltrykket, sender vi en ny.'}</p>

            <h3>{en ? 'Your photo stays yours' : 'Bildet ditt er ditt'}</h3>
            <p>{en
              ? 'The photo you upload is used only to create your portrait and is not stored afterwards. The finished portrait is kept for 30 days so you can order it, and then deleted. Details are in the '
              : 'Bildet du laster opp brukes bare til å lage portrettet ditt, og lagres ikke etterpå. Det ferdige portrettet oppbevares i 30 dager slik at du kan bestille det, og slettes deretter. Detaljene står i '}
              <a href="/personvern">{en ? 'privacy policy' : 'personvernerklæringen'}</a>.</p>
          </section>

          <section className="seksjon todelt">
            <div>
              <h2>{en ? 'Contact' : 'Kontakt'}</h2>
              <p className="lede">
                <a href="mailto:contact.fjordfur@gmail.com">contact.fjordfur@gmail.com</a>
              </p>
              <p>{en
                ? 'We reply within 1–2 business days. Include the order number if your question is about an order.'
                : 'Vi svarer innen 1–2 virkedager. Ta med ordrenummeret hvis spørsmålet gjelder en bestilling.'}</p>
            </div>
            <div>
              <h2>{en ? 'The company' : 'Selskapet'}</h2>
              <p className="lede">{en ? 'FjordFur is a Norwegian online store. Org.nr. 930 795 593.' : 'FjordFur er en norsk nettbutikk. Org.nr. 930 795 593.'}</p>
              <p>{en
                ? 'Besides portraits we sell a small range of accessories for dogs and cats. Accessories have a 14-day right of withdrawal. Portraits are made to order and are exempt from it. '
                : 'I tillegg til portretter selger vi et lite utvalg tilbehør til hund og katt. Tilbehør har 14 dagers angrerett. Portretter lages på bestilling og er unntatt fra den. '}
                <a href="/vilkar">{en ? 'Terms' : 'Vilkår'}</a></p>
            </div>
          </section>

          <div className="videre">
            <a className="knapp primar" href="/">{en ? 'Create a portrait' : 'Lag et portrett'}</a>
            <a href="/gave-til-dyreeier">{en ? 'Give one as a gift' : 'Gi et i gave'}</a>
          </div>
        </div>
      </main>

      <Bunn lang={lang} />
    </div>
  );
}

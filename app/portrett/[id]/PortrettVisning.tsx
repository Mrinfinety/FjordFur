'use client';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../../lib/useLanguage';
import { FORMATER, STILER, type FormatId, type StilId } from '../../../lib/portrett';
import { FF_CSS } from '../../components/ffStil';
import Bestill, { lesKurvAntall } from '../../components/Bestill';
import Nav from '../../components/Nav';

export default function PortrettVisning({ portrett, nede = false }: { portrett: { id: string; url: string; stil: StilId } | null; nede?: boolean }) {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';
  const [format, setFormat] = useState<FormatId>('30x40');
  const [kurvAntall, setKurvAntall] = useState(0);

  useEffect(() => { setKurvAntall(lesKurvAntall()); }, []);

  const stil = portrett ? STILER.find(s => s.id === portrett.stil) : undefined;
  const valgt = FORMATER.find(f => f.id === format)!;

  return (
    <div className="ff">
      <style>{FF_CSS}</style>
      <div className="vegg" style={{ minHeight: '100vh' }}>
        <Nav lang={lang} setLang={setLang} kurvAntall={kurvAntall} />

        {portrett ? (
          <div className="enkel">
            <div className="ramme-kol">
              <div className="ramme">
                <div className="passepartout">
                  <div className="lerret">
                    <img src={portrett.url} alt={en ? 'Your portrait' : 'Portrettet ditt'} />
                  </div>
                </div>
              </div>
              <p className="skilt">{en ? stil?.navnEn : stil?.navn}, {valgt.navn}</p>
              <p className="vannmerke-note">
                {en ? 'The FjordFur watermark is not printed.' : 'FjordFur-merket kommer ikke med på trykket.'}
              </p>
            </div>
            <div>
              <h1>{en ? 'Your portrait is ready to print' : 'Portrettet ditt er klart for trykk'}</h1>
              <p className="ingress" style={{ marginBottom: 32 }}>
                {en
                  ? 'Choose a size and we print it as a poster on matte paper and send it to your door.'
                  : 'Velg størrelse, så trykker vi det som plakat på matt papir og sender det hjem til deg.'}
              </p>
              <Bestill portrett={portrett} lang={lang} format={format} settFormat={setFormat} onKurv={setKurvAntall} />
            </div>
          </div>
        ) : nede ? (
          <div className="utlopt">
            <h1>{en ? 'We cannot show the portrait right now' : 'Vi får ikke vist portrettet akkurat nå'}</h1>
            <p>
              {en
                ? 'Your portrait is still saved. Try again in a few minutes.'
                : 'Portrettet ditt er fortsatt lagret. Prøv igjen om noen minutter.'}
            </p>
            <a className="knapp primar" href="">{en ? 'Try again' : 'Prøv igjen'}</a>
          </div>
        ) : (
          <div className="utlopt">
            <h1>{en ? 'This portrait is no longer saved' : 'Dette portrettet er ikke lagret lenger'}</h1>
            <p>
              {en
                ? 'We keep portraits for 30 days. Upload the photo again and you will have a new one in about a minute.'
                : 'Vi tar vare på portretter i 30 dager. Last opp bildet på nytt, så har du et nytt på omtrent ett minutt.'}
            </p>
            <a className="knapp primar" href="/">{en ? 'Create a new portrait' : 'Lag et nytt portrett'}</a>
          </div>
        )}
      </div>
    </div>
  );
}

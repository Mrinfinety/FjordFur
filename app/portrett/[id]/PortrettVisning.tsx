'use client';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../../lib/useLanguage';
import { FORMATER, STILER, type FormatId, type StilId } from '../../../lib/portrett';
import { FF_CSS } from '../../components/ffStil';
import Bestill, { lesKurvAntall } from '../../components/Bestill';

export default function PortrettVisning({ portrett }: { portrett: { id: string; url: string; stil: StilId } | null }) {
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
        <nav className="nav" aria-label={en ? 'Main' : 'Hovedmeny'}>
          <a className="logo" href="/">Fjord<span>Fur</span></a>
          <div className="nav-lenker">
            <a href="/">{en ? 'New portrait' : 'Nytt portrett'}</a>
            <button className="sprak" onClick={() => setLang(en ? 'no' : 'en')}>{en ? 'Norsk' : 'English'}</button>
            <a href="/handlekurv" className="kurv">{en ? 'Cart' : 'Handlekurv'} ({kurvAntall})</a>
          </div>
        </nav>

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

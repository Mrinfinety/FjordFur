'use client';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../lib/useLanguage';
import { FF_CSS } from '../components/ffStil';
import Nav from '../components/Nav';

interface Kjopt { portrett: boolean; tilbehor: boolean }

export default function Takk() {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';
  const [ordreNr, setOrdreNr] = useState<string | null>(null);
  const [kjopt, setKjopt] = useState<Kjopt>({ portrett: true, tilbehor: false });

  useEffect(() => {
    // Stripe sender kunden hit med betalingens ID. Bare da er kurven betalt og kan tømmes.
    const okt = new URLSearchParams(window.location.search).get('ordre');
    if (!okt || !/^cs_[A-Za-z0-9_]{10,}$/.test(okt)) return;
    setOrdreNr(`FF-${okt.slice(-12)}`);
    try {
      const kurv: { portrettId?: string }[] = JSON.parse(localStorage.getItem('fjordfur-cart') || '[]');
      if (kurv.length) setKjopt({ portrett: kurv.some(v => v.portrettId), tilbehor: kurv.some(v => !v.portrettId) });
      localStorage.removeItem('fjordfur-cart');
    } catch {}
  }, []);

  return (
    <div className="ff">
      <style>{FF_CSS}</style>
      <div className="vegg" style={{ minHeight: '100vh' }}>
        <Nav lang={lang} setLang={setLang} kurvAntall={0} />

        <div className="takk">
          <h1>{en ? 'Thank you for your order' : 'Takk for bestillingen'}</h1>
          <p className="ingress">
            {ordreNr && <>{en ? 'Order number' : 'Ordrenummer'} {ordreNr}. </>}
            {en
              ? 'Payment is received. This is what happens next.'
              : 'Betalingen er mottatt. Dette skjer videre.'}
          </p>

          <ol className="steg">
            <li>
              <h2>{en ? 'Confirmation by email' : 'Bekreftelse på e-post'}</h2>
              <p>{en
                ? 'You receive an order confirmation within a few minutes. Check the spam folder if you do not see it.'
                : 'Du får en ordrebekreftelse i løpet av noen minutter. Se i søppelposten hvis den ikke dukker opp.'}</p>
            </li>
            {kjopt.portrett && (
              <li>
                <h2>{en ? 'The portrait is printed' : 'Portrettet trykkes'}</h2>
                <p>{en
                  ? 'The poster is printed to order on matte paper and packed for shipping.'
                  : 'Plakaten trykkes på bestilling på matt papir og pakkes for sending.'}</p>
              </li>
            )}
            <li>
              <h2>{en ? 'Tracking when it ships' : 'Sporing når pakken sendes'}</h2>
              <p>
                {kjopt.portrett && (en
                  ? 'You get a tracking link by email. Portraits normally arrive within 5–9 business days. '
                  : 'Du får sporingslenke på e-post. Portretter kommer normalt frem innen 5–9 virkedager. ')}
                {kjopt.tilbehor && (en
                  ? 'Accessories are shipped separately and arrive within 2–3 weeks.'
                  : 'Tilbehør sendes for seg og kommer frem innen 2–3 uker.')}
              </p>
            </li>
          </ol>

          <div className="videre">
            <a className="knapp primar" href="/">{en ? 'Create another portrait' : 'Lag et portrett til'}</a>
            <a href="/sporing">{en ? 'Track an order' : 'Spor en bestilling'}</a>
          </div>
        </div>
      </div>
    </div>
  );
}

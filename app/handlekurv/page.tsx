'use client';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../lib/useLanguage';
import { FRI_FRAKT_GRENSE, FRAKT_PRIS } from '../../lib/portrett';
import { FF_CSS } from '../components/ffStil';
import Nav from '../components/Nav';
import Bunn from '../components/Bunn';

interface Vare {
  id: number;
  name: string;
  nameEn?: string;
  price: number;
  cjId?: string;
  variantId?: string;
  portrettId?: string;
  format?: string;
  bilde?: string;
  quantity: number;
}

/** Kassen tar imot høyst ti av samme vare. */
const MAKS_ANTALL = 10;

export default function HandlekurvSide() {
  const { lang, setLang } = useLanguage();
  const en = lang === 'en';
  const [varer, setVarer] = useState<Vare[]>([]);
  const [lest, setLest] = useState(false);
  const [betaler, setBetaler] = useState(false);
  const [feil, setFeil] = useState<string | null>(null);

  useEffect(() => {
    try {
      const lagret = localStorage.getItem('fjordfur-cart');
      if (lagret) setVarer(JSON.parse(lagret).map((v: Vare) => ({ ...v, quantity: v.quantity || 1 })));
    } catch {}
    setLest(true);

    // Kommer kunden tilbake fra betalingssiden med tilbakeknappen, skal knappen virke igjen.
    const tilbake = () => setBetaler(false);
    window.addEventListener('pageshow', tilbake);
    return () => window.removeEventListener('pageshow', tilbake);
  }, []);

  function oppdater(neste: Vare[]) {
    setVarer(neste);
    setFeil(null);
    try { localStorage.setItem('fjordfur-cart', JSON.stringify(neste)); } catch {}
  }

  const endreAntall = (idx: number, delta: number) =>
    oppdater(varer.map((v, i) => (i === idx ? { ...v, quantity: Math.min(MAKS_ANTALL, Math.max(1, v.quantity + delta)) } : v)));
  const fjern = (idx: number) => oppdater(varer.filter((_, i) => i !== idx));

  const kr = (n: number) => (en ? `NOK ${n}` : `${n} kr`);
  const antall = varer.reduce((sum, v) => sum + v.quantity, 0);
  const delsum = varer.reduce((sum, v) => sum + v.price * v.quantity, 0);
  const frakt = delsum >= FRI_FRAKT_GRENSE ? 0 : FRAKT_PRIS;
  const harPortrett = varer.some(v => v.portrettId);
  const harTilbehor = varer.some(v => !v.portrettId);

  async function gaTilBetaling() {
    if (varer.length === 0 || betaler) return;
    setBetaler(true);
    setFeil(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, items: varer }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.url) {
        // Kurven beholdes til betalingen er gjennomført, så den er der hvis kunden angrer seg og går tilbake.
        window.location.href = data.url;
        return;
      }
      setFeil(typeof data.error === 'string' && data.error
        ? data.error
        : (en ? 'Checkout did not open. Try again in a moment.' : 'Kassen åpnet seg ikke. Prøv igjen om litt.'));
    } catch {
      setFeil(en
        ? 'We could not reach checkout. Check your connection and try again.'
        : 'Vi fikk ikke kontakt med kassen. Sjekk nettforbindelsen og prøv igjen.');
    }
    setBetaler(false);
  }

  return (
    <div className="ff">
      <style>{FF_CSS}</style>
      <div className="topp">
        <Nav lang={lang} setLang={setLang} kurvAntall={antall} />
      </div>

      <main>
        <div className="side">
          <h1>{en ? 'Cart' : 'Handlekurv'}</h1>

          {lest && varer.length === 0 && (
            <div className="tom-kurv">
              <p>{en
                ? 'Your cart is empty. Upload a photo of your pet and see the portrait before you decide.'
                : 'Handlekurven er tom. Last opp et bilde av dyret ditt og se portrettet før du bestemmer deg.'}</p>
              <a className="knapp primar" href="/">{en ? 'Create a portrait' : 'Lag et portrett'}</a>
            </div>
          )}

          {varer.length > 0 && (
            <>
              {frakt > 0 && (
                <p className="frakt-hint">
                  {en
                    ? `${kr(FRI_FRAKT_GRENSE - delsum)} more and shipping is free.`
                    : `${kr(FRI_FRAKT_GRENSE - delsum)} til, så er frakten gratis.`}
                </p>
              )}

              <div className="kurv-oppsett">
                <ul className="varer">
                  {varer.map((v, i) => (
                    <li key={`${v.id}-${i}`} className={`vare${v.bilde ? '' : ' uten-bilde'}`}>
                      {v.bilde && <img className="vare-bilde" src={v.bilde} alt="" />}
                      <div>
                        <p className="vare-navn">{en ? (v.nameEn || v.name) : v.name}</p>
                        <p className="vare-info">
                          {v.portrettId
                            ? (en ? 'Poster on matte paper, printed to order. Delivery 5–9 business days.' : 'Plakat på matt papir, trykkes på bestilling. Levering 5–9 virkedager.')
                            : (en ? 'Delivery 2–3 weeks.' : 'Levering 2–3 uker.')}
                        </p>
                        <div className="vare-valg">
                          <div className="antall" role="group" aria-label={en ? 'Quantity' : 'Antall'}>
                            <button type="button" onClick={() => endreAntall(i, -1)} disabled={v.quantity <= 1} aria-label={en ? 'One fewer' : 'Én færre'}>−</button>
                            <span aria-live="polite">{v.quantity}</span>
                            <button type="button" onClick={() => endreAntall(i, 1)} disabled={v.quantity >= MAKS_ANTALL} aria-label={en ? 'One more' : 'Én til'}>+</button>
                          </div>
                          <button type="button" className="fjern" onClick={() => fjern(i)}>{en ? 'Remove' : 'Fjern'}</button>
                        </div>
                      </div>
                      <p className="vare-pris">{kr(v.price * v.quantity)}</p>
                    </li>
                  ))}
                </ul>

                <aside className="sum" aria-labelledby="sum-tittel">
                  <h2 id="sum-tittel">{en ? 'Your order' : 'Bestillingen din'}</h2>
                  <dl>
                    <dt>{en ? 'Items' : 'Varer'}</dt>
                    <dd>{kr(delsum)}</dd>
                    <dt>{en ? 'Shipping' : 'Frakt'}</dt>
                    <dd>{frakt === 0 ? (en ? 'Free' : 'Gratis') : kr(frakt)}</dd>
                    <dt className="totalt">{en ? 'To pay' : 'Å betale'}</dt>
                    <dd className="totalt">{kr(delsum + frakt)}</dd>
                  </dl>

                  {feil && <p className="feil" role="alert">{feil}</p>}

                  <button type="button" className="knapp primar" onClick={gaTilBetaling} disabled={betaler}>
                    {betaler ? (en ? 'Opening checkout …' : 'Åpner kassen …') : (en ? 'Go to payment' : 'Gå til betaling')}
                  </button>

                  <p className="sum-note">
                    {en
                      ? 'You pay by card on a secure page from Stripe, where you also enter the delivery address.'
                      : 'Du betaler med kort på en sikker side hos Stripe. Der skriver du også inn leveringsadressen.'}
                  </p>
                  {harPortrett && (
                    <p className="sum-note">
                      {en
                        ? 'Portraits are made to order from your photo and cannot be returned under the right of withdrawal. If the poster arrives damaged or misprinted, we send a new one. '
                        : 'Portretter lages på bestilling etter bildet ditt og kan ikke angres. Kommer plakaten frem skadet eller feiltrykket, sender vi en ny. '}
                      <a href="/vilkar">{en ? 'Terms' : 'Vilkår'}</a>
                    </p>
                  )}
                  {harTilbehor && (
                    <p className="sum-note">
                      {en ? 'Accessories have a 14-day right of withdrawal. ' : 'Tilbehør har 14 dagers angrerett. '}
                      <a href="/retur">{en ? 'Returns' : 'Retur'}</a>
                    </p>
                  )}
                </aside>
              </div>
            </>
          )}
        </div>
      </main>

      <Bunn lang={lang} />
    </div>
  );
}

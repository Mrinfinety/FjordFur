'use client';
import { useState } from 'react';
import { FORMATER, STILER, FRI_FRAKT_GRENSE, type FormatId, type StilId } from '../../lib/portrett';
import type { Lang } from '../../lib/useLanguage';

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

/** Anonym telling til butikkens egne tall. Feil her skal aldri merkes av kunden. */
export type BesokHendelse = 'besok' | 'besok_gave' | 'besok_minne';

export function tellKlient(h: BesokHendelse | 'bilde_valgt' | 'lagt_i_kurv') {
  try {
    fetch('/api/tall', { method: 'POST', body: JSON.stringify({ h }), keepalive: true }).catch(() => {});
  } catch {}
}

export function lesKurvAntall(): number {
  try {
    const kurv: KurvVare[] = JSON.parse(localStorage.getItem('fjordfur-cart') || '[]');
    return kurv.reduce((sum, v) => sum + (v.quantity || 1), 0);
  } catch {
    return 0;
  }
}

interface Props {
  portrett: { id: string; url: string; stil: StilId };
  lang: Lang;
  format: FormatId;
  settFormat: (f: FormatId) => void;
  onKurv?: (antall: number) => void;
}

/** Størrelsesvalg, «legg i handlekurven» og «send portrettet til meg». */
export default function Bestill({ portrett, lang, format, settFormat, onKurv }: Props) {
  const en = lang === 'en';
  const [lagtTil, setLagtTil] = useState<string | null>(null);
  const [epost, setEpost] = useState('');
  const [sender, setSender] = useState(false);
  const [melding, setMelding] = useState<string | null>(null);

  const valgt = FORMATER.find(f => f.id === format)!;
  const erLagtTil = lagtTil === `${portrett.id}:${format}`;

  function leggIKurv() {
    const s = STILER.find(x => x.id === portrett.stil)!;
    try {
      const kurv: KurvVare[] = JSON.parse(localStorage.getItem('fjordfur-cart') || '[]');
      const finnes = kurv.find(v => v.portrettId === portrett.id && v.format === valgt.id);
      if (finnes) finnes.quantity = (finnes.quantity || 1) + 1;
      else kurv.push({
        id: Date.now(),
        name: `Dyreportrett, ${s.navn.toLowerCase()} – ${valgt.navn}`,
        nameEn: `Pet portrait, ${s.navnEn.toLowerCase()} – ${valgt.navn}`,
        price: valgt.pris,
        quantity: 1,
        portrettId: portrett.id,
        format: valgt.id,
        bilde: portrett.url,
      });
      localStorage.setItem('fjordfur-cart', JSON.stringify(kurv));
      onKurv?.(kurv.reduce((sum, v) => sum + (v.quantity || 1), 0));
      setLagtTil(`${portrett.id}:${format}`);
      tellKlient('lagt_i_kurv');
    } catch {}
  }

  async function sendLenke(e: React.FormEvent) {
    e.preventDefault();
    if (sender) return;
    setSender(true);
    setMelding(null);
    try {
      const res = await fetch('/api/portrett/send-lenke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: portrett.id, epost, lang }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setMelding(en ? `Sent to ${epost}.` : `Sendt til ${epost}.`);
        setEpost('');
      } else if (data.feil === 'ugyldig_epost') {
        setMelding(en ? 'Check the email address and try again.' : 'Sjekk e-postadressen og prøv igjen.');
      } else if (data.feil === 'for_mange') {
        setMelding(en ? 'This portrait has already been sent several times. Copy the link instead.' : 'Dette portrettet er allerede sendt flere ganger. Kopier lenken i stedet.');
      } else {
        setMelding(en ? 'The email was not sent. Copy the link instead.' : 'E-posten ble ikke sendt. Kopier lenken i stedet.');
      }
    } catch {
      setMelding(en ? 'The email was not sent. Copy the link instead.' : 'E-posten ble ikke sendt. Kopier lenken i stedet.');
    }
    setSender(false);
  }

  async function kopierLenke() {
    const lenke = `${window.location.origin}/portrett/${portrett.id}`;
    try {
      await navigator.clipboard.writeText(lenke);
      setMelding(en ? 'Link copied.' : 'Lenken er kopiert.');
    } catch {
      setMelding(lenke);
    }
  }

  return (
    <div className="bestill">
      <h2>{en ? 'Size' : 'Størrelse'}</h2>
      <div className="formater" role="radiogroup" aria-label={en ? 'Size' : 'Størrelse'}>
        {FORMATER.map(f => (
          <label key={f.id} className={`format${format === f.id ? ' valgt' : ''}`}>
            <input type="radio" name="format" value={f.id} checked={format === f.id} onChange={() => settFormat(f.id)} />
            <span className="format-navn">{f.navn}</span>
            <span className="format-pris">{en ? `NOK ${f.pris}` : `${f.pris} kr`}</span>
          </label>
        ))}
      </div>

      {erLagtTil ? (
        <div className="lagt-til" role="status">
          <p>{en ? 'Added to cart.' : 'Lagt i handlekurven.'}</p>
          <a className="knapp primar" href="/handlekurv">{en ? 'Go to cart' : 'Gå til handlekurven'}</a>
        </div>
      ) : (
        <button className="knapp primar" onClick={leggIKurv}>
          {en ? `Add to cart, NOK ${valgt.pris}` : `Legg i handlekurven, ${valgt.pris} kr`}
        </button>
      )}
      <p className="steg-hjelp">
        {valgt.pris >= FRI_FRAKT_GRENSE
          ? (en ? 'Free shipping on this size.' : 'Gratis frakt på denne størrelsen.')
          : (en ? `Shipping NOK 99. Free over NOK ${FRI_FRAKT_GRENSE}.` : `Frakt 99 kr. Gratis over ${FRI_FRAKT_GRENSE} kr.`)}
        {' '}
        {en ? 'Frame not included.' : 'Ramme følger ikke med.'}
      </p>

      <div className="ta-vare">
        <h3>{en ? 'Not ready to decide?' : 'Vil du tenke på det?'}</h3>
        <p>
          {en
            ? 'Send the portrait to your email, or copy the link and show it to someone. We keep it for 30 days.'
            : 'Send portrettet til e-posten din, eller kopier lenken og vis det til noen. Vi tar vare på det i 30 dager.'}
        </p>
        <form onSubmit={sendLenke}>
          <input
            type="email" required value={epost} onChange={e => setEpost(e.target.value)}
            placeholder={en ? 'Your email address' : 'E-postadressen din'}
            aria-label={en ? 'Your email address' : 'E-postadressen din'}
            autoComplete="email"
          />
          <button className="knapp sekundar" type="submit" disabled={sender}>
            {sender ? (en ? 'Sending …' : 'Sender …') : (en ? 'Send to me' : 'Send til meg')}
          </button>
        </form>
        <button className="lenkeknapp" type="button" onClick={kopierLenke}>{en ? 'Copy link' : 'Kopier lenke'}</button>
        {melding && <p className="melding" role="status">{melding}</p>}
      </div>
    </div>
  );
}

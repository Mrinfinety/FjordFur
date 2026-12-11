'use client';
import type { Lang } from '../../lib/useLanguage';

interface Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  kurvAntall: number;
}

/** Toppmenyen. Ligger alltid på den mørke veggen. */
export default function Nav({ lang, setLang, kurvAntall }: Props) {
  const en = lang === 'en';
  return (
    <nav className="nav" aria-label={en ? 'Main' : 'Hovedmeny'}>
      <a className="logo" href="/">Fjord<span>Fur</span></a>
      <div className="nav-lenker">
        <a href="/gave-til-dyreeier">{en ? 'Gift' : 'Gave'}</a>
        <a href="/minneportrett" className="skjul-mobil">{en ? 'In memory' : 'Minneportrett'}</a>
        <a href="/tilbehor" className="skjul-mobil">{en ? 'Accessories' : 'Tilbehør'}</a>
        <button className="sprak" onClick={() => setLang(en ? 'no' : 'en')} aria-label={en ? 'Bytt til norsk' : 'Switch to English'}>
          {en ? 'Norsk' : 'English'}
        </button>
        <a href="/handlekurv" className="kurv">{en ? 'Cart' : 'Handlekurv'} ({kurvAntall})</a>
      </div>
    </nav>
  );
}

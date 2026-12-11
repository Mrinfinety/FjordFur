import type { Lang } from '../../lib/useLanguage';

export default function Bunn({ lang }: { lang: Lang }) {
  const en = lang === 'en';
  return (
    <footer className="bunn">
      <a className="logo" href="/">Fjord<span>Fur</span></a>
      <nav aria-label={en ? 'Footer' : 'Bunnmeny'}>
        <a href="/gave-til-dyreeier">{en ? 'Gift' : 'Gave'}</a>
        <a href="/minneportrett">{en ? 'In memory' : 'Minneportrett'}</a>
        <a href="/tilbehor">{en ? 'Accessories' : 'Tilbehør'}</a>
        <a href="/blogg">{en ? 'Journal' : 'Blogg'}</a>
        <a href="/om-oss">{en ? 'About us' : 'Om oss'}</a>
        <a href="/sporing">{en ? 'Track order' : 'Spor bestilling'}</a>
        <a href="/vilkar">{en ? 'Terms' : 'Vilkår'}</a>
        <a href="/personvern">{en ? 'Privacy' : 'Personvern'}</a>
        <a href="mailto:contact.fjordfur@gmail.com">contact.fjordfur@gmail.com</a>
      </nav>
    </footer>
  );
}

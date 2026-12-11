// Felles utseende for forsiden, anledningssidene, portrettsiden, handlekurven og takkesiden.
export const FF_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,400..600,50&family=Figtree:wght@400;500;600&display=swap');

.ff {
  --vegg: #1f4a4c;
  --vegg-dyp: #173a3c;
  --messing: #c9a45c;
  --rogn: #d9472f;
  --rogn-dyp: #b93620;
  --skodde: #eef2ee;
  --blekk: #142322;
  --daempet: #5a6b69;
  --display: 'Fraunces', Georgia, serif;
  --tekst: 'Figtree', system-ui, sans-serif;
  font-family: var(--tekst);
  color: var(--blekk);
  background: var(--skodde);
  font-size: 17px;
  line-height: 1.55;
}
.ff *, .ff *::before, .ff *::after { box-sizing: border-box; margin: 0; padding: 0; }
.ff a { color: inherit; }
.ff main a:not(.knapp), .ff .takk a:not(.knapp) { text-decoration: underline; text-underline-offset: 3px; }
.ff :focus-visible { outline: 3px solid var(--messing); outline-offset: 3px; border-radius: 2px; }

/* Veggen */
.ff .vegg {
  background:
    radial-gradient(120% 80% at 70% 0%, rgba(255,255,255,0.07), transparent 60%),
    linear-gradient(var(--vegg), var(--vegg-dyp));
  color: #f3f1e8;
  padding: 0 clamp(20px, 5vw, 64px) clamp(48px, 7vw, 96px);
}
.ff .nav {
  display: flex; align-items: center; justify-content: space-between;
  height: 72px; max-width: 1180px; margin: 0 auto;
}
.ff .logo {
  font-family: var(--display); font-size: 24px; font-weight: 500;
  text-decoration: none; letter-spacing: -0.01em;
}
.ff .logo span { color: var(--messing); }
.ff .nav-lenker { display: flex; align-items: center; gap: clamp(14px, 2.4vw, 30px); font-size: 15px; }
.ff .nav-lenker a { text-decoration: none; white-space: nowrap; }
.ff .nav-lenker a:hover, .ff .sprak:hover { text-decoration: underline; text-underline-offset: 4px; }
.ff .sprak { background: none; border: 0; color: inherit; font: inherit; cursor: pointer; }
.ff .kurv { border: 1px solid rgba(243,241,232,0.45); padding: 7px 14px; border-radius: 999px; }

.ff .atelier {
  max-width: 1180px; margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  grid-template-areas: "intro ramme" "under ramme" "verktoy ramme";
  column-gap: clamp(32px, 6vw, 96px);
  align-items: start;
  padding-top: clamp(24px, 5vw, 64px);
}
.ff .intro { grid-area: intro; }
.ff .under { grid-area: under; }
.ff h1 {
  font-family: var(--display);
  font-weight: 400;
  font-size: clamp(38px, 5.6vw, 68px);
  line-height: 1.04;
  letter-spacing: -0.02em;
  max-width: 13ch;
}
.ff .ingress { margin-top: 22px; max-width: 46ch; font-size: 18px; color: #d6dcd3; }

/* Rammen */
.ff .ramme-kol { grid-area: ramme; display: flex; flex-direction: column; align-items: center; position: sticky; top: 24px; }
.ff .ramme {
  width: min(100%, 420px);
  padding: 14px;
  background: linear-gradient(135deg, #dcb873, #a88442 45%, #caa55e 55%, #8f6d33);
  box-shadow:
    inset 0 0 0 1px rgba(0,0,0,0.25),
    inset 0 0 0 5px rgba(255,255,255,0.12),
    0 2px 0 rgba(0,0,0,0.25),
    0 34px 50px -18px rgba(5, 20, 20, 0.75);
}
.ff .ramme.drar { outline: 3px dashed #fff; outline-offset: 6px; }
.ff .passepartout { background: #fbfaf5; padding: clamp(18px, 7%, 34px); box-shadow: inset 0 0 0 1px rgba(0,0,0,0.18); }
.ff .lerret {
  position: relative; aspect-ratio: 3 / 4; overflow: hidden;
  background: #e4e7df;
  box-shadow: inset 0 1px 4px rgba(0,0,0,0.28);
}
.ff .lerret img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ff .lerret img.under-arbeid { filter: grayscale(0.7) contrast(0.9) brightness(1.05); }
.ff .lerret img.ferdig-bilde { animation: ff-avduk 900ms cubic-bezier(.2,.7,.2,1) both; }
@keyframes ff-avduk {
  from { clip-path: inset(0 0 100% 0); filter: saturate(0.3); }
  to { clip-path: inset(0 0 0 0); filter: none; }
}
.ff .lerret img.eks { position: absolute; inset: 0; opacity: 0; transition: opacity 1100ms ease; }
.ff .lerret img.eks.synlig { opacity: 1; }
.ff .slipp {
  position: absolute; inset: 0; width: 100%;
  display: flex; align-items: flex-end;
  background: none; border: 0; padding: 0; cursor: pointer; color: #fff; font: inherit; text-align: left;
}
.ff .slipp-felt {
  width: 100%; padding: 13px 16px 14px; display: flex; flex-direction: column; gap: 1px;
  background: rgba(20,35,34,0.86);
}
.ff .slipp:hover .slipp-felt { background: rgba(20,35,34,0.95); }
.ff .slipp:focus-visible { outline: 3px solid var(--messing); outline-offset: -3px; }
.ff .slipp-tittel { font-family: var(--display); font-size: 19px; line-height: 1.25; }
.ff .slipp-hjelp { font-size: 14px; color: #c3cdc6; }
@media (hover: none) { .ff .slipp-hjelp { display: none; } }
.ff .eks-valg { display: flex; gap: 12px; margin-top: 18px; }
.ff .eks-valg button {
  width: 46px; height: 60px; padding: 0; border: 0; cursor: pointer; background: #fbfaf5;
  box-shadow: 0 0 0 1px rgba(0,0,0,0.4); opacity: 0.62; transition: opacity 200ms ease;
}
.ff .eks-valg button:hover { opacity: 0.9; }
.ff .eks-valg button.valgt { opacity: 1; box-shadow: 0 0 0 2px var(--messing), 0 10px 14px -8px rgba(5,20,20,0.8); }
.ff .eks-valg button:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.ff .eks-valg img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ff .maler {
  position: absolute; left: 0; right: 0; bottom: 0;
  padding: 14px 16px; background: rgba(20,35,34,0.82); color: #fff; font-size: 15px;
  display: flex; align-items: center; gap: 12px;
}
.ff .pensel {
  width: 34px; height: 4px; border-radius: 2px; background: rgba(255,255,255,0.25); position: relative; overflow: hidden; flex-shrink: 0;
}
.ff .pensel::after {
  content: ''; position: absolute; inset: 0; width: 45%; background: var(--messing); border-radius: 2px;
  animation: ff-strok 1.4s ease-in-out infinite alternate;
}
@keyframes ff-strok { from { transform: translateX(-20%); } to { transform: translateX(145%); } }
.ff .skilt {
  margin-top: 22px; padding: 6px 18px;
  font-family: var(--display); font-size: 15px; color: #2b230f;
  background: linear-gradient(#e2c486, #c19c53);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.3);
}
.ff .vannmerke-note { margin-top: 10px; font-size: 14px; color: #c3cdc6; }

/* Stegene */
.ff .verktoy { grid-area: verktoy; margin-top: clamp(28px, 4vw, 48px); max-width: 520px; }
.ff .steg { list-style: none; counter-reset: steg; display: grid; gap: 26px; }
.ff .steg > li { counter-increment: steg; position: relative; padding-left: 52px; }
.ff .steg > li::before {
  content: counter(steg);
  position: absolute; left: 0; top: -3px;
  width: 34px; height: 34px; border-radius: 50%;
  display: grid; place-items: center;
  font-family: var(--display); font-size: 18px;
  border: 1px solid rgba(243,241,232,0.4); color: #f3f1e8;
}
.ff .steg > li.aktiv::before { background: var(--messing); border-color: var(--messing); color: #2b230f; }
.ff .steg > li.gjort::before { content: '✓'; font-family: var(--tekst); font-size: 16px; }
.ff .steg h2, .ff .bestill h2 { font-family: var(--display); font-weight: 500; font-size: 22px; line-height: 1.25; margin-bottom: 8px; }
.ff .steg-hjelp { font-size: 15px; color: #c3cdc6; margin: 0 0 12px; max-width: 44ch; }
.ff .steg .knapp + .steg-hjelp, .ff .bestill .steg-hjelp { margin: 12px 0 0; }

.ff .knapp {
  display: inline-block; font: inherit; font-weight: 600; font-size: 16px;
  padding: 13px 24px; border-radius: 4px; border: 0; cursor: pointer; text-decoration: none; text-align: center;
}
.ff .knapp.primar { background: var(--rogn); color: #fff; }
.ff .knapp.primar:hover:not(:disabled) { background: var(--rogn-dyp); }
.ff .knapp.sekundar { background: transparent; color: #f3f1e8; box-shadow: inset 0 0 0 1.5px rgba(243,241,232,0.6); }
.ff .knapp.sekundar:hover:not(:disabled) { box-shadow: inset 0 0 0 1.5px #fff; }
.ff .knapp:disabled { opacity: 0.45; cursor: not-allowed; }

.ff .stiler { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ff .stil {
  display: flex; align-items: center; gap: 12px; padding: 10px; cursor: pointer;
  border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(243,241,232,0.25);
}
.ff .stil.valgt { background: rgba(243,241,232,0.1); box-shadow: inset 0 0 0 2px var(--messing); }
.ff .stil input, .ff .format input { position: absolute; opacity: 0; pointer-events: none; }
.ff .stil:has(input:focus-visible), .ff .format:has(input:focus-visible) { outline: 3px solid var(--messing); outline-offset: 3px; }
.ff .stil-tekst { display: flex; flex-direction: column; min-width: 0; }
.ff .stil-navn { font-weight: 600; font-size: 16px; }
.ff .stil-kort { font-size: 13px; line-height: 1.35; color: #c3cdc6; }
.ff .prove { width: 44px; height: 56px; flex-shrink: 0; border-radius: 2px; box-shadow: 0 0 0 1px rgba(0,0,0,0.3); object-fit: cover; background: #fbfaf5; }

.ff .feil { margin-top: 22px; padding: 14px 16px; background: #fbe9e5; color: #7a1d0f; border-left: 4px solid var(--rogn); font-size: 16px; }

.ff .bestill { margin-top: 30px; padding-top: 26px; border-top: 1px solid rgba(243,241,232,0.22); }
.ff .formater { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
.ff .format {
  display: flex; flex-direction: column; gap: 2px; padding: 12px; cursor: pointer;
  border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(243,241,232,0.25);
}
.ff .format.valgt { background: rgba(243,241,232,0.1); box-shadow: inset 0 0 0 2px var(--messing); }
.ff .format-navn { font-weight: 600; font-size: 15px; white-space: nowrap; }
.ff .format-pris { font-size: 15px; color: #d6dcd3; font-variant-numeric: tabular-nums; }
.ff .lagt-til { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }

/* Under veggen */
.ff main { padding: 0 clamp(20px, 5vw, 64px); }
.ff .seksjon { max-width: 1180px; margin: 0 auto; padding: clamp(56px, 8vw, 104px) 0; }
.ff .seksjon + .seksjon { border-top: 1px solid #d3dbd4; }
.ff .seksjon h2 { font-family: var(--display); font-weight: 400; font-size: clamp(28px, 3.4vw, 40px); line-height: 1.12; letter-spacing: -0.015em; }
.ff .seksjon h3 { font-family: var(--display); font-weight: 500; font-size: 21px; line-height: 1.25; margin-bottom: 10px; }
.ff .seksjon p { color: #33433f; max-width: 62ch; }
.ff .fakta-rutenett { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 4vw, 56px); margin-top: 36px; }

.ff .stilrekke { list-style: none; display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(16px, 2.8vw, 40px); margin-top: 40px; }
.ff .stilrekke figure { margin: 0; }
.ff .stilrekke img {
  width: 100%; height: auto; aspect-ratio: 3 / 4; object-fit: cover; display: block;
  box-shadow: 0 0 0 1px rgba(20,35,34,0.16), 0 26px 30px -24px rgba(20,35,34,0.7);
}
.ff .stilrekke figcaption { margin-top: 18px; }
.ff .stilrekke strong { display: block; font-family: var(--display); font-weight: 500; font-size: 20px; line-height: 1.25; color: var(--blekk); }
.ff .stilrekke span { display: block; margin-top: 4px; font-size: 15px; line-height: 1.45; color: var(--daempet); }
.ff .seksjon .eks-note { margin-top: 30px; font-size: 15px; color: var(--daempet); }

.ff .storrelser { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(32px, 6vw, 96px); align-items: center; }
.ff .str-tekst p { margin-top: 16px; }
.ff .str-tekst table { margin-top: 26px; border-collapse: collapse; width: 100%; max-width: 340px; font-size: 17px; }
.ff .str-tekst th, .ff .str-tekst td { padding: 10px 0; border-bottom: 1px solid #d3dbd4; text-align: left; font-weight: 500; }
.ff .str-tekst td { text-align: right; font-variant-numeric: tabular-nums; }
.ff .str-tegning { position: relative; width: 100%; max-width: 420px; aspect-ratio: 5 / 7; justify-self: center; }
.ff .ark {
  position: absolute; left: 0; bottom: 0;
  background: #fbfaf5; box-shadow: inset 0 0 0 1.5px var(--vegg), 0 6px 14px -8px rgba(20,35,34,0.5);
}
.ff .ark span { position: absolute; top: 8px; right: 10px; font-size: 13px; color: var(--vegg); font-weight: 600; white-space: nowrap; }

.ff .sporsmal h2 { margin-bottom: 20px; }
.ff .sporsmal details { border-bottom: 1px solid #d3dbd4; max-width: 760px; }
.ff .sporsmal summary { cursor: pointer; padding: 18px 0; margin-left: 20px; font-weight: 600; font-size: 18px; list-style-position: outside; }
.ff .sporsmal details p { padding: 0 0 20px 20px; }
.ff .sporsmal a { text-underline-offset: 3px; }

.ff .bunn {
  background: var(--blekk); color: #cfd8d2;
  padding: 40px clamp(20px, 5vw, 64px);
  display: flex; flex-wrap: wrap; gap: 20px 48px; align-items: baseline; justify-content: space-between;
}
.ff .bunn nav { display: flex; flex-wrap: wrap; gap: 10px 26px; font-size: 15px; }
.ff .bunn nav a { text-decoration: none; }
.ff .bunn nav a:hover { text-decoration: underline; text-underline-offset: 4px; }

.ff .trygghet { list-style: none; margin-top: 18px; display: grid; gap: 6px; font-size: 15px; color: #d6dcd3; }
.ff .trygghet li { padding-left: 24px; position: relative; }
.ff .trygghet li::before { content: '✓'; position: absolute; left: 0; color: var(--messing); font-weight: 600; }

.ff .ta-vare { margin-top: 26px; padding-top: 22px; border-top: 1px solid rgba(243,241,232,0.22); }
.ff .ta-vare h3 { font-family: var(--display); font-weight: 500; font-size: 18px; margin-bottom: 4px; }
.ff .ta-vare p { font-size: 15px; color: #c3cdc6; }
.ff .ta-vare form { display: flex; gap: 8px; margin-top: 12px; flex-wrap: wrap; }
.ff .ta-vare input[type=email] {
  flex: 1 1 200px; min-width: 0; font: inherit; font-size: 16px; padding: 11px 12px;
  background: rgba(243,241,232,0.08); color: #fff; border: 1px solid rgba(243,241,232,0.45); border-radius: 4px;
}
.ff .ta-vare input[type=email]::placeholder { color: #a9b6b0; }
.ff .ta-vare .knapp { padding: 11px 18px; font-size: 15px; }
.ff .lenkeknapp { background: none; border: 0; color: #f3f1e8; font: inherit; font-size: 15px; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; margin-top: 12px; padding: 0; }
.ff .melding { margin-top: 10px; font-size: 15px; color: #f3f1e8; }

.ff .anledninger { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 4vw, 56px); margin-top: 36px; }
.ff .anledninger a { font-weight: 600; text-underline-offset: 4px; }

.ff .enkel { max-width: 1180px; margin: 0 auto; padding-top: clamp(24px, 5vw, 64px); display: grid; grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr); gap: clamp(32px, 6vw, 96px); align-items: start; }
.ff .enkel .ramme-kol { position: static; grid-area: auto; }
.ff .enkel h1 { font-size: clamp(32px, 4.4vw, 52px); max-width: 16ch; }
.ff .enkel .bestill { border-top: 0; padding-top: 0; }
.ff .utlopt { max-width: 620px; margin: 0 auto; padding: clamp(48px, 9vw, 120px) 0; }
.ff .utlopt p { margin: 20px 0 28px; font-size: 18px; color: #d6dcd3; }

/* Anledningssidene */
.ff .seksjon .lede { font-size: 19px; margin-top: 18px; }
.ff .seksjon p + p { margin-top: 14px; }
.ff .rekke { list-style: none; counter-reset: rekke; display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 4vw, 56px); margin-top: 36px; }
.ff .rekke > li { counter-increment: rekke; border-top: 2px solid var(--vegg); padding-top: 18px; }
.ff .rekke > li::before { content: counter(rekke); display: block; font-family: var(--display); font-size: 36px; line-height: 1; color: var(--vegg); margin-bottom: 14px; }
.ff .todelt { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(32px, 6vw, 96px); }
.ff .todelt h2 { margin-bottom: 4px; }
.ff .stille > * { max-width: 720px; }
.ff .stille h2 + p { margin-top: 18px; }
.ff .stille h3 { margin-top: 40px; }
.ff .punkter { list-style: none; margin-top: 18px; display: grid; gap: 10px; max-width: 62ch; }
.ff .punkter li { padding-left: 26px; position: relative; color: #33433f; }
.ff .punkter + p { margin-top: 18px; }
.ff .punkter li::before { content: ''; position: absolute; left: 2px; top: 0.62em; width: 12px; height: 2px; background: var(--messing); }
.ff .videre { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; margin-top: 28px; }
.ff .videre a:not(.knapp) { font-weight: 600; text-underline-offset: 4px; }
.ff .knapp.omriss { background: transparent; color: var(--blekk); box-shadow: inset 0 0 0 1.5px var(--vegg); }
.ff .knapp.omriss:hover { background: rgba(31,74,76,0.08); }

/* Handlekurven */
.ff .topp { background: linear-gradient(var(--vegg), var(--vegg-dyp)); color: #f3f1e8; padding: 0 clamp(20px, 5vw, 64px); }
.ff .side { max-width: 1180px; margin: 0 auto; padding: clamp(32px, 5vw, 64px) 0 clamp(56px, 8vw, 104px); min-height: 60vh; }
.ff .side h1 { font-size: clamp(32px, 4.4vw, 48px); max-width: none; }
.ff .kurv-oppsett { display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 380px); gap: clamp(28px, 5vw, 72px); align-items: start; margin-top: 28px; }
.ff .varer { list-style: none; border-top: 1px solid #d3dbd4; }
.ff .vare { display: grid; grid-template-columns: 82px minmax(0, 1fr) auto; gap: 4px 20px; padding: 22px 0; border-bottom: 1px solid #d3dbd4; align-items: start; }
.ff .vare-bilde { width: 72px; aspect-ratio: 3 / 4; object-fit: cover; display: block; margin: 5px; background: #e4e7df; box-shadow: 0 0 0 4px #fbfaf5, 0 0 0 5px #a88442; }
.ff .vare.uten-bilde { grid-template-columns: minmax(0, 1fr) auto; }
.ff .vare-navn { font-weight: 600; line-height: 1.35; }
.ff .vare-info { font-size: 15px; color: var(--daempet); margin-top: 2px; }
.ff .vare-pris { font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; text-align: right; }
.ff .vare-valg { display: flex; align-items: center; gap: 18px; margin-top: 12px; }
.ff .antall { display: inline-flex; align-items: center; border-radius: 4px; box-shadow: inset 0 0 0 1px #a9b6b0; background: #fbfaf5; }
.ff .antall button { width: 42px; height: 42px; background: none; border: 0; font: inherit; font-size: 20px; line-height: 1; cursor: pointer; color: var(--blekk); border-radius: 4px; }
.ff .antall button:hover:not(:disabled) { background: rgba(31,74,76,0.1); }
.ff .antall button:disabled { opacity: 0.35; cursor: not-allowed; }
.ff .antall span { min-width: 30px; text-align: center; font-variant-numeric: tabular-nums; font-weight: 600; }
.ff .fjern { background: none; border: 0; font: inherit; font-size: 15px; color: var(--daempet); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; padding: 10px 0; }
.ff .fjern:hover { color: var(--rogn-dyp); }
.ff .sum { background: #fbfaf5; padding: clamp(20px, 3vw, 30px); box-shadow: inset 0 0 0 1px #d3dbd4; position: sticky; top: 24px; }
.ff .sum h2 { font-family: var(--display); font-weight: 500; font-size: 22px; }
.ff .sum dl { display: grid; grid-template-columns: 1fr auto; gap: 10px 0; margin: 18px 0 20px; font-variant-numeric: tabular-nums; }
.ff .sum dd { text-align: right; padding-left: 16px; }
.ff .sum .totalt { font-weight: 600; font-size: 20px; padding-top: 14px; border-top: 1px solid #d3dbd4; }
.ff .sum .knapp { width: 100%; font-size: 17px; padding: 15px 24px; }
.ff .sum-note { font-size: 14px; line-height: 1.5; color: var(--daempet); margin-top: 14px; }
.ff .sum-note a { text-underline-offset: 3px; }
.ff .frakt-hint { margin-top: 20px; padding: 12px 16px; background: #fbfaf5; border-left: 4px solid var(--messing); font-size: 16px; max-width: 62ch; }
.ff .side .feil { margin: 0 0 16px; }
.ff .tom-kurv { margin-top: 20px; max-width: 46ch; }
.ff .tom-kurv p { color: #33433f; margin-bottom: 26px; font-size: 18px; }

/* Takkesiden */
.ff .takk { max-width: 640px; margin: 0 auto; padding: clamp(40px, 8vw, 104px) 0 clamp(24px, 4vw, 48px); }
.ff .takk h1 { max-width: 14ch; }
.ff .takk .steg { margin-top: 44px; }
.ff .takk .steg > li::before { border-color: var(--messing); color: var(--messing); }
.ff .takk .steg p { color: #d6dcd3; max-width: 46ch; }
.ff .takk .videre { margin-top: 44px; }

@media (max-width: 860px) {
  .ff .anledninger, .ff .enkel, .ff .rekke, .ff .todelt, .ff .kurv-oppsett { grid-template-columns: 1fr; }
  .ff .sum { position: static; }
  .ff .atelier { grid-template-columns: 1fr; grid-template-areas: "intro" "ramme" "under" "verktoy"; }
  .ff .atelier h1 { max-width: 16ch; }
  .ff .ramme-kol { position: static; margin-top: 28px; }
  .ff .ramme { width: min(100%, 300px); padding: 11px; }
  .ff .under { margin-top: 30px; }
  .ff .under .ingress { margin-top: 0; }
  .ff .verktoy { max-width: none; }
  .ff .fakta-rutenett, .ff .storrelser { grid-template-columns: 1fr; }
  .ff .stilrekke { grid-template-columns: 1fr 1fr; row-gap: 32px; }
  .ff .str-tegning { max-width: 300px; justify-self: start; }
  .ff .skjul-mobil { display: none; }
}
@media (max-width: 480px) {
  .ff { font-size: 16px; }
  .ff .atelier { padding-top: 14px; }
  .ff .atelier h1 { font-size: 34px; }
  .ff .slipp-felt { padding: 11px 13px 12px; }
  .ff .slipp-tittel { font-size: 16px; }
  .ff .stiler { grid-template-columns: 1fr; }
  .ff .nav-lenker { gap: 12px; font-size: 14px; }
  .ff .kurv { padding: 6px 11px; }
  .ff .vare { grid-template-columns: 70px minmax(0, 1fr); }
  .ff .vare.uten-bilde { grid-template-columns: minmax(0, 1fr); }
  .ff .vare.uten-bilde .vare-pris { grid-column: 1; }
  .ff .vare-bilde { width: 60px; }
  .ff .vare-pris { grid-column: 2; text-align: left; margin-top: 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .ff .lerret img.ferdig-bilde, .ff .pensel::after { animation: none; }
  .ff .lerret img.eks, .ff .eks-valg button { transition: none; }
}
`;

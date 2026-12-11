import Stripe from 'stripe';
import { PRODUKTER } from '../../../lib/produkter';
import {
  hentFormat, hentStil, FRI_FRAKT_GRENSE, FRAKT_PRIS, LEVERINGSLAND, type PortrettPost,
} from '../../../lib/portrett';
import { kvHent } from '../../../lib/kv';
import { tell } from '../../../lib/tall';
import { varsleEier } from '../../../lib/varsel';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' as any });

interface Linje {
  navn: string;
  pris: number;
  antall: number;
  bilde?: string;
}

function antallFra(verdi: unknown): number {
  const n = Math.floor(Number(verdi));
  return Number.isFinite(n) ? Math.min(Math.max(n, 1), 10) : 1;
}

export async function POST(req: Request) {
  let inn: any;
  try { inn = await req.json(); } catch { return Response.json({ error: 'Ugyldig forespørsel' }, { status: 400 }); }

  const en = inn?.lang === 'en';
  const items: any[] = Array.isArray(inn?.items) ? inn.items.slice(0, 20) : [];
  if (items.length === 0) return Response.json({ error: 'Handlekurven er tom' }, { status: 400 });

  // Navn og pris hentes alltid fra serverens egne data. Det nettleseren sender om
  // pris blir ignorert.
  const linjer: Linje[] = [];
  const cjItems: { vid: string; qty: number; name: string }[] = [];
  const portrettItems: { id: string; f: string; qty: number }[] = [];

  for (const item of items) {
    const antall = antallFra(item?.quantity);

    if (item?.portrettId) {
      const format = hentFormat(String(item.format));
      let post: PortrettPost | null = null;
      if (/^[a-z0-9]{6,20}$/.test(String(item.portrettId))) {
        try {
          post = await kvHent<PortrettPost>(`portrett:${item.portrettId}`);
        } catch (err) {
          // Databasen svarer ikke. Da er portrettet ikke utløpt, vi får bare ikke hentet det.
          console.error('Kassen får ikke hentet portrettet:', err);
          await varsleEier('database', 'Butikken får ikke kontakt med databasen',
            'En kunde prøvde å gå til kassen, men portrettet kunne ikke hentes fra databasen. Ingen får betalt før dette er rettet.');
          return Response.json({ error: en ? 'Checkout is unavailable right now. Your portrait is saved, please try again in a few minutes.' : 'Kassen er ikke tilgjengelig akkurat nå. Portrettet ditt er lagret, prøv igjen om noen minutter.' }, { status: 503 });
        }
      }
      if (!format || !post) {
        return Response.json({ error: en ? 'A portrait in your cart has expired. Please create it again.' : 'Et portrett i handlekurven er utløpt. Lag det på nytt.' }, { status: 400 });
      }
      const stil = hentStil(post.stil);
      linjer.push({
        navn: en
          ? `Pet portrait, ${stil?.navnEn.toLowerCase()} – poster ${format.navn}`
          : `Dyreportrett, ${stil?.navn.toLowerCase()} – plakat ${format.navn}`,
        pris: format.pris,
        antall,
        bilde: post.forhandsvisning.startsWith('https://') ? post.forhandsvisning : undefined,
      });
      portrettItems.push({ id: post.id, f: format.id, qty: antall });
      continue;
    }

    const produkt = PRODUKTER.find(p => p.cjId === String(item?.cjId));
    const vid = String(item?.variantId || '');
    if (!produkt || !/^[A-Za-z0-9-]{6,40}$/.test(vid)) {
      return Response.json({ error: en ? 'Unknown product in cart' : 'Ukjent produkt i handlekurven' }, { status: 400 });
    }
    if (produkt.tillatte_vider && !produkt.tillatte_vider.includes(vid)) {
      return Response.json({ error: en ? 'Unknown product variant' : 'Ukjent variant' }, { status: 400 });
    }
    const navn = en ? produkt.navnEn : produkt.navn;
    linjer.push({ navn, pris: produkt.pris, antall });
    cjItems.push({ vid, qty: antall, name: navn.slice(0, 40) });
  }

  const cjMeta = JSON.stringify(cjItems);
  const portrettMeta = JSON.stringify(portrettItems);
  if (cjMeta.length > 500 || portrettMeta.length > 500) {
    return Response.json({ error: en ? 'Too many different items in one order' : 'For mange ulike varer i én bestilling' }, { status: 400 });
  }

  const totalNok = linjer.reduce((sum, l) => sum + l.pris * l.antall, 0);
  const fraktNok = totalNok >= FRI_FRAKT_GRENSE ? 0 : FRAKT_PRIS;
  const origin = new URL(req.url).origin;

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create({
      phone_number_collection: { enabled: true },
      locale: en ? 'en' : 'nb',
      line_items: [
        ...linjer.map(l => ({
          price_data: {
            currency: 'nok',
            product_data: { name: l.navn, ...(l.bilde ? { images: [l.bilde] } : {}) },
            unit_amount: l.pris * 100,
          },
          quantity: l.antall,
        })),
        ...(fraktNok > 0 ? [{
          price_data: {
            currency: 'nok',
            product_data: { name: en ? 'Shipping' : 'Frakt' },
            unit_amount: fraktNok * 100,
          },
          quantity: 1,
        }] : []),
      ],
      metadata: {
        lang: en ? 'en' : 'no',
        cj_items: cjMeta,
        portrett_items: portrettMeta,
      },
      mode: 'payment',
      shipping_address_collection: { allowed_countries: [...LEVERINGSLAND] },
      // Takkesiden tømmer handlekurven når den ser at betalingen er gjennomført.
      success_url: `${origin}/takk?ordre={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/handlekurv`,
    });
  } catch (err) {
    // Uten betalingssiden kommer ingen penger inn, så eieren skal vite om det med en gang.
    console.error('Stripe opprettet ikke betalingen:', err);
    await varsleEier('kasse', 'Kunder kommer ikke til betaling',
      `Stripe avviste da butikken prøvde å åpne betalingssiden: ${String(err).slice(0, 300)}`);
    return Response.json({ error: en ? 'Checkout is unavailable right now. Please try again in a few minutes.' : 'Kassen er ikke tilgjengelig akkurat nå. Prøv igjen om noen minutter.' }, { status: 502 });
  }

  await tell('kasse_startet');
  return Response.json({ url: session.url });
}

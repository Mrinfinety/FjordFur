import Stripe from 'stripe';
import { hentFormat, hentStil, gelatoUidFor, type PortrettPost } from '../../../lib/portrett';
import { kvHent, kvLagre, kvLaas, kvSlett } from '../../../lib/kv';
import { lagTrykkfil } from '../../../lib/ai';
import { lagreFil } from '../../../lib/lager';
import type { TrykkLinje } from '../../../lib/gelato';
import { lagreTrykkOrdre, sendTilTrykk, leggITrykkKo, trykkOppskrift, type TrykkOrdre } from '../../../lib/trykk';
import { tell } from '../../../lib/tall';

export const maxDuration = 120;

const EIER_EPOST = 'rolf.leo.stumpf@gmail.com';

interface PortrettLinje { id: string; f: string; qty: number }

function portrettLinjer(session: any): PortrettLinje[] {
  try { return JSON.parse(session.metadata?.portrett_items || '[]'); } catch { return []; }
}

function cjLinjer(session: any): { vid: string; qty: number; name: string }[] {
  try { return JSON.parse(session.metadata?.cj_items || '[]'); } catch { return []; }
}

/** Alle varene i ordren som tekstlinjer, til e-postene. */
function ordreLinjer(session: any): { name: string; qty: number }[] {
  const en = session.metadata?.lang === 'en';
  const portretter = portrettLinjer(session).map(p => {
    const format = hentFormat(p.f);
    return { name: `${en ? 'Pet portrait, poster' : 'Dyreportrett, plakat'} ${format?.navn || p.f}`, qty: p.qty };
  });
  return [...portretter, ...cjLinjer(session).map(i => ({ name: i.name, qty: i.qty }))];
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' as any });

async function sendOrdreBekreftelse(session: any) {
  const customer = session.customer_details;
  if (!customer?.email) return;

  const en = session.metadata?.lang === 'en';
  const items = ordreLinjer(session);
  const harPortrett = portrettLinjer(session).length > 0;
  const harTilbehor = cjLinjer(session).length > 0;
  const totalNok = (session.amount_total / 100).toFixed(0);
  const ordreNr = `FF-${session.id.slice(-12)}`;
  const navn = customer.name || '';
  const shipping = (session.shipping_details || session.collected_information?.shipping_details || customer) as any;
  const adr = shipping?.address;
  const leveringsadresse = adr
    ? `${shipping.name || navn}<br>${adr.line1}${adr.line2 ? ', ' + adr.line2 : ''}<br>${adr.postal_code} ${adr.city}<br>${adr.country}`
    : '';

  const raderHtml = items.map(item =>
    `<tr><td style="padding:8px 0;color:#333;border-bottom:1px solid #f0f0ec">${item.name}</td><td style="padding:8px 0;color:#333;text-align:right;border-bottom:1px solid #f0f0ec">×${item.qty}</td></tr>`
  ).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e8e8e4;border-radius:8px;overflow:hidden">

      <div style="background:#1f4a4c;padding:24px 32px">
        <span style="font-family:Georgia,serif;font-size:22px;color:#ffffff">Fjord<span style="color:#c9a45c">Fur</span></span>
      </div>

      <div style="padding:32px">
        <h1 style="font-family:Georgia,serif;font-size:24px;color:#1a1a18;margin:0 0 8px">${en ? `Thank you for your order${navn ? ', ' + navn.split(' ')[0] : ''}!` : `Takk for bestillingen${navn ? ', ' + navn.split(' ')[0] : ''}!`}</h1>
        <p style="color:#666;font-size:14px;margin:0 0 28px">${en ? 'Order number' : 'Ordrenummer'}: <strong>${ordreNr}</strong></p>

        <table style="width:100%;border-collapse:collapse;margin-bottom:24px">
          ${raderHtml}
          <tr>
            <td style="padding:12px 0;font-weight:600;color:#1a1a18;font-size:15px">${en ? 'Total paid' : 'Totalt betalt'}</td>
            <td style="padding:12px 0;font-weight:600;color:#1a1a18;text-align:right;font-size:15px">NOK ${totalNok}</td>
          </tr>
        </table>

        ${leveringsadresse ? `
        <div style="background:#f7f7f5;border-radius:6px;padding:16px 20px;margin-bottom:24px">
          <p style="font-size:12px;color:#888;margin:0 0 6px;text-transform:uppercase;letter-spacing:0.08em">${en ? 'Delivery address' : 'Leveringsadresse'}</p>
          <p style="font-size:14px;color:#333;margin:0;line-height:1.7">${leveringsadresse}</p>
        </div>` : ''}

        <div style="background:#f7f7f5;border-radius:6px;padding:16px 20px;margin-bottom:24px">
          <p style="font-size:14px;color:#444;margin:0;line-height:1.7">
            ${[
              harPortrett ? (en
                ? 'Your portrait is printed to order and normally delivered within <strong>5–9 business days</strong>.'
                : 'Portrettet ditt trykkes på bestilling og leveres normalt innen <strong>5–9 virkedager</strong>.') : '',
              harTilbehor ? (en
                ? `${harPortrett ? 'Accessories are shipped separately' : 'Your package is shipped'} directly from our warehouse and delivered within <strong>2–3 weeks</strong>.`
                : `${harPortrett ? 'Tilbehør sendes for seg' : 'Pakken sendes'} direkte fra vårt lager og leveres innen <strong>2–3 uker</strong>.`) : '',
            ].filter(Boolean).join('<br>')}
          </p>
        </div>

        <div style="background:#eef2ee;border:1px solid #d3dbd4;border-radius:6px;padding:20px;margin-bottom:28px;text-align:center">
          <p style="font-size:13px;color:#555;margin:0 0 6px">
            ${en
              ? 'You will receive a separate email with your tracking number as soon as the package is dispatched.'
              : 'Du mottar en egen e-post med sporingsnummer så snart pakken er sendt.'}
          </p>
          <p style="font-size:12px;color:#888;margin:0 0 14px">
            ${en ? 'Want to check delivery info in the meantime?' : 'Vil du se leveringsinformasjon i mellomtiden?'}
          </p>
          <a href="https://fjordfur.com/sporing" style="display:inline-block;background:#d9472f;color:#ffffff;text-decoration:none;padding:11px 28px;border-radius:6px;font-size:13px;font-weight:600">${en ? 'Tracking information' : 'Sporingsinformasjon'}</a>
        </div>

        <div style="border-top:1px solid #e8e8e4;padding-top:24px;margin-bottom:24px">
          <p style="font-size:14px;color:#444;margin:0 0 8px"><strong>${en ? 'Questions?' : 'Spørsmål?'}</strong> ${en ? 'Contact us:' : 'Ta kontakt med oss:'}</p>
          <p style="font-size:14px;color:#444;margin:0">${en ? 'Email' : 'E-post'}: <a href="mailto:contact.fjordfur@gmail.com" style="color:#1f4a4c">contact.fjordfur@gmail.com</a></p>
          <p style="font-size:13px;color:#888;margin:6px 0 0">${en ? 'We respond within 1–2 business days.' : 'Vi svarer innen 1–2 virkedager.'}</p>
        </div>

        <div style="text-align:center;margin-bottom:28px">
          <a href="https://fjordfur.com" style="display:inline-block;background:#1f4a4c;color:#ffffff;text-decoration:none;padding:11px 24px;border-radius:6px;font-size:13px;font-weight:600">${en ? 'Create another portrait' : 'Lag et portrett til'}</a>
        </div>

        <hr style="border:none;border-top:1px solid #e8e8e4;margin:0 0 24px">

        <div style="background:#f7f7f5;border-radius:6px;padding:20px;font-size:12px;color:#555;line-height:1.8">
          ${en ? `
          <p style="margin:0 0 10px;font-weight:600;color:#333">Standard cancellation / right of withdrawal form</p>
          <p style="margin:0 0 6px">To: FjordFur, contact.fjordfur@gmail.com</p>
          <p style="margin:0 0 6px">I hereby give notice that I wish to withdraw from my purchase of:</p>
          <p style="margin:0 0 6px">______________________________________</p>
          <p style="margin:0 0 6px">Ordered on: _______________ &nbsp; Received on: _______________</p>
          <p style="margin:0 0 6px">Name: ______________________________________</p>
          <p style="margin:0 0 6px">Address: ______________________________________</p>
          <p style="margin:0 0 6px">Email address: ______________________________________</p>
          <p style="margin:0 0 6px">Date: _______________</p>
          <p style="margin:12px 0 0;color:#888;font-style:italic">Signature is not required when submitting by email. You have 14 days right of withdrawal from receipt of the goods. We will refund the full purchase price without requiring you to return the item.</p>
          ${harPortrett ? '<p style="margin:8px 0 0;color:#888;font-style:italic">Portraits are made to order from your own photo and are therefore exempt from the right of withdrawal. Your right to complain about defects or transport damage is unaffected.</p>' : ''}
          ` : `
          <p style="margin:0 0 10px;font-weight:600;color:#333">Standardskjema for bruk av angrerett (angrerettloven vedlegg 1)</p>
          <p style="margin:0 0 6px">Til: FjordFur, contact.fjordfur@gmail.com</p>
          <p style="margin:0 0 6px">Jeg meddeler herved at jeg ønsker å benytte angreretten for kjøp av:</p>
          <p style="margin:0 0 6px">______________________________________</p>
          <p style="margin:0 0 6px">Bestilt den: _______________ &nbsp; Mottatt den: _______________</p>
          <p style="margin:0 0 6px">Navn: ______________________________________</p>
          <p style="margin:0 0 6px">Adresse: ______________________________________</p>
          <p style="margin:0 0 6px">E-postadresse: ______________________________________</p>
          <p style="margin:0 0 6px">Dato: _______________</p>
          <p style="margin:12px 0 0;color:#888;font-style:italic">Underskrift er ikke nødvendig ved innsending per e-post. Du har 14 dagers angrerett fra mottak av varen. Vi refunderer hele kjøpesummen uten at du trenger å sende varen tilbake.</p>
          ${harPortrett ? '<p style="margin:8px 0 0;color:#888;font-style:italic">Portretter lages på bestilling etter ditt eget bilde og er derfor unntatt angreretten (angrerettloven § 22 e). Retten til å reklamere på feil eller transportskade gjelder som vanlig.</p>' : ''}
          `}
        </div>
      </div>

      <div style="background:#f7f7f5;padding:16px 32px;border-top:1px solid #e8e8e4;text-align:center">
        <p style="font-size:11px;color:#aaa;margin:0">© ${new Date().getFullYear()} FjordFur, ${en ? 'personal pet portraits' : 'personlige dyreportretter'} &nbsp;|&nbsp; <a href="https://fjordfur.com/personvern" style="color:#aaa">${en ? 'Privacy' : 'Personvern'}</a> &nbsp;|&nbsp; <a href="https://fjordfur.com/vilkar" style="color:#aaa">${en ? 'Terms' : 'Vilkår'}</a></p>
      </div>
    </div>
  `;

  const svar = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'FjordFur <ordre@fjordfur.com>',
      to: customer.email,
      subject: en ? `Order confirmation ${ordreNr} — FjordFur` : `Ordrebekreftelse ${ordreNr} — FjordFur`,
      html,
    }),
  });
  if (!svar.ok) throw new Error(`E-posttjenesten svarte ${svar.status}`);
}

async function getCJToken() {
  const res = await fetch('https://developers.cjdropshipping.com/api2.0/v1/authentication/getAccessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey: process.env.CJ_API_KEY }),
  });
  const data = await res.json();
  return data.data?.accessToken;
}

async function hentLogistikkNavn(token: string, vid: string, toCountryCode: string): Promise<string> {
  try {
    const res = await fetch('https://developers.cjdropshipping.com/api2.0/v1/logistic/freightCalculate', {
      method: 'POST',
      headers: { 'CJ-Access-Token': token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startCountryCode: 'CN',
        endCountryCode: toCountryCode,
        products: [{ quantity: 1, vid }],
      }),
    });
    const data = await res.json();
    if (data.result && data.data?.length > 0) {
      const sorted = [...data.data].sort((a: any, b: any) => (a.freight ?? 999) - (b.freight ?? 999));
      return sorted[0].logisticName;
    }
  } catch {}
  return 'CJPacket Ordinary';
}

async function opprettCJOrdre(sessionId: string) {
  const fullSession = await stripe.checkout.sessions.retrieve(sessionId) as any;
  const token = await getCJToken();
  const items = JSON.parse(fullSession.metadata?.cj_items || '[]');
  const shipping = fullSession.shipping_details as any;
  const customer = fullSession.customer_details as any;

  const adresse = shipping?.address || customer?.address;
  const navn = shipping?.name || customer?.name;

  const gyldigeItems = items.filter((item: { vid: string; qty: number }) => item.vid);

  if (!adresse || gyldigeItems.length === 0) {
    throw new Error('Mangler leveringsadresse eller produkter med gyldig variant-ID');
  }

  const body = {
    orderNumber: `FF-${sessionId.slice(-12)}`,
    fromCountryCode: 'CN',
    shippingCountryCode: adresse.country || 'NO',
    shippingCountry: 'Norway',
    shippingProvince: adresse.state || adresse.city || '',
    shippingCity: adresse.city || '',
    shippingZip: adresse.postal_code || '',
    shippingAddress: adresse.line1 || '',
    shippingAddress2: adresse.line2 || '',
    shippingCustomerName: navn || '',
    shippingPhone: customer?.phone || '',
    email: customer?.email || '',
    logisticName: await hentLogistikkNavn(token, gyldigeItems[0].vid, adresse.country || 'NO'),
    products: gyldigeItems.map((item: { vid: string; qty: number }) => ({
      vid: item.vid,
      quantity: item.qty,
    })),
  };

  const res = await fetch('https://developers.cjdropshipping.com/api2.0/v1/shopping/order/createOrderV2', {
    method: 'POST',
    headers: {
      'CJ-Access-Token': token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  return res.json();
}

/** Lager trykkfiler og bestiller trykk. Kaster feil hvis noe må følges opp for hånd. */
async function bestillPortretter(session: any, origin: string): Promise<string | null> {
  const linjer = portrettLinjer(session);
  if (linjer.length === 0) return null;

  const fullSession = await stripe.checkout.sessions.retrieve(session.id) as any;
  // Nyere Stripe-versjoner legger leveringsadressen under collected_information.
  const shipping = (fullSession.shipping_details || fullSession.collected_information?.shipping_details) as any;
  const customer = fullSession.customer_details as any;
  const adresse = shipping?.address || customer?.address;
  const ordreNr = `FF-${session.id.slice(-12)}`;

  const trykk: TrykkLinje[] = [];
  for (const [i, linje] of linjer.entries()) {
    const post = await kvHent<PortrettPost>(`portrett:${linje.id}`);
    const format = hentFormat(linje.f);
    if (!post || !format) throw new Error(`Fant ikke portrett ${linje.id} / format ${linje.f}`);

    const kilde = await fetch(post.original);
    if (!kilde.ok) throw new Error(`Kunne ikke hente portrettfilen for ${linje.id}`);
    const fil = await lagTrykkfil(Buffer.from(await kilde.arrayBuffer()), format.breddeMm, format.hoydeMm);
    const filUrl = await lagreFil(`${linje.id}-trykk-${format.id}.jpg`, fil, 'image/jpeg', origin);

    trykk.push({ ref: `${ordreNr}-${i + 1}`, produktUid: gelatoUidFor(format), filUrl, antall: linje.qty });
  }

  const ordre: TrykkOrdre = {
    ordreNr,
    sessionId: session.id,
    linjer: trykk,
    mottaker: adresse ? {
      navn: shipping?.name || customer?.name || '',
      adresse1: adresse.line1 || '',
      adresse2: adresse.line2 || '',
      poststed: adresse.city || '',
      postnummer: adresse.postal_code || '',
      land: adresse.country || 'NO',
      epost: customer?.email || '',
      telefon: customer?.phone || '',
    } : null,
  };
  // Lagres før sending, så ordren kan sendes på nytt hvis trykkeriet ikke svarer.
  await lagreTrykkOrdre(ordre);

  try {
    return await sendTilTrykk(ordre);
  } catch (err) {
    // Den daglige jobben prøver igjen. Eieren får vite hva som skjedde og hvor filene ligger.
    await leggITrykkKo(ordreNr, String(err)).catch(feil => console.error('Kunne ikke legge ordren i trykkøen:', feil));
    throw new Error(`${String(err)} Butikken prøver å sende ordren på nytt hvert døgn.\n\n${trykkOppskrift(ordre)}`);
  }
}

async function sendInternVarsel(session: any, problemer: string[]) {
  const customer = session.customer_details;
  const ordreNr = `FF-${session.id.slice(-12)}`;
  const totalNok = (session.amount_total / 100).toFixed(0);
  const produkter = ordreLinjer(session).map(i => `${i.name} ×${i.qty}`).join(', ');
  const feilHtml = problemer.length
    ? `<p style="color:#b3261e"><strong>Må følges opp for hånd:</strong></p><ul>${problemer.map(p => `<li>${p.replace(/</g, '&lt;').replace(/\n/g, '<br>')}</li>`).join('')}</ul>`
    : '';

  const svar = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'FjordFur <ordre@fjordfur.com>',
      to: EIER_EPOST,
      subject: `${problemer.length ? 'MÅ FØLGES OPP: ' : 'Nytt salg '}${ordreNr} — NOK ${totalNok}`,
      html: `<p><strong>${ordreNr}</strong> — NOK ${totalNok}</p><p>${customer?.name || ''} &lt;${customer?.email || ''}&gt;</p><p>${produkter}</p>${feilHtml}`,
    }),
  });
  if (!svar.ok) throw new Error(`E-posttjenesten svarte ${svar.status}`);
}

/**
 * Kjører et steg i ordrebehandlingen én gang per ordre. Hvis Stripe leverer hendelsen på
 * nytt etter en delvis feil, hoppes stegene som alt er fullført over, slik at kunden ikke
 * får to bekreftelser og trykkeriet ikke får to bestillinger.
 */
async function steg(sessionId: string, navn: string, kjor: () => Promise<void>) {
  const nokkel = `steg:${sessionId}:${navn}`;
  try { if (await kvHent<boolean>(nokkel)) return; } catch (err) { console.error('Kunne ikke lese stegmerke:', err); }
  await kjor();
  try { await kvLagre(nokkel, true, 30 * 24 * 3600); } catch (err) { console.error('Kunne ikke lagre stegmerke:', err); }
}

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return Response.json({ error: 'Mangler Stripe-signatur' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return Response.json({ error: 'Ugyldig signatur' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    const ordreNr = `FF-${session.id.slice(-12)}`;

    // Stripe kan levere samme hendelse flere ganger. Ordren skal bare behandles én gang.
    const laas = `behandlet:${session.id}`;
    let fikkLaas = true;
    try { fikkLaas = await kvLaas(laas, 30 * 24 * 3600); } catch (err) { console.error('KV-lås feilet:', err); }
    if (!fikkLaas) return Response.json({ mottatt: true, duplikat: true });

    const problemer: string[] = [];

    await steg(session.id, 'tall', async () => {
      await tell('kjop');
      await tell('omsetning_kr', Math.round((session.amount_total || 0) / 100));
    });

    // Trengs av Gelato-webhooken for å sende sporing til riktig kunde.
    try {
      await kvLagre(`ordre:${ordreNr}`, {
        epost: session.customer_details?.email || '',
        navn: session.customer_details?.name || '',
        lang: session.metadata?.lang || 'no',
      }, 90 * 24 * 3600);
    } catch (err) { console.error('Kunne ikke lagre ordreinfo:', err); }

    if (cjLinjer(session).length > 0) {
      try {
        await steg(session.id, 'cj', async () => {
          const svar = await opprettCJOrdre(session.id);
          if (svar?.result === false) throw new Error(`CJ avviste ordren: ${svar.message || JSON.stringify(svar).slice(0, 200)}`);
        });
      } catch (err) {
        console.error('Feil ved CJ-ordre:', err);
        problemer.push(`CJ-ordre feilet: ${String(err)}`);
      }
    }
    try {
      await steg(session.id, 'trykk', async () => { await bestillPortretter(session, new URL(req.url).origin); });
    } catch (err) {
      console.error('Feil ved portrettbestilling:', err);
      problemer.push(`Portrett ikke sendt til trykk: ${String(err)}`);
    }
    try {
      await steg(session.id, 'bekreftelse', () => sendOrdreBekreftelse(session));
    } catch (err) {
      console.error('Feil ved e-post:', err);
      problemer.push(`Ordrebekreftelse ikke sendt: ${String(err)}`);
    }
    try {
      await sendInternVarsel(session, problemer);
    } catch (err) {
      console.error('Feil ved internt varsel:', err);
      // Ingen fikk beskjed: slipp låsen så Stripe sitt neste forsøk behandler ordren på nytt.
      if (problemer.length) {
        await kvSlett(laas).catch(() => {});
        return Response.json({ error: 'Ordren ble ikke ferdig behandlet' }, { status: 500 });
      }
    }
  }

  return Response.json({ mottatt: true });
}

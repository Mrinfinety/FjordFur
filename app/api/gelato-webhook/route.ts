import { kvHent, kvLaas, kvSlett } from '../../../lib/kv';

// Gelato kaller denne når en ordre får sporingsnummer. Vi sender sporingen videre til kunden.
// Adressen som legges inn hos Gelato: https://fjordfur.com/api/gelato-webhook?hemmelig=<GELATO_WEBHOOK_SECRET>

interface OrdreInfo { epost: string; navn: string; lang: string }

export async function POST(req: Request) {
  const hemmelig = process.env.GELATO_WEBHOOK_SECRET;
  if (!hemmelig || new URL(req.url).searchParams.get('hemmelig') !== hemmelig) {
    return new Response('Ikke tillatt', { status: 401 });
  }

  let hendelse: any;
  try { hendelse = await req.json(); } catch { return new Response('Ugyldig', { status: 400 }); }

  const ordreNr = String(hendelse?.orderReferenceId || '');
  const sporingsnr = String(hendelse?.trackingCode || '');
  const sporingsUrl = String(hendelse?.trackingUrl || '');
  if (hendelse?.event !== 'order_item_tracking_code_updated' || !ordreNr || !sporingsnr) {
    return Response.json({ mottatt: true });
  }

  const info = await kvHent<OrdreInfo>(`ordre:${ordreNr}`);
  if (!info?.epost) return Response.json({ mottatt: true });

  // Én e-post per sporingsnummer, selv om Gelato melder én gang per vare.
  const laas = `sporing-sendt:${ordreNr}:${sporingsnr}`;
  if (!(await kvLaas(laas, 90 * 24 * 3600))) {
    return Response.json({ mottatt: true, duplikat: true });
  }

  const en = info.lang === 'en';
  const fornavn = info.navn.split(' ')[0] || '';
  const lenke = /^https:\/\//.test(sporingsUrl) ? sporingsUrl : `https://www.17track.net/en#nums=${encodeURIComponent(sporingsnr)}`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e8e8e4;border-radius:8px;overflow:hidden">
      <div style="background:#1a1a18;padding:24px 32px">
        <span style="font-family:Georgia,serif;font-size:22px;color:#ffffff">Fjord<span style="color:#1D9E75">Fur</span></span>
      </div>
      <div style="padding:32px">
        <h1 style="font-family:Georgia,serif;font-size:24px;color:#1a1a18;margin:0 0 8px">
          ${en ? `Your portrait is on its way${fornavn ? ', ' + fornavn : ''}!` : `Portrettet ditt er på vei${fornavn ? ', ' + fornavn : ''}!`}
        </h1>
        <p style="color:#666;font-size:14px;margin:0 0 28px">${en ? 'Order number' : 'Ordrenummer'}: <strong>${ordreNr}</strong></p>
        <div style="background:#eaf7f2;border:1px solid #c3e9d8;border-radius:6px;padding:24px;margin-bottom:28px;text-align:center">
          <p style="font-size:12px;color:#888;margin:0 0 6px">${en ? 'Tracking number' : 'Sporingsnummer'}</p>
          <p style="font-size:22px;font-weight:700;color:#1a1a18;margin:0 0 16px">${sporingsnr.replace(/[^A-Za-z0-9-]/g, '')}</p>
          <a href="${lenke}" style="display:inline-block;background:#1D9E75;color:#ffffff;text-decoration:none;padding:11px 28px;border-radius:6px;font-size:13px;font-weight:600">${en ? 'Track the parcel' : 'Spor pakken'}</a>
        </div>
        <p style="font-size:14px;color:#444;margin:0">${en ? 'Questions? Email' : 'Spørsmål? Send e-post til'} <a href="mailto:contact.fjordfur@gmail.com" style="color:#1D9E75">contact.fjordfur@gmail.com</a></p>
      </div>
    </div>`;

  const svar = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'FjordFur <ordre@fjordfur.com>',
      to: info.epost,
      subject: en ? `Your portrait has shipped — ${ordreNr}` : `Portrettet ditt er sendt — ${ordreNr}`,
      html,
    }),
  }).catch(() => null);

  if (!svar?.ok) {
    // Kunden fikk ikke sporingen. Slipp låsen og meld feil, så Gelato leverer hendelsen på nytt.
    console.error('Sporings-e-post ble ikke sendt:', svar?.status ?? 'ingen kontakt');
    await kvSlett(laas).catch(() => {});
    return Response.json({ error: 'E-posten ble ikke sendt' }, { status: 502 });
  }

  return Response.json({ mottatt: true });
}

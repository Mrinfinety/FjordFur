import { kvHent, kvTell } from '../../../../lib/kv';
import { tell } from '../../../../lib/tall';
import type { PortrettPost } from '../../../../lib/portrett';

// Kunden ber om å få portrettet sitt på e-post, for å se på det senere eller vise det til andre.
// Dette er én e-post kunden selv ber om. Adressen brukes bare til denne utsendelsen, ikke til markedsføring.
export async function POST(req: Request) {
  let inn: any;
  try { inn = await req.json(); } catch { return Response.json({ feil: 'ugyldig' }, { status: 400 }); }

  const id = String(inn?.id || '');
  const mottaker = String(inn?.epost || '').trim();
  const en = inn?.lang === 'en';
  if (!/^[a-z0-9]{6,20}$/.test(id) || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(mottaker) || mottaker.length > 120) {
    return Response.json({ feil: 'ugyldig_epost' }, { status: 400 });
  }

  const post = await kvHent<PortrettPost>(`portrett:${id}`);
  if (!post) return Response.json({ feil: 'utlopt' }, { status: 404 });

  const ip = (req.headers.get('x-forwarded-for') || 'ukjent').split(',')[0].trim();
  const dag = new Date().toISOString().slice(0, 10);
  if (await kvTell(`lenke:ip:${dag}:${ip}`, 24 * 3600) > 5 || await kvTell(`lenke:portrett:${id}`, 30 * 24 * 3600) > 3) {
    return Response.json({ feil: 'for_mange' }, { status: 429 });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const lenke = `${origin}/portrett/${id}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e8e8e4;border-radius:8px;overflow:hidden">
      <div style="background:#1f4a4c;padding:24px 32px">
        <span style="font-family:Georgia,serif;font-size:22px;color:#ffffff">Fjord<span style="color:#c9a45c">Fur</span></span>
      </div>
      <div style="padding:32px;text-align:center">
        <h1 style="font-family:Georgia,serif;font-size:24px;color:#142322;margin:0 0 20px">${en ? 'Here is your portrait' : 'Her er portrettet ditt'}</h1>
        ${post.forhandsvisning.startsWith('https://') ? `<a href="${lenke}"><img src="${post.forhandsvisning}" alt="" width="300" style="max-width:100%;border:10px solid #c9a45c"></a>` : ''}
        <p style="font-size:15px;color:#444;line-height:1.6;margin:24px 0">${en
          ? 'You asked us to send you this link. The portrait is saved for 30 days from the day you made it.'
          : 'Du ba oss sende deg denne lenken. Portrettet er lagret i 30 dager fra den dagen du laget det.'}</p>
        <a href="${lenke}" style="display:inline-block;background:#d9472f;color:#ffffff;text-decoration:none;padding:13px 28px;border-radius:4px;font-size:15px;font-weight:600">${en ? 'See the portrait and choose a size' : 'Se portrettet og velg størrelse'}</a>
        <p style="font-size:12px;color:#999;margin:28px 0 0">${en
          ? 'We used your address only to send this email, and will not send you anything else.'
          : 'Vi har bare brukt adressen din til å sende denne e-posten, og sender deg ikke noe mer.'}</p>
      </div>
    </div>`;

  let sendt = false;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'FjordFur <ordre@fjordfur.com>',
        to: mottaker,
        subject: en ? 'Your pet portrait from FjordFur' : 'Portrettet ditt fra FjordFur',
        html,
      }),
    });
    sendt = res.ok;
  } catch (err) {
    console.error('Kunne ikke sende portrettlenke:', err);
  }
  if (!sendt) return Response.json({ feil: 'sending_feilet' }, { status: 502 });

  await tell('lenke_sendt');
  return Response.json({ sendt: true });
}

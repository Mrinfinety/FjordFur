// Varsler eieren på e-post når noe stopper butikken og ikke retter seg selv.

import { kvLaas } from './kv';

const PAUSE_MELLOM_VARSLER = 6 * 3600;

// Brukes bare når databasen er nede: da holder hver serverinstans sin egen oversikt.
const sistSendt = new Map<string, number>();

async function faarSende(sak: string): Promise<boolean> {
  try {
    return await kvLaas(`varsel:${sak}`, PAUSE_MELLOM_VARSLER);
  } catch {
    const sist = sistSendt.get(sak) || 0;
    if (Date.now() - sist < PAUSE_MELLOM_VARSLER * 1000) return false;
    sistSendt.set(sak, Date.now());
    return true;
  }
}

function trygg(tekst: string) {
  return tekst.replace(/[&<>"]/g, t => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[t] as string));
}

/**
 * Sender ett varsel per sak per seks timer til adressen i EIER_EPOST.
 * Feiler aldri: et varsel som ikke går ut skal ikke velte forespørselen som utløste det.
 */
export async function varsleEier(sak: string, emne: string, tekst: string): Promise<void> {
  const mottaker = process.env.EIER_EPOST;
  if (!mottaker || !process.env.RESEND_API_KEY) {
    console.error(`Varsel ikke sendt (${sak}), EIER_EPOST eller RESEND_API_KEY mangler: ${emne}`);
    return;
  }
  try {
    if (!(await faarSende(sak))) return;
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'FjordFur <ordre@fjordfur.com>',
        to: mottaker,
        subject: `MÅ FØLGES OPP: ${emne}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#1a1a18;font-size:14px;line-height:1.5">
          <h1 style="font-family:Georgia,serif;font-size:20px">${trygg(emne)}</h1>
          ${tekst.split('\n\n').map(avsnitt => `<p>${trygg(avsnitt)}</p>`).join('')}
          <p style="font-size:12px;color:#888">Du får ikke flere varsler om dette de neste seks timene.</p>
        </div>`,
      }),
    });
  } catch (err) {
    console.error(`Varsel feilet (${sak}):`, err);
  }
}

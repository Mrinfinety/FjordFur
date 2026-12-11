import { FRA_NETTLESER, tell, type Hendelse } from '../../../lib/tall';

// Tar imot anonyme tellinger fra nettleseren (besøk, bilde valgt, lagt i kurv).
export async function POST(req: Request) {
  let h = '';
  try { h = String((await req.json())?.h || ''); } catch {}
  if (!FRA_NETTLESER.includes(h as Hendelse)) return new Response(null, { status: 400 });
  // Enkle roboter teller vi ikke.
  if (/bot|crawl|spider|headless/i.test(req.headers.get('user-agent') || '')) return new Response(null, { status: 204 });
  await tell(h as Hendelse);
  return new Response(null, { status: 204 });
}

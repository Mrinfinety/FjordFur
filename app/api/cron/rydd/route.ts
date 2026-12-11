import { list, del } from '@vercel/blob';

// Daglig opprydding: portretter og trykkfiler slettes 30 dager etter at de ble laget,
// slik personvernerklæringen lover.
const MAKS_ALDER_MS = 30 * 24 * 3600 * 1000;

export const maxDuration = 60;

export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Ikke tillatt', { status: 401 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) return Response.json({ slettet: 0, merknad: 'Blob er ikke koblet til' });

  const grense = Date.now() - MAKS_ALDER_MS;
  let slettet = 0;
  let cursor: string | undefined;
  do {
    const side = await list({ prefix: 'portrett/', cursor, limit: 500 });
    const gamle = side.blobs.filter(b => new Date(b.uploadedAt).getTime() < grense).map(b => b.url);
    if (gamle.length) { await del(gamle); slettet += gamle.length; }
    cursor = side.hasMore ? side.cursor : undefined;
  } while (cursor);

  return Response.json({ slettet });
}

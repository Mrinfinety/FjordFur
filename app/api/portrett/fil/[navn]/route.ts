import { lesLokalFil } from '../../../../../lib/lager';

// Kun lokal utvikling: serverer filer fra disk når Vercel Blob ikke er koblet til.
export async function GET(_req: Request, { params }: { params: Promise<{ navn: string }> }) {
  const { navn } = await params;
  const data = await lesLokalFil(navn);
  if (!data) return new Response('Ikke funnet', { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: { 'Content-Type': navn.endsWith('.png') ? 'image/png' : 'image/jpeg' },
  });
}

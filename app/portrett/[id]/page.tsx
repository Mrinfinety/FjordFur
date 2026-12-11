import type { Metadata } from 'next';
import { kvHent } from '../../../lib/kv';
import type { PortrettPost } from '../../../lib/portrett';
import PortrettVisning from './PortrettVisning';

// Hvert portrett er privat for den som har lenken, og skal ikke inn i søkemotorer.
export const metadata: Metadata = {
  title: 'Portrettet ditt',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function PortrettSide({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let post: PortrettPost | null = null;
  let nede = false;
  if (/^[a-z0-9]{6,20}$/.test(id)) {
    try {
      post = await kvHent<PortrettPost>(`portrett:${id}`);
    } catch (err) {
      // Portrettet kan godt finnes. Vi sier ikke at det er borte når det er databasen som ikke svarer.
      console.error('Portrettsiden får ikke kontakt med databasen:', err);
      nede = true;
    }
  }
  return <PortrettVisning portrett={post ? { id: post.id, url: post.forhandsvisning, stil: post.stil } : null} nede={nede} />;
}

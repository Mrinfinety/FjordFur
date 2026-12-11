// Fillagring for kundebilder og ferdige portretter.
// I drift: Vercel Blob. Lokalt uten Blob-nøkkel: en mappe på disk, servert av
// /api/portrett/fil/[navn], slik at hele flyten kan testes uten skytjenester.

import { put } from '@vercel/blob';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';

const LOKAL_MAPPE = path.join(process.cwd(), '.lokalt-lager');

export function harBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function lagreFil(navn: string, data: Buffer, type: string, origin: string): Promise<string> {
  if (harBlob()) {
    // Tilfeldig suffiks gjør adressen umulig å gjette.
    const blob = await put(`portrett/${navn}`, data, {
      access: 'public',
      contentType: type,
      addRandomSuffix: true,
    });
    return blob.url;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Fillagring mangler: BLOB_READ_WRITE_TOKEN er ikke satt.');
  }
  await mkdir(LOKAL_MAPPE, { recursive: true });
  await writeFile(path.join(LOKAL_MAPPE, navn), data);
  return `${origin}/api/portrett/fil/${navn}`;
}

export async function lesLokalFil(navn: string): Promise<Buffer | null> {
  if (process.env.NODE_ENV === 'production') return null;
  if (!/^[a-z0-9-]+\.(jpg|png)$/.test(navn)) return null;
  try { return await readFile(path.join(LOKAL_MAPPE, navn)); } catch { return null; }
}

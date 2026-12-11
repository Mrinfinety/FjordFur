// Liten nøkkel/verdi-klient mot Upstash (Vercel KV) sitt REST-API.
// Uten KV-nøkler (lokal utvikling) brukes et minnelager, så flyten kan testes.

const minne = new Map<string, { verdi: string; utlop: number }>();

function harKv() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

async function kommando(args: (string | number)[]): Promise<any> {
  const res = await fetch(process.env.KV_REST_API_URL!, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`KV svarte ${res.status}`);
  const data = await res.json();
  return data.result;
}

export async function kvHent<T>(nokkel: string): Promise<T | null> {
  let raa: string | null;
  if (harKv()) {
    raa = await kommando(['GET', nokkel]);
  } else {
    const funnet = minne.get(nokkel);
    raa = funnet && funnet.utlop > Date.now() ? funnet.verdi : null;
  }
  if (raa == null) return null;
  try { return JSON.parse(raa) as T; } catch { return null; }
}

export async function kvLagre(nokkel: string, verdi: unknown, sekunder: number): Promise<void> {
  const raa = JSON.stringify(verdi);
  if (harKv()) {
    await kommando(['SET', nokkel, raa, 'EX', sekunder]);
  } else {
    minne.set(nokkel, { verdi: raa, utlop: Date.now() + sekunder * 1000 });
  }
}

/** Setter nøkkelen bare hvis den ikke finnes. Returnerer true hvis vi fikk den. */
export async function kvLaas(nokkel: string, sekunder: number): Promise<boolean> {
  if (harKv()) {
    const svar = await kommando(['SET', nokkel, '1', 'NX', 'EX', sekunder]);
    return svar === 'OK';
  }
  const funnet = minne.get(nokkel);
  if (funnet && funnet.utlop > Date.now()) return false;
  minne.set(nokkel, { verdi: '1', utlop: Date.now() + sekunder * 1000 });
  return true;
}

export async function kvSlett(nokkel: string): Promise<void> {
  if (harKv()) await kommando(['DEL', nokkel]);
  else minne.delete(nokkel);
}

/** Øker en teller og returnerer ny verdi. Utløpet settes første gang. */
export async function kvTell(nokkel: string, sekunder: number): Promise<number> {
  if (harKv()) {
    const n: number = await kommando(['INCR', nokkel]);
    if (n === 1) await kommando(['EXPIRE', nokkel, sekunder]);
    return n;
  }
  const funnet = minne.get(nokkel);
  const n = funnet && funnet.utlop > Date.now() ? Number(funnet.verdi) + 1 : 1;
  minne.set(nokkel, { verdi: String(n), utlop: funnet && funnet.utlop > Date.now() ? funnet.utlop : Date.now() + sekunder * 1000 });
  return n;
}

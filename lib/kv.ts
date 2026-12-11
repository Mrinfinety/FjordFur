// Liten nøkkel/verdi-klient mot Upstash (Vercel KV) sitt REST-API.
// Uten KV-nøkler (lokal utvikling) brukes et minnelager, så flyten kan testes.

// Lagt på globalThis slik at alle ruter i utviklingsserveren deler samme minnelager.
const g = globalThis as unknown as { __ffMinne?: Map<string, { verdi: string; utlop: number }> };
const minne = (g.__ffMinne ??= new Map<string, { verdi: string; utlop: number }>());

/**
 * Adresse og nøkkel til databasen. En Upstash-database koblet til i Vercel gir enten
 * UPSTASH_REDIS_REST_* eller de eldre KV_REST_API_*-navnene. De nye navnene går foran,
 * slik at en ny database ikke blir stående i skyggen av gamle variabler.
 */
function kvMiljo(): { url: string; nokkel: string } | null {
  const par: [string | undefined, string | undefined][] = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
  ];
  for (const [url, nokkel] of par) if (url && nokkel) return { url, nokkel };
  return null;
}

function harKv() {
  return kvMiljo() !== null;
}

async function kommando(args: (string | number)[]): Promise<any> {
  // Ett nytt forsøk dekker korte nettverkshikk. Varer feilen, kastes den videre.
  const miljo = kvMiljo()!;
  let sisteFeil: unknown;
  for (let forsok = 0; forsok < 2; forsok++) {
    try {
      const res = await fetch(miljo.url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${miljo.nokkel}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(args),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`KV svarte ${res.status}`);
      const data = await res.json();
      return data.result;
    } catch (err) {
      sisteFeil = err;
      if (forsok === 0) await new Promise(ferdig => setTimeout(ferdig, 200));
    }
  }
  throw sisteFeil;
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

/** Legger et tall til en teller (uten å røre utløpet hvis det alt er satt). */
export async function kvLeggTil(nokkel: string, antall: number, sekunder: number): Promise<void> {
  if (harKv()) {
    const n: number = await kommando(['INCRBY', nokkel, Math.round(antall)]);
    if (n === Math.round(antall)) await kommando(['EXPIRE', nokkel, sekunder]);
    return;
  }
  const funnet = minne.get(nokkel);
  const lever = funnet && funnet.utlop > Date.now();
  minne.set(nokkel, { verdi: String((lever ? Number(funnet!.verdi) : 0) + Math.round(antall)), utlop: lever ? funnet!.utlop : Date.now() + sekunder * 1000 });
}

/** Leser en teller som tall. Finnes den ikke, er svaret 0. */
export async function kvTall(nokkel: string): Promise<number> {
  if (harKv()) return Number(await kommando(['GET', nokkel])) || 0;
  const funnet = minne.get(nokkel);
  return funnet && funnet.utlop > Date.now() ? Number(funnet.verdi) || 0 : 0;
}

/** Alle nøkler som begynner med `prefiks`. Bare til små mengder, som køen av ventende ordre. */
export async function kvNokler(prefiks: string): Promise<string[]> {
  if (harKv()) {
    const funnet: string[] = [];
    let peker = '0';
    do {
      const [neste, nokler]: [string, string[]] = await kommando(['SCAN', peker, 'MATCH', `${prefiks}*`, 'COUNT', 200]);
      peker = String(neste);
      funnet.push(...nokler);
    } while (peker !== '0');
    return funnet;
  }
  const naa = Date.now();
  return [...minne.entries()].filter(([nokkel, v]) => nokkel.startsWith(prefiks) && v.utlop > naa).map(([nokkel]) => nokkel);
}

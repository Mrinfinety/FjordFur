// Bestilling av trykk hos Gelato (https://dashboard.gelato.com/docs/orders/v4/create/).

export interface TrykkLinje {
  ref: string;
  produktUid: string;
  filUrl: string;
  antall: number;
}

export interface Mottaker {
  navn: string;
  adresse1: string;
  adresse2?: string;
  poststed: string;
  postnummer: string;
  land: string;
  epost: string;
  telefon?: string;
}

export function harGelato() {
  return Boolean(process.env.GELATO_API_KEY);
}

export async function bestillTrykk(ordreNr: string, linjer: TrykkLinje[], m: Mottaker): Promise<{ id: string }> {
  const deler = m.navn.trim().split(/\s+/);
  const fornavn = deler[0] || '';
  const etternavn = deler.slice(1).join(' ') || fornavn;

  const res = await fetch('https://order.gelatoapis.com/v4/orders', {
    method: 'POST',
    headers: { 'X-API-KEY': process.env.GELATO_API_KEY!, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      // GELATO_ORDRETYPE=draft lager utkast som må godkjennes i Gelato – nyttig mens man tester.
      orderType: process.env.GELATO_ORDRETYPE === 'draft' ? 'draft' : 'order',
      orderReferenceId: ordreNr,
      customerReferenceId: m.epost,
      currency: 'NOK',
      items: linjer.map(l => ({
        itemReferenceId: l.ref,
        productUid: l.produktUid,
        files: [{ type: 'default', url: l.filUrl }],
        quantity: l.antall,
      })),
      shippingAddress: {
        firstName: fornavn,
        lastName: etternavn,
        addressLine1: m.adresse1,
        addressLine2: m.adresse2 || '',
        city: m.poststed,
        postCode: m.postnummer,
        country: m.land,
        email: m.epost,
        phone: m.telefon || '',
      },
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Gelato svarte ${res.status}: ${JSON.stringify(data).slice(0, 400)}`);
  return { id: data.id };
}

import { getClients, pictureUrl } from '@/lib/content';
import { ClientStrip, type StripClient } from './ClientStrip';

const EXAMPLES: StripClient[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `example-${n}`,
  name: `Logo ${n}`,
  quote: 'This client’s own words go here. Add them in the admin, under Clients.',
  person: 'Client’s name',
  role: 'Role',
  logo: '',
}));

/** Client logos and their reviews, managed in the admin. Until there are some, only a developer sees examples. */
export async function Clients() {
  const saved = (await getClients()).map(({ id, name, quote, person, role, image_path }) => (
    { id, name, quote, person, role, logo: image_path && pictureUrl('clients', image_path) }
  ));
  const clients = saved.length === 0 && process.env.NODE_ENV === 'development' ? EXAMPLES : saved;
  if (clients.length === 0) return null;

  return (
    <section id="clients" className="section" aria-labelledby="clients-heading">
      <div className="container">
        <span className="eyebrow">Clients</span>
        <h2 id="clients-heading" className="heading-2">Businesses we work with</h2>
        {clients.some(({ quote }) => quote) && <p className="lead">Point at a logo, or tap it, to read that client’s review.</p>}
      </div>
      <ClientStrip clients={clients} />
    </section>
  );
}

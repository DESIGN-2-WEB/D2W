'use client';

import { ContentManager, type ContentSettings } from '@/components/admin/ContentManager';

const settings: ContentSettings = {
  table: 'clients',
  heading: 'Clients',
  intro: 'Client logos and reviews shown on the home page.',
  itemName: 'client',
  emptyText: 'Add a client to show their logo on the home page.',
  fields: [
    { name: 'name', label: 'Client name', required: true, maxLength: 120 },
    { name: 'quote', label: 'Review', maxLength: 300, multiline: true, hint: 'Optional. Visitors see it when they point at the logo or tap it. Use the client’s own words, with their permission.' },
    { name: 'person', label: 'Who said it', maxLength: 120 },
    { name: 'role', label: 'Their role', maxLength: 120, placeholder: 'Owner' },
  ],
  picture: { kind: 'logo', note: 'Logos are shown in one color: white on dark and black on light. The background is removed for you. If the preview looks like a solid block, try another version of the logo. Without a logo, the name is shown.' },
  tag: (row) => Boolean(row.quote) && 'Review',
};

export default function AdminClientsPage() {
  return <ContentManager settings={settings} />;
}

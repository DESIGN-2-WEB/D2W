'use client';

import { ContentManager, type ContentSettings } from '@/components/admin/ContentManager';
import { isPlaceholder } from '@/lib/content';

const settings: ContentSettings = {
  table: 'certificates',
  heading: 'Registrations',
  intro: 'Certificates shown on the Registrations page.',
  itemName: 'certificate',
  emptyText: 'Add a certificate to show it on the website.',
  fields: [
    { name: 'title', label: 'Certificate name', required: true, maxLength: 120, placeholder: 'MSME (Udyam) registration' },
    { name: 'issuer', label: 'Issued by', maxLength: 160, placeholder: 'Ministry of MSME, Government of India' },
    { name: 'number', label: 'Registration number', maxLength: 60, hint: 'Leave the number and picture empty to show a placeholder.' },
  ],
  picture: {
    kind: 'photo',
    note: 'Anyone can open this picture. Cover your home address, phone number and PAN before you add it.',
  },
  tag: ({ number, image_path }) => isPlaceholder({ number, image_path }) && 'Placeholder',
};

export default function AdminRegistrationsPage() {
  return <ContentManager settings={settings} />;
}

import { Boxes, Building2, CalendarCheck, Globe, Heart, PackageCheck, ReceiptText } from 'lucide-react';

/** What D2W builds. Each `id` has a matching 3D model in src/three/services.ts. */
export const SERVICES = [
  {
    id: 'billing',
    icon: ReceiptText,
    title: 'Billing and POS systems',
    text: 'Make bills at the counter, take payments and see who has paid.',
    model: 'A billing counter with a screen, a printed bill and coins',
    includes: ['Fast billing screen for the counter', 'Bills to print or send to the customer', 'Sales totals by day and month'],
  },
  {
    id: 'management',
    icon: Building2,
    title: 'Management systems',
    text: 'Run everything from one system, built around how your team works.',
    model: 'A hotel, a customer card and a turning gear',
    includes: ['Hotel management: rooms, check-in and housekeeping', 'CRM: customers, leads and follow-ups', 'Internal tools: staff, tasks and reports'],
  },
  {
    id: 'orders',
    icon: PackageCheck,
    title: 'Order management',
    text: 'See every order in one list, with the customer, the due date and what’s left to do.',
    model: 'Stacked parcels',
    includes: ['New orders in a few taps', 'Status for each order: ready, sent or done', 'Past orders by customer'],
  },
  {
    id: 'bookings',
    icon: CalendarCheck,
    title: 'Booking systems',
    text: 'Let customers pick a free slot, and watch your schedule fill itself in.',
    model: 'A calendar with one day picked',
    includes: ['Booking page for customers', 'Day view for your staff', 'No double bookings'],
  },
  {
    id: 'stock',
    icon: Boxes,
    title: 'Stock tracking',
    text: 'Know what’s on the shelf and what’s running out, without going to check.',
    model: 'Shelves filled with boxes',
    includes: ['Stock count that updates as you sell', 'List of what to reorder', 'History of every change'],
  },
  {
    id: 'websites',
    icon: Globe,
    title: 'Websites and online stores',
    text: 'Get a fast website that works on phones and is easy to update.',
    model: 'Two browser windows and a pointer',
    includes: ['Custom design, not a template', 'Text and photos you can change yourself', 'Catalog, cart and order list for online stores'],
  },
  {
    id: 'invitations',
    icon: Heart,
    title: 'Online wedding invitations',
    text: 'Share one link on WhatsApp, with your names, date, venue and photos.',
    model: 'An invitation coming out of its envelope, with two rings',
    includes: ['Custom design for your wedding', 'Map and timings for every function', 'Replies from your guests'],
  },
] as const;

import { ArrowRight, Clock, FileText, Rocket } from 'lucide-react';
import Link from 'next/link';
import { BuildLayers } from '@/components/home/BuildLayers';
import { Clients } from '@/components/home/Clients';
import { ServiceShowcase } from '@/components/home/ServiceShowcase';
import { Scene3D } from '@/components/three/Scene3D';
import { siteConfig } from '@/lib/config';

/** Changes made in the admin show right away; this is the fallback, in seconds. */
export const revalidate = 300;

const { policies } = siteConfig;

// "Design today. Digital tomorrow." → first sentence plain, the rest highlighted.
const [taglineStart, ...taglineRest] = siteConfig.tagline.split(/(?<=\.)\s+/);

const FACTS = [
  { icon: FileText, title: 'Free quote', text: 'Before you decide anything' },
  { icon: Clock, title: `Reply in ${policies.replyTime}`, text: 'From a person, by email' },
  { icon: Rocket, title: `Live in ${policies.projectTimeline}`, text: 'For most projects' },
];

const STEPS = [
  { title: 'Tell us how you work', text: 'You describe your day, or send us the notebook or spreadsheet you use now.' },
  { title: 'Check the design', text: 'We design each screen, and you tell us what to change before we build it.' },
  { title: 'Try a working version', text: 'We build the software, and you test it with your own data.' },
  { title: 'Go live', text: 'We put it online, and we show your team how to use it.' },
];

export default function HomePage() {
  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <span className="eyebrow">{siteConfig.fullName}</span>
          <h1 className="hero-title">
            {taglineStart}
            <br />
            <span className="text-gradient">{taglineRest.join(' ')}</span>
          </h1>
          <p className="lead">
            We design and build custom software: billing and POS, hotel management, CRM, bookings, stock,
            websites and online wedding invitations. Everything works on phones and computers.
          </p>
          <div className="button-row hero-actions">
            <Link href="/contact" className="btn btn-primary btn-lg">
              Start a project <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/services" className="btn btn-outline btn-lg">What we build</Link>
          </div>
        </div>
        <Scene3D scene="hero" className="hero-scene"
          label="3D laptop opening onto an order list, with a phone showing a booking" />
      </section>

      <div className="container">
        <div className="trust-strip">
          {FACTS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="trust-item">
              <Icon size={24} aria-hidden="true" />
              <div>
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="section container" aria-labelledby="build-heading">
        <span className="eyebrow">Custom software</span>
        <h2 id="build-heading" className="heading-2">What we build</h2>
        <p className="lead">Pick a service to see what it does. Drag the model to turn it.</p>
        <ServiceShowcase />
      </section>

      <section className="container" aria-labelledby="steps-heading">
        <div className="process-band">
          <BuildLayers />
          <div>
            <span className="eyebrow">How it works</span>
            <h2 id="steps-heading" className="heading-2">From idea to working software</h2>
            <ol className="steps">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Clients />

      <section className="section container closing" aria-labelledby="closing-heading">
        <div className="closing-band">
          <div>
            <h2 id="closing-heading" className="heading-2">Tell us what you need</h2>
            <p>We build systems for businesses and invitations for weddings. The quote is free.</p>
          </div>
          <div className="button-row">
            <Link href="/contact" className="btn btn-lg">
              Start a project <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/catalog" className="btn btn-lg">See the catalog</Link>
          </div>
        </div>
      </section>
    </>
  );
}

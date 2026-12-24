import type { Metadata } from 'next';
import Link from 'next/link';
import { Scene3D } from '@/components/three/Scene3D';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = {
  title: 'About us',
  description: `${siteConfig.fullName} designs and builds custom software around the way a business already works.`,
};

export default function AboutPage() {
  return (
    <div className="page container split-layout">
      <article className="prose">
        <span className="eyebrow">About {siteConfig.name}</span>
        <h1 className="heading-1">Where design meets the web</h1>
        <p className="lead">
          {siteConfig.fullName} is a custom software studio. Our name says what we do: first we design it, then we build it.
        </p>
        <p>
          Ready-made software asks you to change your business to fit it. We do the opposite. We look at how you
          work today, ask why each step is there, and turn that into screens your team already understands.
        </p>
        <h2>What that means in practice</h2>
        <ul>
          <li>We show you the screens before we build them.</li>
          <li>We use your words for things, not ours.</li>
          <li>We make everything work on a phone, because that’s what’s in your hand at work.</li>
        </ul>
        <div className="button-row">
          <Link href="/contact" className="btn btn-primary">Start a project</Link>
          <Link href="/services" className="btn btn-outline">What we build</Link>
        </div>
      </article>
      <Scene3D scene="logo" className="split-scene" label={`The ${siteConfig.name} logo in 3D`} />
    </div>
  );
}

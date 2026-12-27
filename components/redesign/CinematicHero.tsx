import Link from '@/components/SiteLink';
import type { CSSProperties } from 'react';
import { heroImageSet } from '@/lib/hero-assets';

const destinations = [
  { title: 'Works', note: 'Books & Stories', href: '/works', icon: 'M5 4h14v16H5z M8 4v16 M11 8h5 M11 12h5' },
  { title: 'Characters', note: 'People & Beings', href: '/characters', icon: 'M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M3 21v-5a6 6 0 0 1 12 0v5z M17 5a3 3 0 0 1 0 6 M18 14a5 5 0 0 1 3 5v2' },
  { title: 'Places', note: 'Real & Imagined', href: '/places', icon: 'M12 22s8-8 8-14A8 8 0 0 0 4 8c0 6 8 14 8 14z M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0' },
  { title: 'Adaptations', note: 'Movies & TV', href: '/adaptations', icon: 'M3 9h18v12H3z M3 9l-1-5 18-3 1 5z M7 3l3 4 M14 2l3 4 M10 12l5 3-5 3z' },
  { title: 'Timeline', note: 'Key Events', href: '/timeline', icon: 'M2 12h4 M10 12h4 M18 12h4 M10 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M18 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0' },
  { title: 'Connections', note: 'The Larger Picture', href: '/multiverse/graph', icon: 'M15 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M21 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0' },
];

export function CinematicHero() {
  const style = {
    '--hero-light-desktop': heroImageSet('home', 'light', 'desktop'),
    '--hero-dark-desktop': heroImageSet('home', 'dark', 'desktop'),
    '--hero-light-mobile': heroImageSet('home', 'light', 'mobile'),
    '--hero-dark-mobile': heroImageSet('home', 'dark', 'mobile'),
  } as CSSProperties;
  return <section className="sk-home-hero sk-library-entrance sk-campaign-hero" aria-labelledby="entrance-title">
    <div className="sk-world-hero" data-hero-scene="home" style={style} aria-hidden="true" />
    <div className="campaign-copy">
      <p className="campaign-eyebrow campaign-light">Explore · Discover · Connect</p>
      <p className="campaign-eyebrow campaign-dark">Two stories. One town.<br />A deeper connection.</p>
      <h1 id="entrance-title"><small>The</small><span>Stephen King</span><em>Universe</em></h1>
      <p className="campaign-tagline campaign-light">Stories that stay with you.</p>
      <p className="campaign-description campaign-light">Enter the worlds of Stephen King — from haunted towns and extraordinary people to terrifying forces and connected worlds that are larger than we imagine.</p>
      <p className="campaign-description campaign-dark">From the isolated corridors of The Shining to the fractured world of The Stand — explore the characters, places and hidden connections that bind the stories together.</p>
      <nav className="campaign-actions campaign-light" aria-label="Explore the stories">
        <Link href="/multiverse" className="campaign-button campaign-button-primary">Explore the universe <span aria-hidden="true">›</span></Link>
        <Link href="/adaptations" className="campaign-button campaign-button-secondary"><span aria-hidden="true">▷</span> Watch the stories</Link>
      </nav>
      <nav className="campaign-actions campaign-dark" aria-label="Explore the connections">
        <Link href="/multiverse/graph" className="campaign-button campaign-button-primary">Explore the connections <span aria-hidden="true">›</span></Link>
        <Link href="/multiverse" className="campaign-button campaign-button-secondary">Enter the universe</Link>
      </nav>
    </div>
    <nav className="campaign-destinations" aria-label="Explore the collection">
      {destinations.map(item => <Link key={item.href} href={item.href}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
        <strong>{item.title}</strong><span>{item.note}</span>
      </Link>)}
    </nav>
  </section>;
}

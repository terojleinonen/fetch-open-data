'use client';
import type { ReactNode } from 'react';
import Link from '@/components/SiteLink';
import { usePathname } from 'next/navigation';
import { sectionHeroes } from '@/lib/section-heroes';
type Fallback = { eyebrow?: string; title: ReactNode; accent?: ReactNode; description: ReactNode };
export function SectionHeroCopy({ fallback, actions = true }: { fallback: Fallback; actions?: boolean }) {
 const copy = sectionHeroes[usePathname()];
 if (!copy) return <>{fallback.eyebrow && <span className="sk-eyebrow">{fallback.eyebrow}</span>}<h1>{fallback.title}{fallback.accent && <><br /><em>{fallback.accent}</em></>}</h1><p>{fallback.description}</p></>;
 return <>
  <span className="sk-eyebrow">{copy.label}</span>
  <h1><span className="sk-section-dark">{copy.dark.title}<br /><em>{copy.dark.accent}</em></span><span className="sk-section-light">{copy.light.title}<br /><em>{copy.light.accent}</em></span></h1>
  <p><span className="sk-section-dark">{copy.dark.description}</span><span className="sk-section-light">{copy.light.description}</span></p>
  {actions && <nav className="sk-section-hero-actions" aria-label="Explore this section">{copy.actions.map((a, i) => <Link key={a.href} className={i === 0 ? 'sk-section-hero-primary' : 'sk-section-hero-secondary'} href={a.href}>{a.label}<span aria-hidden="true">↗</span></Link>)}</nav>}
 </>;
}

import Image from 'next/image';
import Link from '@/components/SiteLink';

export function LibrarySectionHero({ title, emphasis, eyebrow, description, image, count, active, target }: {
  title: string; emphasis: string; eyebrow: string; description: string; image: string; count: string; active: string; target: string;
}) {
  return <>
    <div className="collection-breadcrumb"><Link href="/">The entrance</Link><span>/</span><span>People & Places</span><Link href="/multiverse">Enter the other wing ↗</Link></div>
    <section className="collection-hero">
      <div className="collection-hero-copy"><span>{eyebrow}</span><h1>{title}<br/><em>{emphasis}</em></h1><p>{description}</p><a href={`#${target}`} className="collection-action">EXPLORE THE COLLECTION <span>↓</span></a></div>
      <div className="collection-hero-art"><Image src={image} alt="" fill sizes="(max-width: 760px) 100vw, 50vw" priority/><span>THE LIBRARIAN’S COLLECTION / ATMOSPHERIC STUDY</span></div>
      <div className="collection-hero-foot"><span>{count}</span><span>EVERY RECORD HAS A STORY. EVERY CLAIM NEEDS A SOURCE.</span></div>
    </section>
    <nav className="collection-tabs" aria-label="People and places collections">{[['Characters','/characters'],['The darker side','/antagonists'],['Places','/places']].map(([label,href])=><Link key={href} href={href} aria-current={active===href?'page':undefined}>{label}<span>↗</span></Link>)}</nav>
  </>;
}

'use client';
import Link from '@/components/SiteLink';
import {usePathname} from 'next/navigation';
import {LibraryHomeNavigation} from '@/components/LibraryHomeNavigation';
export function Header(){const path=usePathname();return path.startsWith('/multiverse')?null:<LibraryHomeNavigation/>}
export function Footer(){const path=usePathname();if(path.startsWith('/multiverse'))return null;return <footer className="sk-footer"><div><Link className="sk-brand" href="/"><span>STEPHEN KING<small>U N I V E R S E</small></span></Link><p>A library of stories.<br/>An atlas of other worlds.</p></div><nav aria-label="Footer"><Link href="/works">The Library</Link><Link href="/adaptations">On Screen</Link><Link href="/characters">People & Places</Link><Link href="/multiverse">The Multiverse</Link><Link href="/library">The Librarian’s Desk</Link><Link href="/sources">About & Sources</Link></nav><div className="sk-footer-bottom"><span>AN INDEPENDENT FAN PROJECT. NO OFFICIAL AFFILIATION.</span><span>Every story opens a door.</span></div></footer>}

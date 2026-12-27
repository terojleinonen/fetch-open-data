import {CinematicHero} from './CinematicHero';
import Link from '@/components/SiteLink';
import {worlds} from '@/lib/multiverse';
import {collectionRecords} from '@/lib/collection-records';
import {RecordImage} from './CollectionBrowser';
import {LibrarianAside} from './LibraryPage';
import {TowerTrail} from '@/components/TowerTrail';
export function LibraryHome(){
 const books=collectionRecords('works');const picks=['The Shining','Insomnia','The Green Mile'].map(t=>books.find(b=>b.title===t)!).filter(Boolean);
 return <main className="sk-home"><CinematicHero/>
 <div className="sk-home-content"><section className="sk-paths" id="choose-a-door"><div className="sk-section-heading"><span className="sk-eyebrow">01 / TWO WINGS. ONE LIBRARY.</span><h2>How far will<br/><em>you follow a story?</em></h2></div><div className="sk-two-doors"><Link href="/works" className="sk-door"><div style={{backgroundImage:"url('/art/literary-archive-hero-v1.webp')"}}/><span className="sk-eyebrow">THE LIBRARY</span><h3>Start on the page.</h3><p>Books, people, places, and their lives on screen. A collection for the constant reader.</p><b>EXPLORE THE COLLECTION ↗</b></Link><Link href="/multiverse" className="sk-door"><div style={{backgroundImage:"url('/art/places/mid-world-v1.webp')"}}/><span className="sk-eyebrow">THE MULTIVERSE</span><h3>Step between worlds.</h3><p>Follow the threads towards the Dark Tower. Inspect the evidence behind every connection.</p><b>OPEN THE ATLAS ↗</b></Link></div></section>
 <section className="sk-home-picks"><div className="sk-section-heading sk-heading-row"><div><span className="sk-eyebrow">02 / LEFT ON THE READING TABLE</span><h2>Something<br/><em>to stay up with.</em></h2></div><Link className="sk-text-link" href="/works">All books & stories ↗</Link></div><div className="sk-pick-grid">{picks.map((b,i)=><Link href={b.href} key={b.id}><RecordImage record={b} display="books"/><small>{['A familiar nightmare','A thread to another world','The extraordinary in ordinary lives'][i]}</small><h3>{b.title} <span>↗</span></h3><p>{b.year} / {b.type}</p></Link>)}</div></section>
 <TowerTrail/>
 <section className="sk-home-places"><div><span className="sk-eyebrow">03 / A PLACE IN THE RECORD</span><h2>Welcome<br/><em>back to Derry.</em></h2><p>A town that remembers. Begin with its books, visit the place record, then follow a thread towards another world.</p><Link className="sk-text-link" href="/places/derry">Open the Derry record ↗</Link></div><Link href="/places/derry" className="sk-derry-image" style={{backgroundImage:"url('/art/places/derry-v1.webp')"}} aria-label="Explore Derry"><span>MAINE / FICTIONAL GEOGRAPHY</span></Link></section>
 <section className="sk-screen-invitation"><span className="sk-eyebrow">04 / WHEN THE LIGHTS GO DOWN</span><h2>The page ends.<br/><em>The story continues.</em></h2><p>Explore films and television inspired by the books. Different versions. Different nightmares.</p><Link className="sk-button sk-button-glass" href="/adaptations">Explore On Screen ↗</Link></section>
 <LibrarianAside text="I have left a few things on the desk. A book, a name, a town. You will know where to begin."/>
 <div className="sk-colophon"><span>{books.length} works on the shelves</span><span>{worlds.length} regions in the atlas</span><span>Countless threads to follow</span></div></div>
 </main>;
}

import {SectionHeroCopy} from './SectionHeroCopy';
import {CharacterStudies} from './CharacterStudies';
import {HeroReality} from './HeroBackdrop';

import Link from '@/components/SiteLink';
import {collectionInfo,collectionRecords,type CollectionKind} from '@/lib/collection-records';
import {CharacterSearch} from './CharacterSearch';
import characterSearchAssets from '@/catalogue-v2/public/character-search.json';
import {CollectionBrowser} from './CollectionBrowser';
export function PageHeading({eyebrow,title,accent,description,image}:{eyebrow:string;title:string;accent:string;description:string;image?:string}){
 return <section className={`sk-page-heading ${image?'sk-heading-with-image':''}`}><div><SectionHeroCopy fallback={{eyebrow,title,accent,description}}/><HeroReality/></div>{image&&<div className="sk-heading-image" style={{backgroundImage:`url(${image})`}}><span>AN ORIGINAL ATMOSPHERIC STUDY</span></div>}</section>;
}
export function LibrarianAside({text='The interesting part is rarely where you first look.',href='/library',label='Visit the librarian’s desk'}:{text?:string;href?:string;label?:string}){
 return <aside className="sk-librarian-aside"><span className="sk-note-mark">✳</span><div><span className="sk-eyebrow">A NOTE FROM THE LIBRARIAN</span><p>“{text}”</p><small>An original fictional note</small></div><Link className="sk-text-link" href={href}>{label} ↗</Link></aside>;
}
export function LibraryCollectionPage({kind}:{kind:CollectionKind}){
 const info=collectionInfo[kind];const items=kind==='characters'?[]:collectionRecords(kind);
 return <main className="sk-page"><div className="sk-breadcrumb"><Link href="/">The entrance</Link><span>/</span><span>{info.label}</span><Link href="/multiverse">The other wing ↗</Link></div><PageHeading eyebrow={info.eyebrow} title={info.title} accent={info.accent} description={info.description}/>
 {kind==='characters'&&<CharacterSearch assets={characterSearchAssets}/>}
 {kind==='characters'&&<><Link className="sk-institute-door" prefetch={false} href="/characters/the-institute"><div><small className="sk-eyebrow">A STORY ROOM / THE INSTITUTE</small><h2>The people behind the numbers.</h2><p>Open the new catalogue’s partial cast and sourced appearances.</p></div><span aria-hidden="true">↗</span></Link><Link className="sk-institute-door" prefetch={false} href="/characters/it"><div><small className="sk-eyebrow">A STORY ROOM / IT</small><h2>Seven friends. One promise.</h2><p>A partial selection of literary appearances. Further identities and relationships await review.</p></div><span aria-hidden="true">↗</span></Link><Link className="sk-institute-door" prefetch={false} href="/characters/the-stand"><div><small className="sk-eyebrow">A STORY ROOM / THE STAND</small><h2>A country of lives.</h2><p>Explore the literary appearances accepted in the new catalogue. Versions and story stages remain separate.</p></div><span aria-hidden="true">↗</span></Link><CharacterStudies/></>}
 {(kind==='characters'||kind==='antagonists'||kind==='places')&&<nav className="sk-section-tabs" aria-label="People and places">{[['Characters','/characters','characters'],['The darker side','/antagonists','antagonists'],['Places','/places','places']].map(([label,href,id])=><Link key={id} href={href} prefetch={kind==='characters'?false:undefined} aria-current={id===kind?'page':undefined}>{label}<span>↗</span></Link>)}</nav>}
 {kind==='works'&&<p className="sk-collection-review">These records come from the new PostgreSQL catalogue. Publication dates may be index observations; unreviewed introductions and old edition metadata are not carried across. <Link className="sk-text-link" href="/sources/catalogue">See current coverage and sources ↗</Link></p>}
 {kind!=='characters'&&<CollectionBrowser items={items} display={info.display} noun={info.noun}/>}
 <LibrarianAside text={kind==='places'?'A place is where a story happens. A world is what holds it. Be careful when you cross between the two.':kind==='screen'?'The same story can open a very different door. Keep the book and the adaptation on separate shelves.':'Some names turn up on more than one shelf. Follow them carefully; a resemblance is not always a connection.'} href={kind==='places'?'/multiverse':'/multiverse/graph'} label="Follow the connections"/>
 </main>;
}

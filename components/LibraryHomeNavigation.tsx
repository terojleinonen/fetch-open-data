'use client';
import Link from '@/components/SiteLink';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState,type KeyboardEvent} from 'react';
import {searchLibrary,type LibrarySearchItem} from '@/lib/home-library';
import {siteNavigation} from '@/lib/site-navigation';
import {ThemeToggle} from './ThemeToggle';
export function LibraryHomeNavigation({contentId='primary-content'}:{contentId?:string}){
 const [items,setItems]=useState<LibrarySearchItem[]|null>(null);
 const [failed,setFailed]=useState(false);
 const openSearch=async()=>{
  setPanel('search');
  if(items || pending.current)return;
  pending.current=true;
  setFailed(false);
  try {
   const response=await fetch('/search-index.json');
   if(!response.ok)throw new Error('Search unavailable');
   const data=await response.json();
   if(!Array.isArray(data))throw new Error('Invalid search index');
   setItems(data);
  } catch {setFailed(true)}
  finally {pending.current=false}
 };
 const pending=useRef(false);
 const pathname=usePathname();
 const currentHref=siteNavigation.flatMap(group=>[group.href,...group.links.map(link=>link.href)]).filter(href=>pathname===href||pathname.startsWith(`${href}/`)).sort((a,b)=>b.length-a.length)[0];
 const current=(href:string)=>href===currentHref?(pathname===href?'page':'location'):undefined;
 const [panel,setPanel]=useState<'browse'|'search'|null>(null);const [query,setQuery]=useState('');const dialog=useRef<HTMLDialogElement>(null);const field=useRef<HTMLInputElement>(null);const closeButton=useRef<HTMLButtonElement>(null);const results=searchLibrary(items??[],query);
 useEffect(()=>{
  if(!panel)return;
  // Native modal behavior confines Tab and restores the invoking control on close.
  if(!dialog.current?.open)dialog.current?.showModal();
  if(panel==='search')field.current?.focus();else closeButton.current?.focus();
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  return ()=>{document.body.style.overflow=previousOverflow;};
 },[panel]);
 const close=()=>dialog.current?.close();
 const closed=()=>{setPanel(null);setQuery('')};
 const trapTab=(event:KeyboardEvent<HTMLDialogElement>)=>{
  // A search input otherwise consumes the first Escape to clear its value.
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();event.currentTarget.close();return;}
  if(event.key!=='Tab')return;
  const controls=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),[tabindex="0"]')).filter(element=>element.getClientRects().length>0);
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
 };
 return <><a className="sk-skip" href={`#${contentId}`}>Skip to main content</a><header className="sk-header sk-header-balanced"><nav className="sk-header-navigation" aria-label="Primary">
 <button type="button" className="sk-browse-trigger" onClick={()=>setPanel('browse')} aria-haspopup="dialog" aria-controls="library-navigation-dialog" aria-expanded={panel==='browse'} aria-label="Browse"><span aria-hidden="true">☰</span><span>Browse</span></button>
 <Link className="sk-brand" href="/" aria-label="Stephen King Universe, home" aria-current={pathname==='/'?'page':undefined}><span>STEPHEN KING<small>U N I V E R S E</small></span></Link>
 <div className="sk-header-tools"><button type="button" onClick={openSearch} aria-label="Search the library" title="Search the library" aria-haspopup="dialog" aria-controls="library-navigation-dialog" aria-expanded={panel==='search'}><svg aria-hidden="true" focusable="false" width="20" height="20" strokeWidth="2" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg></button><ThemeToggle/></div>
 </nav></header>
 <dialog id="library-navigation-dialog" ref={dialog} className="sk-dialog" onKeyDown={trapTab} onClose={closed} aria-modal="true" aria-labelledby="sk-dialog-title"><div className="sk-dialog-top"><Link href="/library" onClick={close}>THE LIBRARIAN’S DESK ↗</Link><button type="button" ref={closeButton} onClick={close} aria-label="Close navigation">CLOSE ×</button></div><h2 id="sk-dialog-title">{panel==='search'?'What are you looking for?':'Choose a door.'}</h2>{panel==='search'?<search className="sk-global-search" aria-label="Search the library"><label htmlFor="sk-search">Search books, screen adaptations, people, places & worlds</label><input id="sk-search" ref={field} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try Misery, Carrie, or Dark Tower…" type="search" aria-describedby="sk-search-status" aria-controls="sk-search-results"/><p id="sk-search-status" role="status" aria-atomic="true">{failed?"Search unavailable.":!items?"Loading search…":query.trim()?`${results.length} results${results.length>12?' · first 12 shown':''}`:'A title, a name, a place. Follow what interests you.'}</p><ul id="sk-search-results">{results.slice(0,12).map(r=><li key={r.href}><Link href={r.href} onClick={close}><span>{r.title}</span><small>{r.kind} ↗</small></Link></li>)}</ul>{failed&&<button type="button" onClick={openSearch}>Retry search</button>}{items&&query.trim()&&!results.length&&<p>No matches. Try a shorter title or another spelling.</p>}</search>:<nav aria-label="Browse the library"><ol>{siteNavigation.map(group=><li key={group.href}><Link href={group.href} onClick={close} aria-current={current(group.href)}><small aria-hidden="true">{group.number}</small><span>{group.title}<em>{group.note}</em></span><b aria-hidden="true">↗</b></Link>{group.links.length>0&&<div>{group.links.map(l=><Link key={l.href} href={l.href} onClick={close} aria-current={l.href!==group.href?current(l.href):undefined}>{l.title} ↗</Link>)}</div>}</li>)}</ol></nav>}<p className="sk-dialog-signature">Every story opens a door.</p></dialog></>;
}

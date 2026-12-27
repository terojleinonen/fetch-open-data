"use client";

import type {ReactNode} from "react";
import {DetailHeroBackdrop} from "@/components/redesign/DetailHero";
import Image from "next/image";
import {TowerTrail} from "@/components/TowerTrail";
import Link from "@/components/SiteLink";
import { useLibraryMemory } from "@/components/LibraryMemory";
import { libraryStops, type LibraryStopId } from "@/lib/library-trail";

const reading = {
  it: {
    eyebrow: "THE FIRST VOLUME / 1986", title: "It", italic: "A town remembers.",
    intro: "Begin with a book that gives its town a life of its own. Derry is more than the backdrop: it is the place that holds the threads together.",
    body: "For this first visit, leave the plot unopened. Follow the place name instead. The library has more than one volume filed under Derry.",
    note: "You don’t have to finish a book to notice where it takes place.",
    image: "/art/places/derry-v1.webp", label: "EDITORIAL INTERPRETATION / DERRY", source: "Based on the library’s work and place records.",
    next: "derry", nextLabel: "FOLLOW THE TOWN", nextCopy: "A town with more than one story.",
  },
  derry: {
    eyebrow: "THE LOCAL FILE / MAINE", title: "Derry", italic: "You have seen the name before.",
    intro: "A fictional Maine city that returns across Stephen King’s work. It and Insomnia are both filed here. Bangor is a real-world inspiration, not a precise coordinate for the fictional town.",
    body: "There are two ways out of this file: a name connected to the first book, or another book connected to the town. The card keeps the character’s identity covered until you choose to open it.",
    note: "Places are useful. People tend to leave their names behind in them.",
    image: "/art/places/derry-v1.webp", label: "APPROXIMATE FICTIONAL GEOGRAPHY / EDITORIAL ART", source: "Place record: Derry. Secondary reference: Wikipedia; inspiration record: Bangor Daily News.",
    next: "henry-bowers", nextLabel: "OPEN THE PERSON’S CARD", nextCopy: "One name from the first volume.",
  },
  "henry-bowers": {
    eyebrow: "THE CROSS-REFERENCE / CHARACTER", title: "Henry Bowers", italic: "A name from the first volume.",
    intro: "This character is connected to It in the archive’s appearance records. We will leave the events of the story inside the book.",
    body: "The next thread returns to the town, then opens Insomnia. This is a place-based reading suggestion: it does not claim that Henry Bowers appears in that novel.",
    note: "The same town. A different shelf. I put the next book where you could find it.",
    image: "/art/entity-placeholders/character-night-street-v1.webp", label: "ATMOSPHERIC STUDY / NOT A PORTRAIT OR CANONICAL EVIDENCE", source: "Character connection: existing archive appearance record. The suggested route is editorial.",
    next: "insomnia", nextLabel: "RETURN TO DERRY, IN ANOTHER BOOK", nextCopy: "Insomnia · 1994",
  },
  insomnia: {
    eyebrow: "THE NEXT VOLUME / 1994", title: "Insomnia", italic: "The town is still awake.",
    intro: "Another novel with Derry at its center. You have moved between two books through a place, with a character card tucked between the pages.",
    body: "That is how this library is arranged. A place can be a reading list. A name can be a doorway. Return to the desk when you are ready; something may have been left there.",
    note: "You found it. I was quite sure you would.",
    image: "/art/entity-placeholders/character-rain-glass-v1.webp", label: "EDITORIAL ATMOSPHERE / NOT A PUBLISHED COVER", source: "Based on the library’s Insomnia and Derry records. This trail is an editorial reading suggestion.",
    next: null, nextLabel: "RETURN TO THE DESK", nextCopy: "Your place has been kept.",
  },
} as const;

export function LibraryReading({ id, children }: { id: LibraryStopId; children?: ReactNode }) {
  const { memory, ready, storageAvailable, reveal } = useLibraryMemory();
  const index = libraryStops.findIndex(stop => stop.id === id);
  const stop = libraryStops[index];
  const entry = reading[id];
  const concealed = id === "henry-bowers" && (!ready || !memory.revealed);
  const next = libraryStops.find(item => item.id === entry.next);
  const coveredNext = entry.next === "henry-bowers" && !memory.revealed;

  const previous = libraryStops[index - 1];
  return <main className="sk-page sk-reading">
    <nav className="sk-breadcrumb" aria-label="Reading room location"><Link href="/library">The librarian’s desk</Link><span>/</span><span>Reading trail · {String(index+1).padStart(2,'0')} of 04</span></nav>
    <nav className="sk-reading-trail" aria-label="Your library trail"><ol>{libraryStops.map((item,i)=><li key={item.id}><Link href={item.href} aria-current={item.id===id?'step':undefined}><small>{String(i+1).padStart(2,'0')} / {ready&&memory.visited.includes(item.id)?'OPENED':'A THREAD'}</small><span>{item.id==='henry-bowers'&&!memory.revealed?'A covered name':item.title}</span></Link></li>)}</ol></nav>
    <p className="sk-reading-memory">{storageAvailable?'Your place is remembered on this browser.':'Browser storage is unavailable; your place is kept for this visit only.'} This is an editorial reading route, not a shared-continuity claim.</p>
    {concealed?<section className="sk-reading-covered sk-detail-hero" data-detail-scene="character"><DetailHeroBackdrop scene="character"/><span className="sk-eyebrow">A CARD, FACE DOWN / 03</span><h1>Some names<br/><em>can wait.</em></h1><p>This card reveals a character’s connection to <i>It</i>, without plot details. Open it when you are ready.</p><button className="sk-reading-button" onClick={reveal} disabled={!ready}>Turn over the card ↗</button><Link className="sk-text-link" href="/library/insomnia">Keep the name covered · try another book ↗</Link></section>:<>
      <section className="sk-reading-spread sk-detail-hero" data-detail-scene={id==='derry'?'place':id==='henry-bowers'?'character':'book'}><DetailHeroBackdrop scene={id==='derry'?'place':id==='henry-bowers'?'character':'book'}/><div><span className="sk-eyebrow">{entry.eyebrow}</span><h1>{entry.title}</h1><p className="sk-reading-subtitle">{entry.italic}</p><p className="sk-reading-intro">{entry.intro}</p><p className="sk-record-prose">{entry.body}</p><aside className="sk-reading-note"><span className="sk-eyebrow">IN THE MARGIN, UNSIGNED</span><p>“{entry.note}”</p><small>An original fictional note from the librarian</small></aside></div><figure className="sk-reading-art"><div><Image src={entry.image} alt="" fill sizes="(max-width: 760px) 90vw, 440px" priority/></div><figcaption>{entry.label}</figcaption></figure></section>
      {children}
      <section className="sk-reading-next"><div><span className="sk-eyebrow">THE NEXT THREAD</span><h2>{coveredNext?'A name on the card.':entry.nextCopy}</h2><Link className="sk-text-link" href={next?.href||'/library'}>{coveredNext?'Examine the covered card':entry.nextLabel} ↗</Link></div><Link href={stop.record} className="sk-reading-record"><small>THE CATALOGUE RECORD</small><strong>Go deeper into {entry.title} ↗</strong><span>Publication details, connections and attributed sources. May contain spoilers.</span></Link></section>
      <section className="sk-reading-provenance"><details className="sk-disclosure"><summary>About this reading route & its sources</summary><p className="sk-record-prose">{entry.source}</p><p className="sk-record-prose">The reading-room notes are original fictional writing, not quotations from Stephen King. Follow the catalogue record for source links and individual evidence categories. A shared setting is a reading path; it does not prove that every story belongs to one continuity.</p><Link className="sk-text-link" href={stop.record}>Inspect the full record & sources ↗</Link></details></section>
      {id==='insomnia'&&<TowerTrail current="insomnia"/>}
    </>}
    <nav className="sk-reading-bottom" aria-label="Reading room navigation">{previous?<Link href={previous.href}>← {previous.id==='henry-bowers'&&!memory.revealed?'The covered card':previous.title}</Link>:<Link href="/library">← The librarian’s desk</Link>}<Link href="/library">Return to your desk ↗</Link></nav>
  </main>;
}

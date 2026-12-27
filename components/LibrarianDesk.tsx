"use client";

import Image from "next/image";
import { TowerTrail } from "@/components/TowerTrail";
import Link from "@/components/SiteLink";
import { useState } from "react";
import { useLibraryMemory } from "@/components/LibraryMemory";
import { librarianNote, libraryStops } from "@/lib/library-trail";

export function LibrarianDesk() {
  const { memory, ready, storageAvailable, reveal, forget } = useLibraryMemory();
  const [reset, setReset] = useState(false);
  const note = librarianNote(memory);
  const next = libraryStops.find(stop => !memory.visited.includes(stop.id));
  const complete = !next;

  return <main className="library-page">
    <header className="library-heading">
      <Link href="/" className="library-back">← THE ENTRANCE</Link>
      <span className="library-register">THE READING ROOM / AFTER HOURS</span>
      <div className="library-title-row"><h1>The librarian<br /><em>has stepped out.</em></h1><p>There is a light on.<br />And something left for you.</p></div>
    </header>

    <section className="library-desk" aria-label="The librarian’s desk. Choose a book, a town, or a name.">
      <Image className="library-desk-scene" src="/art/library/desk-v1.webp" alt="" fill sizes="(max-width: 760px) 100vw, 1100px" priority />
      <div className="library-desk-shade" />
      <div className="desk-caption" aria-hidden="true"><span>PLEASE LEAVE THINGS<br />AS YOU FIND THEM.</span><i>01 / THE DESK</i></div>

      <nav className="desk-objects" aria-label="Objects on the desk">
        <Link href="/library/it" className="desk-object desk-book">
          <span className="desk-object-index">01 / THE BOOK</span>
          <span className="desk-book-author">STEPHEN<br />KING</span>
          <strong>IT</strong><span className="desk-book-line" />
          <span className="desk-book-subtitle">A town remembers.</span>
          <span className="desk-object-action">OPEN THE BOOK <b>↗</b></span>
          <span className="desk-book-label">LIBRARY BINDING · 1986<br />EDITORIAL STUDY / NOT A PUBLISHED COVER</span>
        </Link>

        <Link href="/library/derry" className="desk-object desk-clipping">
          <span className="desk-object-index">02 / THE TOWN</span>
          <span className="clipping-masthead">THE LOCAL FILE</span>
          <span className="clipping-dateline">MAINE · FICTIONAL GEOGRAPHY</span>
          <strong>ALL ROADS<br />BACK TO<br /><em>DERRY.</em></strong>
          <span className="clipping-window" aria-hidden="true"><i /><i /><i /><i /><i /></span>
          <span className="clipping-copy">Some towns are a setting.<br />This one is a thread.</span>
          <span className="desk-object-action">FOLLOW THE CLIPPING <b>↗</b></span>
          <span className="clipping-disclaimer">EDITORIAL FACSIMILE · NOT AN IN-WORLD SOURCE</span>
        </Link>

        <div className="desk-object desk-card">
          <span className="desk-card-hole" aria-hidden="true" />
          <span className="desk-object-index">03 / THE NAME</span>
          <span className="desk-card-class">CROSS-REFERENCE / DERRY</span>
          {memory.revealed ? <><strong>Henry<br /><em>Bowers</em></strong><p>A name filed under <i>It.</i></p><Link href="/library/henry-bowers" className="desk-object-action">READ THE CARD <b>↗</b></Link></> : <><strong>A familiar<br /><em>name.</em></strong><p>Character connection concealed.<br />Open when you are ready.</p><button type="button" onClick={reveal} className="desk-object-action">REVEAL THE NAME <b>+</b></button></>}
          <span className="desk-card-number">D–027 / RETURN TO DESK</span>
        </div>
      </nav>
      <div className="desk-edge" aria-hidden="true">THE CONSTANT READER’S LIBRARY</div>
    </section>

    <section className="library-below">
      <div className="librarian-note" aria-live="polite" aria-busy={!ready}>
        <span className="library-eyebrow">{ready ? note.label : "A NOTE, UNSIGNED"}</span>
        <h2>{ready ? note.heading : "A place has been left for you."}</h2>
        <p>{ready ? note.text : "The reading room is open."}</p>
        <span className="librarian-signature" aria-hidden="true">—</span>
        {ready && memory.visited.length > 0 && <Link className="library-text-link" href={complete ? "/works" : next!.href}>{complete ? "BROWSE THE SHELVES" : "PICK UP THE THREAD"} ↗</Link>}
      </div>
      <div className="library-visit">
        <span className="library-eyebrow">YOUR BORROWING SLIP</span>
        <h2>A book. A town.<br />A thread to follow.</h2>
        <ol className="library-slip">
          {libraryStops.map((stop, index) => <li key={stop.id}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            {stop.id === "henry-bowers" && !memory.revealed ? <button onClick={reveal} type="button">A name, still covered <span>+</span></button> : <Link href={stop.href}>{stop.title}<span>{ready && memory.visited.includes(stop.id) ? "OPENED ✓" : "OPEN ↗"}</span></Link>}
          </li>)}
        </ol>
        <p className="library-memory-note">{storageAvailable ? "This library remembers your trail on this browser only. No account needed." : "Browser storage is unavailable. Your trail lasts for this visit only."}</p>
        {reset ? <div className="library-reset"><p>Forget this trail and cover the name again?</p><button onClick={() => { forget(); setReset(false); }}>Forget my visit</button><button onClick={() => setReset(false)}>Keep my place</button></div> : <button className="library-forget" type="button" onClick={() => setReset(true)}>Forget my visit</button>}
      </div>
    </section>
    <TowerTrail />
    <p className="library-footnote">An imagined reading room. The notes are fictional; the books and archive records are real.</p>
  </main>;
}

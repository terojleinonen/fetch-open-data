"use client";

import Link from "@/components/SiteLink";
import { useLibraryMemory } from "@/components/LibraryMemory";
import { librarianNote, libraryStops } from "@/lib/library-trail";

export function HomeLibrarianNote() {
  const { memory, ready, storageAvailable } = useLibraryMemory();
  const note = librarianNote(memory);
  const next = libraryStops.find(stop => !memory.visited.includes(stop.id));
  return <section className="home-desk-note" aria-labelledby="home-note-title">
    <div className="home-desk-note-intro"><span className="home-eyebrow">05 / SOMETHING LEFT BEHIND</span><h2>Some connections<br /><em>don’t stay buried.</em></h2><p>Away from the main road, a book and a covered card are waiting. Follow their trail through the stories.</p><Link className="home-text-link" href="/library">FOLLOW THE HIDDEN THREAD ↗</Link><p className="home-librarian-atlas-note">One more note in the margin: “I have opened the other wing. The shelves there do not always lead back to the same world.”</p><Link className="home-text-link" href="/multiverse">THE LIBRARIAN’S ATLAS ↗</Link></div>
    <div className="home-note-paper" aria-live="polite" aria-busy={!ready}><span>{ready ? note.label : "A NOTE, UNSIGNED"}</span><h3 id="home-note-title">{ready ? note.heading : "A place has been left for you."}</h3><p>{ready ? note.text : "The reading room is open."}</p><i aria-hidden="true">—</i>{ready && memory.visited.length > 0 && <Link href={next?.href || "/library"}>{next ? "YOUR BOOKMARK IS HERE" : "RETURN TO THE DESK"} ↗</Link>}</div>
    <p className="home-memory-caption">{storageAvailable ? "Your reading-room trail is remembered on this browser only. You can forget your visit at the desk." : "Browser memory is unavailable. Your trail lasts for this visit only."}</p>
  </section>;
}

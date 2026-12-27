"use client";

import Link from "@/components/SiteLink";
import { useMemo, useState } from "react";
import { ReliableCover } from "@/components/ReliableCover";
import { filterLiteraryWorks, literaryPageSize, workTypeLabel, type LiteraryWork, type LiteraryTrail, type LiteraryOrder } from "@/lib/literary-works";

const trails: { id: LiteraryTrail; title: string; note: string; number: string }[] = [
  { id: "first", title: "A first encounter.", note: "Carrie, The Shining, Misery. Three editorial starting points.", number: "01" },
  { id: "derry", title: "Back to Derry.", note: "Different stories. One familiar town. Follow the place through the books.", number: "02" },
  { id: "screen", title: "Before the screen.", note: "Find the written works connected to film and television in this collection.", number: "03" },
];

export function LiteraryBookFallback({ title, type, year }: { title: string; type: string; year?: number }) {
  return <div className={`literary-fallback literary-fallback-${type}`}><span>STEPHEN KING</span><i aria-hidden="true" /><strong>{title}</strong><small>{year || "UNDATED"} / {type.replaceAll("-", " ")}</small></div>;
}

export function LiteraryCatalogue({ items }: { items: LiteraryWork[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [trail, setTrail] = useState<LiteraryTrail>("all");
  const [order, setOrder] = useState<LiteraryOrder>("newest");
  const [view, setView] = useState<"covers" | "list">("covers");
  const [limit, setLimit] = useState(literaryPageSize);
  const results = useMemo(() => filterLiteraryWorks(items, { query, type, trail, order }), [items, query, type, trail, order]);
  const types = useMemo(() => [...new Set(items.map(item => item.type))].sort((a, b) => a === "book" ? -1 : b === "book" ? 1 : workTypeLabel(a).localeCompare(workTypeLabel(b))), [items]);
  const shown = results.slice(0, limit);
  const active = Boolean(query.trim() || type !== "all" || trail !== "all");
  function reset() { setQuery(""); setType("all"); setTrail("all"); setLimit(literaryPageSize); }

  return <>
    <section className="literary-paths" aria-labelledby="literary-paths-title"><div><span className="literary-eyebrow">NOT SURE WHERE TO BEGIN?</span><h2 id="literary-paths-title">Choose a way in.</h2><p>Reading paths selected for this collection.</p></div><div className="literary-path-buttons" role="group" aria-label="Reading paths">{trails.map(path => <button type="button" key={path.id} aria-pressed={trail === path.id} onClick={() => { setTrail(trail === path.id ? "all" : path.id); setType("all"); setQuery(""); setLimit(literaryPageSize); }}><span>{path.number} / {trail === path.id ? "SELECTED" : "READING PATH"}</span><strong>{path.title}</strong><p>{path.note}</p><i aria-hidden="true">{trail === path.id ? "−" : "↘"}</i></button>)}</div></section>

    <section className="literary-catalogue" id="catalogue" aria-labelledby="literary-catalogue-title">
      <div className="literary-catalogue-heading"><div><span className="literary-eyebrow">THE WRITTEN WORLDS / {items.length} WORKS</span><h2 id="literary-catalogue-title">Find your next<br /><em>sleepless night.</em></h2></div><p>Books, novellas, stories, and more.<br />Every title opens a different door.</p></div>
      <div className="literary-controls">
        <label className="literary-search"><span>SEARCH THE WORKS</span><div><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></svg><input type="search" value={query} onChange={event => { setQuery(event.target.value); setLimit(literaryPageSize); }} placeholder="A title, a town, a character, a year…" />{query && <button type="button" onClick={() => { setQuery(""); setLimit(literaryPageSize); }} aria-label="Clear work search">×</button>}</div></label>
        <label className="literary-sort"><span>ORDER THE STORIES</span><select value={order} onChange={event => { setOrder(event.target.value as LiteraryOrder); setLimit(literaryPageSize); }}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="title">Title A–Z</option></select></label>
      </div>
      <div className="literary-types" role="group" aria-label="Work type filters"><button type="button" aria-pressed={type === "all"} onClick={() => { setType("all"); setLimit(literaryPageSize); }}>All works</button>{types.map(value => <button type="button" key={value} aria-pressed={type === value} onClick={() => { setType(value); setLimit(literaryPageSize); }}>{workTypeLabel(value)}</button>)}</div>
      <div className="literary-result-bar"><p role="status"><strong>{results.length}</strong> {results.length === 1 ? "work" : "works"}{shown.length < results.length && <span> · showing {shown.length}</span>}{trail !== "all" && <span> · {trails.find(path => path.id === trail)?.title}</span>}</p><div>{active && <button className="literary-reset" type="button" onClick={reset}>Clear filters ×</button>}<div className="literary-view" role="group" aria-label="Work display"><button type="button" aria-pressed={view === "covers"} onClick={() => setView("covers")}>Covers</button><button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button></div></div></div>
      {shown.length ? <ol className={`literary-results literary-${view}`}>{shown.map(item => <li key={item.id}><Link className="literary-work" href={item.href}><div className="literary-work-cover">{item.imageUrl ? <ReliableCover src={item.imageUrl} alt={view === "covers" ? `Cover of ${item.title}, via Open Library` : ""} width={220} height={330} sizes={view === "list" ? "44px" : "(max-width: 600px) 36vw, (max-width: 1000px) 23vw, 180px"} fallback={<LiteraryBookFallback title={item.title} type={item.type} year={item.year} />} /> : <LiteraryBookFallback title={item.title} type={item.type} year={item.year} />}<span className="literary-cover-open" aria-hidden="true">OPEN THE STORY ↗</span></div><div className="literary-work-copy"><span className="literary-work-year">{item.year || "DATE UNKNOWN"} <i> / </i> {item.type.replaceAll("-", " ")}</span><h3>{item.title}</h3>{item.collection && <p className="literary-work-collection">In {item.collection}</p>}<p className="literary-work-connection">{item.adaptations > 0 ? `${item.adaptations} screen ${item.adaptations === 1 ? "adaptation" : "adaptations"}` : item.places.length > 0 ? item.places.slice(0, 2).join(" · ") : "Explore the story"}<span aria-hidden="true">↗</span></p></div></Link></li>)}</ol> : <div className="literary-empty"><span className="literary-eyebrow">THE TRAIL GOES COLD</span><h3>No stories found.</h3><p>Try a different title or clear the filters to return to the full collection.</p><button type="button" onClick={reset}>Show all works ↗</button></div>}
      {shown.length < results.length && <div className="literary-more"><button type="button" onClick={() => setLimit(limit + literaryPageSize)}>SHOW {Math.min(literaryPageSize, results.length - shown.length)} MORE WORKS <span>↓</span></button><p>{shown.length} of {results.length} matching works shown</p></div>}
      <p className="literary-credits">Published cover images via Open Library. When a cover is unavailable, a typographic title card takes its place. <Link href="/sources">Sources & credits ↗</Link></p>
    </section>
  </>;
}

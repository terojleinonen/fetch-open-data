"use client";

import Link from "@/components/SiteLink";
import { useState } from "react";

export type ConnectionNode = { id: string; title: string; kind: "character" | "place" | "screen" | "work"; href: string; relation: string; via?: string[] };
const groups = [
  { kind: "character", label: "Characters", relation: "APPEARS IN", x: 19, start: 16 },
  { kind: "place", label: "Places", relation: "CONNECTED PLACE", x: 19, start: 64 },
  { kind: "screen", label: "Screen", relation: "ADAPTED FROM", x: 81, start: 16 },
  { kind: "work", label: "Other stories", relation: "SHARED CHARACTERS", x: 81, start: 64 },
] as const;

export function WorkConnectionGraph({ title, nodes }: { title: string; nodes: ConnectionNode[] }) {
  const [view, setView] = useState<"network" | "list">("network");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = nodes.find(node => node.id === selectedId);
  const visibleGroups = groups.filter(group => filter === "all" || filter === group.kind);
  const plotted = visibleGroups.flatMap(group => nodes.filter(node => node.kind === group.kind).slice(0, 4).map((node, index) => ({ ...node, x: group.x, y: group.start + index * 9 })));
  const visible = nodes.filter(node => filter === "all" || node.kind === filter);
  return <section className="work-network" id="connections" aria-labelledby="network-title">
    <header className="work-network-heading"><div><span className="literary-eyebrow">EVERY STORY LEAVES A TRACE</span><h2 id="network-title">Nothing happens<br /><em>in isolation.</em></h2></div><p>Follow the people, places and screen stories connected to <em>{title}</em>. Select a node to trace its connection.</p></header>
    <div className="work-network-toolbar"><div aria-label="Connection types" className="work-network-filters"><button aria-pressed={filter === "all"} onClick={() => { setFilter("all"); setSelectedId(null); }}>All connections <small>{nodes.length}</small></button>{groups.map(group => <button key={group.kind} aria-pressed={filter === group.kind} onClick={() => { setFilter(group.kind); setSelectedId(null); }}>{group.label} <small>{nodes.filter(node => node.kind === group.kind).length}</small></button>)}</div><div aria-label="Connection display"><button aria-pressed={view === "network"} onClick={() => setView("network")}>Network</button><button aria-pressed={view === "list"} onClick={() => setView("list")}>List</button></div></div>
    {!visible.length ? <p className="work-network-empty">No connections of this type are recorded in this collection yet.</p> : view === "network" ? <>
      <p className="work-network-hint">Scroll sideways to explore the map, or switch to List.</p>
      {/* Scroll region must be focusable for keyboard scrolling on narrow screens. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <div className="work-network-scroll" role="region" aria-label="Relationship map" tabIndex={0}><div className="work-network-canvas">
        <svg viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">{plotted.map(node => <g key={node.id} className={selectedId === node.id ? "selected-edge" : ""}><path d={`M500 350 C${node.x < 50 ? 370 : 630} 350, ${node.x * 10} ${node.y * 7}, ${node.x * 10} ${node.y * 7}`} /></g>)}{plotted.filter(node => node.kind === "work").flatMap(node => (node.via || []).flatMap(id => { const character = plotted.find(item => item.id === id); return character ? [<path key={`${node.id}-${id}`} className={`shared-edge ${selectedId === node.id || selectedId === id ? "is-active" : ""}`} d={`M${character.x * 10} ${character.y * 7} Q500 350 ${node.x * 10} ${node.y * 7}`} />] : []; }))}</svg>
        <div className="work-network-root"><span>THE WRITTEN WORK</span><strong>{title}</strong><small>{nodes.length} recorded connections</small></div>
        {visibleGroups.map(group => <span key={group.kind} className="work-network-group" style={{left:`${group.x}%`,top:`${group.start - 8}%`}}>{group.label} / {group.relation}</span>)}
        {plotted.map(node => <button key={node.id} className={`work-network-node kind-${node.kind}`} style={{left:`${node.x}%`,top:`${node.y}%`}} aria-pressed={selectedId === node.id} onClick={() => setSelectedId(node.id)}><i aria-hidden="true"/><span>{node.title}</span><small>{groups.find(group => group.kind === node.kind)?.label}</small></button>)}
      </div></div><p className="work-network-count">Showing {plotted.length} of {visible.length} matching connections. Up to four per type keep the map readable. <button onClick={() => setView("list")}>See every connection ↗</button></p>
      <div className="work-network-inspector" aria-live="polite">{selected ? <><div><span className="literary-eyebrow">{groups.find(group => group.kind === selected.kind)?.label}</span><h3>{selected.title}</h3><p>{selected.relation}</p></div><Link href={selected.href}>EXPLORE {selected.kind === "screen" ? "ADAPTATION" : selected.kind === "work" ? "STORY" : selected.kind.toUpperCase()} ↗</Link></> : <p>Select a person, place or story on the map. Its relationship and a link to its page will appear here.</p>}</div>
    </> : <div className="work-network-list">{visibleGroups.map(group => <section key={group.kind}><h3>{group.label}</h3>{visible.filter(node => node.kind === group.kind).map(node => <Link key={node.id} href={node.href}><strong>{node.title} <span>↗</span></strong><small>{node.relation}</small></Link>)}{!visible.some(node => node.kind === group.kind) && <p>No recorded connections yet.</p>}</section>)}</div>}
    <p className="work-network-provenance">Connections come from the existing collection records. Other stories are connected through shared characters; dashed lines trace those characters when both nodes are shown. This map does not imply that every connected story shares a setting or continuity.</p>
  </section>;
}

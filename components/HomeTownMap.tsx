"use client";

import Image from "next/image";
import Link from "@/components/SiteLink";
import { useState } from "react";

const towns = [
  { id: "derry", name: "Derry", x: 245, y: 173, books: "It · Insomnia · 11/22/63", intro: "A town that keeps turning up between the pages. Begin with the place, and see which book it brings you to.", href: "/library/derry", action: "FOLLOW THE DERRY THREAD" },
  { id: "castle-rock", name: "Castle Rock", x: 155, y: 274, books: "Cujo · The Dead Zone · Needful Things", intro: "A familiar name on the Maine shelf. Open the town’s file and follow its connections into the collection.", href: "/places/castle-rock", action: "OPEN THE TOWN FILE" },
  { id: "jerusalems-lot", name: "Jerusalem’s Lot", x: 237, y: 248, books: "Salem’s Lot · Jerusalem’s Lot · One for the Road", intro: "Another name worth pausing over. The town has its own place in the atlas, with stories gathered around it.", href: "/places/jerusalems-lot", action: "OPEN THE TOWN FILE" },
] as const;

export function HomeTownMap() {
  const [selected, setSelected] = useState(0);
  const town = towns[selected];
  return <section className="home-towns" id="towns" aria-labelledby="home-towns-title">
    <div className="home-section-heading"><div><span className="home-eyebrow">03 / A READING MAP OF MAINE</span><h2 id="home-towns-title">Some towns keep<br /><em>their stories.</em></h2></div><p>Start with a place.<br />See where the shelves lead.</p></div>
    <div className="home-atlas">
      <div className="home-map-paper"><span className="home-map-register">MAINE / FICTIONAL TERRITORY</span>
        <svg viewBox="0 0 420 360" role="img" aria-label="Schematic reading map of three fictional Maine towns. Select a town using the buttons below.">
          <defs><pattern id="map-lines" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="currentColor" strokeWidth=".5" /></pattern></defs>
          <rect width="420" height="360" fill="url(#map-lines)" opacity=".13" />
          <path className="home-map-land" d="M120 319 88 263 102 214 117 178 113 126 152 86 162 39 197 21 222 48 251 41 287 69 296 109 325 132 339 163 322 177 328 193 307 204 310 220 286 227 274 248 249 252 236 275 211 277 191 300 166 306 150 332Z" />
          <path className="home-map-river" d="M219 62Q177 124 229 160T233 237M151 100Q197 154 163 205T155 290" />
          <path className="home-map-route" d="M245 173Q195 192 155 274Q205 291 237 248" />
          <text x="295" y="302" className="home-map-ocean">ATLANTIC</text><text x="307" y="315" className="home-map-ocean">OCEAN</text>
          {towns.map((item, i) => <g key={item.id} className={selected === i ? "selected" : ""}><circle cx={item.x} cy={item.y} r={selected === i ? 11 : 6} /><circle cx={item.x} cy={item.y} r="2" className="map-pin-center" /><text x={item.x + 17} y={item.y + 4}>{String(i + 1).padStart(2, "0")}</text></g>)}
          <path d="M365 35V67M357 47l8-12 8 12" className="home-map-compass" /><text x="361" y="25" className="home-map-ocean">N</text>
        </svg>
        <div className="home-town-buttons" role="group" aria-label="Choose a town">{towns.map((item, i) => <button type="button" key={item.id} aria-pressed={selected === i} onClick={() => setSelected(i)}><span>0{i + 1}</span>{item.name}</button>)}</div>
        <p>AN EDITORIAL READING MAP · NOT CANONICAL COORDINATES</p>
      </div>
      <article className="home-town-file" aria-live="polite"><div className="home-town-image"><Image src={`/art/places/${town.id}-v1.webp`} alt="" fill sizes="(max-width: 760px) 90vw, 500px" /></div><div className="home-town-copy"><span className="home-eyebrow">SELECTED FROM THE ATLAS / 0{selected + 1}</span><h3>{town.name}</h3><p>{town.intro}</p><small>{town.books}</small><Link href={town.href} className="home-text-link">{town.action} ↗</Link></div></article>
    </div>
  </section>;
}

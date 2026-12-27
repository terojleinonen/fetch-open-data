import { adaptations, characters, slugify, works } from "@/lib/data";
import {guidedRoutes} from "@/lib/guided-routes";
import { worlds } from "@/lib/multiverse";
import { places } from "@/lib/places";
import type { LibrarySearchItem } from "@/lib/home-library";

// Send only this compact index to the navigation, never the research datasets.
export function siteSearchItems(): LibrarySearchItem[] {
  return [
    {title:"The Stand — Character room",kind:"Partial cast / sourced appearances",href:"/characters/the-stand"},
    {title:"IT — Character room",kind:"Partial cast / sourced appearances",href:"/characters/it"},
    {title:"The Institute — Character room",kind:"Partial cast / sourced appearances",href:"/characters/the-institute"},
    {title:"Guided connections",kind:"Librarian’s field notes",href:"/library/trails"},
    ...guidedRoutes.map(route=>({title:route.title,kind:"Guided route / optional spoilers",href:`/library/trails/${route.id}`})),
    ...worlds.map(world => ({ title: world.name, kind: "World / atlas", href: `/multiverse/world/${world.slug}` })),
    ...works.map(work => ({ title: work.title, kind: work.type === "collection" ? "Collection" : "Book / story", href: `/works/${slugify(work.title)}` })),
    ...adaptations.map(adaptation => ({ title: adaptation.title, kind: adaptation.type === "movie" ? "Film" : "Television", href: `/adaptations/${slugify(adaptation.title)}` })),
    ...characters.map(character => ({ title: character.name, kind: "Character", href: `/characters/${slugify(character.name)}` })),
    ...places.map(place => ({ title: place.name, kind: "Place", href: `/places/${place.id}` })),
  ];
}

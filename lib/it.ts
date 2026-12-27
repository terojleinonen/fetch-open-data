import cast from '@/data/it-cast.json';
export const itCast=cast;
export const itCharacters=cast.characters;
export function itSource(id:string){return cast.sources.find(s=>s.id===id)!}
export function itCharacter(slug:string){return cast.characters.find(c=>c.slug===slug)}
export function itRelationships(slug:string,spoilers=false){return cast.relationships.filter(r=>(spoilers||!r.spoiler)&&(r.source===slug||r.target===slug))}

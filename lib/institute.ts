import cast from '@/data/institute-cast.json';
export const instituteCast=cast;
export const instituteCharacters=cast.characters;
export function instituteSource(id:string){return cast.sources.find(s=>s.id===id)!}
export function instituteCharacter(slug:string){return cast.characters.find(c=>c.slug===slug)}
export function instituteRelationships(slug:string,spoilers=false){return cast.relationships.filter(r=>(spoilers||!r.spoiler)&&(r.source===slug||r.target===slug))}

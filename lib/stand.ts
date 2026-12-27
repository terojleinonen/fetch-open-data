import cast from '@/data/stand-cast.json';
export const standCast=cast;
export const standCharacters=cast.characters;
export type StandCharacter=typeof standCharacters[number];
export type StandTier='main'|'supporting'|'wider';
export const standLevels:Record<string,string>={main:'Main character',supporting:'Supporting character',wider:'Wider cast'};
export function standSource(id:string){return cast.sources.find(s=>s.id===id)!}
export function standCharacter(slug:string){return standCharacters.find(c=>c.slug===slug)}
export function standRelationships(slug:string,spoilers=false){return cast.relationships.filter(r=>(spoilers||!r.spoiler)&&(r.source===slug||r.target===slug))}
export function filterStandCharacters({group='all',tier='supporting',query=''}:{group?:string;tier?:StandTier;query?:string}={}){
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return standCharacters.filter(c=>(group==='all'||c.group===group)&&(tier==='wider'||c.level==='main'||tier==='supporting'&&c.level==='supporting')&&words.every(word=>[c.name,...c.aliases,c.role,c.summary].join(' ').toLowerCase().includes(word)));
}
export function standLayout(characters:StandCharacter[]){
 const groups=standCast.groups.filter(g=>characters.some(c=>c.group===g.id));
 const nodes=groups.flatMap((g,i)=>characters.filter(c=>c.group===g.id).map((c,row)=>({...c,x:(i+.5)*1200/groups.length,y:154+row*160})));
 const height=Math.max(380,...groups.map(g=>120+characters.filter(c=>c.group===g.id).length*160));
 return {groups,nodes,height};
}

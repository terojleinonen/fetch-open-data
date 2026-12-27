import {chronology,connections,libraryWorkLinks} from '@/lib/multiverse';
import {atlasRoutes} from '@/lib/atlas-explorer';
const publicationClaims:Record<string,string[]>={
 '’Salem’s Lot':['callahan-return'],
 'The Gunslinger':['roland-journey'],
 'Insomnia':['derry-reference','patrick-danville-return'],
 'The Talisman':['territories-reference'],
 'Black House':['territories-reference','black-house-tower'],
 'Wolves of the Calla':['callahan-return'],
 'Hearts in Atlantis (Collection)':['ted-brautigan-return'],
 'The Dark Tower':['patrick-danville-return','ted-brautigan-return'],
};
export const routePublications:Record<string,string[]>={
 'hearts-to-the-tower':['hearts-in-atlantis-collection','the-dark-tower'],
 'talisman-to-the-tower':['the-talisman','black-house'],
 'insomnia-to-the-tower':['insomnia','the-dark-tower'],
 'a-priest-to-mid-world':['salem-s-lot','the-dark-tower-wolves-of-the-calla'],
};
const publicationSources:Record<string,string>={
 'Hearts in Atlantis (Collection)':'https://stephenking.com/works/collection/hearts-in-atlantis.html',
 '’Salem’s Lot':'https://stephenking.com/works/novel/salems-lot.html',
 'The Gunslinger':'https://stephenking.com/works/novel/dark-tower-the-gunslinger.html',
 'The Talisman':'https://stephenking.com/works/novel/talisman.html',
 'It':'https://stephenking.com/works/novel/it.html',
 'Insomnia':'https://stephenking.com/works/novel/insomnia.html',
 'Black House':'https://stephenking.com/works/novel/black-house.html',
 'Wolves of the Calla':'https://stephenking.com/works/novel/dark-tower-wolves-of-the-calla.html',
 'The Dark Tower':'https://stephenking.com/darktower/book/the_dark_tower_vii.html',
};
export const atlasPublications=chronology.map(p=>({
 ...p,publicationSource:publicationSources[p.title],slug:libraryWorkLinks[p.title],claims:publicationClaims[p.title]||[],
 place:p.title==='’Salem’s Lot'?'Maine / original novel':p.world,
 publicNote:p.title==='’Salem’s Lot'?'The original novel in a later character-appearance connection.':p.note,
})).sort((a,b)=>a.year-b.year||a.title.localeCompare(b.title));
export function isRoutePublication(slug:string,trail:string){return (routePublications[trail]||[]).includes(slug)}
export function filterPublications({trail='',query='',certainty='all',onlyRoute=false}:{trail?:string;query?:string;certainty?:string;onlyRoute?:boolean}){
 const validRoute=atlasRoutes.some(r=>r.id===trail);const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return atlasPublications.filter(p=>(!onlyRoute||!validRoute||isRoutePublication(p.slug,trail))&&terms.every(term=>`${p.title} ${p.place}`.toLowerCase().includes(term))&&(certainty==='all'||p.claims.some(id=>connections.some(c=>c.id===id&&c.type===certainty))));
}

// Metadata audit only: no external image downloads or availability claims.
import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const editions=JSON.parse(await readFile(new URL('data/editions.json',root),'utf8'));
const works=JSON.parse(await readFile(new URL('data/works.json',root),'utf8'));
const covers=editions.filter(e=>e.cover);const issues=[];
for(const edition of covers){
 let url;try{url=new URL(edition.cover.imageUrl)}catch{issues.push(`${edition.title}: invalid image URL`);continue}
 if(url.protocol!=='https:'||url.hostname!=='covers.openlibrary.org')issues.push(`${edition.title}: unexpected image provider`);
 if(!url.pathname.match(/^\/b\/(isbn|id|olid)\/[^/]+-[SML]\.jpg$/))issues.push(`${edition.title}: unrecognised cover path`);
 if(url.searchParams.get('default')!=='false')issues.push(`${edition.title}: missing explicit unavailable-cover response`);
 if(!edition.cover.recordUrl)issues.push(`${edition.title}: missing edition attribution link`);
}
const withCovers=new Set(covers.map(e=>e.workId));
console.log(JSON.stringify({scope:'Saved cover metadata; live availability was not checked',works:works.length,editionsWithCoverMetadata:covers.length,worksWithCoverMetadata:works.filter(w=>withCovers.has(w.id)).length,worksWithoutCoverMetadata:works.filter(w=>!withCovers.has(w.id)).length,issues},null,2));
if(issues.length)process.exitCode=1;

import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const json=async path=>JSON.parse(await readFile(new URL(path,root),'utf8'));
const works=await json('data/works.json');
const {records}=await json('data/book-editorial.json');
const membership=await json('data/collection-membership.json');
const manifest=await json('.next/prerender-manifest.json');
const slug=title=>title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const checks=[];
for(const [id,record] of Object.entries(records)){
 const work=works.find(work=>work.id===id);assert.ok(work,record.title);
 const route='/works/'+slug(work.title);assert.ok(manifest.routes[route],route);
 const html=await readFile(new URL('.next/server/app'+route+'.html',root),'utf8');
 const year=Number(html.match(/class="sk-publication-year"[^>]*>(\d{4})/)?.[1]);
 assert.equal(year,record.publication.year,route);
 assert.ok(html.includes('id="story-introduction"'),route);
 checks.push({title:record.title,route,year,status:record.publication.status});
}
let membershipLinks=0;
for(const [id,collection] of Object.entries(membership)){
 const containing=works.find(work=>work.id===id);assert.ok(containing);
 for(const item of collection.items.filter(item=>item.workId)){
  const work=works.find(work=>work.id===item.workId);assert.ok(work,item.title);
  assert.ok(manifest.routes['/works/'+slug(work.title)],item.title);
  membershipLinks++;
 }
}
const coverage=await json('data/catalogue-coverage.json');
const pending=coverage.entries.filter(entry=>entry.status==='represented'&&!records[entry.workId]);
assert.equal(pending.length,0);
const report={checkedAt:new Date().toISOString(),scope:'Built reviewed work pages: first-publication year, introduction, existing static routes and collection membership destinations. Library search and timeline consume the same reviewed works adapter; browser checks verify representative results.',reviewedWorkPages:checks.length,membershipDestinations:membershipLinks,pendingIndexEntries:pending.length,provisionalYears:checks.filter(check=>check.status==='review-needed').map(check=>check.title),checks};
await writeFile(new URL('artifacts/reviewed-catalogue-audit.json',root),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({reviewedWorkPages:checks.length,membershipDestinations:membershipLinks,pendingIndexEntries:pending.length,provisionalYears:report.provisionalYears}));

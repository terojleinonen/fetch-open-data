import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import ts from 'typescript';
import {cleanCatalogue,validateCatalogue} from './lib/catalogue-cleanup.mjs';
const root=path.resolve(import.meta.dirname,'..');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const read=relative=>fs.readFile(path.join(root,relative),'utf8');
const baseline='archives/data-cleanup-baseline-v1';
const manifest=JSON.parse(await read(`${baseline}/manifest.json`));
for(const row of manifest.files)if(hash(await fs.readFile(path.join(root,baseline,row.path)))!==row.sha256)throw Error(`Snapshot changed: ${row.path}`);
const data={};
for(const file of (await fs.readdir(path.join(root,'data'))).filter(f=>f.endsWith('.json')).sort())data[file]=JSON.parse(await read(`data/${file}`));
const compile=async(source)=>{
 const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
};
if(!data['places.json']){
 const compiled=await compile((await read(`${baseline}/lib/places.ts`)).replace(/import \{ works \} from "@\/lib\/data";/,'const works=[];'));
 data['places.json']=compiled.places;
}
if(!data['descriptive-dossiers.json']){
 const compiled=await compile(await read(`${baseline}/lib/text-dossiers.ts`)+'\nexport {features,leads,settings};\n');
 data['descriptive-dossiers.json']={schemaVersion:1,policy:'Existing original paraphrases, source scope, unverified leads and spoiler flags retained without promoting verification.',characterFacts:compiled.features,characterLeads:compiled.leads,placeOrientations:compiled.settings};
}
const {data:cleaned,changes}=cleanCatalogue(data);
const pendingWrites=[];
for(const [file,value] of Object.entries(cleaned)){
 const next=JSON.stringify(value,null,2)+'\n';
 const before=await read(`data/${file}`).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
 if(before!==next)pendingWrites.push({file,before,next});
}
const counts=validateCatalogue(cleaned);
const summary={mode:process.argv.includes('--apply')?'apply':'dry-run',...counts,changedFiles:pendingWrites.map(r=>r.file),semanticChanges:changes.length};
if(process.argv.includes('--apply')){
 const written=[];
 try{
  for(const row of pendingWrites){const target=path.join(root,'data',row.file);await fs.writeFile(target+'.cleanup-tmp',row.next);await fs.rename(target+'.cleanup-tmp',target);written.push(row);}
 }catch(error){
  for(const row of written.reverse()){const target=path.join(root,'data',row.file);if(row.before===null)await fs.rm(target,{force:true});else await fs.writeFile(target,row.before);}
  throw error;
 }
 await fs.mkdir(path.join(root,'docs'),{recursive:true});
 // Keep the first audit: a no-op repeat must not erase the original change ledger.
 if(pendingWrites.length){
  const auditPath=path.join(root,'docs/catalogue-cleanup-result.json');
  const run={checkedAt:new Date().toISOString(),baseline,baselineFiles:manifest.files.length,summary,files:pendingWrites.map(r=>({file:r.file,beforeSha256:r.before===null?null:hash(r.before),afterSha256:hash(r.next)})),changes};
  const prior=await fs.readFile(auditPath,'utf8').then(JSON.parse).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
  if(prior){prior.followUpRuns??=[];prior.followUpRuns.push(run);for(const row of run.files){const old=prior.files.find(f=>f.file===row.file);if(old)old.afterSha256=row.afterSha256;}await fs.writeFile(auditPath,JSON.stringify(prior,null,2)+'\n');}
  else await fs.writeFile(auditPath,JSON.stringify(run,null,2)+'\n');
 }
}
console.log(JSON.stringify(summary,null,2));
if(process.argv.includes('--check')&&pendingWrites.length)process.exitCode=1;

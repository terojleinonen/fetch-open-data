import {readdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {root} from '../lib/database.mjs';
const base=fileURLToPath(new URL('../',root)),origin=process.env.CATALOGUE_SITE_URL||'http://127.0.0.1:3000',routes=[];
async function walk(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){if(e.isDirectory())await walk(dir+'/'+e.name,prefix+'/'+e.name);else if(e.name.endsWith('.html')&&!prefix.startsWith('/_')&&!e.name.startsWith('_'))routes.push(prefix+'/'+e.name.slice(0,-5));}}
await walk(base+'/.next/server/app');
const links=new Set(),failures=[],results=[];let cursor=0;
async function worker(){while(cursor<routes.length){const path=routes[cursor++];try{const r=await fetch(origin+(path==='/index'?'/':path),{signal:AbortSignal.timeout(10000)});const html=await r.text();results.push({path,status:r.status});if(r.status!==200||!html.includes('data-catalogue-source="catalogue-v2-postgresql"'))failures.push({path,status:r.status,reason:'Status or v2 source marker'});for(const m of html.matchAll(/href="(\/(?:works|characters|places|adaptations)\/[^"#?]+)[^"\s]*"/g))links.add(m[1]);}catch(e){failures.push({path,error:e.message});}}}
await Promise.all(Array.from({length:6},worker));
let pending=[...links];cursor=0;async function linkWorker(){while(cursor<pending.length){const path=pending[cursor++];try{const r=await fetch(origin+path,{signal:AbortSignal.timeout(10000)});if(r.status!==200)failures.push({path,status:r.status,reason:'Internal record link'});await r.arrayBuffer();}catch(e){failures.push({path,error:e.message});}}}
await Promise.all(Array.from({length:6},linkWorker));
const out={pages:results.length,recordLinks:links.size,failures};await writeFile(new URL('reports/site-cutover-http.json',root),JSON.stringify(out,null,2));console.log(out);if(failures.length)process.exitCode=1;

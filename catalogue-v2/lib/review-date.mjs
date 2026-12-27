import {readFile,readdir} from 'node:fs/promises';
import {root} from './database.mjs';

// Reports follow the dated reviewed inputs, not a stale hard-coded heading or
// the execution host's timezone. Historical batch reports retain their dates.
export async function latestReviewDate(){
 const files=(await readdir(new URL('reviewed/',root))).filter(f=>f.endsWith('.json'));
 const dates=await Promise.all(files.map(async file=>JSON.parse(await readFile(new URL('reviewed/'+file,root),'utf8')).reviewedOn));
 const latest=dates.filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)).sort().at(-1);
 if(!latest)throw new Error('Reviewed catalogue inputs have no review date.');
 return latest;
}

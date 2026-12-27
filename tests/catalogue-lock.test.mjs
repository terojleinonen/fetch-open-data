import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {withFileLock} from '../catalogue-v2/lib/local-database.mjs';

test('persistent catalogue lock serializes writers and releases after a failed operation',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'catalogue-lock-')),path=join(dir,'database.lock');
 let active=0,maximum=0;
 try{
  await Promise.all([1,2,3].map(()=>withFileLock(path,async()=>{active++;maximum=Math.max(active,maximum);await delay(30);active--;})));
  assert.equal(maximum,1);
  await assert.rejects(withFileLock(path,async()=>{throw Error('fixture failure');}),/fixture failure/);
  assert.equal(await withFileLock(path,async()=>42),42);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('independent Node processes cannot own the same catalogue lock at once',async()=>{
 const {execFile}=await import('node:child_process');const {promisify}=await import('node:util');const {readFile}=await import('node:fs/promises');
 const run=promisify(execFile),dir=await mkdtemp(join(tmpdir(),'catalogue-process-lock-'));
 const lock=join(dir,'database.lock'),log=join(dir,'events');
 const moduleUrl=new URL('../catalogue-v2/lib/local-database.mjs',import.meta.url).href;
 const code=`import {withFileLock} from ${JSON.stringify(moduleUrl)};import {appendFile} from 'node:fs/promises';import {setTimeout as delay} from 'node:timers/promises';await withFileLock(${JSON.stringify(lock)},async()=>{await appendFile(${JSON.stringify(log)},'start:'+process.pid+'\\n');await delay(80);await appendFile(${JSON.stringify(log)},'end:'+process.pid+'\\n');});`;
 try{
  await Promise.all([run(process.execPath,['--input-type=module','-e',code]),run(process.execPath,['--input-type=module','-e',code])]);
  const events=(await readFile(log,'utf8')).trim().split('\n');assert.equal(events.length,4);
  assert.ok(events[0].startsWith('start:'));assert.equal(events[1],events[0].replace('start:','end:'));
  assert.ok(events[2].startsWith('start:'));assert.equal(events[3],events[2].replace('start:','end:'));
 }finally{await rm(dir,{recursive:true,force:true});}
});

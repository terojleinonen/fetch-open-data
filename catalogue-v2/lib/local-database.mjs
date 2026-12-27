import {mkdir,open,readFile,unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {PGlite} from '@electric-sql/pglite';
import {root} from './database.mjs';

// PGlite's filesystem must have only one owning process. Hold the lock for the
// entire open/close lifetime, including seeding and public-view generation.
export async function withFileLock(path,fn,{timeoutMs=120000}={}){
 const started=Date.now(),token=randomUUID();
 while(true){
  try{const handle=await open(path,'wx',0o600);try{await handle.writeFile(JSON.stringify({pid:process.pid,token}));}finally{await handle.close();}break;}
  catch(error){
   if(error.code!=='EEXIST')throw error;
   if(Date.now()-started>=timeoutMs)throw Error('The local catalogue is busy in another process. Retry after it closes.');
   await delay(100);
  }
 }
 const release=async()=>{const owner=JSON.parse(await readFile(path,'utf8'));if(owner.token!==token)throw Error('Local catalogue lock ownership changed unexpectedly.');await unlink(path);};
 try{return await fn();}finally{await release();}
}
export async function withLocalDatabase(fn){
 await mkdir(new URL('.local/',root),{recursive:true});
 return withFileLock(new URL('.local/database.lock',root),async()=>{
  const db=new PGlite(fileURLToPath(new URL('.local/pgdata/',root)));
  try{return await fn(db);}finally{await db.close();}
 });
}

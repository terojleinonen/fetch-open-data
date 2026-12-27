// Cache the transferred artwork for reliable first-party delivery. Source URLs,
// attribution and work/production ownership stay in media_asset, never replaced.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {root} from '../lib/database.mjs';
const batch=JSON.parse(await readFile(new URL('reviewed/supplement-media-import-14.json',root)));
const pending=batch.tables.media_asset.filter(a=>a.asset_kind!=='backdrop');
let existing=[];try{existing=JSON.parse(await readFile(new URL('reviewed/supplement-media-local-files-15.json',root))).tables.media_file;}catch(error){if(error.code!=='ENOENT')throw error;}
const rows=[],failures=[];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const output=new URL('../public/art/catalogue-v2/',root);await mkdir(output,{recursive:true});
async function worker(){while(pending.length){const asset=pending.shift();try{
 const stored=existing.find(r=>r.asset_id===asset.id);if(stored){const bytes=await readFile(new URL('../public'+stored.public_path,root));if(hash(bytes)!==stored.sha256)throw Error('Cached file hash mismatch');rows.push(stored);continue;}

 const filename=hash(asset.image_url),record=rows.find(r=>r.public_path.includes(filename));if(record){rows.push({...record,asset_id:asset.id});continue;}
 const response=await fetch(asset.image_url,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 const bytes=Buffer.from(await response.arrayBuffer());
 const type=bytes[0]===0xff&&bytes[1]===0xd8?'image/jpeg':bytes[0]===0x89&&bytes.subarray(1,4).toString()==='PNG'?'image/png':bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP'?'image/webp':null;
 if(!type||bytes.length<100)throw Error('Not a usable image');
 const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[type];
 await writeFile(new URL(filename+'.'+ext,output),bytes);
 rows.push({asset_id:asset.id,public_path:'/art/catalogue-v2/'+filename+'.'+ext,sha256:hash(bytes),byte_size:bytes.length,content_type:type,fetched_on:'2026-11-14'});
 }catch(error){failures.push({assetId:asset.id,url:asset.image_url,error:error.message});}}}
await Promise.all(Array.from({length:4},worker));rows.sort((a,b)=>a.asset_id.localeCompare(b.asset_id));
if(failures.length){await writeFile('/tmp/v2-media-cache-failures.json',JSON.stringify(failures,null,2));throw Error('Artwork downloads failed: '+failures.length);}
await writeFile(new URL('reviewed/supplement-media-local-files-15.json',root),JSON.stringify({schemaVersion:1,reviewedOn:'2026-11-14',scope:'Unmodified cached cover and poster files with original source attribution retained in media_asset.',tables:{media_file:rows}},null,2)+'\n');
console.log({files:rows.length,bytes:rows.reduce((sum,r)=>sum+r.byte_size,0)});

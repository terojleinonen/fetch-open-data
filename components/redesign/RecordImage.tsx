'use client';
import {useEffect,useRef,useState} from 'react';
import type {CollectionRecord} from '@/lib/collection-records';
type Props={record:CollectionRecord;display:string;priority?:boolean;caption?:string};
export function RecordImage(props:Props){if(/^\/(characters|places)\//.test(props.record.href))return null;return <Artwork key={`${props.record.id}:${props.record.image||'none'}`} {...props}/>}
function Artwork({record,display,priority=false,caption}:Props){
 const [status,setStatus]=useState<'loading'|'loaded'|'unavailable'>(record.image?'loading':'unavailable');
 const [attempt,setAttempt]=useState(0);const image=useRef<HTMLImageElement>(null);
 const isScreen=record.href.startsWith('/adaptations/');const isBook=display==='books';
 const artwork=isBook?(isScreen?'poster':'cover'):display==='portraits'?'editorial portrait':'editorial illustration';
 const fallback=isBook?'Editorial title plate':'Editorial record card';
 function check(img:HTMLImageElement){setStatus(img.naturalWidth>1&&img.naturalHeight>1?'loaded':'unavailable')}
 // A cached image can finish before React attaches its load handler.
 useEffect(()=>{const img=image.current;if(img?.complete)check(img)},[attempt]);
 return <><div className={`sk-record-image sk-image-${display} ${status==='unavailable'?'sk-fallback':''}`}>
 {record.image&&status!=='unavailable'&&<img ref={image} key={attempt} src={record.image} alt={status==='loaded'?`${record.title} — ${artwork}`:''} aria-hidden={status!=='loaded'} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} className={status==='loaded'?undefined:'sk-image-pending'} onLoad={e=>check(e.currentTarget)} onError={()=>setStatus('unavailable')}/>}
 {status!=='loaded'&&<div className="sk-edition" role="img" aria-label={`${fallback} for ${record.title}; ${status==='loading'?'artwork loading':'no artwork displayed'}`}><span>{isBook?(isScreen?'ON SCREEN':'STEPHEN KING'):'FROM THE COLLECTION'}</span><i/><strong>{record.title}</strong><small>{record.year||'STORY / MEMORY / PLACE'}</small></div>}
 <span className="sk-image-index">{record.year||record.type}</span></div>
 {caption&&<div className="sk-art-caption"><small role="status">{status==='loaded'?caption:status==='loading'?`Loading ${artwork} · ${fallback.toLowerCase()} shown while loading.`:`${fallback} · ${record.image?'artwork could not be loaded.':'no artwork attached.'}`}</small>{status==='unavailable'&&record.image&&<button type="button" onClick={()=>{setStatus('loading');setAttempt(a=>a+1)}}>Try artwork again ↻</button>}{status!=='loaded'&&record.image&&<small>{caption}</small>}</div>}
 </>;
}

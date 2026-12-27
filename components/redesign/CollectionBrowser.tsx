'use client';
import Link from '@/components/SiteLink';
import {useSyncExternalStore,useId,useState} from 'react';
import type {CollectionRecord} from '@/lib/collection-records';
export {RecordImage} from './RecordImage';
import {RecordImage} from './RecordImage';
const subscribeQuery=(callback:()=>void)=>{window.addEventListener('popstate',callback);return ()=>window.removeEventListener('popstate',callback);};
const readQuery=()=>new URLSearchParams(window.location.search).get('q')||'';
export function CollectionBrowser({items,display='books',noun='records',timeline=false}:{items:CollectionRecord[];display?:string;noun?:string;timeline?:boolean}){
 const textOnly=display==='portraits'||display==='landscapes';
 const collectionId=useId();
 const urlQuery=useSyncExternalStore(subscribeQuery,readQuery,()=> '');
 const [typedQuery,setQuery]=useState<string|undefined>();const query=typedQuery??urlQuery;
 const [filter,setFilter]=useState('all');const [sort,setSort]=useState(timeline?'oldest':'title');const [limit,setLimit]=useState(24);const [list,setList]=useState(timeline);
 const types=[...new Set(items.map(i=>i.type))].sort();const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const matches=items.filter(i=>(filter==='all'||i.type===filter)&&terms.every(t=>`${i.title} ${i.note} ${i.type} ${i.year||''} ${i.search}`.toLowerCase().includes(t))).sort((a,b)=>sort==='title'?a.title.localeCompare(b.title):a.year===undefined?b.year===undefined?a.title.localeCompare(b.title):1:b.year===undefined?-1:(sort==='oldest'?a.year-b.year:b.year-a.year)||a.title.localeCompare(b.title));
 function reset(){setQuery('');setFilter('all');setSort(timeline?'oldest':'title');setLimit(24)}
 return <section className="sk-catalogue" id="collection"><div className="sk-catalogue-heading"><div><span className="sk-eyebrow">THE COLLECTION</span><h2>{timeline?'Publication & screen timeline':<><span className="sk-section-dark">Browse the archive.</span><span className="sk-section-light">Find your next great discovery.</span></>}</h2></div><p>{items.length} {noun}. Countless ways in.</p></div>
 <div className="sk-controls" role="search" aria-label="Search the collection"><label><span>SEARCH THE COLLECTION</span><input type="search" value={query} onChange={e=>{setQuery(e.target.value);setLimit(24)}} placeholder="A title, a name, a place…"/></label><label><span>SORT BY</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="title">Title / A–Z</option>{items.some(i=>i.year!==undefined)&&<><option value="oldest">Year / oldest first</option><option value="newest">Year / newest first</option></>}</select></label></div>
 <div className="sk-filter-bar"><div className="sk-filters" role="group" aria-label="Filter by record type"><button aria-pressed={filter==='all'} onClick={()=>{setFilter('all');setLimit(24)}}>All {noun}</button>{types.map(type=><button key={type} aria-pressed={filter===type} onClick={()=>{setFilter(type);setLimit(24)}}>{type}</button>)}</div><div className="sk-view" role="group" aria-label="Results layout"><button aria-pressed={!list} onClick={()=>setList(false)}>Grid</button><button aria-pressed={list} onClick={()=>setList(true)}>List</button></div></div>
 <div className="sk-result-count"><p role="status" aria-atomic="true">{matches.length} {matches.length===1?noun.replace(/s$/,''):noun} {query||filter!=='all'?'found':'in the collection'}{matches.length>limit?` · showing ${limit}`:''}</p>{(query||filter!=='all')&&<button onClick={reset}>Clear filters ×</button>}</div>
 {!matches.length?<div className="sk-empty"><h3>No matching records.</h3><p>Try a shorter title, another name, or clear your filters.</p><button className="sk-button" onClick={reset}>Reset the collection ↗</button></div>:<ul className={list?'sk-record-list':`sk-record-grid sk-grid-${display} ${textOnly?'sk-text-record-grid':''}`}>{matches.slice(0,limit).map(record=><li key={record.id}><Link className="sk-record" href={record.href} aria-labelledby={`${collectionId}-${record.id}`}>{!list&&!textOnly&&<RecordImage record={record} display={display}/>}<div className="sk-record-copy"><small>{record.type}{record.year?`${textOnly?' / earliest linked work: ':' / '}${record.year}`:''}</small><h3 id={`${collectionId}-${record.id}`}>{record.title}<span aria-hidden="true">↗</span></h3><p>{record.note}</p>{!list&&!textOnly&&record.credit&&<small className="sk-art-credit">{record.credit}</small>}<span className="sk-record-open" aria-hidden="true">View record <span>→</span></span></div></Link></li>)}</ul>}
 {matches.length>limit&&<div className="sk-load-more"><button className="sk-button sk-button-outline" onClick={()=>setLimit(n=>n+24)}>Show more {noun} <span>↓</span></button></div>}
 </section>;
}

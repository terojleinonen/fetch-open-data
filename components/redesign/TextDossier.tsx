import type {DossierFact,TextDossierData} from '@/lib/text-dossiers';
function Evidence({fact}:{fact:DossierFact}){return <div className="text-dossier-fact"><p>{fact.text}</p><a href={fact.url} target="_blank" rel="noreferrer">{fact.source} <span aria-hidden="true">↗</span></a><small>{fact.scope}</small></div>;}
export function TextDossier({data}:{data:TextDossierData}){
 const visible=data.facts.filter(f=>!f.spoiler),spoilers=data.facts.filter(f=>f.spoiler);
 return <aside className={`text-dossier text-dossier-${data.kind}`} aria-label={data.kind==='character'?'Character description and evidence':'Place description and evidence'}>
  <span className="sk-eyebrow">{data.kind==='character'?'A PERSON IN WORDS':'A PLACE IN WORDS'}</span>
  <h2><span className="sk-section-dark">{data.kind==='character'?'Identifying details.':'Environmental description.'}</span><span className="sk-section-light">{data.kind==='character'?'Get to know the character.':'Imagine the setting.'}</span></h2>
  {data.orientation&&<p className="text-dossier-orientation">{data.orientation}</p>}
  {visible.map((f,i)=><Evidence key={i} fact={f}/>)}
  {data.kind==='character'&&!visible.length&&<p className="text-dossier-unresolved">{spoilers.length?'Further identifying details are available below, behind a spoiler warning.':'A directly matched physical description has not yet been established for this record. Unsupported physical features remain undescribed.'}</p>}
  {spoilers.length>0&&<details><summary>Read further details · spoilers</summary>{spoilers.map((f,i)=><Evidence key={i} fact={f}/>)}</details>}
  {data.lead&&<details><summary>Appearance research lead · unverified</summary><Evidence fact={data.lead}/><p>A reference lead is not a confirmed description from the novel.</p></details>}
  <p className="text-dossier-note">{data.note}</p>
 </aside>;
}

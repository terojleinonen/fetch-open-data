import {characterRoles,slugify,workCharacters} from '@/lib/data';
import {RecordLinks} from './RecordPage';

export function WorkCastLinks({workId}:{workId:string}){
 const people=workCharacters(workId);
 const roleFor=(id:string)=>characterRoles.find(r=>r.character_id===id&&r.work_id===workId);
 const inner=(id:string)=>roleFor(id)?.narrative_layer==='embedded-story';
 const ordinary=(id:string)=>!inner(id)&&roleFor(id)?.narrative_layer!=='mention-only';
 const groups=[
  {title:'Main characters',people:people.filter(c=>ordinary(c.id)&&roleFor(c.id)?.role==='primary')},
  {title:'Supporting characters',people:people.filter(c=>ordinary(c.id)&&roleFor(c.id)?.role==='supporting')},
  {title:'Characters in stories told within the work',people:people.filter(c=>inner(c.id))},
  {title:'Other linked names & references',people:people.filter(c=>!inner(c.id)&&(!ordinary(c.id)||!['primary','supporting'].includes(roleFor(c.id)?.role||'')))},
 ];
 return <div><p className="sk-record-prose">A partial selection. Main and supporting roles are editorial classifications; linked names do not imply a complete cast.</p>{groups.filter(group=>group.people.length).map(group=><RecordLinks key={group.title} title={group.title} spoilers items={group.people.map(c=>({title:c.name,href:`/characters/${slugify(c.name)}`,note:inner(c.id)?'Part of a story told within this work':roleFor(c.id)?.narrative_layer==='mention-only'?'Mention only · inspect the source':'Literary record · names and sources'}))}/>)}{!people.length&&<p className="sk-record-prose">Names are awaiting source review.</p>}</div>;
}

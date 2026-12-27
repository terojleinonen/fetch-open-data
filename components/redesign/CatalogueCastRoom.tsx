import {CharacterContext} from './CharacterContext';
import Link from '@/components/SiteLink';
import {works,workCharacters,characterRoles,characterResearch,slugify} from '@/lib/data';
import {PageHeading} from './LibraryPage';
import {RecordLinks,RecordSection} from './RecordPage';
export function CatalogueCastRoom({title}:{title:string}){
 const work=works.find(w=>w.title===title)||works.find(w=>w.title.startsWith(title+' ('));
 const people=work?workCharacters(work.id):[];
 return <main className="sk-page sk-record-page"><PageHeading eyebrow="CHARACTERS / REVIEWED CATALOGUE" title={title} accent="The people in the pages." description="A partial literary cast from the new catalogue. Appearance evidence, physical descriptions and editorial prominence are separate."/>
 <RecordSection label="CAST / NEW DATABASE" title={`${people.length} linked characters.`}><p className="sk-record-prose">This selection is incomplete. Missing profiles and relationships remain open rather than being filled from the former catalogue.</p><RecordLinks title="Character records" items={people.map(c=>{const role=characterRoles.find(r=>r.character_id===c.id&&r.work_id===work?.id);return {title:c.name,href:`/characters/${slugify(c.name)}`,note:role?`${role.narrative_layer} · ${role.role} · editorial classification`:'Accepted literary appearance · prominence not yet classified'};})}/></RecordSection>
 {people.map(c=><CharacterContext key={c.id} characterId={c.id} workId={work?.id}/>)}
 <RecordSection id="record-sources" label="EVIDENCE / APPEARANCES" title="Sources behind the selection.">{people.map(c=><details key={c.id} className="sk-disclosure"><summary>{c.name}</summary>{characterResearch(c.id)?.claims.filter(claim=>claim.predicate==='appearsIn'&&claim.workId===work?.id).map(claim=><p key={claim.id} className="sk-record-prose"><a href={claim.url} target="_blank" rel="noreferrer">{claim.provider} ↗</a> · {claim.sourceLocator}</p>)}</details>)}{work&&<Link className="sk-text-link" href={`/works/${slugify(work.title)}`}>Open the written work ↗</Link>}</RecordSection></main>;
}

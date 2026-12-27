import {characterResearch,characters} from '@/lib/data';
import {RecordSection,SourceLink} from './RecordPage';

export function CharacterContext({characterId,workId}:{characterId:string;workId?:string}){
 const claims=characterResearch(characterId)?.claims.filter(c=>c.predicate==='culturalContext'&&!c.spoiler&&(!workId||c.workId===workId))||[];
 if(!claims.length)return null;
 const name=characters.find(c=>c.id===characterId)?.name||'this figure';
 return <RecordSection label="FOLKLORE & CULTURAL REFERENCES" title={`Who is ${name}?`}>{claims.map(claim=><article key={claim.id}><p className="sk-record-prose">{String(claim.value)}</p><SourceLink href={claim.url} label={claim.provider}/></article>)}</RecordSection>;
}

import type {BookEditorial as EditorialRecord} from '@/lib/book-editorial';
import {RecordSection,SourceLink} from './RecordPage';

export function BookIntroduction({record}:{record:EditorialRecord}){
 return <RecordSection id="story-introduction" label="BEFORE YOU OPEN THE BOOK / STORY INTRODUCTION" title={record.form==='collection'?'Inside this collection.':'Where the story begins.'}>
  <p className="sk-record-prose sk-editorial-intro">{record.synopsis.text}</p>
  <p className="sk-editorial-credit">{record.synopsis.authorship} · Opening premise only; no ending revealed. Later volumes may assume earlier events.</p>
  <details className="sk-disclosure"><summary>Sources behind this introduction</summary>
   <p className="sk-record-prose">Written for this library using the sources below to check the premise. This is our own introduction, not a quotation or the publisher’s description. Checked {record.reviewedOn}.</p>
   {record.synopsis.sources.map(source=><SourceLink key={source.url} href={source.url} label={source.name} note="Checks the story premise; the linked page may contain spoilers."/>)}
  </details>
 </RecordSection>;
}

export function BookPublication({record}:{record:EditorialRecord}){
 const publication=record.publication;
 const checked=publication.status==='source-checked';
 const mediumLabel=publication.medium==='periodical'?'FIRST PUBLICATION / IN A JOURNAL':publication.medium==='anthology'?'FIRST PUBLICATION / IN AN ANTHOLOGY':publication.medium==='ebook'?'FIRST PUBLICATION / E-BOOK':publication.medium==='in-collection'?'FIRST PUBLICATION / IN A COLLECTION':'FIRST BOOK PUBLICATION';
 const mediumScope=publication.medium==='periodical'?'This review identifies the original journal publication. A later collected or revised version keeps its own year.':publication.medium==='anthology'?'This review identifies the original anthology publication. A later collection is a separate appearance.':publication.medium==='ebook'?'This review identifies the original e-book release. Audiobook and later collected versions have separate dates.':publication.medium==='in-collection'?'This review identifies the story’s first English-language prose publication in its containing collection. Adaptations have separate release histories.':'We track the first English-language book release identified in the cited records, including an earlier limited book when documented. Other magazine appearances, translations, reprints, ISBNs and page counts are outside this review.';
 return <div id="publication-review" className="sk-publication-review">
  <div className="sk-publication-heading"><div><span className="sk-eyebrow">{mediumLabel}</span><p className="sk-publication-year">{publication.year}<small>{checked?'Year checked against primary sources':'Provisional year · sources disagree'}</small></p></div><span className={`sk-publication-status ${checked?'':'sk-publication-pending'}`}>{checked?'SOURCE CHECKED':'REVIEW NEEDED'}</span></div>
  <p className="sk-record-prose">{publication.note}</p>
  {publication.collectionVersion&&<div className="sk-collection-version"><dl className="sk-record-facts"><div><dt>{publication.collectionVersion.label||'Expanded collection version'}</dt><dd>{publication.collectionVersion.year}</dd></div></dl><p className="sk-record-prose">{publication.collectionVersion.note}</p></div>}
  <details className="sk-disclosure" open={!checked}><summary>Publication sources & review scope</summary>
   <dl className="sk-record-facts"><div><dt>Scope</dt><dd>{publication.scope}</dd></div><div><dt>Precision</dt><dd>Year only</dd></div><div><dt>Last checked</dt><dd>{record.reviewedOn}</dd></div></dl>
   <p className="sk-record-prose">{mediumScope} A source check is separate from the atlas’s canon, reference and theory labels.</p>
   {publication.sources.map(source=><SourceLink key={source.url} href={source.url} label={source.name} note={source.supports.replaceAll('-',' ')}/>)}
  </details>
 </div>;
}

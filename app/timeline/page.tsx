import {works,adaptations,screenDetail,slugify} from '@/lib/data';
import {CollectionBrowser} from '@/components/redesign/CollectionBrowser';
import {PageHeading,LibrarianAside} from '@/components/redesign/LibraryPage';
import type {CollectionRecord} from '@/lib/collection-records';
export const metadata={title:'Through the Years'};
export default function Page(){
 const items:CollectionRecord[]=[...works.filter(w=>w.year).map(w=>({id:`work-${w.id}`,title:w.title,year:w.year,type:'Publication',href:`/works/${slugify(w.title)}`,note:w.type.replaceAll('-',' '),search:''})),...adaptations.flatMap(a=>{const d=screenDetail(a.id);const year=d?.year||a.year;return year?[{id:`screen-${a.id}`,title:a.title,year,type:'Screen release',href:`/adaptations/${slugify(a.title)}`,note:a.type==='movie'?'Film':'Television',search:a.facts?.originalWorkTitle||''}]:[]})];
 return <main className="sk-page"><PageHeading eyebrow="06 / THROUGH THE YEARS" title="The years pass." accent="The stories stay." description="A publication and screen-release timeline. Follow the collection through the decades, one story at a time." image="/art/hero-timeline-v1.webp"/><div className="sk-explainer"><span>READING THE RECORD</span><p>These are publication and release dates, not a single chronology of events inside the stories. Undated records remain in their collections.</p></div><CollectionBrowser items={items} noun="records" timeline/><LibrarianAside text="You can read the shelves in order. The stories themselves are less cooperative." href="/multiverse/timeline" label="Explore the atlas timeline"/></main>;
}

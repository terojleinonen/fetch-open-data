import {bookEditorial} from '@/lib/book-editorial';
import snapshot from '@/catalogue-v2/public/site.json';
const membership=snapshot.collectionMembership;
import {workById,slugify} from '@/lib/data';

type Membership={sourceUrl:string;note:string;items:{title:string;workId?:string}[]};
export const collectionMembership=membership as Record<string,Membership>;
export function collectionContents(id:string){
 const record=collectionMembership[id];
 return record?{...record,items:record.items.map(item=>({...item,work:item.workId?workById.get(item.workId):undefined,reviewed:item.workId?Boolean(bookEditorial(item.workId)):false}))}:undefined;
}
export function containingCollections(id:string){
 return Object.entries(collectionMembership).filter(([,record])=>record.items.some(item=>item.workId===id)).flatMap(([collectionId,record])=>{
  const work=workById.get(collectionId);
  return work?[{title:work.title,href:`/works/${slugify(work.title)}`,note:`Collection / ${work.year} · inclusion checked against the contents source`,sourceUrl:record.sourceUrl}]:[];
 });
}

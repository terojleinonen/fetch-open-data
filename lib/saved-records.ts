export const savedRecordsKey='sku-saved-records-v1';
export type SavedRecord={title:string;href:string;kind:'work'|'character'|'place'|'adaptation'};
export function readSavedRecords(raw:string|null):SavedRecord[]{
 try{const parsed:unknown=JSON.parse(raw||'[]');if(!Array.isArray(parsed))return [];const seen=new Set<string>();return parsed.filter((v):v is SavedRecord=>{if(!v||typeof v!=='object')return false;const r=v as SavedRecord;const prefix={work:'works',character:'characters',place:'places',adaptation:'adaptations'}[r.kind];if(!prefix||typeof r.title!=='string'||!r.title.trim()||r.title.length>240||typeof r.href!=='string'||!new RegExp(`^/${prefix}/[a-z0-9]+(?:-[a-z0-9]+)*$`).test(r.href)||seen.has(r.href))return false;seen.add(r.href);return true}).slice(0,50)}catch{return []}
}
export function toggleSavedRecord(records:SavedRecord[],record:SavedRecord){return records.some(r=>r.href===record.href)?records.filter(r=>r.href!==record.href):[record,...records].slice(0,50)}

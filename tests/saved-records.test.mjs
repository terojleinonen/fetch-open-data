import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const source=await readFile(new URL('../lib/saved-records.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {readSavedRecords,toggleSavedRecord}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const book={title:'Insomnia',kind:'work',href:'/works/insomnia'};
test('browser bookmarks reject corrupted data, executable URLs and mismatched record types',()=>{
 assert.deepEqual(readSavedRecords('broken'),[]);assert.deepEqual(readSavedRecords('{}'),[]);
 assert.deepEqual(readSavedRecords(JSON.stringify([book,{...book,href:'javascript:alert(1)'},{...book,href:'https://example.com/works/insomnia'},{...book,kind:'character'},{...book,title:''},{...book,href:'/works/../sources'}])),[book]);
});
test('browser bookmarks deduplicate and bound the stored collection',()=>{
 assert.deepEqual(readSavedRecords(JSON.stringify([book,book])),[book]);
 const records=Array.from({length:65},(_,i)=>({...book,href:`/works/record-${i}`}));assert.equal(readSavedRecords(JSON.stringify(records)).length,50);
});
test('saving a record twice removes it without affecting other saved records',()=>{
 const place={title:'Derry',kind:'place',href:'/places/derry'};const added=toggleSavedRecord([place],book);assert.deepEqual(added,[book,place]);assert.deepEqual(toggleSavedRecord(added,book),[place]);
});
test('screen bookmarks survive storage alongside books without accepting mismatched routes',()=>{
 const screen={title:'The Shining',kind:'adaptation',href:'/adaptations/the-shining'};
 assert.deepEqual(readSavedRecords(JSON.stringify([book,screen,{...screen,href:'/works/the-shining'}])),[book,screen]);
 assert.deepEqual(toggleSavedRecord([book,screen],screen),[book]);
});

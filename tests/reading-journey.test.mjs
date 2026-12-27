import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const source=await readFile(new URL('../lib/reading-journey.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {readReadingJourney}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const routes=[{id:'insomnia-to-the-tower'},{id:'talisman-to-the-tower'}];
test('browser journey keeps only a recognized route and a valid stop, without spoiler or URL state',()=>{
 assert.deepEqual(readReadingJourney(JSON.stringify({routeId:routes[1].id,step:3,spoilers:true,href:'javascript:alert(1)',claim:'secret'}),routes),{routeId:routes[1].id,step:3});
 for(const raw of ['broken','null','[]','{}',JSON.stringify({routeId:'unknown',step:2}),...['3',0,5,-1,2.5].map(step=>JSON.stringify({routeId:routes[0].id,step}))])assert.equal(readReadingJourney(raw,routes),null);
 assert.equal(readReadingJourney(JSON.stringify({routeId:routes[0].id,step:2}),[]),null);
});

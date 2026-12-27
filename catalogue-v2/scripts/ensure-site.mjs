import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const stamp = new URL('public/export.sha256', root);
async function digest() {
  const files = ['../pnpm-lock.yaml','scripts/export-site.mjs','scripts/export-character-search.mjs',
    'public/site.json','public/character-search.json'];
  for (const dir of ['lib','intake','migrations','reviewed']) {
    for (const file of await readdir(new URL(dir+'/',root))) {
      if (/\.(mjs|json|sql)$/.test(file)) files.push(dir+'/'+file);
    }
  }
  const manifest = JSON.parse(await readFile(new URL('public/character-search.json',root),'utf8'));
  for (const asset of [manifest.index,manifest.descriptions]) {
    if (!/^\/character-search\/(index|clues)-[a-f0-9]+\.json$/.test(asset)) throw Error('Invalid search asset');
    files.push('../public'+asset);
  }
  const hash = createHash('sha256');
  for (const file of files.sort()) {
    const bytes = await readFile(new URL(file, root));
    hash.update(JSON.stringify([file,bytes.length])).update(bytes);
  }
  return hash.digest('hex');
}
const previous = await readFile(stamp,'utf8').catch(()=> '');
const current = await digest().catch(()=>null);
if (current && previous.trim() === current && !process.argv.includes('--force')) {
  console.log('Verified catalogue and search files. Using the existing snapshot.');
} else {
  execFileSync(process.execPath,[fileURLToPath(new URL('scripts/export-site.mjs',root))],{stdio:'inherit'});
  await writeFile(stamp,(await digest())+'\n');
}

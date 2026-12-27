/** Check the actual served image bodies, not just paths in a computed CSS property.
 * Usage: node scripts/check-hero-images.mjs [http://127.0.0.1:3000]
 * Run after all image encoders finish and the preview server has been restarted.
 */
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const nextRequire = createRequire(require.resolve('next/package.json'));
const sharp = nextRequire('sharp');
const base = process.argv[2];
if (base && !/^https?:\/\//.test(base)) throw new Error('Provide an http(s) preview URL.');
const manifests = ['docs/home-campaign-assets.json', 'docs/section-hero-assets.json', 'docs/reading-background-assets.json', 'docs/detail-hero-assets.json'];
const assets = (await Promise.all(manifests.map(async file => JSON.parse(await fs.readFile(file, 'utf8'))))).flat();
if (assets.length !== 164 || new Set(assets.map(a => a.filename)).size !== 164) throw new Error('Expected 164 unique final image exports.');
const results = [];
let next = 0;
await Promise.all(Array.from({length:8}, async () => {
 while (next < assets.length) {
  const asset = assets[next++];
  const row = {file: asset.filename};
  try {
   const local = await fs.readFile(asset.filename);
   const info = await sharp(local).metadata();
   if (local.length !== asset.bytes || info.width !== asset.width || info.height !== asset.height) throw new Error('Image does not match the final export manifest.');
   if (base) {
    const response = await fetch(new URL(asset.filename.replace(/^public/, ''), base), {cache:'no-store', signal:AbortSignal.timeout(10000)});
    row.status = response.status;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (!(response.headers.get('content-type') || '').startsWith('image/')) throw new Error('Server returned a non-image response.');
    const served = Buffer.from(await response.arrayBuffer());
    if (!served.equals(local)) throw new Error('Served bytes differ from the final project asset.');
   }
   row.ok = true;
  } catch(error) { row.ok = false; row.error = String(error.message); }
  results.push(row);
 }
}));
results.sort((a,b) => a.file.localeCompare(b.file));
const failures = results.filter(r => !r.ok);
const report = {checkedAt:new Date().toISOString(),base:base || null,total:results.length,passed:results.length-failures.length,failed:failures.length,results};
await fs.writeFile('docs/hero-image-verification.json', JSON.stringify(report, null, 2)+'\n');
console.log(JSON.stringify({total:report.total,passed:report.passed,failed:report.failed,failures},null,2));
if (failures.length) process.exitCode = 1;

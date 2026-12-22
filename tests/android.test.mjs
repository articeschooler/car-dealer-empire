import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8'), size = f => { const b = fs.readFileSync(new URL(f, root)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
const FILES = [...read('sw.js').match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
test('every file the game loads is in the offline copy, and each one exists', () => {
  for (const f of FILES) assert.ok(fs.existsSync(new URL(f === './' ? 'index.html' : f, root)), f);
  const seen = new Set(), walk = f => { if (seen.has(f)) return; seen.add(f); for (const m of read(f).matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) walk(new URL(m[1], new URL(f, root)).href.slice(root.href.length)); }; walk('js/main.js');
  const need = [...seen, ...[...read('index.html').matchAll(/(?:src|href)="([^":]+)"/g)].map(m => m[1]), ...[...read('style.css').matchAll(/url\((vendor[^)]+)\)/g)].map(m => m[1])];
  for (const f of need) assert.ok(FILES.includes(f), f + ' is missing from sw.js');
});
test('the web manifest icons exist at the size they claim', () => { const m = JSON.parse(read('manifest.webmanifest')); for (const i of m.icons) assert.equal(size(i.src), i.sizes, i.src); assert.ok(m.icons.some(i => i.purpose === 'maskable')); });
test('the site and the Android app name each other', () => {
  const a = JSON.parse(read('.well-known/assetlinks.json'))[0].target; assert.match(a.sha256_cert_fingerprints[0], /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/); const g = read('android/app/build.gradle'); assert.ok(g.includes(`applicationId "${a.package_name}"`)); assert.match(g, /targetSdkVersion 3[6-9]/); });

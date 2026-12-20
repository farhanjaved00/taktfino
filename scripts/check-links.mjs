// Verifies every internal link in dist/ points to a built page, and every page has one canonical + valid JSON-LD.
import fs from 'node:fs';
import path from 'node:path';
const root = 'dist';
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(root);
const exists = (u) => { const p = path.join(root, u); return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html'))); };
let bad = 0;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const u = m[1];
    if (!exists(u)) { console.log(`BROKEN ${f} -> ${u}`); bad++; }
    else if (!u.endsWith('/') && !/\.[a-z0-9]+$/i.test(u)) { console.log(`NO-SLASH ${f} -> ${u}`); bad++; }
  }
  const canon = [...html.matchAll(/rel="canonical"/g)].length;
  if (canon !== 1) { console.log(`CANONICAL x${canon} ${f}`); bad++; }
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(m[1]); } catch { console.log(`BAD JSON-LD ${f}`); bad++; }
  }
}
// a redirect must never shadow a page that exists
if (fs.existsSync(path.join(root, '_redirects'))) {
  for (const line of fs.readFileSync(path.join(root, '_redirects'), 'utf8').split('\n')) {
    const src = line.trim().split(/\s+/)[0];
    if (!src || src.startsWith('#') || src.includes('*')) continue;
    if (src === '/') continue; // intentional: with one live language the picker at / is replaced by a 301 (postbuild)
    if (exists(src)) { console.log(`REDIRECT SHADOWS PAGE ${src}`); bad++; }
  }
}
// every indexable page (in a sitemap) needs at least one link from another page – no orphans
const incoming = new Map();
for (const f of files) {
  const self = '/' + path.relative(root, f).replace(/index\.html$/, '');
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/href="(\/[^"#?]*)/g)) if (m[1] !== self) incoming.set(m[1], (incoming.get(m[1]) || 0) + 1);
}
const smDir = path.join(root, 'sitemaps');
for (const sm of fs.existsSync(smDir) ? fs.readdirSync(smDir) : []) {
  for (const m of fs.readFileSync(path.join(smDir, sm), 'utf8').matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)) {
    if (!incoming.get(m[1])) { console.log(`ORPHAN (no internal link) ${m[1]}`); bad++; }
  }
}
console.log(`${files.length} pages checked, ${bad} problem(s)`);
process.exit(bad ? 1 : 0);

// Nothing on the site is missing: every picture, style, script and link is there.
// Run: node tests/serve.mjs, then node tests/files.mjs [baseUrl]   (default http://localhost:8080)
import { readFileSync } from 'node:fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const base = (process.argv[2] || 'http://localhost:8080').replace(/\/+$/, '');
// every page a visitor can open, from the settings that make it one: a new page is tested without being added here
const PAGES = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).rewrites.map((r) => r.source);
let bad = 0;
const check = (ok, name, detail) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}  — ${detail}`); };

/* 1. What a page asks this site for arrives, scrolling from its first screen to its last. Four pages at the same time. */
const browser = await pw.chromium.launch();
const visits = [1280, 390].flatMap((w) => PAGES.map((path) => [path, w]));
async function visit(path, w) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage(), asked = new Set(), missing = new Set();
  p.on('response', (r) => { const u = new URL(r.url()); if (u.origin !== new URL(base).origin) return; asked.add(u.pathname); if (r.status() >= 400) missing.add(`${r.status()} ${u.pathname}`); });
  try {
    await p.goto(base + path, { waitUntil: 'load' });
    for (let y = 0; y < await p.evaluate(() => document.documentElement.scrollHeight); y += 700) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
    await p.waitForTimeout(800);
    check(!missing.size && asked.size > 1, `Every file ${path} needs is there @${w}`, missing.size ? 'missing: ' + [...missing].join(', ') : `${asked.size} files`);
  } catch (e) { check(false, `Every file ${path} needs is there @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
await Promise.all([1, 2, 3, 4].map(async () => { while (visits.length) await visit(...visits.shift()); }));
await browser.close();

/* 2. The same for what no page asks for by itself at this screen size: other picture sizes, the CV file, every link */
const text = new Map(), names = new Set(), missing = [], pages = [...PAGES, '/no-such-page'];
const get = async (path) => { const r = await fetch(new URL(path, base + '/')); return r.ok || path === '/no-such-page' ? r.text() : ''; };
for (const path of pages) text.set(path, await get(path));
for (const html of [...text.values()]) for (const [, name] of html.matchAll(/(?:src|href)="\/?([\w-]+\.(?:js|css))(?:\?[^"]*)?"/g)) if (!text.has('/' + name)) text.set('/' + name, await get('/' + name));
for (const t of text.values()) for (const [name] of t.matchAll(/assets\/[\w./%-]*\.\w+/g)) names.add('/' + name);
for (const path of pages) for (const [, link] of text.get(path).matchAll(/(?:href|src)="(?![a-z]+:|\/\/|#|[^"]*\{)([^"#?]+)/g)) names.add('/' + link.replace(/^\.?\//, ''));
for (const name of names) { const r = await fetch(base + name, { method: 'HEAD' }); if (!r.ok) missing.push(`${r.status} ${name}`); }
check(names.size > 100 && !missing.length, 'Every file and link named in the code is there', missing.length ? 'missing: ' + missing.join(', ') : `${names.size} names`);

process.exit(bad ? 1 : 0);

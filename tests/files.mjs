// Nothing on the site is missing: every picture, style, script and link is there, and every page can be opened and found.
// Run: node tests/serve.mjs, then node tests/files.mjs [baseUrl]   (default http://localhost:8080; also for a preview or the live site)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { base, chromium } from './lib/page.mjs';
const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
// every page a visitor can open, from the settings that make it one: a new page is tested without being added here
const PAGES = rewrites.map((r) => r.source);
let bad = 0;
const check = (ok, name, detail) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}  — ${detail}`); };
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/* 1. What a page asks this site for arrives, scrolling from its first screen to its last. Four pages at the same time.
      On a real line a page may stumble once, so a page that is not complete is opened once more. */
const browser = await chromium.launch();
const visits = [1280, 390].flatMap((w) => PAGES.map((path) => [path, w]));
async function visit(path, w) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500 });
  ctx.setDefaultTimeout(60000); // for a slow machine
  const p = await ctx.newPage(), asked = new Set(), missing = new Set();
  p.on('response', (r) => { const u = new URL(r.url()); if (u.origin !== new URL(base).origin) return; asked.add(u.pathname); if (r.status() >= 400 || (/\.(?!html)\w+$/.test(u.pathname) && /text\/html/.test(r.headers()['content-type']))) missing.add(`${r.status()} ${u.pathname}`); }); // Vercel gives a missing film the 404 page, but says 206
  try {
    await p.goto(base + path, { waitUntil: 'load' });
    for (let y = 0; y < await p.evaluate(() => document.documentElement.scrollHeight); y += 700) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
    await p.waitForTimeout(800);
    return [!missing.size && asked.size > 1, missing.size ? 'missing: ' + [...missing].join(', ') : `${asked.size} files`];
  } catch (e) { return [false, e.message.split('\n')[0]]; } finally { await ctx.close(); }
}
await Promise.all([1, 2, 3, 4].map(async () => {
  while (visits.length) { const [path, w] = visits.shift(); let r = await visit(path, w); if (!r[0]) r = await visit(path, w); check(r[0], `Every file ${path} needs is there @${w}`, r[1]); }
}));
await browser.close();

/* 2. The same for what no page asks for by itself at this screen size: other picture sizes, the CV file, every link */
const text = new Map(), names = new Set(), missing = [], pages = [...PAGES, '/no-such-page'];
async function ask(path, how) { // three tries, for the same reason
  for (let left = 2; ; left--) { try { const r = await fetch(new URL(path, base + '/'), how); if (r.status < 500 || !left) return r; } catch (e) { if (!left) return { status: 'no answer', text: () => '' }; } await pause(1000); }
}
const get = async (path) => { const r = await ask(path); return r.ok || path === '/no-such-page' ? r.text() : ''; };
for (const path of pages) text.set(path, await get(path));
for (const html of [...text.values()]) for (const [, name] of html.matchAll(/(?:src|href)="\/?([\w-]+\.(?:js|css))(?:\?[^"]*)?"/g)) if (!text.has('/' + name)) text.set('/' + name, await get('/' + name));
for (const t of text.values()) for (const [name] of t.matchAll(/assets\/[\w./%-]*\.\w+/g)) names.add('/' + name);
for (const path of pages) for (const [, link] of text.get(path).matchAll(/(?:href|src)="(?![a-z]+:|\/\/|#|[^"]*\{)([^"#?]+)/g)) names.add('/' + link.replace(/^\.?\//, ''));
for (const name of names) { const r = await ask(name, { method: 'HEAD' }); if (!r.ok) missing.push(`${r.status} ${name}`); }
check(names.size > 100 && !missing.length, 'Every file and link named in the code is there', missing.length ? 'missing: ' + missing.join(', ') : `${names.size} names`);

/* 3. A page needs more than its file: an address, a line for search engines, and the same menu as the others, with its scripts */
const files = execFileSync('git', ['ls-files', '-z', '-c', '-o', '--exclude-standard', ':(glob)*.html'], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }).split('\0').filter((f) => f && f !== '404.html'); // not what .gitignore names
const noAddress = files.filter((f) => !rewrites.some((r) => decodeURIComponent(r.destination) === '/' + f));
check(!noAddress.length, 'Every page file has its address in vercel.json', noAddress.join(', ') || `${files.length} files`);
const map = await get('/sitemap.xml'), notListed = PAGES.filter((path) => !/<meta name="robots"[^>]*noindex/.test(text.get(path)) && !new RegExp(`<loc>https://[^/<]+${path}</loc>`).test(map));
check(!notListed.length, 'Every page that search engines may show is in sitemap.xml', notListed.join(', ') || `${PAGES.length} pages`);
const menu = [...(text.get('/nav-metal.js') ?? '').matchAll(/\['(\/[\w-]+)', '/g)].map((m) => m[1]).filter((path) => path !== '/projects').join(' ');
const other = pages.map((path) => [path, [...text.get(path).matchAll(/href="([^"]+)" data-nav-wide/g)].map((m) => m[1]).join(' ')]).filter(([, links]) => links && links !== menu);
check(menu && !other.length, 'The Projects menu is the same on every page', other.map(([path, links]) => `${path} has ${links}`).join('; ') || `LINKS in nav-metal.js: ${menu}`);
const needs = (html) => /<nav[^>]*data-metal/.test(html) ? ['nav-metal.js', 'mountMetalRim', ...(/<nav class="pnav"/.test(html) ? ['site.css'] : [])] : [];
const withMenu = pages.filter((path) => needs(text.get(path)).length), dead = withMenu.flatMap((path) => needs(text.get(path)).filter((name) => !text.get(path).includes(name)).map((name) => `${path} lacks ${name}`));
check(withMenu.length > 5 && !dead.length, 'Every page with the menu has its style, and the scripts that open its list and draw its edge', dead.join(', ') || `${withMenu.length} pages`);
process.exit(bad ? 1 : 0);

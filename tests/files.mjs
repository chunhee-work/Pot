// Nothing on the site is missing: every picture, style and script is there, and what every link to this site leads to (links to other
// sites: open them yourself); every page can be opened and found, runs without a script error, and has the same menu as the others.
// Run: node tests/serve.mjs, then node tests/files.mjs [baseUrl]   (default http://localhost:8080). It also takes the address of a
// preview. That is about 2,200 requests each time, and Vercel's free plan has a million a month, for the visitors too.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { base, chromium, PAGES, settles } from './lib/page.mjs';
const file = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8'), { rewrites, redirects } = JSON.parse(file('vercel.json'));
const site = new URL(/<loc>(.*?)</.exec(file('sitemap.xml'))[1]).origin; // a link may name the whole address of the live site
const LOST = '/no-such-page', pages = [...PAGES, LOST], WIDTHS = [1280, 390]; // what a wrong address shows is a page like the others
let bad = 0;
const check = (ok, name, detail) => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}  — ${detail}`); };
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
/* Vercel takes whoever asks for much at once for a robot, and refuses them for half a minute. That says nothing about the site:
   everything here waits that long and asks again, and from then on one after the other, else the next lot is refused as well. */
let calm = 0, waits = 0, turn = Promise.resolve();
const refused = (head) => {
  if (!head['x-vercel-mitigated']) return false;
  if (Date.now() > calm && ++waits > 6) { console.log('FAIL Vercel takes this machine for a robot and keeps refusing it  — it says nothing about the site: wait ten minutes and run this again, nothing else'); process.exit(1); }
  calm = Date.now() + (Number(head['retry-after']) || 30) * 1000; return true;
};
const calmly = async (ask) => { // it gives back `refused` when it was
  const mine = async () => { while (calm > Date.now()) await pause(calm - Date.now()); return ask(); }; // a page that was open already may make it longer
  for (;;) { const got = await (calm ? turn = turn.then(mine, mine) : mine()); if (got !== refused) return got; }
};
const ours = (what) => execFileSync('git', ['ls-files', '-z', '-c', '-o', '--exclude-standard', what], { cwd: new URL('..', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean); // not what .gitignore names

/* 1. What a page asks this site for arrives, and none of its scripts breaks, scrolling from its first screen to its last. Four pages
      at the same time. On a real line a page may stumble once, so a page that is not complete is opened once more. */
const browser = await chromium.launch(), menus = new Map(), places = new Map();
const visits = WIDTHS.flatMap((w) => pages.map((path) => [path, w]));
/* the menu as a visitor gets it: the words that show and where they lead, and what is wrong with it */
const menuOf = () => {
  const nav = [...document.querySelectorAll('nav[data-metal]')].find((n) => !n.closest('x-dc')); if (!nav) return null;
  const row = nav.querySelector('[data-navscroll]'), links = [...row.querySelectorAll('a')];
  return { words: links.filter((a) => a.getClientRects().length).map((a) => `${a.textContent.trim()} ${a.getAttribute('href')}`).join(', '),
    wrong: [[row.scrollWidth - row.clientWidth > 6, 'is cut off'], [getComputedStyle(row).maskImage !== 'none', 'fades out at its end'], [!links.some((a) => a.hasAttribute('aria-haspopup')), 'opens no list under Projects'],
      [!nav.querySelector('canvas'), 'has no metal edge'], [getComputedStyle(nav).position !== 'fixed', 'has no style']].filter(([is]) => is).map(([, what]) => what).join(', ') };
};
/* the places on a page that a link can name with a #, and its links to this site, however they are written; each with whether it shows */
const placesOf = (site) => {
  const real = (what) => [...document.querySelectorAll(what)].filter((e) => !e.closest('x-dc')), shows = (e) => e.getClientRects().length > 0, has = {};
  for (const e of real('[id]')) has[e.id] ||= shows(e);
  return { has, to: real('a[href]').filter((a) => [location.origin, site].includes(a.origin)).map((a) => [a.pathname, a.hash.slice(1), shows(a)]) };
};
async function visit(path, w) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500 });
  ctx.setDefaultTimeout(60000); // for a slow machine
  const p = await ctx.newPage(), asked = new Set(), wrong = new Set(); let robot = false;
  p.on('response', (r) => { const u = new URL(r.url()); if (u.origin !== new URL(base).origin) return; if (refused(r.headers())) robot = true; asked.add(u.pathname); if ((r.status() >= 400 && u.pathname !== LOST) || (/\.(?!html)\w+$/.test(u.pathname) && /text\/html/.test(r.headers()['content-type']))) wrong.add(`missing: ${r.status()} ${u.pathname}`); }); // Vercel gives a missing film the 404 page, but says 206
  p.on('pageerror', (e) => wrong.add(`script error: ${e.message.split('\n')[0]}`));
  try {
    await p.goto(base + path, { waitUntil: 'load' });
    for (let y = 0; y < await p.evaluate(() => document.documentElement.scrollHeight); y += 700) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
    if (robot) return refused;
    menus.set(`${path} @${w}`, await settles(() => p.evaluate(menuOf), (m) => !m?.wrong)); places.set(`${path} @${w}`, await p.evaluate(placesOf, site));
    return robot ? refused : [!wrong.size && asked.size > 1, [...wrong].join(', ') || `${asked.size} files`];
  } catch (e) { return robot ? refused : [false, e.message.split('\n')[0]]; } finally { await ctx.close(); }
}
const visitAll = () => Promise.all(Array.from({ length: 4 }, async () => {
  while (visits.length) { const [path, w] = visits.shift(), go = () => calmly(() => visit(path, w)); let r = await go(); if (!r[0]) r = await go(); check(r[0], `Every file ${path} needs is there, and no script breaks @${w}`, r[1]); }
}));
await visitAll();

/* 2. The same for what no page asks for by itself at this screen size: other picture sizes, the CV file, the picture behind a click,
      the kind of film that only Safari takes, every link to this site */
const text = new Map(), names = new Set(), need = (file) => names.add('/' + file.replace(/^\.?\//, '')), mine = ours('.'), missing = [];
async function ask(path, how) { // three tries, for the same reason
  for (let left = 2; ; left--) { try { const r = await calmly(async () => { const r = await fetch(new URL(path, base + '/'), how); return refused(Object.fromEntries(r.headers)) ? refused : r; }); if (r.status < 500 || !left) return r; } catch (e) { if (!left) return { status: 'no answer', text: () => '' }; } await pause(1000); }
}
const get = async (path) => { const r = await ask(path); return r.ok || path === LOST ? r.text() : ''; };
const page = async (path) => (await get(path)).replace(/<!--[\s\S]*?-->/g, ''); // what stands in a comment is not on the page
const quoted = (t, what) => [...t.matchAll(new RegExp(`["'\`/](${what})["'\`?]`, 'g'))].map((m) => m[1]);
for (const path of pages) text.set(path, await page(path));
for (const t of text.values()) for (const file of quoted(t, '[\\w-]+\\.(?:js|css)')) if (!text.has('/' + file)) text.set('/' + file, await get('/' + file)); // the scripts, and those that a script loads
for (const path of pages) for (const [, link] of text.get(path).matchAll(/(?:href|src)="(?![a-z]+:|\/\/|#|[^"]*\{)([^"#?]+)/g)) need(link);
for (const { source } of [...rewrites, ...redirects]) need(source);
// what no page shows until somebody clicks: the list under Projects (LINKS), and the short addresses that lead somewhere else
const more = [...[...(text.get('/nav-metal.js') ?? '').matchAll(/\['(\/[^']*)', '/g)].map(([, to]) => ['the list under Projects', to]), ...redirects.map((r) => [r.source, r.destination])]
  .map(([from, to]) => [from, new URL(to, base)]).filter(([, to]) => [new URL(base).origin, site].includes(to.origin));
const links = [...places].flatMap(([on, { to }]) => to.map((link) => [on, Number(on.split(' @')[1]), ...link])).concat(more.flatMap(([from, to]) => WIDTHS.map((w) => [from, w, to.pathname, to.hash.slice(1), true])));
for (const [, , path] of links) need(path);
for (const t of text.values()) {
  for (const [file] of t.matchAll(/assets\/[\w./%-]*\.\w+/g)) need(file);
  for (const file of quoted(t, '[\\w-]+-[0-9a-f]{8,10}[\\w-]*\\.\\w+')) need(mine.find((f) => f.endsWith('/' + file)) ?? file); // a name by itself: the script puts its folder in front later
  for (const film of quoted(t, '[\\w-]+-[0-9a-f]{8,10}')) for (const f of mine) if (f.includes(`/${film}`) && /\.(mp4|webm)$/.test(f)) for (const kind of ['mp4', 'webm']) need(f.replace(/\w+$/, kind)); // a film without its ending: there are two of it
}
const todo = [...names];
await Promise.all(Array.from({ length: 8 }, async () => { while (todo.length) { const file = todo.shift(), r = await ask(file, { method: 'HEAD' }); if (!r.ok) missing.push(`${r.status} ${file}`); } }));
check(names.size > 100 && !missing.length, 'Every file that the code names is there, and every page of this site that it links to', missing.length ? 'missing: ' + missing.join(', ') : `${names.size} names`);
// a link into the middle of a page. The page may be one that was not opened yet; and to a place that does not show, a click does nothing
const spots = links.filter(([, , path, id]) => id && id !== 'top' && !/\.(?!html)\w+$/.test(path));
for (const [, w, path] of spots) if (!places.has(`${path} @${w}`) && !visits.some((v) => v[0] === path && v[1] === w)) visits.push([path, w]);
await visitAll();
const plain = (id) => { try { return decodeURIComponent(id); } catch { return id; } };
const nowhere = [...new Set(spots.filter(([, w, path, id, shows]) => { const has = places.get(`${path} @${w}`)?.has ?? {}, it = has[id] ?? has[plain(id)]; return shows ? !it : it === undefined; }).map(([on, , path, id]) => `${path}#${plain(id)} (on ${on})`))];
check(spots.length > 20 && !nowhere.length, 'Every link into the middle of a page (with a #) leads to a place that shows there', nowhere.length ? 'not there: ' + nowhere.join(', ') : `${spots.length} links`);
// the first script of a page knows which page a place is on, and sends a visitor there: that has to be the page the link names
const ways = [...new Set(spots.filter(([, , , , shows]) => shows).map(([, , path, id]) => `${path}#${id}`))], away = [], tab = await browser.newPage({ viewport: { width: 1280, height: 800 } }); tab.setDefaultTimeout(60000);
for (const way of ways) { await calmly(async () => { await tab.goto('about:blank'); return refused((await tab.goto(base + way, { waitUntil: 'domcontentloaded' })).headers()) ? refused : true; }); const at = await tab.evaluate(() => location.pathname + location.hash); if (at !== way) away.push(`${way} goes to ${at}`); }
check(!away.length, 'Every such link stays on the page that it names', away.join(', ') || `${ways.length} places`);
await browser.close();

/* 3. A page needs more than its file: an address, a line for search engines, and the same menu as the others */
const files = ours(':(glob)*.html').filter((f) => f !== '404.html');
const noAddress = files.filter((f) => !rewrites.some((r) => decodeURIComponent(r.destination) === '/' + f));
check(!noAddress.length, 'Every page file has its address in vercel.json', noAddress.join(', ') || `${files.length} files`);
const map = await page('/sitemap.xml'), notListed = PAGES.filter((path) => !/<meta name="robots"[^>]*noindex/.test(text.get(path)) && !new RegExp(`<loc>https://[^/<]+${path}</loc>`).test(map));
check(!notListed.length, 'Every page that search engines may show is in sitemap.xml', notListed.join(', ') || `${PAGES.length} pages`);
const shown = pages.filter((path) => /<nav[^>]*data-metal/.test(text.get(path))).flatMap((path) => WIDTHS.map((w) => [`${path} @${w}`, menus.get(`${path} @${w}`) ?? { wrong: 'is not there' }]));
const kinds = Object.entries(Object.groupBy(shown.filter(([, m]) => m.words), ([, m]) => m.words)), wrong = shown.filter(([, m]) => m.wrong);
check(shown.length > 10 && kinds.length === 1, 'The menu has the same words on every page', kinds.length > 1 ? kinds.map(([words, on]) => `${on.map(([where]) => where).join(', ')}: ${words}`).join(' | ') : `${shown.length} times: ${kinds[0]?.[0]}`);
check(!wrong.length, 'The menu can be read to its last word on every page, and it works', wrong.map(([where, m]) => `${where} ${m.wrong}`).join('; ') || `${shown.length} times`);
process.exit(bad ? 1 : 0);

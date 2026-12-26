// Review flows that must hold on every build. Clicks like a visitor, in a full browser.
// Run: node tests/serve.mjs, then node tests/review-flows.mjs [baseUrl]   (default http://localhost:8080)
//   1. Contact in the nav opens /contact (its own page, nothing above it) from every page
//   5. footer/badge contrast, skyline behind contact, /about clear of nav, home has no script errors
//   7. Projects heroes: four projects in order while scrolling, one at a time, bottom-right corner empty
//   6. KL skyline never crosses the contact rows while scrolling (pixel check, home + /about, 5 widths)
//   8. Film cards on /land-of-hope and /the-chill-gallery play in place and glow while the mouse is over them, at once and without YouTube
//   9. The cast on /land-of-hope: circle, click, voice, introduction in front of their own place, back, and the cards when there is no WebGL
//   1b. Home first screen: portrait visible, capsule nav hidden, role line not covered, at 390/768/1024/1440
//   2. /land-of-hope has no "How it's made" screen: after the cast comes the next project, and /process still opens (old #process links go there too)
//   3. /#films and /#gameui (old CV links) land on Land of Hope films / The Chill Gallery game UI,
//      on a fresh load and on a same-page hash change
//   4. Escape closes every dialog: The Chill Gallery before/after, Land of Hope episode player,
//      /projects film player, including after a click inside the YouTube player
import { base, chromium, differ, PAGES, patient, settles, share, until } from './lib/page.mjs';
const browser = patient(await chromium.launch({ channel: 'chromium', args: ['--use-gl=swiftshader'] }).catch(() => chromium.launch()));
const SHARP = { deviceScaleFactor: 1 }; // for the checks that look at colours, and for a click into a player of another site
const WIDTHS = [1280, 390];
const rows = [];
// PART=2/6 runs every sixth case starting with the second, so tests/all.mjs can run six parts at the same time. Without it: every case.
const [PART, PARTS] = (process.env.PART || '1/1').split('/').map(Number);
let nth = 0; const notMine = () => nth++ % PARTS !== PART - 1;
const log = (ok, name, detail) => { rows.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  — ' + detail : '')); };
const ctxFor = (w, more) => browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500, ...more });
async function press(p, w, loc) {
  const bb = await loc.boundingBox();
  if (!bb) throw new Error('not on screen');
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  if (w < 500) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
}
async function waitUrl(p, re, ms = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (re.test(new URL(p.url()).pathname)) return Date.now() - t0; await p.waitForTimeout(100); }
  return -1;
}
/* a door on the line: what waits at it comes through when it opens. So a check can say what arrives first, however slow the machine is */
const door = () => { const d = Promise.withResolvers(); return { shut: d.promise, open: d.resolve }; };

/* 1. Contact is its own page (Chun Hee, 2026-11-21): Contact in the nav opens /contact, the heading is on screen,
      and there is nothing above it to scroll back into */
for (const w of WIDTHS) for (const path of [...PAGES.filter((p) => p !== '/contact'), '/no-such-page']) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(800);
    if (path === '/') { // home: the capsule nav stays hidden over the first screen, so scroll past it (then nudge up so the nav shows)
      await p.mouse.wheel(0, 0); await p.evaluate(() => scrollTo(0, innerHeight * 1.6)); await p.waitForTimeout(500);
      await p.evaluate(() => scrollBy(0, -120)); await p.waitForTimeout(700);
    }
    await press(p, w, p.locator('nav[data-metal] a:has-text("Contact"), header.bar a:has-text("Contact")').first());
    await waitUrl(p, /^\/contact$/); await p.waitForLoadState('load'); await p.mouse.wheel(0, -800);
    const good = (r) => r.at === '/contact' && r.top !== null && r.top >= 0 && r.bottom <= r.vh && r.above.length === 0 && r.y === 0;
    const r = await settles(() => p.evaluate(() => {
      const h = [...document.querySelectorAll('h2,h3')].find((e) => /build something next/i.test(e.textContent) && e.getClientRects().length);
      const b = h && h.getBoundingClientRect();
      return { at: location.pathname, top: b ? Math.round(b.top) : null, bottom: b ? Math.round(b.bottom) : null, vh: innerHeight,
        above: [...document.querySelectorAll('main>section')].filter((s) => s.id !== 'contact' && s.getClientRects().length).map((s) => s.id), y: scrollY };
    }), good);
    log(good(r), `Contact from ${path} @${w}`, `${r.at}, heading at ${r.top}px, ${r.above.length ? 'sections above: ' + r.above.join(',') : 'nothing above it'}`);
  } catch (e) { log(false, `Contact from ${path} @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 1c. The page draws its menu twice, the second time from its own file: what the menu script did to it must still be there.
       No word fades out where nothing is cut off, and Projects says that it opens a list */
for (const w of WIDTHS) {
  if (notMine()) continue;
  const ctx = await ctxFor(w), first = door(), again = door(), p = await ctx.newPage(), own = (r) => r.resourceType() === 'fetch' && new URL(r.url()).pathname === '/about';
  try { // in this order, as over a real line: the menu script runs, the page is drawn, everything is loaded, the page is drawn again
    await p.route(/\/assets\/vendor\/react-1/, async (r) => { await first.shut; return r.continue().catch(() => {}); }); p.once('domcontentloaded', first.open);
    await p.route((u) => u.pathname === '/about', async (r) => { if (own(r.request())) await again.shut; return r.continue().catch(() => {}); });
    const second = p.waitForEvent('requestfinished', own); await p.goto(base + '/about', { waitUntil: 'load' }); again.open(); await second;
    const r = await settles(() => p.evaluate(() => {
      const row = document.querySelector('nav[data-metal] [data-navscroll]'), a = [...row.querySelectorAll('a')].find((e) => e.textContent.trim() === 'Projects');
      return { cut: row.scrollWidth - row.clientWidth > 6, fades: getComputedStyle(row).maskImage !== 'none', says: a.getAttribute('aria-haspopup') === 'true' };
    }), (r) => r.says && !r.fades);
    log(!r.cut && !r.fades, `Every word of the menu is there @${w}`, r.fades ? 'the last word fades out' : r.cut ? 'cut off' : '');
    log(r.says, `Projects in the menu says that it opens a list @${w}`);
  } catch (e) { log(false, `The menu after the second drawing @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 1b. Home first screen (Chun Hee's restored hero): the round portrait is visible between CHUN and HEE,
       the capsule nav is hidden, and the role line at the top is not covered. Checked right after first paint and once settled. */
for (const w of [390, 768, 1024, 1440]) for (const when of ['first paint', 'settled']) {
  if (notMine()) continue;
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : (w < 900 ? 1024 : 800) }, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  try {
    await p.goto(base + '/', { waitUntil: when === 'first paint' ? 'domcontentloaded' : 'load' });
    await p.waitForTimeout(when === 'first paint' ? 150 : 2000);
    const r = await p.evaluate((when) => {
      const pill = document.querySelector('.hx-pill'), img = pill && pill.querySelector('img'), nav = document.querySelector('nav[data-metal]');
      const pb = pill && pill.getBoundingClientRect(), ps = pill && getComputedStyle(pill);
      const tag = [...document.querySelectorAll('#hero *')].find((e) => /product\s*&\s*creative lead/i.test(e.textContent) && !e.children.length);
      const tb = tag && tag.getBoundingClientRect();
      const ns = nav && getComputedStyle(nav), nb = nav && nav.getBoundingClientRect();
      const navShown = !!nav && ns.display !== 'none' && ns.visibility !== 'hidden' && +ns.opacity > 0.05 && nb.height > 0;
      const covered = navShown && tb && !(tb.bottom <= nb.top || tb.top >= nb.bottom || tb.right <= nb.left || tb.left >= nb.right);
      return { pill: !!pill && pb.width > 20 && pb.height > 20 && pb.top >= 0 && pb.bottom <= innerHeight && +ps.opacity > 0.9 && ps.visibility !== 'hidden' && !!img && (when === 'first paint' || img.naturalWidth > 0),
        pillBox: pb ? `${Math.round(pb.width)}x${Math.round(pb.height)} at ${Math.round(pb.top)}px` : 'missing', navShown, covered: !!covered };
    }, when);
    log(r.pill && !r.navShown && !r.covered, `Home hero @${w} (${when})`, `portrait ${r.pill ? 'visible' : 'NOT visible'} (${r.pillBox}), capsule ${r.navShown ? 'SHOWING' : 'hidden'}${r.covered ? ', role line covered' : ''}`);
  } catch (e) { log(false, `Home hero @${w} (${when})`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 2. "How it's made" is gone from /land-of-hope (Chun Hee, 2026-12-23): the cast is followed straight by the next
      project, and the "how" link in the episodes text still opens /process */
for (const w of WIDTHS) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage(); const bad = [];
  p.on('pageerror', (e) => bad.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + new URL(r.url()).pathname); });
  try {
    await p.goto(base + '/land-of-hope', { waitUntil: 'load' }); await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const on = [...document.querySelectorAll('main>section')].filter((s) => s.getClientRects().length), i = on.findIndex((s) => s.id === 'farm');
      return { order: on.map((s) => s.id), after: on[i + 1] && on[i + 1].id, gap: on[i + 1] ? Math.round(on[i + 1].getBoundingClientRect().top - on[i].getBoundingClientRect().bottom) : null,
        left: /open the production line/i.test(document.body.textContent) || !!document.querySelector('process-sphere,process-stars,#process') };
    });
    log(!r.left && r.after === 'next' && r.gap === 0 && !bad.length, `No "How it's made" screen on /land-of-hope @${w}`, r.order.join(' → ') + (bad.length ? ', ' + bad[0] : ''));
    const link = p.locator('#series a[href="/process"]');
    await link.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
    if (w < 500) await link.tap(); else await link.click(); // the link can wrap over two lines, so not its middle
    const ms = await waitUrl(p, /^\/process$/);
    log(ms >= 0, `The link in the episodes text opens /process @${w}`, ms >= 0 ? `arrived in ${ms}ms` : 'stayed on ' + new URL(p.url()).pathname);
  } catch (e) { log(false, `"How it's made" @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

for (const w of WIDTHS) for (const from of ['/#process', '/land-of-hope#process']) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + from, { waitUntil: 'load' });
    const ms = await waitUrl(p, /^\/process$/), h = await p.locator('h1').first().textContent();
    log(ms >= 0 && /made/i.test(h), `Old link ${from} opens /process @${w}`, new URL(p.url()).pathname + ', ' + h.trim());
  } catch (e) { log(false, `Old link ${from} @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 3. Old CV anchors */
const ANCH = [['/#films', '/land-of-hope', 'films'], ['/#gameui', '/the-chill-gallery', 'gacha']];
async function where(p) {
  return p.evaluate(() => { const id = location.hash.slice(1); const e = id && document.getElementById(id);
    const b = e && e.getClientRects().length ? e.getBoundingClientRect() : null;
    return { at: location.pathname + location.hash, top: b ? Math.round(b.top) : null, vh: innerHeight }; });
}
for (const w of WIDTHS) for (const [from, page, id] of ANCH) for (const how of ['fresh load', 'hash change on home']) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    if (how !== 'fresh load') { await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(800); }
    await p.goto(base + from, { waitUntil: 'load' });
    const good = (r) => r.at === page + '#' + id && r.top !== null && r.top >= 0 && r.top < r.vh * 0.5, r = await settles(() => where(p).catch(() => ({ top: null })), good); // no answer: on the way to the other page
    log(good(r), `${from} (${how}) @${w}`, `${r.at}, section top ${r.top}px`);
  } catch (e) { log(false, `${from} (${how}) @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 4. Escape closes every dialog */
const DIALOGS = [
  ['The Chill Gallery before/after', '/the-chill-gallery', '[data-lb-no="BEFORE"]', '[data-lightbox]'],
  ['Land of Hope episode player', '/land-of-hope', '[data-lb-yt]', '[data-lightbox]'],
  ['/projects film player', '/projects', '[data-yt]', '#lb'],
];
/* the film player without the internet: a page of its own, as YouTube's is, which takes the keyboard when it is clicked */
const PLAYER = { contentType: 'text/html', body: '<body style="margin:0;height:100vh" onpointerdown="document.title=1">' };
const isOpen = (p, box) => p.evaluate((sel) => { const d = document.querySelector(sel); if (!d) return false;
  return !d.hidden && getComputedStyle(d).visibility !== 'hidden' && getComputedStyle(d).display !== 'none'; }, box);
for (const w of WIDTHS) for (const [name, page, trigger, box] of DIALOGS) for (const how of ['as opened', 'after clicking inside it']) {
  if (notMine()) continue;
  const ctx = await ctxFor(w, SHARP), p = await ctx.newPage(); await ctx.route('**/www.youtube-nocookie.com/**', (r) => r.fulfill(PLAYER));
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const t = p.locator(trigger).first(); await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
    await press(p, w, t);
    if (!(await until(() => isOpen(p, box), Boolean))) { log(false, `Esc closes ${name} (${how}) @${w}`, 'dialog did not open'); await ctx.close(); continue; }
    if (how !== 'as opened') {
      const inner = p.locator(box + ' iframe[src], ' + box + ' img[src]').first(), film = await (await inner.elementHandle()).contentFrame();
      const click = async () => { const bb = await inner.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); return !film || film.title().catch(() => ''); };
      if (!(await until(click, Boolean))) throw new Error('no click arrives in the player'); // one that comes before the player is there does not count
      await settles(() => p.evaluate(() => document.activeElement.tagName), (tag) => tag !== 'IFRAME');
    }
    const focus = await p.evaluate(() => document.activeElement.tagName);
    await p.keyboard.press('Escape'); const still = await until(() => isOpen(p, box), (open) => !open);
    log(!still, `Esc closes ${name} (${how}) @${w}`, `focus was on ${focus}, ${still ? 'still open' : 'closed'} after Esc`);
  } catch (e) { log(false, `Esc closes ${name} (${how}) @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}


/* 5. QA round (2026-11-21): readable footer + badge, skyline behind contact, About clear of the nav, no console errors on home */
const CONTRAST = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const [r, g, b] = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const bgOf = (e) => { for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || +a[3] > 0.5)) return c; } return 'rgb(255,255,255)'; };
  window.__ratio = (e) => { const f = lum(getComputedStyle(e).color), b = lum(bgOf(e)); return (Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05); };
};
for (const w of [390, 1280]) for (const page of ['/projects', '/process']) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(600); await p.evaluate(CONTRAST);
    const r = await p.evaluate(() => [...document.querySelectorAll('#contact .mono b, #contact .mail')].map((e) => [e.textContent.trim().slice(0, 28), +window.__ratio(e).toFixed(1)]));
    const low = r.filter((x) => x[1] < 4.5);
    log(r.length >= 1 && !low.length, `${page} footer text readable @${w}`, low.length ? 'low contrast: ' + low.map((x) => `${x[0]} ${x[1]}:1`).join(', ') : `${r.length} items, lowest ${Math.min(...r.map((x) => x[1]))}:1`);
    if (page === '/projects') {
      const f = await p.evaluate(() => { const b = [...document.querySelectorAll('.mp b')].find((e) => /fixed/i.test(e.textContent)); return b ? +window.__ratio(b).toFixed(1) : null; });
      log(f !== null && f >= 4.5, `/projects 'Fixed' badge readable @${w}`, f === null ? 'badge not found' : `${f}:1`);
    }
  } catch (e) { log(false, `${page} footer @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of [390, 768, 1024, 1440]) for (const page of ['/', '/contact']) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(600);
    await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight - innerHeight - 150)); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const z = (s) => +getComputedStyle(document.querySelector(s)).zIndex || 0; return { fg: z('#contact .ct-fg'), words: z('#contact .ct-in') }; });
    log(r.words > r.fg, `Skyline behind contact on ${page} @${w}`, `contact words layer ${r.words}, skyline layer ${r.fg}`);
  } catch (e) { log(false, `Skyline behind contact on ${page} @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of [390, 768, 1024, 1440]) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + '/about', { waitUntil: 'load' }); await p.waitForTimeout(1000);
    const r = await p.evaluate(() => ({ nav: Math.round(document.querySelector('nav[data-metal]').getBoundingClientRect().bottom), card: Math.round(document.querySelector('#glance .gl-card').getBoundingClientRect().top) }));
    log(r.card >= r.nav + 8, `/about first card clear of the nav @${w}`, `nav ends ${r.nav}px, card starts ${r.card}px`);
  } catch (e) { log(false, `/about first card clear of the nav @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of [390, 768, 1024, 1280, 1440]) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  try {
    await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
    await p.evaluate(() => scrollTo(0, 2500)); await p.waitForTimeout(500); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
    let wrong = ''; for (const i of [1, 2, 3, 4, 5, 0]) {
      const skill = p.locator('[data-sb] .sb-tab').nth(i), only = (open) => open === `${i + 1}`; await (w < 500 ? skill.tap() : skill.click());
      const open = await until(() => p.$$eval('[data-sb] .sb-panel', (all) => all.flatMap((e, i) => (e.getClientRects().length ? [i + 1] : [])).join()), only); if (!only(open)) { wrong = `skill ${i + 1} shows ${open || 'nothing'}`; break; }
    }
    log(!wrong, `A press on a skill opens that one and closes the others @${w}`, wrong || 'six skills');
    const js = errs.filter((e) => !/Failed to load resource|youtube|ERR_/i.test(e));
    log(!js.length, `Home loads without script errors @${w}`, js.length ? js.slice(0, 2).join(' ; ') : 'none');
  } catch (e) { log(false, `Home loads without script errors @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}


/* 6. The KL skyline never crosses the contact rows (email, LinkedIn, Read the CV) at any scroll position, home and /about, 5 widths.
      Pixel check: the rows area is captured with the skyline shown and hidden; any visible difference means the towers reach it. */
const diffPage = await (await browser.newContext()).newPage();
/* faded in and in place: for a third of a second, and six pictures long, nothing about it has changed */
const rests = (p, sel) => p.evaluate((sel) => new Promise((ok) => { let was = '', same = 0, since = 0; (function look(now) {
  const is = [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); let o = 1; for (let n = e; n; n = n.parentElement) o *= getComputedStyle(n).opacity; return [r.x, r.y, r.width, r.height, o * 100].map(Math.round); }).join();
  if (is !== was) { was = is; same = 0; since = now; } if (++same > 6 && now - since > 300) ok(); else requestAnimationFrame(look); })(performance.now()); }), sel);
async function pixelDiff(a, b) {
  return diffPage.evaluate(async ([a, b]) => {
    const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + s; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height; const x = c.getContext('2d');
    x.drawImage(ia, 0, 0); const da = x.getImageData(0, 0, c.width, c.height).data;
    x.clearRect(0, 0, c.width, c.height); x.drawImage(ib, 0, 0); const db = x.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 60) n++;
    return n;
  }, [a.toString('base64'), b.toString('base64')]);
}
for (const w of [390, 768, 1024, 1280, 1440]) for (const page of ['/', '/contact']) {
  if (notMine()) continue;
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : (w < 900 ? 1024 : 800) }, isMobile: w < 500, hasTouch: w < 500, ...SHARP });
  const p = await ctx.newPage();
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const worst = [];
    for (const back of [600, 450, 300, 200, 100, 0]) {
      await p.evaluate((b) => scrollTo(0, document.documentElement.scrollHeight - innerHeight - b), back); await rests(p, '#contact .ct-acts,#contact .ct-fg'); // let the fade-in finish so only the skyline differs
      const box = await p.evaluate(() => { const r = document.querySelector('#contact .ct-acts').getBoundingClientRect();
        const t = Math.max(0, r.top - 4), btm = Math.min(innerHeight, r.bottom + 4); return btm - t > 4 ? { x: Math.max(0, r.left - 4), y: t, width: Math.min(innerWidth, r.right + 4) - Math.max(0, r.left - 4), height: btm - t } : null; });
      if (!box) continue;
      const shown = await p.screenshot({ clip: box });
      await p.evaluate(() => { document.querySelector('#contact .ct-fg').style.visibility = 'hidden'; });
      const hidden = await p.screenshot({ clip: box });
      await p.evaluate(() => { document.querySelector('#contact .ct-fg').style.visibility = ''; });
      const n = await pixelDiff(shown, hidden); if (n > 20) worst.push(`${n}px at ${back}px from the end`);
    }
    log(!worst.length, `Skyline clear of contact rows on ${page} @${w}`, worst.length ? 'towers cross the rows: ' + worst.join(', ') : 'clear at 6 scroll positions');
  } catch (e) { log(false, `Skyline clear of contact rows on ${page} @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 7. Projects as title heroes (Chun Hee, 2026-11-22, layout C): scrolling down the Projects section shows the four
      projects in order, one at a time, each hero fits the screen, the button opens that project,
      and no mark or caption sits in the hero's bottom-right corner (only the hero's own words) */
for (const w of [390, 1280, 1440]) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(800);
    const seen = [], bad = [];
    for (const [f, who] of [[0.05, 0], [0.35, 1], [0.65, 2], [0.9, 3], [0.99, 3]]) {
      await p.evaluate((f) => { const t = document.querySelector('[data-ph-track]'); scrollTo(0, t.getBoundingClientRect().top + scrollY + f * (t.offsetHeight - innerHeight)); }, f);
      const r = await until(() => p.evaluate(() => {
        const on = [...document.querySelectorAll('.ph-it')].filter((x) => getComputedStyle(x).visibility === 'visible' && +getComputedStyle(x).opacity > 0.5);
        const it = on[0], b = it && it.querySelector('.ph-body').getBoundingClientRect(), s = document.querySelector('.ph-stage').getBoundingClientRect();
        const corner = it ? [...it.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() && e.getClientRects().length && !e.closest('.ph-body')).some((e) => { const q = e.getBoundingClientRect(); return q.left > s.right - s.width * 0.25 && q.top > s.bottom - s.height * 0.2; }) : false;
        return { n: on.length, i: it ? +it.getAttribute('data-ph-i') : -1, fits: !!b && b.top >= s.top - 1 && b.bottom <= s.bottom + 1, corner, href: it && it.querySelector('.ph-play').getAttribute('href') };
      }), (r) => r.i === who && r.n === 1 && r.fits && !r.corner);
      seen.push(r.i); if (r.n !== 1 || !r.fits || r.corner) bad.push(JSON.stringify(r));
    }
    const order = [...new Set(seen)].join(',');
    log(order === '0,1,2,3' && !bad.length, `Projects heroes in order on / @${w}`, `showed ${order}${bad.length ? ', problems: ' + bad.join(' ') : ', one at a time, each fits, bottom-right empty'}`);
    await press(p, w, p.locator('.ph-it.is-on .ph-play'));
    const ms = await waitUrl(p, /^\/projects$/);
    log(ms >= 0, `Last hero button opens its project @${w}`, ms >= 0 ? 'opened /projects' : 'stayed on ' + new URL(p.url()).pathname);
  } catch (e) { log(false, `Projects heroes on / @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 8. Film cards play under the mouse (Chun Hee, 2026-12-23): pointing at a card plays ten seconds of that film, muted, inside
      the card, at once: the clip is already here, and YouTube is not asked for anything. Moving off stops it; a click still
      opens the big player and the card goes quiet. A finger, a visitor who asked for less motion, or a clip that cannot be
      fetched keeps the still. */
const filmPage = async (path, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: opts.touch ? 390 : 1280, height: 800 }, isMobile: !!opts.touch, hasTouch: !!opts.touch, reducedMotion: opts.reduced ? 'reduce' : 'no-preference', ...(opts.colours && SHARP) });
  const net = { clips: [], openings: [], youtube: 0, now: new Set(), most: 0, down: !!opts.blocked, hold: opts.slow || 0 }; // openings: the first second and a half of each clip
  const later = (x) => x instanceof Promise ? x : new Promise((ok) => setTimeout(ok, x || 0)); // so many ms, or when a door opens
  await ctx.route('**/www.youtube-nocookie.com/**', (r) => { net.youtube++; return r.fulfill({ contentType: 'text/html', body: '' }); });
  await ctx.route('**/assets/film/**', async (r) => {
    const file = new URL(r.request().url()).pathname, opening = /-a\.\w+$/.test(file); (opening ? net.openings : net.clips).push(file);
    if (net.down) return r.abort();
    if (opening) { await later(opts.slowOpenings); return r.continue().catch(() => {}); }
    net.now.add(file); net.most = Math.max(net.most, net.now.size);
    await later(net.hold);
    net.now.delete(file);
    return r.continue().catch(() => {});
  });
  if (opts.slowTop) await ctx.route('**/assets/workintro-*', async (r) => { await later(opts.slowTop); net.early ??= net.openings.length; return r.continue().catch(() => {}); }); // early: openings asked for before the film at the top was here
  if (opts.still) await ctx.route('**/assets/gameui/three-*.js', (r) => r.abort()); // no 3D: without a graphics card it holds the pictures up for seconds
  const p = await ctx.newPage();
  if (opts.line !== undefined) await p.addInitScript((line) => { // how quick the files so far came in, bytes per ms; 0: nothing to go by, all kept from an earlier visit
    const real = performance.getEntriesByType.bind(performance);
    performance.getEntriesByType = (type) => !/resource|navigation/.test(type) ? real(type) : line && type === 'resource' ? [{ transferSize: 3e5, responseStart: 0, responseEnd: 3e5 / line }] : [];
  }, opts.line);
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(800);
  return { ctx, p, net };
};
const filmCards = (p) => p.evaluate(() => [...document.querySelectorAll('[data-lb-yt]')].filter((c) => c.getClientRects().length).map((c) => c.getAttribute('data-lb-yt')));
const filmCard = (p, id) => p.locator(`[data-lb-yt="${id}"]`);
const pointAt = async (p, id, settle = 150) => {
  const c = filmCard(p, id);
  await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(settle);
  const b = await c.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
};
const tab = (p, hidden) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden); // the visitor goes to another tab, or comes back
/* the cards in which a visitor can see a film moving right now, and the ones in which one runs at all. A card has two films: the opening of its clip and the whole of it */
const playing = (p) => p.evaluate(async () => {
  const all = [...document.querySelectorAll('[data-lb-yt] video')].map((v) => ({ v, c: v.closest('[data-lb-yt]'), t: v.currentTime }));
  await new Promise((ok) => setTimeout(ok, 200));
  const run = all.filter(({ v }) => v.isConnected && !v.paused), ids = (films) => [...new Set(films.map(({ c }) => c.getAttribute('data-lb-yt')))];
  return { running: ids(run), seen: ids(run.filter(({ v, c, t }) => v.muted && v.currentTime !== t && +getComputedStyle(v).opacity > 0.9
    && (v.currentSrc.startsWith('blob:') || v.currentSrc.includes(c.getAttribute('data-lb-clip'))))) };
});
/* what runs at the moment that this film is seen moving: only this one should */
const plays = (p, id) => until(() => playing(p), (r) => r.seen.includes(id));
/* what still runs half a second later, or ten pictures later where those take longer: nothing should. No waiting for it: a film nobody stopped ends by itself when it comes round */
const quiet = async (p) => {
  await p.evaluate(async () => { const t0 = performance.now(); for (let n = 0; n < 10 || performance.now() - t0 < 500; n++) await new Promise(requestAnimationFrame); });
  return playing(p);
};
/* scrolls to a card and waits until its clip (or only the opening of it: hp-a) has been fetched ahead of the mouse */
const fetched = async (p, id, which = 'hp-w') => {
  const c = filmCard(p, id);
  await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  return until(() => c.evaluate((e, which) => { const v = e.querySelector('video.' + which); return !!v && v.currentSrc.startsWith('blob:') && v.readyState === 4; }, which), Boolean);
};
/* looks at a card picture by picture, from the mouse reaching it until its whole clip has run past the opening: when a film first
   moved, how far it ever went back (s), how long it stood still, and what is there now. Times in ms and in pictures drawn: a busy
   machine draws only a few a second, there half a second is one or two of them */
const watch = (p, id) => filmCard(p, id).evaluate((e) => {
  const f = e.film = { took: [Infinity, Infinity], back: 0, held: [0, 0], at: 0, on: 'nothing', done: false }; let t0, n = 0, same;
  const look = () => {
    const now = performance.now(), v = [...e.querySelectorAll('video')].filter((v) => v.currentTime > 0 && +getComputedStyle(v).opacity > 0.5).pop(); n++; // the later one lies on top
    if (v) {
      const t = v.currentTime; if (!v.paused && f.took[1] === Infinity) f.took = [Math.round(now - t0), n];
      if (t !== f.at) { f.back = Math.max(f.back, f.at - t); same = [now, n]; } else if (now - same[0] > f.held[0]) f.held = [Math.round(now - same[0]), n - same[1]];
      f.at = t; f.on = /hp-w/.test(v.className) ? 'the whole clip' : 'the opening';
    }
    f.done = f.on === 'the whole clip' && f.at > 2; if (!f.done) requestAnimationFrame(look);
  };
  e.addEventListener('pointerover', () => { t0 = performance.now(); look(); }, { once: true });
});
const watched = (p, id) => until(() => filmCard(p, id).evaluate((e) => e.film), (f) => f.done);
const soon = ([ms, pictures], limit) => ms < limit || pictures < 10;
/* How quick the site is shows only while the machine has time for it. So a card that was late gets two more tries, each on a fresh page: the site is
   slow if it is slow every time. `look(p, id)` returns [what is wrong, whether that may be the machine]; this returns what is wrong for good */
async function eachCard(path, opts, look) {
  let page = await filmPage(path, opts), wrong = '', ids;
  try {
    ids = await filmCards(page.p);
    for (const id of ids) for (let tries = 2; ; tries--) {
      await page.p.mouse.move(4, 400); const [what, slow] = await look(page.p, id, page.net);
      if (!what) break; if (!slow || !tries) { wrong = `${id}: ${what}`; return { ids, wrong }; }
      await page.ctx.close(); page = await filmPage(path, opts);
    }
  } finally { await page.ctx.close(); }
  return { ids, wrong };
}
for (const [path, count] of [['/land-of-hope', 7], ['/the-chill-gallery', 1]]) {
  if (notMine()) continue;
  const name = `Every film card on ${path} plays under the mouse at once, one at a time`, took = []; let youtube = 0;
  try {
    const { ids, wrong } = await eachCard(path, {}, async (p, id, net) => {
      if (!await fetched(p, id)) return ['was not here before the mouse'];
      await watch(p, id); await pointAt(p, id);
      const r = await plays(p, id), f = await filmCard(p, id).evaluate((e) => e.film); youtube += net.youtube;
      if (r.seen.join() !== id || r.running.join() !== id) return [`seen ${r.seen.join() || 'nothing'}, running ${r.running.join() || 'nothing'}`];
      if (!soon(f.took, 500)) return [`took ${f.took.join(' ms/')} pictures`, true];
      const film = await settles(() => share(p, filmCard(p, id).locator('video')), (s) => s > .6); if (film < .6) return [`runs, but ${Math.round(film * 100)} % of the card is the film: something lies over it`, true];
      took.push(f.took.join('/')); return [];
    });
    log(ids.length === count && !wrong, name, wrong || `${ids.length} cards, ${took.join(' ')} ms/pictures`);
    log(!youtube, `Pointing at films on ${path} asks YouTube for nothing`, `${youtube} requests`);
  } catch (e) { log(false, name, e.message.split('\n')[0]); }
}
for (const [path, count] of [['/land-of-hope', 7], ['/the-chill-gallery', 1]]) { // straight after the page opens, before any whole clip can be here: the opening plays at once, then the whole clip takes over without going back
  if (notMine()) continue;
  const name = `Pointing at films on ${path} before they are here plays them at once, without a jump`, took = []; let step = 0;
  try {
    const { ids, wrong } = await eachCard(path, { slow: 900 }, async (p, id) => {
      if (!await fetched(p, id, 'hp-a')) return ['the opening was not here before the mouse'];
      await watch(p, id); await pointAt(p, id); const f = await watched(p, id);
      if (!f.done || f.back > 0.07) return [`went back ${f.back.toFixed(2)} s, then at ${f.at.toFixed(1)} s in ${f.on}`];
      if (!soon(f.took, 300) || !soon(f.held, 250)) return [`started after ${f.took.join(' ms/')} pictures, stood still ${f.held.join(' ms/')} pictures`, true];
      took.push(f.took.join('/')); step = Math.max(step, f.back); return [];
    });
    log(ids.length === count && !wrong, name, wrong || `${took.join(' ')} ms/pictures, step at the change at most ${Math.round(step * 1000)} ms`);
  } catch (e) { log(false, name, e.message.split('\n')[0]); }
}
if (!notMine()) {
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [id] = await filmCards(p), c = filmCard(p, id);
    await pointAt(p, id);
    const on = await plays(p, id);
    await p.mouse.move(4, 400);
    const off = await quiet(p), cover = await until(() => c.evaluate((e) => Math.max(...[...e.querySelectorAll('video')].map((v) => +getComputedStyle(v).opacity))), (o) => o === 0);
    log(on.seen.length === 1 && !off.running.length && cover === 0, 'Moving off a film card stops it and brings the still back', `while over: ${on.seen.length} playing, after: ${off.running.length}, film cover ${cover}`);
    await pointAt(p, id);
    const again = await plays(p, id), n = await until(() => c.locator('video').count(), (n) => n === 2);
    log(again.seen.join() === id && n === 2, 'Pointing at the same card again plays it again', `${again.seen.join() || 'nothing'}, ${n} films in the card (opening and whole)`);
    await p.mouse.down(); await p.mouse.up();
    const big = await until(() => isOpen(p, '[data-lightbox]'), Boolean), r = await quiet(p);
    const src = await p.evaluate(() => document.querySelector('[data-lb-frame]').getAttribute('src') || '');
    log(on.seen.length === 1 && big && src.includes(id) && !/mute=1/.test(src) && !r.running.length, 'Clicking a playing card opens the big player with sound and quiets the card', `big player ${big ? 'open' : 'closed'}, ${r.running.length} cards still running`);
  } catch (e) { log(false, 'Film card: off, again, click', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // things that are not the mouse leaving the card
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [a, b] = await filmCards(p);
    await fetched(p, a); await pointAt(p, a); await plays(p, a);
    await tab(p, true); const away = await quiet(p);
    await tab(p, false); const back = await plays(p, a);
    log(!away.running.length && back.seen.join() === a, 'A film holds while the visitor is in another tab and goes on when they are back', `away: ${away.running.length} running, back: ${back.seen.join() || 'nothing'}`);
    await filmCard(p, b).evaluate((e) => ['pointerover', 'pointerout'].forEach((t) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'touch', relatedTarget: document.body })))); await p.waitForTimeout(400);
    const r = await plays(p, a);
    log(r.seen.join() === a, 'A finger on another card leaves the film under the mouse playing', r.seen.join() || 'nothing');
  } catch (e) { log(false, 'Film card: another tab, a finger elsewhere', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // a slow line: the film starts when it arrives, unless the mouse has left by then
  const line = door(), { ctx, p } = await filmPage('/land-of-hope', { slow: line.shut, slowOpenings: line.shut });
  try {
    const [a, b] = await filmCards(p);
    await pointAt(p, a, 0);
    const ring = await until(() => filmCard(p, a).locator(':scope>span').evaluate((s) => +getComputedStyle(s, '::after').opacity > 0.5), Boolean);
    await pointAt(p, b, 0); line.open();
    await until(() => filmCard(p, a).locator('video.hp-w').evaluate((v) => v.readyState === 4), Boolean); // the first film has arrived as well, too late
    const r = await plays(p, b);
    log(ring && r.seen.join() === b && r.running.join() === b, 'On a slow line the card shows it is loading, and only the film still pointed at plays', `ring ${ring ? 'shown' : 'missing'}, running ${r.running.join() || 'nothing'}`);
  } catch (e) { log(false, 'Film card on a slow line', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // pointed at while the card's own opening is still on its way: that one is let through and plays, long before the whole clip is here
  const opening = door(), whole = door(), { ctx, p } = await filmPage('/land-of-hope', { slow: whole.shut, slowOpenings: opening.shut });
  try {
    const id = (await filmCards(p))[4]; await watch(p, id); await pointAt(p, id, 0); await p.waitForTimeout(300); opening.open();
    const early = await plays(p, id); whole.open(); const f = await watched(p, id);
    log(early.seen.join() === id && f.done, 'An opening on its way is not thrown away when its card is pointed at', `before the whole clip: ${early.seen.join() || 'nothing'}, later at ${f.at.toFixed(1)} s in ${f.on}`);
  } catch (e) { log(false, 'An opening on its way is not thrown away when its card is pointed at', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // a slow line: the whole clip needs longer to find the opening's place than the opening needs to move on. And a visitor who changes tabs while the opening holds its last picture does not see it again from the start
  const { ctx, p, net } = await filmPage('/land-of-hope', { slow: 300 }), says = (f) => `went back ${f.back.toFixed(2)} s, then at ${f.at.toFixed(1)} s in ${f.on}`;
  try {
    const ids = await filmCards(p);
    await p.evaluate(() => { const real = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'currentTime'), busy = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'seeking');
      Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', { ...real, set(t) { this.until = performance.now() + 500; real.set.call(this, t); } });
      Object.defineProperty(HTMLMediaElement.prototype, 'seeking', { ...busy, get() { return busy.get.call(this) || performance.now() < this.until; } }); });
    await watch(p, ids[4]); await pointAt(p, ids[4], 0); const f = await watched(p, ids[4]);
    log(f.done && f.back < 0.07, 'The whole clip takes over without going back on a slow line', says(f));
    const line = door(); net.hold = line.shut; await watch(p, ids[0]); await pointAt(p, ids[0]);
    await until(() => filmCard(p, ids[0]).locator('video.hp-a').evaluate((v) => v.ended), Boolean); await tab(p, true); await p.waitForTimeout(200); await tab(p, false); await p.waitForTimeout(400); line.open();
    const g = await watched(p, ids[0]);
    log(g.done && g.back < 0.07, 'Changing tabs while an opening waits for the rest does not start it again', says(g));
  } catch (e) { log(false, 'The whole clip takes over on a slow line', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, line] of [['On a slow line', 500], ['With nothing to tell how quick the line is', 0]]) { // the openings too must not take the line from the top of the page
  if (notMine()) continue;
  const { ctx, p, net } = await filmPage('/land-of-hope', { line });
  try {
    const ids = await filmCards(p); await p.waitForTimeout(1200); const top = net.openings.length + net.clips.length;
    await filmCard(p, ids[5]).evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' })); await until(() => net.clips.length, Boolean); await p.waitForTimeout(2500);
    const near = new Set(net.openings).size;
    log(top === 0 && near > 0 && near < ids.length && net.clips.length > 0, `${name} openings come with their cards, not at the top of the page`, `${top} at the top, then ${near} openings and ${new Set(net.clips).size} clips near the card`);
  } catch (e) { log(false, `${name} openings come with their cards`, e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // so does a line that is quick, but not that quick (16 Mbps)
  const { ctx, p, net } = await filmPage('/land-of-hope', { line: 2000, slowTop: 1200 });
  try {
    const ids = await filmCards(p), after = await until(() => new Set(net.openings).size, (n) => n === ids.length);
    log(net.early === 0 && after === ids.length, 'At 16 Mbps the openings come right after the film at the top', `${net.early} before it, ${after} of ${ids.length} after`);
  } catch (e) { log(false, 'At 16 Mbps the openings come right after the film at the top', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // no connection the first time, back the second
  const { ctx, p, net } = await filmPage('/land-of-hope', { blocked: true });
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await until(() => net.clips.length, Boolean);
    const down = await until(() => playing(p), (r) => !r.running.length);
    net.down = false; await p.mouse.move(4, 400); await p.waitForTimeout(300);
    await pointAt(p, id);
    const back = await plays(p, id);
    log(!down.running.length && back.seen.join() === id, 'A film that failed to load plays the next time it is pointed at', back.seen.join() || 'nothing');
  } catch (e) { log(false, 'A film that failed to load plays the next time', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // a clip that is here stays here: pointing at its card needs no line at all, and it is that card's own film
  const { ctx, p, net } = await filmPage('/land-of-hope');
  try {
    const ids = await filmCards(p), bad = [];
    for (const id of ids) if (!await fetched(p, id)) { bad.push(`${id} was not here before the mouse`); break; }
    const size = await p.evaluate(async () => Object.fromEntries(await Promise.all([...document.querySelectorAll('[data-lb-clip]')].map(async (c) => [c.getAttribute('data-lb-yt'), await Promise.all(['.webm', '.mp4'].map(async (x) => (await (await fetch(c.getAttribute('data-lb-clip') + x)).blob()).size))]))));
    net.down = true; const before = net.clips.length;
    for (const id of bad.length ? [] : ids) {
      await p.mouse.move(4, 400); await pointAt(p, id);
      const r = await plays(p, id), n = r.seen.join() === id && await filmCard(p, id).locator('video.hp-w').evaluate(async (v) => (await (await fetch(v.currentSrc)).blob()).size);
      if (!size[id].includes(n)) { bad.push(`${id} did not play its own film`); break; }
    }
    log(!bad.length && net.clips.length === before, 'A clip that has arrived plays with the line cut', bad.join('; ') || `${ids.length} cards, ${net.clips.length - before} requests when pointed at`);
  } catch (e) { log(false, 'A clip that has arrived plays with the line cut', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // the film under the mouse has the line to itself; the rest are fetched once it is running
  const { ctx, p, net } = await filmPage('/land-of-hope', { slow: door().shut }); // the first clip is still on its way when the mouse arrives, however slow this machine is
  try {
    const line = [], clip = (r) => (r.url().match(/assets\/film\/([a-z0-9-]+)-[0-9a-f]{10}\./) || [])[1]; // what happened on the line, in order; not the openings, those may come through
    for (const [x, sign] of [['request', '+'], ['requestfinished', '='], ['requestfailed', 'x']]) p.on(x, (r) => clip(r) && line.push(sign + clip(r)));
    const id = (await filmCards(p))[2], c = filmCard(p, id), own = await c.evaluate((e) => e.getAttribute('data-lb-clip').match(/film\/(.+)-/)[1]);
    await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await until(() => line.length, Boolean);
    net.hold = 1200; const first = line[0].slice(1); await pointAt(p, id, 0);
    const r = await plays(p, id), all = await until(() => new Set(net.clips).size, (n) => n >= 4);
    const from = line.indexOf('+' + own), during = line.slice(from + 1, line.findIndex((x, i) => i > from && x.slice(1) === own)).filter((x) => x !== 'x' + first);
    log(first !== own && line.includes('x' + first) && !during.length && r.seen.join() === id && all >= 4, 'The film under the mouse has the line to itself', `before: ${first}, pointed at: ${own}, next to it: ${during.join(' ') || 'nothing'}, ${r.seen.length} playing, ${all} fetched in the end`);
  } catch (e) { log(false, 'The film under the mouse has the line to itself', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // clips must not take the line from what is on screen: none at the top of the page, none for cards scrolled past, then one by one
  const { ctx, p, net } = await filmPage('/land-of-hope', { slow: 400 });
  try {
    await p.waitForTimeout(700); const top = net.clips.length;
    const near = await p.evaluate(async () => { // scroll past, every card near the window for one picture only; and how long that was, on this machine
      const since = new Map(), ms = {}, end = (c) => { ms[c] = Math.max(ms[c] || 0, performance.now() - since.get(c)); since.delete(c); };
      const io = new IntersectionObserver((all) => all.forEach((s) => { const c = s.target.getAttribute('data-lb-clip'); s.isIntersecting ? since.set(c, performance.now()) : since.has(c) && end(c); }), { rootMargin: '40% 0px' });
      document.querySelectorAll('[data-lb-clip]').forEach((c) => io.observe(c));
      for (let y = 0; y < document.documentElement.scrollHeight; y += 1500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok))); }
      await new Promise((ok) => setTimeout(ok, 100)); io.disconnect(); [...since.keys()].forEach(end); return ms;
    });
    const past = [...new Set(net.clips)], wrong = past.filter((f) => !(Object.entries(near).find(([c]) => f.includes(c))?.[1] > 150));
    const ids = await filmCards(p);
    await filmCard(p, ids[0]).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const all = await until(() => new Set(net.clips).size, (n) => n >= 4);
    log(top === 0 && !wrong.length && net.most === 1 && all >= 4, 'Clips are fetched near their cards only, one at a time', `${top} at the top, ${wrong.length} scrolled past, at most ${net.most} at once, ${all} in the end`);
  } catch (e) { log(false, 'Clips are fetched near their cards only, one at a time', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, path, opts] of [['Home', '/', {}], ['A phone', '/land-of-hope', { touch: true }], ['A visitor who asked for less motion', '/land-of-hope', { reduced: true }]]) { // nobody pays for films they will not see
  if (notMine()) continue;
  const { ctx, p, net } = await filmPage(path, opts);
  try {
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((ok) => setTimeout(ok, 60)); } });
    log(!net.clips.length && !net.openings.length, `${name} fetches no card films`, `${net.clips.length + net.openings.length} fetched`);
  } catch (e) { log(false, `${name} fetches no card films`, e.message.split('\n')[0]); }
  await ctx.close();
}
/* a soft light in the film's own colours round the card being pointed at, and round no other; less motion still gets it, a finger does not */
const lit = (p) => p.evaluate(() => [...document.querySelectorAll('[data-lb-yt]')].filter((c) => {
  const g = getComputedStyle(c.parentNode, '::before');
  return g.content !== 'none' && +g.opacity > 0.3 && g.backgroundImage.includes(c.getAttribute('data-lb')) && /blur/.test(g.filter);
}).map((c) => c.getAttribute('data-lb-yt')));
for (const [name, opts, glows] of [['Every film card glows under the mouse, one at a time', {}, true], ['Film cards glow for a visitor who asked for less motion', { reduced: true }, true], ['A finger tap leaves no glow behind', { touch: true }, false]]) {
  if (notMine()) continue;
  const { ctx, p } = await filmPage('/land-of-hope', { ...opts, blocked: true });
  try {
    const ids = await filmCards(p), bad = [];
    for (const id of opts.reduced ? ids.slice(0, 1) : opts.touch ? ids.slice(0, 1) : ids) {
      if (opts.touch) { const c = filmCard(p, id); await c.scrollIntoViewIfNeeded(); await press(p, 390, c); await p.waitForTimeout(900); } else await pointAt(p, id);
      const want = glows ? id : '', r = await until(() => lit(p), (l) => l.join() === want); if (r.join() !== want) bad.push(`${id}: ${r.join() || 'none'} lit`);
    }
    if (!opts.touch) { await p.mouse.move(4, 400); const r = await until(() => lit(p), (l) => !l.length); if (r.length) bad.push(`after leaving: ${r.join()} lit`); }
    log(!bad.length, name, bad.join('; ') || 'as expected');
  } catch (e) { log(false, name, e.message.split('\n')[0]); }
  await ctx.close();
}
/* a spotlight: the card stays lit, the rest of what is on screen goes dark, and all of it comes back; the menu stays in front */
for (const [path, which] of [['/land-of-hope', [0, 3, 6]], ['/the-chill-gallery', [0]]]) {
  if (notMine()) continue;
  const { ctx, p } = await filmPage(path, { blocked: true, still: true, colours: true }), name = `The page goes dark round the film being pointed at on ${path}`;
  try {
    const ids = await filmCards(p), bad = [], seen = [];
    const light = async (card) => p.evaluate(async ([png, b]) => { // mean light of the card's words, and of everything further than 150 px from the card
      const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode();
      const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); const d = c.getImageData(0, 0, i.width, i.height).data;
      let words = 0, w = 0, rest = 0, n = 0;
      for (let y = 0; y < i.height; y += 2) for (let x = 0; x < i.width; x += 2) {
        const k = 4 * (y * i.width + x), l = (d[k] + d[k + 1] + d[k + 2]) / 3;
        if (x > b.x + 20 && x < b.x + b.width - 20 && y > b.y + b.width * .6 && y < b.y + b.height - 10) { words += l; w++; }
        else if (y > 4 && (x < b.x - 150 || x > b.x + b.width + 150 || y < b.y - 150 || y > b.y + b.height + 150)) { rest += Math.max(0, l - 12); n++; }
      }
      return [words / w, rest / n];
    }, [(await p.screenshot()).toString('base64'), await card.evaluate((c) => { const { x, y, width, height } = c.parentNode.getBoundingClientRect(); return { x, y, width, height }; })]);
    for (const id of which.map((k) => ids[k])) {
      const card = filmCard(p, id);
      await p.mouse.move(4, 400); await card.evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(1500);
      let off = await light(card), was; do { was = off; await p.waitForTimeout(500); off = await light(card); } while (off[1] > was[1] * 1.03); // the page's own fade-in comes first
      await pointAt(p, id); const on = await until(() => light(card), ([words, rest]) => rest <= off[1] * .3 && words >= off[0] * .95);
      await p.mouse.move(4, 400); const back = await until(() => light(card), ([, rest]) => rest >= off[1] * .7), left = await until(() => p.evaluate(() => document.querySelectorAll('.hp-lit, .hp-top, .hp-was').length), (n) => !n);
      seen.push(`${off[1].toFixed(1)} to ${on[1].toFixed(1)}`);
      if (on[1] > off[1] * .3 || on[0] < off[0] * .95 || back[1] < off[1] * .7 || left) bad.push(`${id}: words ${off[0].toFixed(1)} to ${on[0].toFixed(1)}, rest ${off[1].toFixed(1)} to ${on[1].toFixed(1)}, afterwards ${back[1].toFixed(1)}, ${left} left in front`);
    }
    log(!bad.length, name, bad.join('; ') || `light elsewhere ${seen.join(', ')}`);
    if (path === '/land-of-hope') { // a lit card slides under the menu, never over it
      const card = filmCard(p, ids[2]);
      await card.evaluate((c) => scrollTo({ top: scrollY + c.getBoundingClientRect().top + 120, behavior: 'instant' })); await p.waitForTimeout(300);
      await card.evaluate(() => scrollBy({ top: -110, behavior: 'instant' })); await p.waitForTimeout(900);
      const q = await card.boundingBox(); await p.mouse.move(q.x + 60, q.y + 200, { steps: 4 });
      const r = await until(() => p.evaluate(() => { const n = document.querySelector('nav[data-metal]').getBoundingClientRect(), x = n.left + 40, y = n.top + n.height / 2, c = document.querySelector('.hp-lit')?.getBoundingClientRect(); return { over: !!c && x > c.left && x < c.right && y > c.top && y < c.bottom, menu: !!document.elementFromPoint(x, y)?.closest('nav[data-metal]') }; }), (r) => r.over && r.menu);
      log(r.over && r.menu, 'The menu stays in front of a lit card', JSON.stringify(r));
    }
  } catch (e) { log(false, name, e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // from one card down to the next, across the words in between: the page does not flash
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true, still: true });
  try {
    const ids = await filmCards(p), middle = async (id) => { const b = await filmCard(p, id).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    await filmCard(p, ids[0]).evaluate((c) => scrollTo({ top: scrollY + c.getBoundingClientRect().top - 60, behavior: 'instant' })); await p.waitForTimeout(1500);
    const [x, y] = await middle(ids[0]), [x2, y2] = await middle(ids[2]); let r;
    for (let tries = 0; tries < 10; tries++) { // the page stays dark for a quarter of a second between two cards: again, if this machine was slower than a hand
      await p.mouse.move(x, y); await until(() => filmCard(p, ids[0]).evaluate((c) => +getComputedStyle(c.parentNode, '::after').opacity), (o) => o === 1);
      await p.evaluate(() => { const d = window.__dark = { least: 1, pictures: 0, between: 0 }; let left;
        for (const [x, f] of [['pointerout', () => { left = performance.now(); }], ['pointerover', () => { d.between = Math.max(d.between, performance.now() - left || 0); left = NaN; }]]) document.addEventListener(x, (e) => { if (window.__dark === d && e.target.closest('[data-lb-yt]')) f(); });
        (function look() { let light = 1; document.querySelectorAll('[data-lb-yt]').forEach((c) => { light *= 1 - .8 * getComputedStyle(c.parentNode, '::after').opacity; }); d.least = Math.min(d.least, 1 - light); d.pictures++; if (window.__dark === d) requestAnimationFrame(look); })(); });
      for (let i = 1; i <= 12; i++) await p.mouse.move(x + (x2 - x) * i / 12, y + (y2 - y) * i / 12);
      await p.waitForTimeout(800); r = await until(() => p.evaluate(() => window.__dark), (d) => d.pictures > 20 && d.between > 0); if (r.between < 200 && r.least > .6) break;
    }
    log(r.least > .6 && r.pictures > 20 && r.between > 0, 'The page stays dark from one film card to the next', `at the lightest ${Math.round(r.least * 100)}% dark, ${Math.round(r.between)} ms between the cards`);
  } catch (e) { log(false, 'The page stays dark from one film card to the next', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // cards sliding past under a mouse that rests: no light show, it comes on where the visitor stops
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true, still: true });
  try {
    const ids = await filmCards(p); await p.mouse.move(400, 500);
    await filmCard(p, ids[0]).evaluate((e) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - 760, behavior: 'instant' })); await p.waitForTimeout(700);
    const [past, judged] = await p.evaluate(() => new Promise((ok) => { let n = 0, judged = 0, last = performance.now(), calm = 0; const t0 = last, over = () => document.elementFromPoint(400, 500).closest('[data-lb-yt]');
      (function step() {
        const now = performance.now(), on = !!document.querySelector('.hp-lit');
        if (now - last > 80 || (on && now < calm)) calm = now + 300; last = now; // a picture this late: the page cannot tell it from a visitor who stops, so what comes right after it does not count, nor a light that came on with it, until its card is gone
        if (now > calm) { judged++; if (on) n++; }
        if ((now - t0 > 1300 && judged > 30 && over()) || now - t0 > 20000) return ok([n, judged]); scrollBy({ top: 14, behavior: 'instant' }); requestAnimationFrame(step);
      })(); }));
    const r = await until(() => lit(p), (l) => l.length === 1);
    log(past === 0 && judged > 30 && r.length === 1, 'Films sliding past under a resting mouse do not switch the light on and off', `${past} of ${judged} pictures lit on the way, ${r.join() || 'none'} lit where it stops`);
  } catch (e) { log(false, 'Films sliding past under a resting mouse', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // the menu goes dark and comes back together with the page; on paper nothing is dark
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true, still: true });
  try {
    const ids = await filmCards(p); await p.mouse.move(4, 400);
    await filmCard(p, ids[2]).evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(1200);
    await p.evaluate(() => { const all = window.__both = [], box = [...document.querySelectorAll('[data-lb-yt]')].filter((c) => c.getClientRects().length)[2].parentNode; (function look() { const f = getComputedStyle(document.querySelector('nav[data-metal]')).filter; all.push([(1 - (f === 'none' ? 1 : +f.match(/[\d.]+/)[0])) / .6, +getComputedStyle(box, '::after').opacity]); requestAnimationFrame(look); })(); });
    const apart = async (dark) => { // how far apart they were on the way, at most
      const there = await until(() => p.evaluate(() => window.__both.at(-1) || []), ([a, b]) => Math.abs(a - dark) < .01 && Math.abs(b - dark) < .01);
      return there.every((x) => Math.abs(x - dark) < .01) ? p.evaluate(() => Math.max(...window.__both.map(([a, b]) => Math.abs(a - b)))) : 1; };
    await pointAt(p, ids[2], 0); const on = await apart(1); await p.emulateMedia({ media: 'print' });
    const paper = await p.evaluate(() => ['::before', '::after'].map((x) => getComputedStyle(document.querySelector('.hp-lit'), x).display).join()); await p.emulateMedia({ media: 'screen' });
    await p.evaluate(() => { window.__both.length = 0; }); await p.mouse.move(4, 400); const off = await apart(0);
    log(on < .25 && off < .25, 'The menu goes dark and comes back with the page', `apart by at most ${Math.round(on * 100)}% going dark, ${Math.round(off * 100)}% coming back`);
    log(paper === 'none,none', 'A page printed with the mouse on a film is not dark', paper);
  } catch (e) { log(false, 'The menu goes dark with the page', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // the page's 3D title takes a moment to set up: not while the visitor is already down at the films
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true });
  try {
    const ids = await filmCards(p), up = () => p.evaluate(() => !!document.querySelector('landofhope-3d canvas'));
    await pointAt(p, ids[6]); await p.waitForTimeout(3500); const away = await up();
    await p.evaluate(() => { document.querySelector('landofhope-3d').scrollIntoView({ block: 'center', behavior: 'instant' }); });
    const there = await until(up, Boolean, 60000);
    log(!away && there, 'The 3D title is set up where it is seen, not while a film is starting', `down at the films: ${away ? 'set up' : 'not yet'}, back at the title: ${there ? 'set up' : 'missing'}`);
  } catch (e) { log(false, 'The 3D title is set up where it is seen, not while a film is starting', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, opts] of [['A finger tap', { touch: true }], ['A visitor who asked for less motion', { reduced: true }], ['A film that cannot be fetched', { blocked: true }]]) {
  if (notMine()) continue;
  const { ctx, p } = await filmPage('/land-of-hope', opts);
  try {
    const [id] = await filmCards(p);
    if (opts.touch) { const c = filmCard(p, id); await c.scrollIntoViewIfNeeded(); await press(p, 390, c); } else await pointAt(p, id);
    await p.waitForTimeout(1000);
    const r = await p.evaluate((id) => {
      const c = document.querySelector(`[data-lb-yt="${id}"]`), v = c.querySelector('video'), i = c.querySelector('img').getBoundingClientRect();
      return { films: document.querySelectorAll('[data-lb-yt] video').length, covered: !!v && +getComputedStyle(v).opacity > 0, still: i.width > 100 && i.height > 50 };
    }, id);
    log(r.still && !r.covered && (opts.blocked || !r.films), `${name} keeps the still`, `${r.films} films in cards, still ${r.covered ? 'covered' : 'visible'}`);
  } catch (e) { log(false, `${name} keeps the still`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 9. The cast stands in a turning circle (Chun Hee, 2026-12-23), each with a model of their own: eleven since 2026-12-26, Fot
      joins when the model is ready. A click plays that character's voice and opens its introduction, Escape goes back.
      Without WebGL the twelve cards are still there and still play. */
const RING = 11, hit = (who) => `.cc-hit[aria-label^="${who},"]`;
async function castPage(w, { path = '/land-of-hope', noGl, reduced, long, init } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => { window.__played = []; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.tagName === 'AUDIO') window.__played.push(this); return o.call(this); }; });
  if (noGl) await ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; });
  if (long) await ctx.route(/cast-circle\.js/, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/l: "A blade is[^"]*"/, () => `l: "${'A blade is patience and it keeps on being patient. '.repeat(24).trim()}"`).replace("n: 'Sket'", "n: 'Bartholomewington'") }); });
  if (init) await init(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) errs.push(`${r.status()} ${new URL(r.url()).pathname}`); });
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(500);
  await p.evaluate(() => { const e = document.querySelector('[data-cast]'); scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  return { ctx, p, errs };
}
const castReady = (p) => p.waitForSelector('.cc.is-ready');
const castSays = (p) => p.$$eval('[data-cast-n]', (e) => e.filter((x) => x.getClientRects().length).map((x) => x.textContent).join(' + '));
/* the one nearest the visitor, once its name is lit: who it is and where it stands */
const castFront = async (p) => { await p.waitForFunction(() => [...document.querySelectorAll('.cc-hit span')].some((s) => +s.style.opacity > .8));
  return p.evaluate(() => { const b = [...document.querySelectorAll('.cc-hit')].filter((e) => e.style.visibility === 'visible').sort((a, c) => c.style.zIndex - a.style.zIndex)[0], r = b.getBoundingClientRect(); return { n: b.textContent, x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); };
const castState = (p) => p.evaluate(() => {
  const c = document.querySelector('.cc'), k = c.getBoundingClientRect(), r = document.querySelector('.cc-row').getBoundingClientRect(), n = document.querySelector('.cc-role').getBoundingClientRect(), l = document.querySelector('.cc-line'), a = window.__played[window.__played.length - 1];
  return { open: c.classList.contains('is-in'), name: document.querySelector('.cc-name').textContent, inside: n.top >= k.top && r.bottom <= k.bottom, clear: l.getBoundingClientRect().bottom <= r.top, scrolls: l.scrollHeight > l.clientHeight + 4, more: l.classList.contains('more'),
    wide: document.documentElement.scrollWidth - innerWidth, voice: a ? a.getAttribute('src').replace(/.*voice-|\.mp3/g, '') : '', on: !!a && !a.paused };
});
for (const w of WIDTHS) {
  if (notMine()) continue;
  const { ctx, p, errs } = await castPage(w);
  try {
    await castReady(p);
    const names = await p.$$eval('.cc-hit', (b) => b.map((e) => e.textContent)), people = await share(p, p.locator('.cc-cv')), at = await castFront(p);
    if (w < 500) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y);
    const a = await until(() => castState(p), (s) => s.open && s.name === at.n && s.on && s.inside);
    await p.click('.cc-step[data-by="1"]');
    const b = await until(() => castState(p), (s) => s.name !== a.name && s.on && s.voice !== a.voice);
    await p.keyboard.press('Escape');
    const c = await until(() => castState(p), (s) => !s.open && !s.on);
    const says = await castSays(p);
    log(new Set(names).size === RING && names.length === RING && !names.includes('Fot') && says === 'Eleven voices — nine' && people > .08, `Cast circle: eleven characters, and the words above say so @${w}`, `${names.join(', ')}; “${says}”, ${Math.round(people * 100)} % of the picture`);
    log(a.open && a.name === at.n && a.on && a.voice && a.inside && a.wide <= 0, `Clicking a character plays its voice and opens its introduction @${w}`, `${at.n} → ${a.name}, voice-${a.voice} ${a.on ? 'playing' : 'silent'}`);
    log(b.open && b.name !== a.name && b.on && b.voice !== a.voice, `Next goes to the next character @${w}`, `${b.name}, voice-${b.voice}`);
    log(!c.open && !c.on && !errs.length, `Escape goes back to the circle and stops the voice @${w}`, errs[0] || '');
  } catch (e) { log(false, `Cast circle @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of WIDTHS) {
  if (notMine()) continue;
  const { ctx, p } = await castPage(w, { long: true });
  try {
    await castReady(p); await p.$eval(hit('Bartholomewington'), (e) => e.click());
    const r = await settles(() => castState(p), (s) => s.open && s.inside && s.clear && s.scrolls && s.more);
    log(r.open && r.inside && r.clear && r.scrolls && r.more && r.wide <= 0, `A very long name and line stay inside the introduction @${w}`, `${r.name}: line ${r.scrolls ? 'scrolls' : 'does not scroll'}, ${r.inside ? 'buttons on screen' : 'cut off'}`);
  } catch (e) { log(false, `A very long name and line @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // keyboard only, with less motion
  const { ctx, p } = await castPage(1280, { reduced: true });
  try {
    await castReady(p); await castFront(p); await p.focus('.cc-hit:nth-child(6)'); await p.keyboard.press('Enter');
    const a = await until(() => castState(p), (s) => s.open && s.on), f = await until(() => p.evaluate(() => document.activeElement.className), (f) => f === 'cc-play');
    await p.keyboard.press('Escape'); const back = await settles(() => p.evaluate(() => (document.activeElement.className === 'cc-hit' ? document.activeElement.textContent : 'the page')), (b) => b === a.name);
    log(a.open && a.on && f === 'cc-play' && back === a.name, 'The circle works from the keyboard', `${a.name}, focus on ${f}, back on ${back}`);
  } catch (e) { log(false, 'The circle works from the keyboard', e.message.split('\n')[0]); }
  await ctx.close();
}
/* found by trying to break it before it went live (2026-12-23) */
for (const w of WIDTHS) {
  if (notMine()) continue;
  const { ctx, p } = await castPage(w);
  try {
    await castReady(p); const at = await castFront(p);
    if (w < 500) { await p.touchscreen.tap(at.x, at.y); await p.touchscreen.tap(at.x, at.y); } else await p.mouse.dblclick(at.x, at.y, { delay: 40 });
    const a = await settles(() => castState(p), (s) => s.open && s.on);
    log(a.open && a.on, `A double click opens the introduction and leaves it open @${w}`, `${a.name}, ${a.on ? 'talking' : 'silent'}`);
    if (w < 500) {
      await p.setViewportSize({ width: 844, height: 390 });
      const top = () => p.evaluate(() => Math.round(document.querySelector('.cc').getBoundingClientRect().top)), kept = (s) => s.open && s.inside && s.name === a.name && Math.abs(s.top) < 3;
      const b = await settles(async () => ({ ...await castState(p), top: await top() }), kept);
      log(kept(b), 'Turning the phone keeps the introduction open and on screen', `${b.name}, section at ${b.top}px`);
      await p.setViewportSize({ width: 320, height: 568 });
      const fits = (z) => z.every((r) => r[0] >= 44 && r[1] >= 44 && r[2]) && z[0][0] === z[0][1];
      const z = await settles(() => p.$$eval('.cc-play,.cc-step', (e) => e.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.bottom <= innerHeight]; })), fits), c = await castState(p);
      log(c.wide <= 0 && fits(z), 'On the smallest phone the buttons keep their shape and stay on screen', z.map((r) => r[0] + 'x' + r[1]).join(' '));
    }
  } catch (e) { log(false, `Double click on a character @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // a voice that fails to load once, then less motion asked for while the page is open
  const { ctx, p } = await castPage(1280, { init: async (c) => { let n = 0; await c.route(/voice-sket.*\.mp3/, (r) => (n++ ? r.continue() : r.abort())); } });
  try {
    await castReady(p); await p.$eval(hit('Sket'), (e) => e.click()); await p.waitForFunction(() => window.__played.length && window.__played.at(-1).error);
    await p.$eval('.cc-play', (e) => e.click()); const ok = await p.waitForFunction(() => window.__played.at(-1).currentTime > 0).then(() => true, () => false);
    log(ok, 'A voice that failed to load plays when play is pressed again');
    await p.keyboard.press('Escape'); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.waitForTimeout(1500);
    const pos = () => p.$eval('.cc-hit:nth-child(1)', (e) => e.style.transform), still = async () => { const a = await pos(); await p.waitForTimeout(1200); return a === await pos(); };
    log(await until(still, Boolean), 'The circle stands still as soon as less motion is asked for');
  } catch (e) { log(false, 'A voice that failed to load', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // models that never arrive
  const { ctx, p } = await castPage(390, { init: (c) => c.route(/\.glb/, () => {}) });
  try {
    await p.waitForTimeout(4000);
    const there = (h) => h.h > 40 && h.o > .9 && h.x >= 0 && h.r <= 390 && h.y > 0 && h.y < 500;
    const h = await until(() => p.$eval('[data-cast-head] h2', (e) => { const r = e.getBoundingClientRect(), b = document.querySelector('[data-cast]').getBoundingClientRect(); return { x: r.x, r: r.right, y: r.y - b.y, h: r.height, o: +getComputedStyle(e).opacity }; }), there);
    log(there(h), 'The title is there while the characters are still on their way', `${Math.round(h.h)}px tall, ${Math.round(h.y)}px down`);
    await p.waitForFunction(() => !document.querySelector('.cc') && [...document.querySelectorAll('[data-voice-card]')].filter((e) => e.getClientRects().length).length === 12);
    log(true, 'Characters that never arrive give way to the twelve cards');
  } catch (e) { log(false, 'Characters that never arrive', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // what else is on the page: scrolling, the menu, the shared 3D file, the weight on a phone
  const { ctx, p } = await castPage(1280, { reduced: true });
  try {
    await castReady(p); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForFunction(() => { const l = document.querySelector('.cc-line'); return l && l.getClientRects().length && +getComputedStyle(l.closest('.cc-in') || l).opacity > .5; });
    const at = await p.$eval('.cc-line', (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await p.mouse.move(...at); const y0 = await p.evaluate(() => scrollY); await p.mouse.wheel(0, -160); await p.waitForFunction((y) => scrollY < y - 40, y0, { timeout: 30000 }).catch(() => {});
    const y1 = await p.evaluate(() => scrollY); log(y1 < y0 - 40, 'The page scrolls with the mouse over the spoken line', `${Math.round(y0 - y1)}px`);
    await p.waitForFunction(() => { const y = scrollY, w = window; if (w.__y !== y) { w.__y = y; w.__t = performance.now(); } return performance.now() - w.__t > 500; });   // the menu closes while the page moves
    await p.locator('nav[data-metal] a[aria-haspopup]:visible').first().click(); await p.waitForSelector('.pmenu.on');
    const open = () => p.evaluate(() => [!!document.querySelector('.pmenu.on'), !!document.querySelector('.cc.is-in')].join());
    const a = await open(); await p.keyboard.press('Escape'); const b = await settles(open, (o) => o !== a); await p.keyboard.press('Escape'); const c = await settles(open, (o) => o !== b);
    log(a === 'true,true' && b === 'false,true' && c === 'false,false', 'Escape closes the menu first and the introduction second', `${a} / ${b} / ${c}`);
  } catch (e) { log(false, 'Scrolling and Escape around the introduction', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // the shared 3D file fails for the first part of the page that asks for it
  let n = 0; const { ctx, p } = await castPage(1280, { init: (c) => c.route(/\/three-.*\.js/, (r) => (n++ ? r.continue() : r.abort())) });
  try { await castReady(p); log(n > 1, 'The circle still comes up when the shared 3D file failed once', `asked for ${n} times`); }
  catch (e) { log(false, 'The circle still comes up when the shared 3D file failed once', `asked for ${n} times, ${e.message.split('\n')[0]}`); }
  await ctx.close();
}
if (!notMine()) { // a phone fetches the finer model only for someone who was chosen
  const finer = [...(await (await fetch(base + '/cast-circle.js')).text()).matchAll(/\bz: '([^']+)'/g)].map(([, file]) => file); // MODELS, however many characters have one of their own
  const got = []; const { ctx, p } = await castPage(390, { init: async (c) => { c.on('request', (r) => finer.some((file) => r.url().endsWith('/' + file)) && got.push(r.url())); } });
  try {
    await castReady(p); await p.waitForTimeout(2500); const before = got.length; await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await settles(() => got.length, (n) => n > before);
    log(!before && got.length > 0, 'A phone fetches the finer model only after a tap', `${before} then ${got.length} of ${finer.length}`);
  } catch (e) { log(false, 'A phone fetches the finer model only after a tap', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // nobody stands in for somebody else: each of the eleven has two files of their own, and both are there
  const js = await (await fetch(base + '/cast-circle.js')).text(), models = [...js.matchAll(/^ {4}(\w+): \{ d: '([^']+)', z: '([^']+)' \}/gm)].map((m) => m.slice(1)), files = models.flatMap((m) => m.slice(1));
  const bad = models.filter(([who, d, z]) => !new RegExp(`/${who}-[0-9a-f]{10}\\.glb$`).test(d) || !new RegExp(`/${who}-zoom-[0-9a-f]{10}\\.glb$`).test(z)).map((m) => m[0]);
  const got = await Promise.all(files.map(async (f) => { const r = await fetch(base + '/' + f); return [f, r.ok ? Buffer.from(await r.arrayBuffer()) : null]; })), same = new Set(got.map(([, b]) => b && b.toString('base64'))).size;
  const near = got.filter(([f]) => !/-zoom-/.test(f)).reduce((n, [, b]) => n + (b ? b.length : 0), 0) / 1048576, most = Math.max(...got.map(([, b]) => (b ? b.length : 0))) / 1048576;
  log(models.length === RING && !bad.length && got.every(([, b]) => b && b.subarray(0, 4).toString() === 'glTF') && same === files.length && near < 9 && most < 3.2, 'Each of the eleven has a model of their own', `${models.length} characters, ${near.toFixed(1)} MB in the circle, the largest finer one ${most.toFixed(1)} MB${bad.length ? ', wrong file for ' + bad.join() : ''}`);
}
if (!notMine()) { // a small model that never comes: the finer one takes the place in the circle, nobody is missing
  let zoom = 0; const { ctx, p, errs } = await castPage(1280, { init: async (c) => { await c.route(/\/cast\/sket-(?!zoom)[^/]*\.glb/, (r) => r.abort()); await c.route(/\/cast\/sket-zoom/, (r) => (zoom++, r.continue())); }, reduced: true });
  try {
    await castReady(p); await p.waitForTimeout(2500); const shot = async () => (await p.screenshot()).toString('base64'), first = await shot(), gap = await differ(p, first, await shot()); const all = await settles(async () => differ(p, first, await shot()), (s) => zoom > 0 && s > gap + .02, 60000);
    log(zoom > 0 && gap < .005 && all > gap + .02 && !errs.length, 'A character whose small model never comes is not missing from the circle', `${(gap * 100).toFixed(1)} % of the picture changes before, ${(all * 100).toFixed(1)} % when the finer one stands there`);
  } catch (e) { log(false, 'A character whose small model never comes', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of [390, 1440]) if (!notMine()) { // wide poses: whoever is in front, no staff, gun or donut is cut off by the edge of the screen
  const { ctx, p, errs } = await castPage(w, { reduced: true }); const cut = [];
  try {
    await castReady(p); await p.waitForTimeout(4000);
    for (let i = 1; i <= RING; i++) {
      const n = await p.$eval(`.cc-hit:nth-child(${i})`, (e) => (e.click(), e.textContent)); await p.waitForTimeout(500); await p.keyboard.press('Escape'); await p.waitForTimeout(1500);
      const most = await p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return Math.max(...[0, i.width - 2].map((x) => g.getImageData(x, i.height * .1 | 0, 2, i.height * .8 | 0).data.reduce((m, v, j) => (j % 4 < 3 ? Math.max(m, v) : m), 0))); }, (await p.screenshot()).toString('base64'));
      if (most > 60) cut.push(`${n} in front: ${most}`);
    }
    log(!cut.length && !errs.length, `Nobody in the circle is cut off at the sides @${w}`, cut.join(', ') || `${RING} positions`);
  } catch (e) { log(false, `Nobody in the circle is cut off at the sides @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // one model is held up: the circle opens without it, that character still talks, and walks in when it arrives
  const waiting = []; let held = true; const { ctx, p, errs } = await castPage(1280, { init: (c) => c.route(/\/cast\/sket-.*\.glb/, (r) => (held ? void waiting.push(r) : r.continue())) });
  try {
    await castReady(p); await p.waitForTimeout(1500); await p.$eval(hit('Sket'), (e) => e.click()); const a = await until(() => castState(p), (s) => s.open && s.on && s.name === 'Sket'); await p.waitForTimeout(2500);
    await p.addStyleTag({ content: '.cc-env{visibility:hidden}.cc-env *{visibility:hidden!important}' }); // only who stands there counts, not the place
    const shot = async () => (await p.screenshot()).toString('base64'), first = await shot(), none = await differ(p, first, await shot()); held = false; for (const r of waiting) await r.continue();
    const one = await settles(async () => differ(p, first, await shot()), (s) => s > none + .05);
    log(a.open && a.on && one > none + .05 && !errs.length, 'A character whose model is late still talks, and walks in when it arrives', `${Math.round(none * 100)} % of the picture changes before, ${Math.round(one * 100)} % when they are here${errs.length ? ', ' + errs[0] : ''}`);
  } catch (e) { log(false, 'A character whose model is late', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // a phone keeps the finer models of the last two only: all eleven together would fill its memory
  const { ctx, p, errs } = await castPage(390, { init: (c) => c.addInitScript(() => { window.__tex = 0; const g = WebGL2RenderingContext.prototype, a = g.createTexture, b = g.deleteTexture; g.createTexture = function () { window.__tex++; return a.call(this); }; g.deleteTexture = function (t) { if (t) window.__tex--; return b.call(this, t); }; for (const k of ['drawElements', 'drawArrays']) g[k] = function () {}; }) });
  try {
    await castReady(p); await p.waitForTimeout(3000); const n = []; let got = 0; p.on('response', (r) => { if (/-zoom-.*\.glb/.test(r.url())) got++; });
    await p.$eval('.cc-hit:nth-child(1)', (e) => e.click());
    for (let i = 0; i < RING; i++) { await settles(async () => got, (g) => g > i); await p.waitForTimeout(1200); n.push(await p.evaluate(() => window.__tex)); if (i < RING - 1) await p.$eval('.cc-step[data-by="1"]', (e) => e.click()); }
    log(got === RING && Math.max(...n.slice(3)) <= Math.max(...n.slice(0, 3)) + 4 && !errs.length, 'A phone lets go of the finer models of those who went back', `pictures in memory after each: ${n.join(' ')}`);
  } catch (e) { log(false, 'A phone lets go of the finer models of those who went back', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of WIDTHS) { // everyone is shown in front of their own place, phones get the small picture, and it leaves with them
  if (notMine()) continue;
  const got = new Set(); const { ctx, p, errs } = await castPage(w, { init: (c) => c.on('request', (r) => /\/env-/.test(r.url()) && got.add(r.url().split('/').pop())) });
  const up = () => p.waitForFunction(() => { const i = document.querySelectorAll('.cc-env img.on'); return i.length === 1 && i[0].complete && i[0].naturalWidth > 0 && +getComputedStyle(i[0]).opacity > .9 && i[0]; }).then((h) => h.evaluate((e) => e.getAttribute('src').split('/').pop()));
  try {
    await castReady(p); await p.waitForTimeout(1500); const before = got.size, seen = [];
    await p.$eval('.cc-hit:nth-child(1)', (e) => e.click()); await up();
    const place = await settles(() => share(p, p.locator('.cc-env')), (s) => s > .4), one = await share(p, p.locator('.cc-cv')); // nothing lies over the place, and someone stands there
    for (let i = 0; i < RING; i++) {
      seen.push([await p.$eval('.cc-name', (e) => e.textContent.toLowerCase().split(' ').pop()), await up()]);
      if (i < RING - 1) { await p.$eval('.cc-step[data-by="1"]', (e) => e.click()); await p.waitForFunction((o) => { const i = document.querySelector('.cc-env img.on'); return i && !i.src.endsWith(o); }, seen[i][1]); }
    }
    const kept = await p.$$eval('.cc-env img', (e) => e.length); await p.keyboard.press('Escape');
    const left = await settles(() => p.$$eval('.cc-env img', (e) => e.filter((x) => +getComputedStyle(x).opacity > .01).length), (n) => !n), wrong = seen.filter(([n, f]) => !f.startsWith(`env-${n}-${w < 500 ? 'p-' : ''}`));
    log(!before && !wrong.length && new Set(seen.map((x) => x[1])).size === RING && place > .4 && one > .08 && kept <= 2 && !left && !errs.length, `Each of the eleven stands in front of their own place at ${w}`, `${seen.length - wrong.length} right, ${Math.round(place * 100)} % of the picture is the first place and ${Math.round(one * 100)} % the one in front of it, ${before} fetched before a click, ${kept} kept, ${left} left after going back${errs.length ? ', ' + errs[0] : ''}`);
  } catch (e) { log(false, `Each of the eleven stands in front of their own place at ${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // the picture of the place fails: the introduction still works, and it is asked for again next time
  let n = 0; const { ctx, p, errs } = await castPage(1280, { init: (c) => c.route(/env-sket-/, (r) => (n++ ? r.continue() : r.abort())) });
  try {
    await castReady(p); await p.$eval(hit('Sket'), (e) => e.click()); const a = await settles(() => castState(p), (s) => s.open && s.on), dark = await p.$$eval('.cc-env img.on', (e) => e.length);
    await p.keyboard.press('Escape'); await until(() => castState(p), (s) => !s.open); await p.$eval(hit('Sket'), (e) => e.click()); const ok = await p.waitForFunction(() => { const i = document.querySelector('.cc-env img.on[src*="env-sket-"]'); return i && +getComputedStyle(i).opacity > .9; }).then(() => true, () => false);
    log(a.open && a.on && !dark && ok && !errs.length, 'An introduction still works when the picture of the place failed', `${a.name}, voice ${a.on}, picture the second time ${ok}${errs.length ? ', ' + errs[0] : ''}`);
  } catch (e) { log(false, 'An introduction still works when the picture of the place failed', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // less motion: the light behind someone leaves with them, and does not stay in the empty place next to them
  const { ctx, p, errs } = await castPage(1280, { reduced: true });
  const red = async () => { const b = await p.screenshot(); return p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'), w = i.width, h = i.height; c.width = 80; c.height = h * .2 | 0; const g = c.getContext('2d'); g.drawImage(i, -w * .594 | 0, -h * .5 | 0); const d = g.getImageData(0, 0, 80, c.height).data; let r = 0; for (let k = 0; k < d.length; k += 4) r += d[k] - d[k + 1]; return r / d.length * 4; }, b.toString('base64')); };
  try {
    await castReady(p); await p.waitForTimeout(1500); const was = await red(); /* the one already in front, so that the circle stands as before afterwards */ await p.$eval('.cc-hit:nth-child(1)', (e) => e.click()); await p.waitForSelector('.cc-env img.on'); await p.waitForTimeout(800); await p.keyboard.press('Escape');
    const a = await settles(red, (r) => Math.abs(r - was) < 3); log(Math.abs(a - was) < 3 && !errs.length, 'With less motion no light stays behind after going back', `red over green ${was.toFixed(1)} before, ${a.toFixed(1)} after${errs.length ? ', ' + errs[0] : ''}`);
  } catch (e) { log(false, 'With less motion no light stays behind after going back', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // back to someone whose picture is still fading: it goes on from there instead of going black first (the 3D is not painted, so that frames come quickly)
  const { ctx, p } = await castPage(1280, { init: (c) => c.addInitScript(() => { for (const k of ['drawElements', 'drawArrays']) WebGL2RenderingContext.prototype[k] = function () {}; }) });
  try {
    await castReady(p); await p.waitForTimeout(1500); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForFunction(() => { const i = document.querySelector('.cc-env img.on'); return i && +getComputedStyle(i).opacity > .98; });
    const [at, low] = await p.evaluate(() => new Promise((done) => { const i = document.querySelector('.cc-env img.on'), o = () => +getComputedStyle(i).opacity; let at = 0, low = 1, t0 = 0; document.querySelector('.cc-back').click();
      (function look() { const v = o(); if (!t0 && v < .9) { at = v; t0 = performance.now(); document.querySelector('.cc-hit:nth-child(2)').click(); } else if (t0) low = Math.min(low, v); if (t0 && performance.now() - t0 > 600) done([at, low]); else requestAnimationFrame(look); })(); }));
    log(low > at - .25, 'Coming back quickly to someone does not flash black', `${at.toFixed(2)} at the click, ${low.toFixed(2)} at the lowest`);
  } catch (e) { log(false, 'Coming back quickly to someone does not flash black', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, opts] of [['Without WebGL', { noGl: true }], ['With ?cast=0', { path: '/land-of-hope?cast=0' }]]) {
  if (notMine()) continue;
  const { ctx, p } = await castPage(1280, opts);
  try {
    await p.waitForFunction(() => { const c = document.querySelector('[data-voice-card]'); return c && c.getClientRects().length && !document.querySelector('.cc'); });
    await p.locator('[data-voice-card]').first().click();
    const r = await until(() => p.evaluate(() => ({ n: [...document.querySelectorAll('[data-voice-card]')].filter((e) => e.getClientRects().length).length, on: window.__played.length })), (r) => r.on > 0);
    const says = await castSays(p);
    log(r.n === 12 && r.on > 0 && says === 'Twelve voices — ten', `${name} the twelve cards are there and play`, `${r.n} cards; “${says}”`);
  } catch (e) { log(false, `${name} the twelve cards are there and play`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 7. "Let's build something next" closing block lives only on Home and /contact (Chun Hee, 2026-12-10) */
for (const w of [390, 1280]) for (const [page, want] of [['/', true], ['/contact', true], ['/about', false], ['/oeru', false], ['/the-chill-gallery', false], ['/land-of-hope', false], ['/projects', false], ['/process', false]]) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(600);
    const shown = await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find((e) => /build something next/i.test(e.textContent)); return !!(h && h.getClientRects().length); });
    log(shown === want, `Contact block ${want ? 'shown' : 'hidden'} on ${page} @${w}`, `shown=${shown}`);
  } catch (e) { log(false, `Contact block on ${page} @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

await browser.close();
const fails = rows.filter((x) => !x).length;
console.log(`\n${rows.length - fails}/${rows.length} passed against ${base}`);
process.exit(fails || !rows.length ? 1 : 0);

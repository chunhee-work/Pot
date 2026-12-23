// Review flows that must hold on every build. Clicks like a visitor, in a full browser.
// Run: node tests/review-flows.mjs [baseUrl]   (default http://localhost:8080)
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
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const base = (process.argv[2] || 'http://localhost:8080').replace(/\/+$/, '');
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-gl=swiftshader'] }).catch(() => pw.chromium.launch());
const WIDTHS = [1280, 390];
const rows = [];
const log = (ok, name, detail) => { rows.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  — ' + detail : '')); };
const ctxFor = (w) => browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500 });
async function press(p, w, loc) {
  const bb = await loc.boundingBox();
  if (!bb) throw new Error('not on screen');
  const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
  if (w < 500) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
}
async function waitUrl(p, re, ms = 5000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (re.test(new URL(p.url()).pathname)) return Date.now() - t0; await p.waitForTimeout(100); }
  return -1;
}

/* 1. Contact is its own page (Chun Hee, 2026-11-21): Contact in the nav opens /contact, the heading is on screen,
      and there is nothing above it to scroll back into */
for (const w of WIDTHS) for (const path of ['/', '/about', '/land-of-hope', '/the-chill-gallery', '/oeru', '/projects', '/process', '/cv', '/no-such-page']) {
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(800);
    if (path === '/') { // home: the capsule nav stays hidden over the first screen, so scroll past it (then nudge up so the nav shows)
      await p.mouse.wheel(0, 0); await p.evaluate(() => scrollTo(0, innerHeight * 1.6)); await p.waitForTimeout(500);
      await p.evaluate(() => scrollBy(0, -120)); await p.waitForTimeout(700);
    }
    await press(p, w, p.locator('nav[data-metal] a:has-text("Contact"), header.bar a:has-text("Contact")').first());
    await waitUrl(p, /^\/contact$/); await p.waitForTimeout(1500);
    await p.mouse.wheel(0, -800); await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      const h = [...document.querySelectorAll('h2,h3')].find((e) => /build something next/i.test(e.textContent) && e.getClientRects().length);
      const b = h && h.getBoundingClientRect();
      return { at: location.pathname, top: b ? Math.round(b.top) : null, bottom: b ? Math.round(b.bottom) : null, vh: innerHeight,
        above: [...document.querySelectorAll('main>section')].filter((s) => s.id !== 'contact' && s.getClientRects().length).map((s) => s.id), y: scrollY };
    });
    const ok = r.at === '/contact' && r.top !== null && r.top >= 0 && r.bottom <= r.vh && r.above.length === 0 && r.y === 0;
    log(ok, `Contact from ${path} @${w}`, `${r.at}, heading at ${r.top}px, ${r.above.length ? 'sections above: ' + r.above.join(',') : 'nothing above it'}`);
  } catch (e) { log(false, `Contact from ${path} @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 1b. Home first screen (Chun Hee's restored hero): the round portrait is visible between CHUN and HEE,
       the capsule nav is hidden, and the role line at the top is not covered. Checked right after first paint and once settled. */
for (const w of [390, 768, 1024, 1440]) for (const when of ['first paint', 'settled']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : (w < 900 ? 1024 : 800) }, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  try {
    await p.goto(base + '/', { waitUntil: when === 'first paint' ? 'domcontentloaded' : 'load' });
    await p.waitForTimeout(when === 'first paint' ? 150 : 2000);
    const r = await p.evaluate(() => {
      const pill = document.querySelector('.hx-pill'), img = pill && pill.querySelector('img'), nav = document.querySelector('nav[data-metal]');
      const pb = pill && pill.getBoundingClientRect(), ps = pill && getComputedStyle(pill);
      const tag = [...document.querySelectorAll('#hero *')].find((e) => /product\s*&\s*creative lead/i.test(e.textContent) && !e.children.length);
      const tb = tag && tag.getBoundingClientRect();
      const ns = nav && getComputedStyle(nav), nb = nav && nav.getBoundingClientRect();
      const navShown = !!nav && ns.display !== 'none' && ns.visibility !== 'hidden' && +ns.opacity > 0.05 && nb.height > 0;
      const covered = navShown && tb && !(tb.bottom <= nb.top || tb.top >= nb.bottom || tb.right <= nb.left || tb.left >= nb.right);
      return { pill: !!pill && pb.width > 20 && pb.height > 20 && pb.top >= 0 && pb.bottom <= innerHeight && +ps.opacity > 0.9 && ps.visibility !== 'hidden' && !!img && img.complete !== undefined,
        pillBox: pb ? `${Math.round(pb.width)}x${Math.round(pb.height)} at ${Math.round(pb.top)}px` : 'missing', navShown, covered: !!covered };
    });
    log(r.pill && !r.navShown && !r.covered, `Home hero @${w} (${when})`, `portrait ${r.pill ? 'visible' : 'NOT visible'} (${r.pillBox}), capsule ${r.navShown ? 'SHOWING' : 'hidden'}${r.covered ? ', role line covered' : ''}`);
  } catch (e) { log(false, `Home hero @${w} (${when})`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 2. "How it's made" is gone from /land-of-hope (Chun Hee, 2026-12-23): the cast is followed straight by the next
      project, and the "how" link in the episodes text still opens /process */
for (const w of WIDTHS) {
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
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    if (how !== 'fresh load') { await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(800); }
    await p.goto(base + from, { waitUntil: 'load' }); await p.waitForTimeout(2500);
    const r = await where(p);
    const ok = r.at === page + '#' + id && r.top !== null && r.top >= 0 && r.top < r.vh * 0.5;
    log(ok, `${from} (${how}) @${w}`, `${r.at}, section top ${r.top}px`);
  } catch (e) { log(false, `${from} (${how}) @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 4. Escape closes every dialog */
const DIALOGS = [
  ['The Chill Gallery before/after', '/the-chill-gallery', '[data-lb-no="BEFORE"]', '[data-lightbox]'],
  ['Land of Hope episode player', '/land-of-hope', '[data-lb-yt]', '[data-lightbox]'],
  ['/projects film player', '/projects', '[data-yt]', '#lb'],
];
const isOpen = (p, box) => p.evaluate((sel) => { const d = document.querySelector(sel); if (!d) return false;
  return !d.hidden && getComputedStyle(d).visibility !== 'hidden' && getComputedStyle(d).display !== 'none'; }, box);
for (const w of WIDTHS) for (const [name, page, trigger, box] of DIALOGS) for (const how of ['as opened', 'after clicking inside it']) {
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const t = p.locator(trigger).first(); await t.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
    await press(p, w, t); await p.waitForTimeout(1200);
    if (!(await isOpen(p, box))) { log(false, `Esc closes ${name} (${how}) @${w}`, 'dialog did not open'); await ctx.close(); continue; }
    if (how !== 'as opened') {
      const inner = p.locator(box + ' iframe[src], ' + box + ' img[src]').first();
      const bb = await inner.boundingBox().catch(() => null);
      if (bb) await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); else await p.mouse.click(w / 2, 300);
      await p.waitForTimeout(1200);
    }
    const focus = await p.evaluate(() => document.activeElement.tagName);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const still = await isOpen(p, box);
    log(!still, `Esc closes ${name} (${how}) @${w}`, `focus was on ${focus}, ${still ? 'still open' : 'closed'} 300ms after Esc`);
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
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(600); await p.evaluate(CONTRAST);
    const r = await p.evaluate(() => [...document.querySelectorAll('#contact .mono b, #contact .mail')].map((e) => [e.textContent.trim().slice(0, 28), +window.__ratio(e).toFixed(1)]));
    const low = r.filter((x) => x[1] < 4.5);
    log(r.length >= 4 && !low.length, `${page} footer text readable @${w}`, low.length ? 'low contrast: ' + low.map((x) => `${x[0]} ${x[1]}:1`).join(', ') : `${r.length} items, lowest ${Math.min(...r.map((x) => x[1]))}:1`);
    if (page === '/projects') {
      const f = await p.evaluate(() => { const b = [...document.querySelectorAll('.mp b')].find((e) => /fixed/i.test(e.textContent)); return b ? +window.__ratio(b).toFixed(1) : null; });
      log(f !== null && f >= 4.5, `/projects 'Fixed' badge readable @${w}`, f === null ? 'badge not found' : `${f}:1`);
    }
  } catch (e) { log(false, `${page} footer @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of [390, 768, 1024, 1440]) for (const page of ['/', '/about']) {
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
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + '/about', { waitUntil: 'load' }); await p.waitForTimeout(1000);
    const r = await p.evaluate(() => ({ nav: Math.round(document.querySelector('nav[data-metal]').getBoundingClientRect().bottom), card: Math.round(document.querySelector('#glance .gl-card').getBoundingClientRect().top) }));
    log(r.card >= r.nav + 8, `/about first card clear of the nav @${w}`, `nav ends ${r.nav}px, card starts ${r.card}px`);
  } catch (e) { log(false, `/about first card clear of the nav @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of [390, 768, 1024, 1280, 1440]) {
  const ctx = await ctxFor(w); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  try {
    await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
    await p.evaluate(() => scrollTo(0, 2500)); await p.waitForTimeout(500); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
    const js = errs.filter((e) => !/Failed to load resource|youtube|ERR_/i.test(e));
    log(!js.length, `Home loads without script errors @${w}`, js.length ? js.slice(0, 2).join(' ; ') : 'none');
  } catch (e) { log(false, `Home loads without script errors @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}


/* 6. The KL skyline never crosses the contact rows (email, LinkedIn, Read the CV) at any scroll position, home and /about, 5 widths.
      Pixel check: the rows area is captured with the skyline shown and hidden; any visible difference means the towers reach it. */
const diffPage = await (await browser.newContext()).newPage();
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
for (const w of [390, 768, 1024, 1280, 1440]) for (const page of ['/', '/about']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : (w < 900 ? 1024 : 800) }, isMobile: w < 500, hasTouch: w < 500 });
  const p = await ctx.newPage();
  try {
    await p.goto(base + page, { waitUntil: 'load' }); await p.waitForTimeout(800);
    const worst = [];
    for (const back of [600, 450, 300, 200, 100, 0]) {
      await p.evaluate((b) => scrollTo(0, document.documentElement.scrollHeight - innerHeight - b), back); await p.waitForTimeout(1500); // let the fade-in finish so only the skyline differs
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
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(800);
    const seen = [], bad = [];
    for (const f of [0.05, 0.3, 0.55, 0.8, 0.99]) {
      await p.evaluate((f) => { const t = document.querySelector('[data-ph-track]'); scrollTo(0, t.getBoundingClientRect().top + scrollY + f * (t.offsetHeight - innerHeight)); }, f);
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => {
        const on = [...document.querySelectorAll('.ph-it')].filter((x) => getComputedStyle(x).visibility === 'visible' && +getComputedStyle(x).opacity > 0.5);
        const it = on[0], b = it && it.querySelector('.ph-body').getBoundingClientRect(), s = document.querySelector('.ph-stage').getBoundingClientRect();
        const corner = it ? [...it.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim() && e.getClientRects().length && !e.closest('.ph-body')).some((e) => { const q = e.getBoundingClientRect(); return q.left > s.right - s.width * 0.25 && q.top > s.bottom - s.height * 0.2; }) : false;
        return { n: on.length, i: it ? +it.getAttribute('data-ph-i') : -1, fits: !!b && b.top >= s.top - 1 && b.bottom <= s.bottom + 1, corner, href: it && it.querySelector('.ph-play').getAttribute('href') };
      });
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
  const ctx = await browser.newContext({ viewport: { width: opts.touch ? 390 : 1280, height: 800 }, isMobile: !!opts.touch, hasTouch: !!opts.touch, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  const net = { clips: [], openings: [], youtube: 0, now: new Set(), most: 0, down: !!opts.blocked, hold: opts.slow || 0 }; // openings: the first second and a half of each clip
  await ctx.route('**/www.youtube-nocookie.com/**', (r) => { net.youtube++; return r.fulfill({ contentType: 'text/html', body: '' }); });
  await ctx.route('**/assets/film/**', async (r) => {
    const file = new URL(r.request().url()).pathname, opening = /-a\.\w+$/.test(file); (opening ? net.openings : net.clips).push(file);
    if (net.down) return r.abort();
    if (opening) { await new Promise((ok) => setTimeout(ok, opts.slowOpenings || 0)); return r.continue().catch(() => {}); }
    net.now.add(file); net.most = Math.max(net.most, net.now.size);
    if (net.hold) await new Promise((ok) => setTimeout(ok, net.hold));
    net.now.delete(file);
    return r.continue().catch(() => {});
  });
  if (opts.slowTop) await ctx.route('**/assets/workintro-*', async (r) => { await new Promise((ok) => setTimeout(ok, opts.slowTop)); net.early ??= net.openings.length; return r.continue().catch(() => {}); }); // early: openings asked for before the film at the top was here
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
const pointAt = async (p, id, settle = 150) => {
  const c = p.locator(`[data-lb-yt="${id}"]`);
  await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(settle);
  const b = await c.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
};
/* the films a visitor can see moving inside a card right now, and the ones running at all */
const playing = (p) => p.evaluate(async () => {
  const all = [...document.querySelectorAll('[data-lb-yt]')].flatMap((c) => [...c.querySelectorAll('video')].map((v) => [c, v])), t = all.map(([, v]) => v.currentTime);
  await new Promise((ok) => setTimeout(ok, 200));
  const run = all.filter(([c, v], i) => !v.paused && v.muted && v.currentTime !== t[i] && (v.currentSrc.startsWith('blob:') || v.currentSrc.includes(c.getAttribute('data-lb-clip'))));
  const id = ([c]) => c.getAttribute('data-lb-yt');
  return { running: [...new Set(run.map(id))], seen: [...new Set(run.filter(([, v]) => +getComputedStyle(v).opacity > 0.9).map(id))] };
});
for (const [path, count] of [['/land-of-hope', 7], ['/the-chill-gallery', 1]]) {
  const { ctx, p, net } = await filmPage(path);
  try {
    const ids = await filmCards(p), bad = [], ms = [];
    for (const id of ids) {
      await p.mouse.move(4, 400);
      await p.locator(`[data-lb-yt="${id}"]`).evaluate((e) => { e.scrollIntoView({ block: 'center', behavior: 'instant' }); // from the mouse reaching the card to the film moving in it
        e.addEventListener('pointerover', () => { const t0 = performance.now(), look = () => { [...e.querySelectorAll('video')].some((v) => !v.paused && v.currentTime > 0 && +getComputedStyle(v).opacity > 0.5) ? e.took = performance.now() - t0 : requestAnimationFrame(look); }; look(); }, { once: true }); });
      await p.waitForTimeout(900); // the time it takes to scroll to a card and reach for it
      await pointAt(p, id); await p.waitForTimeout(600);
      const r = await playing(p), took = await p.locator(`[data-lb-yt="${id}"]`).evaluate((e) => e.took); ms.push(took);
      if (r.seen.join() !== id || r.running.join() !== id) bad.push(`${id}: seen ${r.seen.join() || 'nothing'}, running ${r.running.join() || 'nothing'}`);
    }
    log(ids.length === count && !bad.length, `Every film card on ${path} plays under the mouse, one at a time`, bad.length ? bad.join('; ') : `${ids.length} cards`);
    log(ms.length === count && ms.every((t) => t < 500), `Films on ${path} start at once`, `${ms.map(Math.round).join(" ")} ms`);
    log(net.youtube === 0, `Pointing at films on ${path} asks YouTube for nothing`, `${net.youtube} requests`);
  } catch (e) { log(false, `Film cards on ${path} play under the mouse`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [path, count] of [['/land-of-hope', 7], ['/the-chill-gallery', 1]]) { // straight after the page opens, before any whole clip can be here: the opening plays at once, then the whole clip takes over without going back
  const { ctx, p, net } = await filmPage(path, { slow: 900 });
  try {
    const ids = await filmCards(p), ms = [], bad = []; let step = 0;
    for (const id of ids) {
      const c = p.locator(`[data-lb-yt="${id}"]`); await p.mouse.move(4, 400);
      await c.evaluate((e) => { e.scrollIntoView({ block: 'center', behavior: 'instant' }); e.at = [];
        e.addEventListener('pointerover', () => { const t0 = performance.now(), look = () => { const top = [...e.querySelectorAll('video')].filter((v) => v.currentTime > 0 && +getComputedStyle(v).opacity > 0.5).pop(); // the later one lies on top
          if (top && !top.paused) { e.took ??= performance.now() - t0; } if (top) e.at.push([top.currentTime, top.className, performance.now() - t0]); if (performance.now() - t0 < 2600) requestAnimationFrame(look); }; look(); }, { once: true }); });
      await pointAt(p, id, 250); await p.waitForTimeout(2700);
      const { took, back, held, end, whole } = await c.evaluate((e) => ({ took: e.took, back: Math.max(0, ...e.at.map(([t], i) => i ? e.at[i - 1][0] - t : 0)), held: Math.max(0, ...e.at.map(([t, , n], i) => i && t !== e.at[i - 1][0] ? 0 : n - (e.at.slice(0, i).reverse().find(([u]) => u !== t) || [0, 0, n])[2])), end: e.at.at(-1)[0], whole: /hp-w/.test(e.at.at(-1)[1]) }));
      step = Math.max(step, back); ms.push(Math.round(took)); if (!(took < 300) || back > 0.07 || held > 250 || !whole || end < 2) bad.push(`${id}: started ${Math.round(took)} ms, went back ${back.toFixed(2)} s, stood still ${Math.round(held)} ms, at ${end.toFixed(1)} s in ${whole ? 'the whole clip' : 'the opening'}`);
    }
    log(ms.length === count && !bad.length, `Pointing at films on ${path} before they are here plays them at once, without a jump`, bad.join('; ') || `${ms.join(' ')} ms, step at the change at most ${Math.round(step * 1000)} ms`);
  } catch (e) { log(false, `Pointing at films on ${path} before they are here plays them at once, without a jump`, e.message.split('\n')[0]); }
  await ctx.close();
}
{
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await p.waitForTimeout(900);
    const on = await playing(p);
    await p.mouse.move(4, 400); await p.waitForTimeout(700);
    const off = await playing(p), cover = await p.locator(`[data-lb-yt="${id}"]`).evaluate((c) => Math.max(...[...c.querySelectorAll('video')].map((v) => +getComputedStyle(v).opacity)));
    log(on.seen.length === 1 && !off.running.length && cover === 0, 'Moving off a film card stops it and brings the still back', `while over: ${on.seen.length} playing, after: ${off.running.length}, film cover ${cover}`);
    await pointAt(p, id); await p.waitForTimeout(600);
    const again = await playing(p), n = await p.locator(`[data-lb-yt="${id}"] video`).count();
    log(again.seen.join() === id && n === 2, 'Pointing at the same card again plays it again', `${again.seen.join() || 'nothing'}, ${n} films in the card (opening and whole)`);
    await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(700);
    const r = await playing(p), big = await isOpen(p, '[data-lightbox]');
    const src = await p.evaluate(() => document.querySelector('[data-lb-frame]').getAttribute('src') || '');
    log(on.seen.length === 1 && big && src.includes(id) && !/mute=1/.test(src) && !r.running.length, 'Clicking a playing card opens the big player with sound and quiets the card', `big player ${big ? 'open' : 'closed'}, ${r.running.length} cards still running`);
  } catch (e) { log(false, 'Film card: off, again, click', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // things that are not the mouse leaving the card
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [a, b] = await filmCards(p);
    await pointAt(p, a); await p.waitForTimeout(600);
    const tab = (hidden) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
    await tab(true); await p.waitForTimeout(200); const away = await playing(p);
    await tab(false); await p.waitForTimeout(400); const back = await playing(p);
    log(!away.running.length && back.seen.join() === a, 'A film holds while the visitor is in another tab and goes on when they are back', `away: ${away.running.length} running, back: ${back.seen.join() || 'nothing'}`);
    await p.locator(`[data-lb-yt="${b}"]`).evaluate((e) => ['pointerover', 'pointerout'].forEach((t) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'touch', relatedTarget: document.body })))); await p.waitForTimeout(400);
    const r = await playing(p);
    log(r.seen.join() === a, 'A finger on another card leaves the film under the mouse playing', r.seen.join() || 'nothing');
  } catch (e) { log(false, 'Film card: another tab, a finger elsewhere', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // a slow line: the film starts when it arrives, unless the mouse has left by then
  const { ctx, p } = await filmPage('/land-of-hope', { slow: 2500, slowOpenings: 2500 });
  try {
    const [a, b] = await filmCards(p);
    await pointAt(p, a, 0); await p.waitForTimeout(400);
    const ring = await p.locator(`[data-lb-yt="${a}"]>span`).evaluate((s) => +getComputedStyle(s, '::after').opacity > 0.5);
    await pointAt(p, b, 0); await p.waitForTimeout(4500);
    const r = await playing(p);
    log(ring && r.seen.join() === b && r.running.join() === b, 'On a slow line the card shows it is loading, and only the film still pointed at plays', `ring ${ring ? 'shown' : 'missing'}, running ${r.running.join() || 'nothing'}`);
  } catch (e) { log(false, 'Film card on a slow line', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // pointed at while the card's own opening is still on its way: that one is let through, and plays the moment it is here
  const { ctx, p } = await filmPage('/land-of-hope', { slow: 2000, slowOpenings: 1300 });
  try {
    const id = (await filmCards(p))[4]; await pointAt(p, id, 0); await p.waitForTimeout(1300);
    const early = await playing(p); await p.waitForTimeout(1800); const r = await playing(p);
    const at = await p.locator(`[data-lb-yt="${id}"]`).evaluate((c) => Math.max(...[...c.querySelectorAll('video')].map((v) => v.currentTime)));
    log(early.seen.join() === id && r.seen.join() === id && at > 1.5, 'An opening on its way is not thrown away when its card is pointed at', `after 1.3 s: ${early.seen.join() || 'nothing'}, later at ${at.toFixed(1)} s`);
  } catch (e) { log(false, 'An opening on its way is not thrown away when its card is pointed at', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // a slow line: the whole clip needs longer to find the opening's place than the opening needs to move on. And a visitor who changes tabs while the opening holds its last picture does not see it again from the start
  const { ctx, p, net } = await filmPage('/land-of-hope', { slow: 300 });
  const tab = (hidden) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
  const watch = (id) => p.locator(`[data-lb-yt="${id}"]`).evaluate((e) => { e.at = []; const look = () => { const top = [...e.querySelectorAll('video')].filter((v) => v.currentTime > 0 && +getComputedStyle(v).opacity > 0.5).pop(); if (top) e.at.push([top.currentTime, top.className]); requestAnimationFrame(look); }; look(); });
  const back = (id) => p.locator(`[data-lb-yt="${id}"]`).evaluate((e) => [Math.max(0, ...e.at.map(([t], i) => i ? e.at[i - 1][0] - t : 0)), e.at.at(-1)?.[1] || 'nothing', e.at.at(-1)?.[0] || 0]);
  try {
    const ids = await filmCards(p);
    await p.evaluate(() => { const real = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'currentTime'), busy = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'seeking');
      Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', { ...real, set(t) { this.until = performance.now() + 500; real.set.call(this, t); } });
      Object.defineProperty(HTMLMediaElement.prototype, 'seeking', { ...busy, get() { return busy.get.call(this) || performance.now() < this.until; } }); });
    await pointAt(p, ids[4], 250); await watch(ids[4]); await p.waitForTimeout(3200); const [b, on, at] = await back(ids[4]);
    log(b < 0.07 && /hp-w/.test(on) && at > 1.6, 'The whole clip takes over without going back on a slow line', `went back ${b.toFixed(2)} s, then ${on} at ${at.toFixed(1)} s`);
    net.hold = 4000; await pointAt(p, ids[0], 250); await watch(ids[0]); await p.waitForTimeout(2300); await tab(true); await p.waitForTimeout(200); await tab(false); await p.waitForTimeout(3600);
    const [b2, on2, at2] = await back(ids[0]);
    log(b2 < 0.07 && /hp-w/.test(on2) && at2 > 1.6, 'Changing tabs while an opening waits for the rest does not start it again', `went back ${b2.toFixed(2)} s, then ${on2} at ${at2.toFixed(1)} s`);
  } catch (e) { log(false, 'The whole clip takes over on a slow line', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, line] of [['On a slow line', 500], ['With nothing to tell how quick the line is', 0]]) { // the openings too must not take the line from the top of the page
  const { ctx, p, net } = await filmPage('/land-of-hope', { line });
  try {
    const ids = await filmCards(p); await p.waitForTimeout(1200); const top = net.openings.length + net.clips.length;
    await p.locator(`[data-lb-yt="${ids[5]}"]`).evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(2500);
    const near = new Set(net.openings).size;
    log(top === 0 && near > 0 && near < ids.length && net.clips.length > 0, `${name} openings come with their cards, not at the top of the page`, `${top} at the top, then ${near} openings and ${new Set(net.clips).size} clips near the card`);
  } catch (e) { log(false, `${name} openings come with their cards`, e.message.split('\n')[0]); }
  await ctx.close();
}
{ // so does a line that is quick, but not that quick (16 Mbps)
  const { ctx, p, net } = await filmPage('/land-of-hope', { line: 2000, slowTop: 1200 });
  try {
    const ids = await filmCards(p); await p.waitForTimeout(1500);
    log(net.early === 0 && new Set(net.openings).size === ids.length, 'At 16 Mbps the openings come right after the film at the top', `${net.early} before it, ${new Set(net.openings).size} of ${ids.length} after`);
  } catch (e) { log(false, 'At 16 Mbps the openings come right after the film at the top', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // no connection the first time, back the second
  const { ctx, p, net } = await filmPage('/land-of-hope', { blocked: true });
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await p.waitForTimeout(700);
    const down = await playing(p);
    net.down = false; await p.mouse.move(4, 400); await p.waitForTimeout(300);
    await pointAt(p, id); await p.waitForTimeout(1300);
    const back = await playing(p);
    log(!down.running.length && back.seen.join() === id, 'A film that failed to load plays the next time it is pointed at', back.seen.join() || 'nothing');
  } catch (e) { log(false, 'A film that failed to load plays the next time', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // a clip that is here stays here: pointing at its card needs no line at all, and it is that card's own film
  const { ctx, p, net } = await filmPage('/land-of-hope');
  try {
    const ids = await filmCards(p), bad = [];
    for (const id of ids) { await p.locator(`[data-lb-yt="${id}"]`).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(700); }
    const size = await p.evaluate(async () => Object.fromEntries(await Promise.all([...document.querySelectorAll('[data-lb-clip]')].map(async (c) => [c.getAttribute('data-lb-yt'), await Promise.all(['.webm', '.mp4'].map(async (x) => (await (await fetch(c.getAttribute('data-lb-clip') + x)).blob()).size))]))));
    net.down = true; const before = net.clips.length;
    for (const id of ids) {
      await p.mouse.move(4, 400); await pointAt(p, id); await p.waitForTimeout(500);
      const r = await playing(p), n = await p.locator(`[data-lb-yt="${id}"] video.hp-w`).evaluate(async (v) => v.currentSrc.startsWith('blob:') ? (await (await fetch(v.currentSrc)).blob()).size : 0).catch(() => 0);
      if (r.seen.join() !== id || !size[id].includes(n)) bad.push(id);
    }
    log(!bad.length && net.clips.length === before, 'A clip that has arrived plays with the line cut', bad.length ? 'did not play: ' + bad.join(' ') : `${ids.length} cards, ${net.clips.length - before} requests when pointed at`);
  } catch (e) { log(false, 'A clip that has arrived plays with the line cut', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // the film under the mouse has the line to itself; the rest are fetched once it is running
  const { ctx, p, net } = await filmPage('/land-of-hope', { slow: 1200 });
  try {
    const live = new Set(), clip = (r) => (r.url().match(/assets\/film\/([a-z0-9-]+)-[0-9a-f]{10}\./) || [])[1];
    p.on('request', (r) => clip(r) && live.add(r)); for (const x of ['requestfinished', 'requestfailed']) p.on(x, (r) => live.delete(r));
    const id = (await filmCards(p))[2], c = p.locator(`[data-lb-yt="${id}"]`), own = await c.evaluate((e) => e.getAttribute('data-lb-clip').match(/film\/(.+)-/)[1]);
    await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(600);
    const first = [...live].map(clip).join(); await pointAt(p, id, 0); await p.waitForTimeout(500);
    const now = [...live].map(clip).join(); await p.waitForTimeout(1500);
    const r = await playing(p); await p.waitForTimeout(6000); const all = new Set(net.clips).size;
    log(first && first !== own && now === own && r.seen.join() === id && all >= 4, 'The film under the mouse has the line to itself', `before: ${first || 'none'}, pointed at: ${now || 'none'}, ${r.seen.length} playing, ${all} fetched in the end`);
  } catch (e) { log(false, 'The film under the mouse has the line to itself', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // clips must not take the line from what is on screen: none at the top of the page, none for cards scrolled past, then one by one
  const { ctx, p, net } = await filmPage('/land-of-hope', { slow: 400 });
  try {
    await p.waitForTimeout(700); const top = net.clips.length;
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((ok) => setTimeout(ok, 30)); } });
    const past = new Set(net.clips).size;
    const ids = await filmCards(p);
    await p.locator(`[data-lb-yt="${ids[0]}"]`).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(3500);
    log(top === 0 && past <= 1 && net.most === 1 && new Set(net.clips).size >= 4, 'Clips are fetched near their cards only, one at a time', `${top} at the top, ${past} after a quick scroll past, at most ${net.most} at once, ${new Set(net.clips).size} in the end`);
  } catch (e) { log(false, 'Clips are fetched near their cards only, one at a time', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, path, opts] of [['Home', '/', {}], ['A phone', '/land-of-hope', { touch: true }], ['A visitor who asked for less motion', '/land-of-hope', { reduced: true }]]) { // nobody pays for films they will not see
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
  const { ctx, p } = await filmPage('/land-of-hope', { ...opts, blocked: true });
  try {
    const ids = await filmCards(p), bad = [];
    for (const id of opts.reduced ? ids.slice(0, 1) : opts.touch ? ids.slice(0, 1) : ids) {
      if (opts.touch) { const c = p.locator(`[data-lb-yt="${id}"]`); await c.scrollIntoViewIfNeeded(); await press(p, 390, c); } else await pointAt(p, id);
      await p.waitForTimeout(900);
      const r = await lit(p); if (r.join() !== (glows ? id : '')) bad.push(`${id}: ${r.join() || 'none'} lit`);
    }
    if (!opts.touch) { await p.mouse.move(4, 400); await p.waitForTimeout(900); const r = await lit(p); if (r.length) bad.push(`after leaving: ${r.join()} lit`); }
    log(!bad.length, name, bad.join('; ') || 'as expected');
  } catch (e) { log(false, name, e.message.split('\n')[0]); }
  await ctx.close();
}
/* a spotlight: the card stays lit, the rest of what is on screen goes dark, and all of it comes back; the menu stays in front */
for (const [path, which] of [['/land-of-hope', [0, 3, 6]], ['/the-chill-gallery', [0]]]) {
  const { ctx, p } = await filmPage(path, { blocked: true, still: true }), name = `The page goes dark round the film being pointed at on ${path}`;
  try {
    const ids = await filmCards(p), bad = [], seen = [];
    const light = async (box) => p.evaluate(async ([png, b]) => { // mean light of the card's words, and of everything further than 150 px from the card
      const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode();
      const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); const d = c.getImageData(0, 0, i.width, i.height).data;
      let words = 0, w = 0, rest = 0, n = 0;
      for (let y = 0; y < i.height; y += 2) for (let x = 0; x < i.width; x += 2) {
        const k = 4 * (y * i.width + x), l = (d[k] + d[k + 1] + d[k + 2]) / 3;
        if (x > b.x + 20 && x < b.x + b.width - 20 && y > b.y + b.width * .6 && y < b.y + b.height - 10) { words += l; w++; }
        else if (y > 4 && (x < b.x - 150 || x > b.x + b.width + 150 || y < b.y - 150 || y > b.y + b.height + 150)) { rest += Math.max(0, l - 12); n++; }
      }
      return [words / w, rest / n];
    }, [(await p.screenshot()).toString('base64'), box]);
    for (const id of which.map((k) => ids[k])) {
      const card = p.locator(`[data-lb-yt="${id}"]`), box = () => card.evaluate((c) => { const { x, y, width, height } = c.parentNode.getBoundingClientRect(); return { x, y, width, height }; });
      await p.mouse.move(4, 400); await card.evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(2000); // the page's own fade-in comes first
      const off = await light(await box()); await pointAt(p, id); await p.waitForTimeout(900);
      const on = await light(await box()); await p.mouse.move(4, 400); await p.waitForTimeout(1300); const back = await light(await box()), left = await p.evaluate(() => document.querySelectorAll('.hp-lit, .hp-top, .hp-was').length);
      seen.push(`${off[1].toFixed(1)} to ${on[1].toFixed(1)}`);
      if (on[1] > off[1] * .3 || on[0] < off[0] * .95 || back[1] < off[1] * .7 || left) bad.push(`${id}: words ${off[0].toFixed(1)} to ${on[0].toFixed(1)}, rest ${off[1].toFixed(1)} to ${on[1].toFixed(1)}, afterwards ${back[1].toFixed(1)}, ${left} left in front`);
    }
    log(!bad.length, name, bad.join('; ') || `light elsewhere ${seen.join(', ')}`);
    if (path === '/land-of-hope') { // a lit card slides under the menu, never over it
      const card = p.locator(`[data-lb-yt="${ids[2]}"]`);
      await card.evaluate((c) => scrollTo({ top: scrollY + c.getBoundingClientRect().top + 120, behavior: 'instant' })); await p.waitForTimeout(300);
      await card.evaluate(() => scrollBy({ top: -110, behavior: 'instant' })); await p.waitForTimeout(900);
      const q = await card.boundingBox(); await p.mouse.move(q.x + 60, q.y + 200, { steps: 4 }); await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const n = document.querySelector('nav[data-metal]').getBoundingClientRect(), x = n.left + 40, y = n.top + n.height / 2, c = document.querySelector('.hp-lit').getBoundingClientRect(); return { over: x > c.left && x < c.right && y > c.top && y < c.bottom, menu: !!document.elementFromPoint(x, y).closest('nav[data-metal]') }; });
      log(r.over && r.menu, 'The menu stays in front of a lit card', JSON.stringify(r));
    }
  } catch (e) { log(false, name, e.message.split('\n')[0]); }
  await ctx.close();
}
{ // from one card down to the next, across the words in between: the page does not flash
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true, still: true });
  try {
    const ids = await filmCards(p), middle = async (id) => { const b = await p.locator(`[data-lb-yt="${id}"]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
    await p.locator(`[data-lb-yt="${ids[0]}"]`).evaluate((c) => scrollTo({ top: scrollY + c.getBoundingClientRect().top - 60, behavior: 'instant' })); await p.waitForTimeout(1500);
    const [x, y] = await middle(ids[0]), [x2, y2] = await middle(ids[2]); await p.mouse.move(x, y); await p.waitForTimeout(700);
    await p.evaluate(() => { window.__dark = []; (function look() { let light = 1; document.querySelectorAll('[data-lb-yt]').forEach((c) => { light *= 1 - .8 * getComputedStyle(c.parentNode, '::after').opacity; }); window.__dark.push(1 - light); requestAnimationFrame(look); })(); });
    for (let i = 1; i <= 12; i++) await p.mouse.move(x + (x2 - x) * i / 12, y + (y2 - y) * i / 12);
    await p.waitForTimeout(800); const r = await p.evaluate(() => [Math.min(...window.__dark), window.__dark.length]);
    log(r[0] > .6 && r[1] > 20, 'The page stays dark from one film card to the next', `at the lightest ${Math.round(r[0] * 100)}% dark`);
  } catch (e) { log(false, 'The page stays dark from one film card to the next', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // cards sliding past under a mouse that rests: no light show, it comes on where the visitor stops
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true, still: true });
  try {
    const ids = await filmCards(p), c = p.locator(`[data-lb-yt="${ids[0]}"]`); await p.mouse.move(400, 500);
    await c.evaluate((e) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - 760, behavior: 'instant' })); await p.waitForTimeout(700);
    const past = await p.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(), over = () => document.elementFromPoint(400, 500).closest('[data-lb-yt]');
      (function step() { if (document.querySelector('.hp-lit')) n++; const t = performance.now() - t0; if ((t > 1300 && over()) || t > 5000) return ok(n); scrollBy({ top: 14, behavior: 'instant' }); requestAnimationFrame(step); })(); }));
    await p.waitForTimeout(700); const r = await lit(p);
    log(past === 0 && r.length === 1, 'Films sliding past under a resting mouse do not switch the light on and off', `${past} pictures lit on the way, ${r.join() || 'none'} lit where it stops`);
  } catch (e) { log(false, 'Films sliding past under a resting mouse', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // the menu goes dark and comes back together with the page; on paper nothing is dark
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true, still: true });
  try {
    const ids = await filmCards(p); await p.mouse.move(4, 400);
    await p.locator(`[data-lb-yt="${ids[2]}"]`).evaluate((c) => c.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(1200);
    const watch = () => p.evaluate(() => { const all = window.__both = [], t0 = performance.now(), box = [...document.querySelectorAll('[data-lb-yt]')].filter((c) => c.getClientRects().length)[2].parentNode; (function look() { const f = getComputedStyle(document.querySelector('nav[data-metal]')).filter; all.push([(1 - (f === 'none' ? 1 : +f.match(/[\d.]+/)[0])) / .6, +getComputedStyle(box, '::after').opacity]); if (performance.now() - t0 < 1000) requestAnimationFrame(look); })(); });
    const apart = () => p.evaluate(() => Math.max(...window.__both.map(([a, b]) => Math.abs(a - b))));
    await watch(); await pointAt(p, ids[2], 0); await p.waitForTimeout(1100); const on = await apart(); await p.emulateMedia({ media: 'print' });
    const paper = await p.evaluate(() => ['::before', '::after'].map((x) => getComputedStyle(document.querySelector('.hp-lit'), x).display).join()); await p.emulateMedia({ media: 'screen' });
    await watch(); await p.mouse.move(4, 400); await p.waitForTimeout(1100); const off = await apart();
    log(on < .25 && off < .25, 'The menu goes dark and comes back with the page', `apart by at most ${Math.round(on * 100)}% going dark, ${Math.round(off * 100)}% coming back`);
    log(paper === 'none,none', 'A page printed with the mouse on a film is not dark', paper);
  } catch (e) { log(false, 'The menu goes dark with the page', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // the page's 3D title takes a moment to set up: not while the visitor is already down at the films
  const { ctx, p } = await filmPage('/land-of-hope', { blocked: true });
  try {
    const ids = await filmCards(p), up = () => p.evaluate(() => !!document.querySelector('landofhope-3d canvas'));
    await pointAt(p, ids[6]); await p.waitForTimeout(3500); const away = await up();
    await p.evaluate(() => { document.querySelector('landofhope-3d').scrollIntoView({ block: 'center', behavior: 'instant' }); });
    const there = await p.waitForFunction(() => !!document.querySelector('landofhope-3d canvas'), null, { timeout: 8000 }).then(() => true, () => false);
    log(!away && there, 'The 3D title is set up where it is seen, not while a film is starting', `down at the films: ${away ? 'set up' : 'not yet'}, back at the title: ${there ? 'set up' : 'missing'}`);
  } catch (e) { log(false, 'The 3D title is set up where it is seen, not while a film is starting', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, opts] of [['A finger tap', { touch: true }], ['A visitor who asked for less motion', { reduced: true }], ['A film that cannot be fetched', { blocked: true }]]) {
  const { ctx, p } = await filmPage('/land-of-hope', opts);
  try {
    const [id] = await filmCards(p);
    if (opts.touch) { const c = p.locator(`[data-lb-yt="${id}"]`); await c.scrollIntoViewIfNeeded(); await press(p, 390, c); } else await pointAt(p, id);
    await p.waitForTimeout(1000);
    const r = await p.evaluate((id) => {
      const c = document.querySelector(`[data-lb-yt="${id}"]`), v = c.querySelector('video'), i = c.querySelector('img').getBoundingClientRect();
      return { films: document.querySelectorAll('[data-lb-yt] video').length, covered: !!v && +getComputedStyle(v).opacity > 0, still: i.width > 100 && i.height > 50 };
    }, id);
    log(r.still && !r.covered && (opts.blocked || !r.films), `${name} keeps the still`, `${r.films} films in cards, still ${r.covered ? 'covered' : 'visible'}`);
  } catch (e) { log(false, `${name} keeps the still`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 9. The cast stands in a turning circle (Chun Hee, 2026-12-23): twelve characters, a click plays that character's voice
      and opens its introduction, Escape goes back. Without WebGL the twelve cards are still there and still play. */
async function castPage(w, { path = '/land-of-hope', noGl, reduced, long, init } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => { window.__played = []; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.tagName === 'AUDIO') window.__played.push(this); return o.call(this); }; });
  if (noGl) await ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; });
  if (long) await ctx.route(/cast-circle\.js/, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/l: "Hot bowl[^"]*"/, () => `l: "${'Hot bowl coming through and it keeps on coming. '.repeat(24).trim()}"`).replace("n: 'Fot'", "n: 'Bartholomewington'") }); });
  if (init) await init(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(500);
  await p.evaluate(() => { const e = document.querySelector('[data-cast]'); scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }); });
  return { ctx, p, errs };
}
const castReady = (p) => p.waitForSelector('.cc.is-ready', { timeout: 30000 });
const castState = (p) => p.evaluate(() => {
  const c = document.querySelector('.cc'), k = c.getBoundingClientRect(), r = document.querySelector('.cc-row').getBoundingClientRect(), n = document.querySelector('.cc-role').getBoundingClientRect(), l = document.querySelector('.cc-line'), a = window.__played[window.__played.length - 1];
  return { open: c.classList.contains('is-in'), name: document.querySelector('.cc-name').textContent, inside: n.top >= k.top && r.bottom <= k.bottom, clear: l.getBoundingClientRect().bottom <= r.top, scrolls: l.scrollHeight > l.clientHeight + 4, more: l.classList.contains('more'),
    wide: document.documentElement.scrollWidth - innerWidth, voice: a ? a.getAttribute('src').replace(/.*voice-|\.mp3/g, '') : '', on: !!a && !a.paused };
});
for (const w of WIDTHS) {
  const { ctx, p, errs } = await castPage(w);
  try {
    await castReady(p);
    const names = await p.$$eval('.cc-hit', (b) => b.map((e) => e.textContent));
    await p.waitForFunction(() => +document.querySelectorAll('.cc-hit span')[0].style.opacity > .8 || [...document.querySelectorAll('.cc-hit span')].some((s) => +s.style.opacity > .8), null, { timeout: 20000 });
    /* the one nearest the visitor, clicked where it stands */
    const at = await p.evaluate(() => { const b = [...document.querySelectorAll('.cc-hit')].sort((a, c) => c.style.zIndex - a.style.zIndex)[0], r = b.getBoundingClientRect(); return { n: b.textContent, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    if (w < 500) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y);
    await p.waitForTimeout(900);
    const a = await castState(p);
    await p.click('.cc-step[data-by="1"]'); await p.waitForTimeout(700);
    const b = await castState(p);
    await p.keyboard.press('Escape'); await p.waitForTimeout(700);
    const c = await castState(p);
    log(new Set(names).size === 12, `Cast circle: twelve characters @${w}`, names.join(', '));
    log(a.open && a.name === at.n && a.on && a.voice && a.inside && a.wide <= 0, `Clicking a character plays its voice and opens its introduction @${w}`, `${at.n} → ${a.name}, voice-${a.voice} ${a.on ? 'playing' : 'silent'}`);
    log(b.open && b.name !== a.name && b.on && b.voice !== a.voice, `Next goes to the next character @${w}`, `${b.name}, voice-${b.voice}`);
    log(!c.open && !c.on && !errs.length, `Escape goes back to the circle and stops the voice @${w}`, errs[0] || '');
  } catch (e) { log(false, `Cast circle @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of WIDTHS) {
  const { ctx, p } = await castPage(w, { long: true });
  try {
    await castReady(p); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForTimeout(900);
    const r = await castState(p);
    log(r.open && r.inside && r.clear && r.scrolls && r.more && r.wide <= 0, `A very long name and line stay inside the introduction @${w}`, `${r.name}: line ${r.scrolls ? 'scrolls' : 'does not scroll'}, ${r.inside ? 'buttons on screen' : 'cut off'}`);
  } catch (e) { log(false, `A very long name and line @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
{ // keyboard only, with less motion
  const { ctx, p } = await castPage(1280, { reduced: true });
  try {
    await castReady(p); await p.focus('.cc-hit:nth-child(6)'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
    const a = await castState(p); const f = await p.evaluate(() => document.activeElement.className);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    await p.waitForTimeout(1500); const back = await p.evaluate(() => (document.activeElement.className === "cc-hit" ? document.activeElement.textContent : "the page"));
    log(a.open && a.on && f === 'cc-play' && back === a.name, 'The circle works from the keyboard', `${a.name}, focus on ${f}, back on ${back}`);
  } catch (e) { log(false, 'The circle works from the keyboard', e.message.split('\n')[0]); }
  await ctx.close();
}
/* found by trying to break it before it went live (2026-12-23) */
const castFront = async (p) => { await p.waitForFunction(() => [...document.querySelectorAll('.cc-hit span')].some((s) => +s.style.opacity > .8), null, { timeout: 20000 });
  return p.evaluate(() => { const b = [...document.querySelectorAll('.cc-hit')].filter((e) => e.style.visibility === 'visible').sort((a, c) => c.style.zIndex - a.style.zIndex)[0], r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }); };
for (const w of WIDTHS) {
  const { ctx, p } = await castPage(w);
  try {
    await castReady(p); const at = await castFront(p);
    if (w < 500) { await p.touchscreen.tap(at.x, at.y); await p.touchscreen.tap(at.x, at.y); } else await p.mouse.dblclick(at.x, at.y, { delay: 40 });
    await p.waitForTimeout(900); const a = await castState(p);
    log(a.open && a.on, `A double click opens the introduction and leaves it open @${w}`, `${a.name}, ${a.on ? 'talking' : 'silent'}`);
    if (w < 500) {
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(1500);
      const b = await castState(p), top = await p.evaluate(() => Math.round(document.querySelector('.cc').getBoundingClientRect().top));
      log(b.open && b.inside && b.name === a.name && Math.abs(top) < 3, 'Turning the phone keeps the introduction open and on screen', `${b.name}, section at ${top}px`);
      await p.setViewportSize({ width: 320, height: 568 }); await p.waitForTimeout(1200);
      const c = await castState(p), z = await p.$$eval('.cc-play,.cc-step', (e) => e.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.bottom <= innerHeight]; }));
      log(c.wide <= 0 && z.every((r) => r[0] >= 44 && r[1] >= 44 && r[2]) && z[0][0] === z[0][1], 'On the smallest phone the buttons keep their shape and stay on screen', z.map((r) => r[0] + 'x' + r[1]).join(' '));
    }
  } catch (e) { log(false, `Double click on a character @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
{ // a voice that fails to load once, then less motion asked for while the page is open
  const { ctx, p } = await castPage(1280, { init: async (c) => { let n = 0; await c.route(/voice-fot.*\.mp3/, (r) => (n++ ? r.continue() : r.abort())); } });
  try {
    await castReady(p); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForFunction(() => window.__played.length && window.__played.at(-1).error, null, { timeout: 8000 });
    await p.$eval('.cc-play', (e) => e.click()); const ok = await p.waitForFunction(() => window.__played.at(-1).currentTime > 0, null, { timeout: 8000 }).then(() => true, () => false);
    log(ok, 'A voice that failed to load plays when play is pressed again');
    await p.keyboard.press('Escape'); await p.emulateMedia({ reducedMotion: 'reduce' }); await p.waitForTimeout(1500);
    const pos = () => p.$eval('.cc-hit:nth-child(1)', (e) => e.style.transform), a = await pos(); await p.waitForTimeout(1200);
    log(a === await pos(), 'The circle stands still as soon as less motion is asked for');
  } catch (e) { log(false, 'A voice that failed to load', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // models that never arrive
  const { ctx, p } = await castPage(390, { init: (c) => c.route(/\.glb/, () => {}) });
  try {
    await p.waitForTimeout(4000);
    const h = await p.$eval('[data-cast-head] h2', (e) => { const r = e.getBoundingClientRect(), b = document.querySelector('[data-cast]').getBoundingClientRect(); return { x: r.x, r: r.right, y: r.y - b.y, h: r.height, o: +getComputedStyle(e).opacity }; });
    log(h.h > 40 && h.o > .9 && h.x >= 0 && h.r <= 390 && h.y > 0 && h.y < 500, 'The title is there while the characters are still on their way', `${Math.round(h.h)}px tall, ${Math.round(h.y)}px down`);
    await p.waitForFunction(() => !document.querySelector('.cc') && [...document.querySelectorAll('[data-voice-card]')].filter((e) => e.getClientRects().length).length === 12, null, { timeout: 20000 });
    log(true, 'Characters that never arrive give way to the twelve cards');
  } catch (e) { log(false, 'Characters that never arrive', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // what else is on the page: scrolling, the menu, the shared 3D file, the weight on a phone
  const { ctx, p } = await castPage(1280, { reduced: true });
  try {
    await castReady(p); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForFunction(() => { const l = document.querySelector('.cc-line'); return l && l.getClientRects().length && +getComputedStyle(l.closest('.cc-in') || l).opacity > .5; }, null, { timeout: 8000 });
    const at = await p.$eval('.cc-line', (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await p.mouse.move(...at); const y0 = await p.evaluate(() => scrollY); await p.mouse.wheel(0, -160); await p.waitForFunction((y) => scrollY < y - 40, y0, { timeout: 6000 }).catch(() => {});
    const y1 = await p.evaluate(() => scrollY); log(y1 < y0 - 40, 'The page scrolls with the mouse over the spoken line', `${Math.round(y0 - y1)}px`);
    await p.waitForFunction(() => { const y = scrollY, w = window; if (w.__y !== y) { w.__y = y; w.__t = performance.now(); } return performance.now() - w.__t > 500; }, null, { timeout: 8000 });   // the menu closes while the page moves
    await p.locator('nav[data-metal] a[aria-haspopup]:visible').first().click(); await p.waitForSelector('.pmenu.on', { timeout: 10000 });
    const open = () => p.evaluate(() => [!!document.querySelector('.pmenu.on'), !!document.querySelector('.cc.is-in')].join());
    const a = await open(); await p.keyboard.press('Escape'); await p.waitForTimeout(400); const b = await open(); await p.keyboard.press('Escape'); await p.waitForTimeout(400); const c = await open();
    log(a === 'true,true' && b === 'false,true' && c === 'false,false', 'Escape closes the menu first and the introduction second', `${a} / ${b} / ${c}`);
  } catch (e) { log(false, 'Scrolling and Escape around the introduction', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // the shared 3D file fails for the first part of the page that asks for it
  let n = 0; const { ctx, p } = await castPage(1280, { init: (c) => c.route(/\/three-.*\.js/, (r) => (n++ ? r.continue() : r.abort())) });
  try { await castReady(p); log(n > 1, 'The circle still comes up when the shared 3D file failed once', `asked for ${n} times`); }
  catch (e) { log(false, 'The circle still comes up when the shared 3D file failed once', `asked for ${n} times, ${e.message.split('\n')[0]}`); }
  await ctx.close();
}
{ // a phone fetches the finer model only for someone who was chosen
  const got = []; const { ctx, p } = await castPage(390, { init: async (c) => { c.on('request', (r) => /assets\/cast\/.*\.glb/.test(r.url()) && got.push(r.url().split('/').pop())); } });
  try {
    await castReady(p); await p.waitForTimeout(2500); const before = got.length; await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForTimeout(1500);
    log(before === 1 && got.length === 2, 'A phone fetches the finer model only after a tap', `${before} then ${got.length}`);
  } catch (e) { log(false, 'A phone fetches the finer model only after a tap', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const w of WIDTHS) { // everyone is shown in front of their own place, phones get the small picture, and it leaves with them
  const got = new Set(); const { ctx, p, errs } = await castPage(w, { init: (c) => c.on('request', (r) => /\/env-/.test(r.url()) && got.add(r.url().split('/').pop())) });
  const up = () => p.waitForFunction(() => { const i = document.querySelectorAll('.cc-env img.on'); return i.length === 1 && i[0].complete && i[0].naturalWidth > 0 && +getComputedStyle(i[0]).opacity > .9 && i[0]; }, null, { timeout: 12000 }).then((h) => h.evaluate((e) => e.getAttribute('src').split('/').pop()));
  try {
    await castReady(p); await p.waitForTimeout(1500); const before = got.size, seen = [];
    await p.$eval('.cc-hit:nth-child(1)', (e) => e.click());
    for (let i = 0; i < 12; i++) {
      seen.push([await p.$eval('.cc-name', (e) => e.textContent.toLowerCase().split(' ').pop()), await up()]);
      if (i < 11) { await p.$eval('.cc-step[data-by="1"]', (e) => e.click()); await p.waitForFunction((o) => { const i = document.querySelector('.cc-env img.on'); return i && !i.src.endsWith(o); }, seen[i][1], { timeout: 12000 }); }
    }
    const kept = await p.$$eval('.cc-env img', (e) => e.length); await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
    const left = await p.$$eval('.cc-env img', (e) => e.filter((x) => +getComputedStyle(x).opacity > .01).length), wrong = seen.filter(([n, f]) => !f.startsWith(`env-${n}-${w < 500 ? 'p-' : ''}`));
    log(!before && !wrong.length && new Set(seen.map((x) => x[1])).size === 12 && kept <= 2 && !left && !errs.length, `Each of the twelve stands in front of their own place at ${w}`, `${seen.length - wrong.length} right, ${before} fetched before a click, ${kept} kept, ${left} left after going back${errs.length ? ', ' + errs[0] : ''}`);
  } catch (e) { log(false, `Each of the twelve stands in front of their own place at ${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
{ // the picture of the place fails: the introduction still works, and it is asked for again next time
  let n = 0; const { ctx, p, errs } = await castPage(1280, { init: (c) => c.route(/env-fot-/, (r) => (n++ ? r.continue() : r.abort())) });
  try {
    await castReady(p); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForTimeout(1500); const a = await castState(p), dark = await p.$$eval('.cc-env img.on', (e) => e.length);
    await p.keyboard.press('Escape'); await p.waitForTimeout(900); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); const ok = await p.waitForFunction(() => { const i = document.querySelector('.cc-env img.on[src*="env-fot-"]'); return i && +getComputedStyle(i).opacity > .9; }, null, { timeout: 8000 }).then(() => true, () => false);
    log(a.open && a.on && !dark && ok && !errs.length, 'An introduction still works when the picture of the place failed', `${a.name}, voice ${a.on}, picture the second time ${ok}${errs.length ? ', ' + errs[0] : ''}`);
  } catch (e) { log(false, 'An introduction still works when the picture of the place failed', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // less motion: the light behind someone leaves with them, and does not stay in the empty place next to them
  const { ctx, p, errs } = await castPage(1280, { reduced: true });
  const red = async () => { const b = await p.screenshot(); return p.evaluate(async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'), w = i.width, h = i.height; c.width = 80; c.height = h * .2 | 0; const g = c.getContext('2d'); g.drawImage(i, -w * .594 | 0, -h * .5 | 0); const d = g.getImageData(0, 0, 80, c.height).data; let r = 0; for (let k = 0; k < d.length; k += 4) r += d[k] - d[k + 1]; return r / d.length * 4; }, b.toString('base64')); };
  try {
    await castReady(p); await p.waitForTimeout(1500); await p.$eval('.cc-hit:nth-child(5)', (e) => e.click()); await p.waitForSelector('.cc-env img.on', { timeout: 12000 }); await p.waitForTimeout(800); await p.keyboard.press('Escape'); await p.waitForTimeout(2500);
    const a = await red(); log(a < 6 && !errs.length, 'With less motion no light stays behind after going back', `red over green ${a.toFixed(1)}${errs.length ? ', ' + errs[0] : ''}`);
  } catch (e) { log(false, 'With less motion no light stays behind after going back', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // back to someone whose picture is still fading: it goes on from there instead of going black first (the 3D is not painted, so that frames come quickly)
  const { ctx, p } = await castPage(1280, { init: (c) => c.addInitScript(() => { for (const k of ['drawElements', 'drawArrays']) WebGL2RenderingContext.prototype[k] = function () {}; }) });
  try {
    await castReady(p); await p.waitForTimeout(1500); await p.$eval('.cc-hit:nth-child(2)', (e) => e.click()); await p.waitForFunction(() => { const i = document.querySelector('.cc-env img.on'); return i && +getComputedStyle(i).opacity > .98; }, null, { timeout: 12000 });
    const [at, low] = await p.evaluate(() => new Promise((done) => { const i = document.querySelector('.cc-env img.on'), o = () => +getComputedStyle(i).opacity; let at = 0, low = 1, t0 = 0; document.querySelector('.cc-back').click();
      (function look() { const v = o(); if (!t0 && v < .9) { at = v; t0 = performance.now(); document.querySelector('.cc-hit:nth-child(2)').click(); } else if (t0) low = Math.min(low, v); if (t0 && performance.now() - t0 > 600) done([at, low]); else requestAnimationFrame(look); })(); }));
    log(low > at - .25, 'Coming back quickly to someone does not flash black', `${at.toFixed(2)} at the click, ${low.toFixed(2)} at the lowest`);
  } catch (e) { log(false, 'Coming back quickly to someone does not flash black', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, opts] of [['Without WebGL', { noGl: true }], ['With ?cast=0', { path: '/land-of-hope?cast=0' }]]) {
  const { ctx, p } = await castPage(1280, opts);
  try {
    await p.waitForFunction(() => { const c = document.querySelector('[data-voice-card]'); return c && c.getClientRects().length && !document.querySelector('.cc'); }, null, { timeout: 20000 });
    await p.locator('[data-voice-card]').first().click(); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ n: [...document.querySelectorAll('[data-voice-card]')].filter((e) => e.getClientRects().length).length, on: window.__played.length }));
    log(r.n === 12 && r.on > 0, `${name} the twelve cards are there and play`, `${r.n} cards`);
  } catch (e) { log(false, `${name} the twelve cards are there and play`, e.message.split('\n')[0]); }
  await ctx.close();
}

await browser.close();
const fails = rows.filter((x) => !x).length;
console.log(`\n${rows.length - fails}/${rows.length} passed against ${base}`);
process.exit(fails ? 1 : 0);

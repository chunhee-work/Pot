// Review flows that must hold on every build. Clicks like a visitor, in a full browser.
// Run: node tests/serve.mjs, then node tests/review-flows.mjs [baseUrl]   (default http://localhost:8080)
//   1. Contact in the nav opens /contact (its own page, nothing above it) from every page
//   5. footer/badge contrast, skyline behind contact, /about clear of nav, home has no script errors
//   7. Projects heroes: four projects in order while scrolling, one at a time, bottom-right corner empty
//   6. KL skyline never crosses the contact rows while scrolling (pixel check, home + /about, 5 widths)
//   8. Film cards on /land-of-hope and /the-chill-gallery play in place and glow while the mouse is over them, at once and without YouTube
//   1b. Home first screen: portrait visible, capsule nav hidden, role line not covered, at 390/768/1024/1440
//   2. "Open the production line" on /land-of-hope goes to /process (fresh, and again after Back)
//   3. /#films and /#gameui (old CV links) land on Land of Hope films / The Chill Gallery game UI,
//      on a fresh load and on a same-page hash change
//   4. Escape closes every dialog: The Chill Gallery before/after, Land of Hope episode player,
//      /projects film player, including after a click inside the YouTube player
import { readFileSync } from 'node:fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const base = (process.argv[2] || 'http://localhost:8080').replace(/\/+$/, '');
const browser = await pw.chromium.launch({ channel: 'chromium', args: ['--use-gl=swiftshader'] }).catch(() => pw.chromium.launch());
const WIDTHS = [1280, 390];
// every page a visitor can open, from the settings that make it one: a new page is tested without being added here
const PAGES = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).rewrites.map((r) => r.source);
const rows = [];
// PART=2/6 runs every sixth case starting with the second, so CI can run six parts at the same time. Without it: every case.
const [PART, PARTS] = (process.env.PART || '1/1').split('/').map(Number);
let nth = 0; const notMine = () => nth++ % PARTS !== PART - 1;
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

/* 2. Production line */
for (const w of WIDTHS) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + '/land-of-hope', { waitUntil: 'load' }); await p.waitForTimeout(800);
    const label = p.getByText(/Open the production line/i);
    await label.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    await press(p, w, label);
    const ms = await waitUrl(p, /^\/process$/);
    log(ms >= 0, `Production line → /process @${w}`, ms >= 0 ? `arrived in ${ms}ms` : 'stayed on ' + new URL(p.url()).pathname);
    if (ms >= 0) {
      await p.waitForTimeout(800); await p.goBack({ waitUntil: 'load' }); await p.waitForTimeout(1000);
      const l2 = p.getByText(/Open the production line/i);
      await l2.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
      await press(p, w, l2);
      const ms2 = await waitUrl(p, /^\/process$/);
      log(ms2 >= 0, `Production line again after Back @${w}`, ms2 >= 0 ? `arrived in ${ms2}ms` : 'stayed on ' + new URL(p.url()).pathname);
    }
  } catch (e) { log(false, `Production line @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 2b. Production line card is a plain link: one real mouse click on the sphere itself, nothing on the page cancels it */
for (const w of WIDTHS) for (const spot of ['sphere', 'label']) {
  if (notMine()) continue;
  const ctx = await ctxFor(w); const p = await ctx.newPage();
  try {
    await p.goto(base + '/land-of-hope', { waitUntil: 'load' }); await p.waitForTimeout(800);
    const card = p.locator('a[data-sphere-portal]').first();
    const target = spot === 'sphere' ? card.locator('process-sphere') : p.getByText(/Open the production line/i);
    await target.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    const bb = await target.boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
    const info = await p.evaluate(([x, y]) => {
      const el = document.elementFromPoint(x, y), a = el && el.closest('a');
      window.__prevented = null; addEventListener('click', (e) => { window.__prevented = e.defaultPrevented; }, { once: true });
      return { href: a && a.getAttribute('href'), tag: el && el.tagName };
    }, [x, y]);
    if (w < 500) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
    const prevented = await p.evaluate(() => window.__prevented).catch(() => false);
    const ms = await waitUrl(p, /^\/process$/, 4000);
    log(info.href === '/process' && ms >= 0 && !prevented, `Production line, one click on the ${spot} @${w}`,
      `hit ${info.tag} in <a href="${info.href}">, ${prevented ? 'click was cancelled' : 'not cancelled'}, ${ms >= 0 ? 'on /process in ' + ms + 'ms' : 'stayed on ' + new URL(p.url()).pathname}`);
  } catch (e) { log(false, `Production line, one click on the ${spot} @${w}`, e.message.split('\n')[0]); }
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
  if (notMine()) continue;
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
  if (notMine()) continue;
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
  if (notMine()) continue;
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
  if (notMine()) continue;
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
  const net = { clips: [], youtube: 0, now: new Set(), most: 0, down: !!opts.blocked, hold: opts.slow || 0 };
  await ctx.route('**/www.youtube-nocookie.com/**', (r) => { net.youtube++; return r.fulfill({ contentType: 'text/html', body: '' }); });
  await ctx.route('**/assets/film/**', async (r) => {
    const file = new URL(r.request().url()).pathname; net.clips.push(file);
    if (net.down) return r.abort();
    net.now.add(file); net.most = Math.max(net.most, net.now.size);
    if (net.hold) await new Promise((ok) => setTimeout(ok, net.hold));
    net.now.delete(file);
    return r.continue().catch(() => {});
  });
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(800);
  return { ctx, p, net };
};
const filmCards = (p) => p.evaluate(() => [...document.querySelectorAll('[data-lb-yt]')].filter((c) => c.getClientRects().length).map((c) => c.getAttribute('data-lb-yt')));
const pointAt = async (p, id, settle = 150) => {
  const c = p.locator(`[data-lb-yt="${id}"]`);
  await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(settle);
  const b = await c.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
};
/* the machine that runs this can be busy: wait for what should happen, up to 10 s, instead of for a fixed time */
const until = async (look, ok, ms = 10000) => {
  const t0 = Date.now(); let r = await look();
  while (!ok(r) && Date.now() - t0 < ms) { await new Promise((done) => setTimeout(done, 100)); r = await look(); }
  return r;
};
/* the films a visitor can see moving inside a card right now, and the ones running at all */
const playing = (p) => p.evaluate(async () => {
  const all = [...document.querySelectorAll('[data-lb-yt] video')].map((v) => ({ v, c: v.closest('[data-lb-yt]'), t: v.currentTime }));
  await new Promise((ok) => setTimeout(ok, 200));
  const run = all.filter(({ v }) => v.isConnected && !v.paused), id = ({ c }) => c.getAttribute('data-lb-yt');
  return { running: run.map(id), seen: run.filter(({ v, c, t }) => v.muted && v.currentTime !== t && +getComputedStyle(v).opacity > 0.9
    && (v.currentSrc.startsWith('blob:') || v.currentSrc.includes(c.getAttribute('data-lb-clip')))).map(id) };
});
/* what runs at the moment that this film is seen moving: only this one should */
const plays = (p, id) => until(() => playing(p), (r) => r.seen.includes(id));
/* what still runs half a second later, or ten pictures later where those take longer: nothing should. No waiting for it: a film nobody stopped ends by itself when it comes round */
const quiet = async (p) => {
  await p.evaluate(async () => { const t0 = performance.now(); for (let n = 0; n < 10 || performance.now() - t0 < 500; n++) await new Promise(requestAnimationFrame); });
  return playing(p);
};
/* scrolls to a card and waits until its clip has been fetched ahead of the mouse */
const fetched = async (p, id) => {
  const c = p.locator(`[data-lb-yt="${id}"]`);
  await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  return until(() => c.evaluate((e) => { const v = e.querySelector('video'); return !!v && v.currentSrc.startsWith('blob:') && v.readyState === 4; }), Boolean);
};
for (const [path, count] of [['/land-of-hope', 7], ['/the-chill-gallery', 1]]) {
  if (notMine()) continue;
  const { ctx, p, net } = await filmPage(path);
  try {
    const ids = await filmCards(p), bad = [], late = [], took = [];
    for (const id of ids) {
      await p.mouse.move(4, 400);
      if (!await fetched(p, id)) late.push(`${id} was not here before the mouse`);
      await p.locator(`[data-lb-yt="${id}"]`).evaluate((e) => { // from the mouse reaching the card to the film moving in it: how long, and how many pictures the machine drew meanwhile
        e.addEventListener('pointerover', () => { const t0 = performance.now(); let n = 0; const look = () => { const v = e.querySelector('video'); v && !v.paused && v.currentTime > 0 && +getComputedStyle(v).opacity > 0.5 ? e.took = [Math.round(performance.now() - t0), n] : (n++, requestAnimationFrame(look)); }; look(); }, { once: true }); });
      await pointAt(p, id);
      const r = await plays(p, id), [ms, n] = await p.locator(`[data-lb-yt="${id}"]`).evaluate((e) => e.took || [Infinity, Infinity]); took.push(`${ms}/${n}`);
      if (!(ms < 500 || n < 10)) late.push(`${id} took ${ms} ms`); // a busy machine draws a few pictures a second: there half a second is one or two of them
      if (r.seen.join() !== id || r.running.join() !== id) { bad.push(`${id}: seen ${r.seen.join() || 'nothing'}, running ${r.running.join() || 'nothing'}`); break; }
    }
    log(ids.length === count && !bad.length, `Every film card on ${path} plays under the mouse, one at a time`, bad.length ? bad.join('; ') : `${ids.length} cards`);
    log(took.length === count && !late.length, `Films on ${path} start at once`, late.length ? late.join('; ') : `${took.join(' ')} ms/pictures`);
    log(net.youtube === 0, `Pointing at films on ${path} asks YouTube for nothing`, `${net.youtube} requests`);
  } catch (e) { log(false, `Film cards on ${path} play under the mouse`, e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) {
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id);
    const on = await plays(p, id);
    await p.mouse.move(4, 400);
    const off = await quiet(p), cover = await until(() => p.locator(`[data-lb-yt="${id}"] video`).evaluate((v) => +getComputedStyle(v).opacity), (o) => o === 0);
    log(on.seen.length === 1 && !off.running.length && cover === 0, 'Moving off a film card stops it and brings the still back', `while over: ${on.seen.length} playing, after: ${off.running.length}, film cover ${cover}`);
    await pointAt(p, id);
    const again = await plays(p, id), n = await p.locator(`[data-lb-yt="${id}"] video`).count();
    log(again.seen.join() === id && n === 1, 'Pointing at the same card again plays it again', `${again.seen.join() || 'nothing'}, ${n} film(s) in the card`);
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
    await pointAt(p, a); await plays(p, a);
    const tab = (hidden) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
    await tab(true); const away = await quiet(p);
    await tab(false); const back = await plays(p, a);
    log(!away.running.length && back.seen.join() === a, 'A film holds while the visitor is in another tab and goes on when they are back', `away: ${away.running.length} running, back: ${back.seen.join() || 'nothing'}`);
    await p.locator(`[data-lb-yt="${b}"]`).evaluate((e) => ['pointerover', 'pointerout'].forEach((t) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerType: 'touch', relatedTarget: document.body })))); await p.waitForTimeout(400);
    const r = await plays(p, a);
    log(r.seen.join() === a, 'A finger on another card leaves the film under the mouse playing', r.seen.join() || 'nothing');
  } catch (e) { log(false, 'Film card: another tab, a finger elsewhere', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // a slow line: the film starts when it arrives, unless the mouse has left by then
  const { ctx, p } = await filmPage('/land-of-hope', { slow: 2500 });
  try {
    const [a, b] = await filmCards(p);
    await pointAt(p, a, 0);
    const ring = await until(() => p.locator(`[data-lb-yt="${a}"]>span`).evaluate((s) => +getComputedStyle(s, '::after').opacity > 0.5), Boolean);
    await pointAt(p, b, 0); await p.waitForTimeout(4500); // both clips have arrived by then
    const r = await plays(p, b);
    log(ring && r.seen.join() === b && r.running.join() === b, 'On a slow line the card shows it is loading, and only the film still pointed at plays', `ring ${ring ? 'shown' : 'missing'}, running ${r.running.join() || 'nothing'}`);
  } catch (e) { log(false, 'Film card on a slow line', e.message.split('\n')[0]); }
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
      const r = await plays(p, id), n = r.seen.join() === id && await p.locator(`[data-lb-yt="${id}"] video`).evaluate(async (v) => (await (await fetch(v.currentSrc)).blob()).size);
      if (!size[id].includes(n)) { bad.push(`${id} did not play its own film`); break; }
    }
    log(!bad.length && net.clips.length === before, 'A clip that has arrived plays with the line cut', bad.join('; ') || `${ids.length} cards, ${net.clips.length - before} requests when pointed at`);
  } catch (e) { log(false, 'A clip that has arrived plays with the line cut', e.message.split('\n')[0]); }
  await ctx.close();
}
if (!notMine()) { // the film under the mouse has the line to itself; the rest are fetched once it is running
  const { ctx, p, net } = await filmPage('/land-of-hope', { slow: 20000 }); // the first clip is still on its way when the mouse arrives, however slow this machine is
  try {
    const line = [], clip = (r) => (r.url().match(/assets\/film\/(.+)-/) || [])[1]; // what happened on the line, in order
    for (const [x, sign] of [['request', '+'], ['requestfinished', '='], ['requestfailed', 'x']]) p.on(x, (r) => clip(r) && line.push(sign + clip(r)));
    const id = (await filmCards(p))[2], c = p.locator(`[data-lb-yt="${id}"]`), own = await c.evaluate((e) => e.getAttribute('data-lb-clip').match(/film\/(.+)-/)[1]);
    await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await until(() => line.length, Boolean);
    net.hold = 1200; const first = line[0].slice(1); await pointAt(p, id, 0);
    const r = await plays(p, id), all = await until(() => new Set(net.clips).size, (n) => n >= 4, 30000);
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
    await p.locator(`[data-lb-yt="${ids[0]}"]`).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const all = await until(() => new Set(net.clips).size, (n) => n >= 4, 30000);
    log(top === 0 && !wrong.length && net.most === 1 && all >= 4, 'Clips are fetched near their cards only, one at a time', `${top} at the top, ${wrong.length} scrolled past, at most ${net.most} at once, ${all} in the end`);
  } catch (e) { log(false, 'Clips are fetched near their cards only, one at a time', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, path, opts] of [['Home', '/', {}], ['A phone', '/land-of-hope', { touch: true }], ['A visitor who asked for less motion', '/land-of-hope', { reduced: true }]]) { // nobody pays for films they will not see
  if (notMine()) continue;
  const { ctx, p, net } = await filmPage(path, opts);
  try {
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((ok) => setTimeout(ok, 60)); } });
    log(!net.clips.length, `${name} fetches no card films`, `${net.clips.length} fetched`);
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
      if (opts.touch) { const c = p.locator(`[data-lb-yt="${id}"]`); await c.scrollIntoViewIfNeeded(); await press(p, 390, c); await p.waitForTimeout(900); } else await pointAt(p, id);
      const want = glows ? id : '', r = await until(() => lit(p), (l) => l.join() === want); if (r.join() !== want) bad.push(`${id}: ${r.join() || 'none'} lit`);
    }
    if (!opts.touch) { await p.mouse.move(4, 400); const r = await until(() => lit(p), (l) => !l.length); if (r.length) bad.push(`after leaving: ${r.join()} lit`); }
    log(!bad.length, name, bad.join('; ') || 'as expected');
  } catch (e) { log(false, name, e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, opts] of [['A finger tap', { touch: true }], ['A visitor who asked for less motion', { reduced: true }], ['A film that cannot be fetched', { blocked: true }]]) {
  if (notMine()) continue;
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

await browser.close();
const fails = rows.filter((x) => !x).length;
console.log(`\n${rows.length - fails}/${rows.length} passed against ${base}`);
process.exit(fails || !rows.length ? 1 : 0);

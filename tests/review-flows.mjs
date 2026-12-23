// Review flows that must hold on every build. Clicks like a visitor, in a full browser.
// Run: node tests/review-flows.mjs [baseUrl]   (default http://localhost:8080)
//   1. Contact in the nav opens /contact (its own page, nothing above it) from every page
//   5. footer/badge contrast, skyline behind contact, /about clear of nav, home has no script errors
//   7. Projects heroes: four projects in order while scrolling, one at a time, bottom-right corner empty
//   6. KL skyline never crosses the contact rows while scrolling (pixel check, home + /about, 5 widths)
//   8. Film cards on /land-of-hope and /the-chill-gallery play in place while the mouse is over them (YouTube stubbed)
//   9. The cast on /land-of-hope: circle, click, voice, introduction, back, and the cards when there is no WebGL
//   1b. Home first screen: portrait visible, capsule nav hidden, role line not covered, at 390/768/1024/1440
//   2. "Open the production line" on /land-of-hope goes to /process (fresh, and again after Back)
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

/* 2. Production line */
for (const w of WIDTHS) {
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

/* 8. Film cards play under the mouse (Chun Hee, 2026-12-23): pointing at a card plays that film, muted, inside the card;
      moving off stops it; a click still opens the big player and the card goes quiet. A finger, a visitor who asked for
      less motion, or a film YouTube cannot play keeps the still. The YouTube page is a stub that answers like the real player. */
const YT_STUB = `<script>window.state=-1;let up=null;
const say=(info)=>up&&up.postMessage(JSON.stringify({event:'infoDelivery',info}),'*');
const set=(s)=>{window.state=s;say({playerState:s})};
addEventListener('message',(e)=>{const d=JSON.parse(e.data);if(d.event==='listening'){up=e.source;say({playerState:window.state})}
if(d.func==='playVideo'){window.plays=(window.plays||0)+1;setTimeout(()=>set(1),60)}if(d.func==='pauseVideo')setTimeout(()=>set(2),60)});
if(/autoplay=1/.test(location.search)&&/mute=1/.test(location.search))setTimeout(()=>set(1),250);</script>`;
const filmPage = async (path, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: opts.touch ? 390 : 1280, height: 800 }, isMobile: !!opts.touch, hasTouch: !!opts.touch, reducedMotion: opts.reduced ? 'reduce' : 'no-preference' });
  let asked = 0;
  await ctx.route('**/www.youtube-nocookie.com/embed/**', (r) => {
    if (/never/.test(r.request().url())) return; // a file YouTube never sends
    if (opts.blocked || (opts.downOnce && !asked++)) return r.abort();
    return r.fulfill({ contentType: 'text/html', body: YT_STUB + (opts.hangs ? '<img src="/embed/never">' : '') });
  });
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(800);
  return { ctx, p };
};
const filmCards = (p) => p.evaluate(() => [...document.querySelectorAll('[data-lb-yt]')].filter((c) => c.getClientRects().length).map((c) => c.getAttribute('data-lb-yt')));
const pointAt = async (p, id) => {
  const c = p.locator(`[data-lb-yt="${id}"]`);
  await c.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(150);
  const b = await c.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
};
/* the films a visitor can see moving inside a card right now, and the ones running at all */
const playing = async (p) => {
  const out = { seen: [], running: [] };
  for (const h of await p.$$('[data-lb-yt] iframe')) {
    const f = await h.contentFrame(); const id = await h.evaluate((e) => e.closest('[data-lb-yt]').getAttribute('data-lb-yt'));
    const right = await h.evaluate((e, id) => new URL(e.src).pathname.endsWith('/' + id) && /[?&]mute=1/.test(e.src), id);
    const on = right && f && await f.evaluate(() => window.state === 1).catch(() => false);
    if (on) out.running.push(id);
    if (on && await h.evaluate((e) => +getComputedStyle(e).opacity > 0.9)) out.seen.push(id);
  }
  return out;
};
for (const [path, count] of [['/land-of-hope', 7], ['/the-chill-gallery', 1]]) {
  const { ctx, p } = await filmPage(path);
  try {
    const ids = await filmCards(p), bad = [];
    for (const id of ids) {
      await pointAt(p, id); await p.waitForTimeout(1300);
      const r = await playing(p);
      if (r.seen.join() !== id || r.running.join() !== id) bad.push(`${id}: seen ${r.seen.join() || 'nothing'}, running ${r.running.join() || 'nothing'}`);
    }
    log(ids.length === count && !bad.length, `Every film card on ${path} plays under the mouse, one at a time`, bad.length ? bad.join('; ') : `${ids.length} cards`);
  } catch (e) { log(false, `Film cards on ${path} play under the mouse`, e.message.split('\n')[0]); }
  await ctx.close();
}
{
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await p.waitForTimeout(1300);
    const on = await playing(p);
    await p.mouse.move(4, 400); await p.waitForTimeout(700);
    const off = await playing(p);
    log(on.seen.length === 1 && !off.running.length && !off.seen.length, 'Moving off a film card stops it and brings the still back', `while over: ${on.seen.length} playing, after: ${off.running.length}`);
    await pointAt(p, id); await p.waitForTimeout(700);
    const again = await playing(p);
    const plays = await (await (await p.$(`[data-lb-yt="${id}"] iframe`)).contentFrame()).evaluate(() => window.plays);
    log(again.seen.join() === id && plays === 1, 'Pointing at the same card again plays it again, asked once', `${again.seen.join() || 'nothing'}, asked ${plays} time(s)`);
    await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(700);
    const r = await playing(p), big = await isOpen(p, '[data-lightbox]');
    const src = await p.evaluate(() => document.querySelector('[data-lb-frame]').getAttribute('src') || '');
    log(on.seen.length === 1 && big && !/mute=1/.test(src) && !r.running.length, 'Clicking a playing card opens the big player with sound and quiets the card', `big player ${big ? 'open' : 'closed'}, ${r.running.length} cards still running`);
  } catch (e) { log(false, 'Film card: off, again, click', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // leaving before YouTube has even answered must not leave a film running unseen
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await p.waitForSelector(`[data-lb-yt="${id}"] iframe`, { state: 'attached', timeout: 2000 });
    await p.mouse.move(4, 400); await p.waitForTimeout(1300);
    const r = await playing(p);
    log(!r.running.length, 'A quick pass over a card leaves nothing running', `${r.running.length} running`);
  } catch (e) { log(false, 'A quick pass over a card leaves nothing running', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // the film can run before the YouTube page has finished loading
  const { ctx, p } = await filmPage('/land-of-hope', { hangs: true });
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await p.waitForTimeout(1300);
    const on = await playing(p);
    await p.mouse.move(4, 400); await p.waitForTimeout(700);
    const off = await playing(p);
    log(on.seen.join() === id && !off.running.length, 'A YouTube page that never finishes loading still shows its film, and stops it', `while over: ${on.seen.join() || 'nothing seen'}, after: ${off.running.length} running`);
  } catch (e) { log(false, 'A YouTube page that never finishes loading', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // no connection the first time, back the second
  const { ctx, p } = await filmPage('/land-of-hope', { downOnce: true });
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await p.waitForTimeout(1300);
    const down = await playing(p);
    await p.mouse.move(4, 400); await p.waitForTimeout(300);
    await pointAt(p, id); await p.waitForTimeout(1300);
    const back = await playing(p);
    log(!down.seen.length && back.seen.join() === id, 'A film that failed to load plays the next time it is pointed at', back.seen.join() || 'nothing');
  } catch (e) { log(false, 'A film that failed to load plays the next time', e.message.split('\n')[0]); }
  await ctx.close();
}
{ // the player gives up half way: it falls back to "not started" and shows black
  const { ctx, p } = await filmPage('/land-of-hope');
  try {
    const [id] = await filmCards(p);
    await pointAt(p, id); await p.waitForTimeout(1300);
    const on = await playing(p), h = await p.$(`[data-lb-yt="${id}"] iframe`);
    await (await h.contentFrame()).evaluate(() => set(-1)); await p.waitForTimeout(700);
    const covered = await h.evaluate((e) => +getComputedStyle(e).opacity);
    await p.mouse.move(4, 400); await p.waitForTimeout(300);
    await pointAt(p, id); await p.waitForTimeout(1300);
    const back = await playing(p);
    log(on.seen.length === 1 && covered === 0 && back.seen.join() === id, 'A film that breaks down half way gives the still back, and plays next time', `film cover ${covered}, next time ${back.seen.join() || 'nothing'}`);
  } catch (e) { log(false, 'A film that breaks down half way', e.message.split('\n')[0]); }
  await ctx.close();
}
for (const [name, opts] of [['A finger tap', { touch: true }], ['A visitor who asked for less motion', { reduced: true }], ['A film YouTube cannot play', { blocked: true }]]) {
  const { ctx, p } = await filmPage('/land-of-hope', opts);
  try {
    const [id] = await filmCards(p);
    if (opts.touch) { const c = p.locator(`[data-lb-yt="${id}"]`); await c.scrollIntoViewIfNeeded(); await press(p, 390, c); } else await pointAt(p, id);
    await p.waitForTimeout(1300);
    const r = await p.evaluate((id) => {
      const c = document.querySelector(`[data-lb-yt="${id}"]`), f = c.querySelector('iframe'), i = c.querySelector('img').getBoundingClientRect();
      return { frames: document.querySelectorAll('[data-lb-yt] iframe').length, covered: !!f && +getComputedStyle(f).opacity > 0, still: i.width > 100 && i.height > 50 };
    }, id);
    log(r.still && !r.covered && (opts.blocked || !r.frames), `${name} keeps the still`, `${r.frames} players in cards, still ${r.covered ? 'covered' : 'visible'}`);
  } catch (e) { log(false, `${name} keeps the still`, e.message.split('\n')[0]); }
  await ctx.close();
}

/* 9. The cast stands in a turning circle (Chun Hee, 2026-12-23): twelve characters, a click plays that character's voice
      and opens its introduction, Escape goes back. Without WebGL the twelve cards are still there and still play. */
async function castPage(w, { path = '/land-of-hope', noGl, reduced, long } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 800 }, isMobile: w < 500, hasTouch: w < 500, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(() => { window.__played = []; const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.tagName === 'AUDIO') window.__played.push(this); return o.call(this); }; });
  if (noGl) await ctx.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : o.call(this, t, ...a); }; });
  if (long) await ctx.route(/cast-circle\.js/, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/l: "Hot bowl[^"]*"/, () => `l: "${'Hot bowl coming through and it keeps on coming. '.repeat(24).trim()}"`).replace("n: 'Fot'", "n: 'Bartholomewington'") }); });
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

// Every screen of the live game on /the-chill-gallery. Live is D, the wheel (Chun Hee picked it 2026-12-23):
// the first film fills the window, then the page's scroll turns a drum of 6 big pictures, any of them opens. ?go=b (a ring) and ?go=c (an orbit) are two other openings.
// ?gs=a (one window), ?gs=b (collection) and ?gs=c (long strip) stay, with all 38 screens.
// Run: node tests/gacha-screens.mjs [baseUrl]   (default http://localhost:8080)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const base = (process.argv[2] || 'http://localhost:8080').replace(/\/+$/, '');
const browser = await pw.chromium.launch();
const all = process.env.LOOKS === 'all';
/* a busy machine can need long for a page or a click. Without a graphics card it paints every point by itself: half as sharp is much quicker, and nothing here looks at colours */
const fresh = browser.newContext.bind(browser); browser.newContext = async (more) => { const ctx = await fresh({ deviceScaleFactor: .5, ...more }); ctx.setDefaultTimeout(60000); return ctx; };
const rows = [];
const log = (ok, name, detail) => { rows.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  — ' + detail : '')); };
async function open(w, h, look = '', more = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500, ...more });
  const p = await ctx.newPage(); p.bad = [];
  /* A busy machine draws only a few pictures a second. So a wait that lets something finish also waits for two more pictures,
     and in A, whose own clock counts a tenth of a second per picture at most, a clip counts as 4 s instead of up to 18 s. */
  const wait = p.waitForTimeout.bind(p); p.waitForTimeout = async (ms) => { await wait(ms); if (ms >= 200) await p.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))); };
  if (look === 'a') await ctx.addInitScript(() => Object.defineProperty(HTMLMediaElement.prototype, 'duration', { get: () => 4 }));
  p.on('response', (r) => { if (r.status() >= 400 && /gameui\/gs|gacha-screens/.test(r.url())) p.bad.push(r.status() + ' ' + r.url().split('/').pop()); });
  p.on('pageerror', (e) => p.bad.push(e.message));
  await p.goto(base + '/the-chill-gallery' + (look ? '?gs=' + look : ''), { waitUntil: 'load' });
  return { ctx, p };
}
const top = (p, sel = 'gacha-screens') => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); scrollTo({ top: scrollY + r.top, behavior: 'instant' }); }, sel);
const at = (p) => p.evaluate(() => document.querySelector('.gs-count').textContent);
/* what should happen may take long on a slow machine (the wheel moves by a tenth of a second per picture at most): look again for up to 30 s */
const until = async (look, ok) => { const t0 = Date.now(); let r = await look(); while (!ok(r) && Date.now() - t0 < 30000) { await new Promise((done) => setTimeout(done, 100)); r = await look(); } return r; };
const opened = (p) => until(() => p.evaluate(() => document.querySelector('.gs-dlg').open), Boolean);
const jobs = [];

/* A: every screen, at three sizes */
for (const [w, h] of [[1440, 900], [1280, 720], [390, 844]]) jobs.push(async () => {
  const { ctx, p } = await open(w, h, 'a');
  try {
    await p.waitForSelector('gacha-screens .gs-view'); await p.waitForTimeout(600); await top(p); await p.waitForTimeout(500);
    const first = await at(p); await p.waitForFunction((f) => document.querySelector('.gs-count').textContent !== f, first, { timeout: 120000 });
    log(true, `It moves to the next screen by itself @${w}`);
    const seen = [];
    for (let i = 0; i < 38; i++) {
      await p.click('[aria-label="Next screen"]');
      await p.waitForFunction(() => [...document.querySelectorAll('.gs-m:not(.gs-old)')].every((m) => getComputedStyle(m).opacity > .9 && (m.tagName === 'VIDEO' || (m.complete && m.naturalWidth)))).catch(() => {});
      await p.waitForTimeout(120);
      seen.push(await p.evaluate(() => {
        const wrap = document.querySelector('.gs-stage').getBoundingClientRect(), shown = [...document.querySelectorAll('.gs-f')].filter((f) => f.getClientRects().length && !(f.closest('.gs-win') && document.querySelector('.gs-only-p')));
        const say = document.querySelector('.gs-say').getBoundingClientRect(), ctl = document.querySelector('.gs-ctl').getBoundingClientRect();
        return { t: document.querySelector('.gs-cap').textContent, note: document.querySelector('.gs-note').textContent.length, h: Math.round(wrap.height),
          media: shown.every((f) => { const m = f.querySelector('.gs-m:not(.gs-old)'); return m && (m.tagName === 'VIDEO' || m.naturalWidth > 0) && getComputedStyle(m).opacity > .5; }),
          fade: shown.every((f) => { const s = f.querySelector('.gs-sc'); return (s.scrollHeight - s.clientHeight - s.scrollTop > 6) === f.classList.contains('gs-more'); }),
          cut: [...document.querySelectorAll('.gs-cap,.gs-note')].some((e) => e.scrollWidth > e.clientWidth + 1),
          hit: say.bottom > ctl.top && say.right > ctl.left + 1 };
      }));
    }
    log(new Set(seen.map((s) => s.t)).size === 38, `All 38 screens open @${w}`, `${new Set(seen.map((s) => s.t)).size} different`);
    log(seen.every((s) => s.media), `Every screen has its picture @${w}`, seen.filter((s) => !s.media).map((s) => s.t).join(', '));
    log(seen.every((s) => s.fade), `A long screen says there is more below @${w}`, seen.filter((s) => !s.fade).map((s) => s.t).join(', '));
    log(seen.every((s) => !s.cut && !s.hit && s.note > 10), `No words cut or touching the buttons @${w}`, seen.filter((s) => s.cut || s.hit).map((s) => s.t).join(', '));
    const hs = seen.map((s) => s.h); log(Math.max(...hs) - Math.min(...hs) <= 2, `The block keeps its height @${w}`, `${Math.min(...hs)}–${Math.max(...hs)}px`);
    const still = await at(p); await p.waitForTimeout(5200); log(still === await at(p), `It stays put after someone takes over @${w}`);
    log(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `The page does not slide sideways @${w}`);
    log(!p.bad.length, `Nothing missing, no script errors @${w}`, p.bad.slice(0, 3).join(', '));
  } catch (e) { log(false, `One window @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
});

/* A: inner scroll, keyboard, reduced motion, off screen */
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, 'a');
  await p.waitForSelector('gacha-screens .gs-view'); await p.waitForTimeout(500); await top(p);
  await p.evaluate(() => [...document.querySelectorAll('.gs-i')].find((b) => b.textContent === 'The Gallery Guide').click()); await p.waitForTimeout(900); await p.waitForFunction(() => !document.querySelector('.gs-win .gs-old'));
  const box = await p.locator('.gs-win .gs-sc').boundingBox(); await p.mouse.move(box.x + 200, box.y + 200); const y0 = await p.evaluate(() => scrollY);
  await p.mouse.wheel(0, 400); await p.waitForFunction(() => document.querySelector('.gs-win .gs-sc').scrollTop > 200).catch(() => {}); await p.waitForTimeout(500);
  const r = await p.evaluate(() => [document.querySelector('.gs-win .gs-sc').scrollTop, scrollY]);
  log(r[0] > 200 && Math.abs(r[1] - y0) < 3, 'A long page scrolls inside its window', `${Math.round(r[0])}px inside, page moved ${Math.round(r[1] - y0)}px`);
  await p.focus('.gs-win .gs-sc'); log(await p.evaluate(() => document.activeElement.matches('.gs-win .gs-sc')), 'The window can be scrolled from the keyboard'); await p.evaluate(() => { const s = document.activeElement; s.scrollTop = s.scrollHeight; });
  log(await p.waitForFunction(() => !document.querySelector('.gs-win .gs-f').classList.contains('gs-more')).then(() => true, () => false), 'The fade goes away at the end');
  const hidden = await p.evaluate(() => [...document.querySelectorAll('.gs-sec:not(.gs-on) .gs-fold')].every((f) => f.inert));
  log(hidden, 'Folded names cannot be reached with Tab');
  await p.click('[aria-label="Run through every screen"]'); await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
  const a = await at(p); await p.waitForTimeout(7000); log(a === await at(p) && await p.evaluate(() => [...document.querySelectorAll('gacha-screens video')].every((v) => v.paused)), 'It rests while off screen');
  await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, 'a', { reducedMotion: 'reduce' });
  await p.waitForSelector('gacha-screens .gs-view'); await top(p); const a = await at(p); await p.waitForTimeout(6000);
  log(a === await at(p) && await p.evaluate(() => [...document.querySelectorAll('gacha-screens video')].every((v) => v.paused)), 'Reduced motion: nothing moves until it is asked to');
  await ctx.close();
});

/* B and C */
for (const w of [1440, 390]) jobs.push(async () => {
  const { ctx, p } = await open(w, w < 500 ? 844 : 900, 'b');
  await p.waitForSelector('.gs-card'); await p.waitForTimeout(500); await top(p, '.gs-chips'); await p.locator('.gs-chip').nth(3).click(); await p.waitForTimeout(500);
  const n = await p.evaluate(() => [...document.querySelectorAll('.gs-grid li')].filter((l) => !l.hidden).length);
  const bg = () => p.evaluate(() => getComputedStyle(document.querySelector('gacha-screens')).backgroundColor), b0 = await bg();
  await p.locator('.gs-card:visible').first().hover(); log(b0 === await bg(), `Collection: the page keeps its colour under the mouse @${w}`); const y0 = await p.evaluate(() => scrollY); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(700);  /* the mouse is on it already; .click() would scroll the page itself */
  const o = await p.evaluate(() => { const d = document.querySelector('.gs-dlg'), r = d.getBoundingClientRect(); return { open: d.open, t: d.querySelector('.gs-cap').textContent, fits: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && (r.bottom <= innerHeight + 1) }; });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const c = await p.evaluate(() => !document.querySelector('.gs-dlg').open && document.activeElement.classList.contains('gs-card') && !document.body.style.overflow), y1 = await p.evaluate(() => scrollY);
  log(Math.abs(y1 - y0) < 3, `Collection: the page is where it was after closing @${w}`, `${Math.round(y0)} → ${Math.round(y1)}`);
  log(n === 7 && o.open && o.fits && c, `Collection: filter, open, Escape @${w}`, `${n} in Battle, opened ${o.t}, fits ${o.fits}, closed ${c}`);
  log(!p.bad.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Collection: nothing missing, no sideways slide @${w}`, p.bad.slice(0, 3).join(', ')); await ctx.close();
});
/* C, the live one: no flag in the address */
for (const [w, h] of [[1440, 900], [1280, 720], [390, 844]]) jobs.push(async () => {
  const { ctx, p } = await open(w, h, 'c'); const free = w < 900;
  try {
    await p.waitForSelector('gacha-screens.gs-c .gs-track'); await p.waitForTimeout(500); await top(p);
    const to = (k) => p.evaluate(([k, free]) => { const t = document.querySelector('.gs-tall'), r = t.getBoundingClientRect(), q = document.querySelector('.gs-track'); if (free) q.scrollLeft = (q.scrollWidth - q.clientWidth) * k; else scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * k, behavior: 'instant' }); }, [k, free]);
    const x = () => p.evaluate(() => document.querySelectorAll('.gs-fig')[15].getBoundingClientRect().left), a = await x(), whole = new Set();
    for (let k = 0; k <= 40; k++) { await to(k / 40); await p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(f))))); (await p.evaluate(() => [...document.querySelectorAll('.gs-fig')].map((f, i) => { const r = f.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && (r.bottom <= innerHeight + 1) ? i : -1; }).filter((i) => i >= 0))).forEach((i) => whole.add(i)); }
    log(whole.size === 16, `Long strip: each of the 16 is seen whole on the way @${w}`, [...Array(16).keys()].filter((i) => !whole.has(i)).join(', '));
    await p.waitForFunction(() => [...document.querySelectorAll('.gs-fig img')].every((m) => m.complete && m.naturalWidth)).catch(() => {});
    log(await p.evaluate(() => [...document.querySelectorAll('.gs-fig img')].every((m) => m.complete && m.naturalWidth)), `Long strip: every picture arrives @${w}`);
    log(await p.evaluate(() => [...document.querySelectorAll('.gs-shot')].every((b) => { const m = b.querySelector('img'); return !m || (m.offsetHeight > b.clientHeight + 6) === b.classList.contains('gs-long'); })), `Long strip: a screen that goes on fades at the bottom @${w}`);
    log(await p.evaluate(() => [...document.querySelectorAll('.gs-fig')].every((f) => [...f.querySelectorAll('b,span')].every((e) => e.scrollWidth <= e.clientWidth + 1))), `Long strip: no words cut @${w}`);
    const b = await x(), end = await p.evaluate(() => [...document.querySelectorAll('.gs-fig')].pop().getBoundingClientRect().right <= innerWidth + 1);
    log(b < a - 2000 && end, `Long strip: runs to its last screen @${w}`, `${Math.round(a - b)}px`);
    /* open one half way, step through all, close: the page and the strip are where they were */
    await to(.5); await p.waitForTimeout(400);
    const pos = () => p.evaluate(() => [scrollY, document.querySelectorAll('.gs-fig')[8].getBoundingClientRect().left].map(Math.round)), p0 = await pos();
    const mid = await p.evaluate(() => [...document.querySelectorAll('.gs-shot')].findIndex((s) => { const r = s.getBoundingClientRect(); return r.left > 0 && r.right < innerWidth; }));
    const box = await p.locator('.gs-shot').nth(mid).boundingBox(), cx = box.x + box.width / 2, cy = box.y + 160;
    if (free) await p.touchscreen.tap(cx, cy); else await p.mouse.click(cx, cy); await p.waitForTimeout(600);
    const name = await p.evaluate((i) => [document.querySelector('.gs-dlg .gs-cap').textContent, document.querySelectorAll('.gs-fig b')[i].textContent], mid), seen = new Set();
    for (let i = 0; i < 38; i++) { seen.add(await p.evaluate(() => document.querySelector('.gs-dlg .gs-cap').textContent)); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(40); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); const p1 = await pos();
    log(name[0] === name[1] && seen.size === 38, `Long strip: opens the one you picked and steps through all 38 @${w}`, `${name.join(' / ')}, ${seen.size}`);
    log(p0.every((v, i) => Math.abs(v - p1[i]) < 3) && await p.evaluate(() => !document.querySelector('.gs-dlg').open && !document.body.style.overflow), `Long strip: closing leaves you where you were @${w}`, `${p0} → ${p1}`);
    log(!p.bad.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Long strip: nothing missing, no sideways slide @${w}`, p.bad.slice(0, 3).join(', '));
  } catch (e) { log(false, `Long strip @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, 'c', { reducedMotion: 'reduce' });
  await p.waitForSelector('.gs-track'); await top(p); await p.waitForTimeout(1500);
  log(await p.evaluate(() => document.querySelector('.gs-tall').offsetHeight < innerHeight * 1.2 && [...document.querySelectorAll('gacha-screens video')].every((v) => v.paused)), 'Long strip, reduced motion: no pinned roll, clips stay still');
  await ctx.close();
});
/* found by trying to break it (2026-12-23) */
for (const [w, h] of [[1440, 900], [390, 844]]) jobs.push(async () => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 }), p = await ctx.newPage();
  await p.goto(base + '/the-chill-gallery#films', { waitUntil: 'load' }); await p.waitForFunction(() => document.querySelector('gacha-screens .gs-tall') && scrollY > 500); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => [Math.round(document.getElementById('films').getBoundingClientRect().top), document.querySelectorAll('gacha-screens .gs-tall').length]);
  log(Math.abs(r[0] - 104) < 4 && r[1] === 1, `Long strip: a link to the films still lands on the films @${w}`, `top ${r[0]}, ${r[1]} strip`); await ctx.close();
});
for (const [w, h] of [[375, 667], [932, 430], [1024, 500], [1280, 600], [768, 1024]]) jobs.push(async () => {
  const { ctx, p } = await open(w, h, 'c'); await p.waitForSelector('.gs-shot'); await p.waitForTimeout(400); await top(p); await p.evaluate(() => document.querySelectorAll('.gs-shot')[6].click()); await p.waitForTimeout(900);
  const see = () => p.evaluate(() => { const d = document.querySelector('.gs-dlg'), q = (s) => d.querySelector(s).getBoundingClientRect(), x = q('[aria-label="Close"]'), n = q('.gs-note'), v = q('.gs-view'); return { at: d.scrollTop, close: x.top >= 0 && x.bottom <= innerHeight && x.right <= innerWidth, note: n.width > 240, cut: v.top < 0 && !d.scrollTop, all: v.bottom <= innerHeight + 40 || d.scrollHeight > d.clientHeight, wide: d.scrollWidth <= d.clientWidth }; });
  const a = await see(); await p.evaluate(() => { const d = document.querySelector('.gs-dlg'); d.scrollTop = 9999; }); const b = await see();
  log(a.at === 0 && a.close && b.close && a.note && !a.cut && a.all && a.wide, `Long strip: an opened screen can be read and closed @${w}x${h}`, JSON.stringify(a)); await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, 'c'); await p.waitForSelector('.gs-shot'); await p.setViewportSize({ width: 720, height: 900 }); await p.waitForTimeout(600);
  const s = () => p.evaluate(() => [Math.max(...[...document.querySelectorAll('.gs-shot')].map((b) => b.offsetWidth)), document.querySelector('.gs-tall').offsetHeight, document.querySelector('.gs-c').classList.contains('gs-free')]), a = await s();
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(600); const b = await s();
  log(a[0] < 700 && a[1] < 1000 && a[2] && b[1] > 6000 && !b[2], 'Long strip: follows a window made narrow and wide again', `${a} | ${b}`); await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, 'c', { reducedMotion: 'reduce' }); await p.waitForSelector('.gs-track'); await p.waitForTimeout(300);
  log(await p.evaluate(() => getComputedStyle(document.querySelector('.gs-track')).scrollbarWidth !== 'none'), 'Long strip, reduced motion: a mouse has a scrollbar to pull'); await ctx.close();
});
/* closing a screen that was half off the side must not move the page */
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, 'c'); await p.waitForSelector('.gs-shot'); await p.waitForTimeout(700); const moved = [];
  for (const k of [.3, .5]) {
    const at = await p.evaluate((k) => { const t = document.querySelector('.gs-tall'); scrollTo({ top: t.getBoundingClientRect().top + scrollY + k * (t.offsetHeight - innerHeight), behavior: 'instant' }); return new Promise((r) => setTimeout(() => { const c = [...document.querySelectorAll('.gs-shot')].map((x) => x.getBoundingClientRect()).filter((b) => b.left < 1360 && b.right > 1380).pop(); r(c && [Math.min(1420, c.left + 30), c.top + 200, scrollY]); }, 400)); }, k);
    if (!at) continue; await p.mouse.click(at[0], at[1]); await p.waitForSelector('.gs-dlg[open]'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(400); moved.push(await p.evaluate(() => scrollY) - at[2]);
  }
  log(moved.length && moved.every((m) => Math.abs(m) < 3), 'Long strip: Escape on a screen half off the side moves nothing', moved.join(', ')); await ctx.close();
});
/* the dust behind the section keeps its density, however tall the block makes it */
jobs.push(async () => {
  const seen = []; for (const look of ['0', 'd']) { const { ctx, p } = await open(1280, 800, look); await p.waitForTimeout(1500);
    seen.push(await p.evaluate(() => { const e = [...document.querySelectorAll('#gacha .gu-h')].find((x) => /pack screen/.test(x.textContent)); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 120, behavior: 'instant' }); return new Promise((r) => { let tries = 0; const look = () => { const c = document.querySelector('canvas[data-gdust]'), b = c.getBoundingClientRect(), s = c.height / b.height, d = c.getContext('2d').getImageData(0, Math.round(-b.top * s), c.width, Math.round(innerHeight * s)).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; if ((n > 40 && b.top <= 1 && b.bottom >= innerHeight - 1) || ++tries > 100) r(n); else setTimeout(look, 300); }; setTimeout(look, 900); }); })); await ctx.close(); }
  log(seen[1] / seen[0] > .7 && seen[1] / seen[0] < 1.4, 'Wheel: the dust behind the page is as dense as without it', seen.join(' / '));
});
/* D, the wheel (the live look): the first film fills the window, then the page's own scroll turns the drum */
const N = 6;
const turnTo = async (p, k, rests = true) => { await p.evaluate((k) => { const t = document.querySelector('.gs-tall'), n = document.querySelectorAll('.gs-wc').length; scrollTo({ top: scrollY + t.getBoundingClientRect().top + k * (t.offsetHeight - innerHeight) / n, behavior: 'instant' }); }, k); await p.waitForTimeout(80); await p.waitForFunction(([k, rests]) => { const f = [...document.querySelectorAll('.gs-wc')].findIndex((b) => b.classList.contains('gs-front')); if (f !== k - 1 || !rests) return f === k - 1; const r = document.querySelectorAll('.gs-wf')[Math.max(0, f)].getBoundingClientRect(), v = r.top + r.left + r.width; if (Math.abs(window.__r - v) < .05) return ++window.__n > 3; window.__r = v; window.__n = 0; return false; }, [k, rests], { polling: 'raf' }).catch(async () => { const { s, raw } = await spot(p); throw new Error(`the wheel did not come to rest at stop ${k} within a minute: the page is at ${raw.toFixed(2)}, in front is ${s}`); }); };
const laps = (p) => p.evaluate(() => { const box = (s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && +getComputedStyle(e).opacity > .3 && e.textContent.trim()).map((e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); });
  const say = box('.gs-wsay .gs-count,.gs-wname,.gs-wsay .gs-note').filter(() => +document.querySelector('.gs-wsay').style.opacity > .5), idx = box('.gs-windex'), f = document.querySelector('.gs-front'), front = f ? [f.getBoundingClientRect()] : [], hit = (a, b) => a.some((x) => b.some((y) => x.right > y.left + 1 && y.right > x.left + 1 && x.bottom > y.top + 1 && y.bottom > x.top + 1));
  const out = [], title = +document.querySelector('.gs-wlabel').style.opacity > .3 ? box('.gs-wlabel h2,.gs-wlabel p') : []; if (hit(title, idx)) out.push('title on list'); if (hit(say, idx)) out.push('words on list'); if (hit(say, front)) out.push('words on card'); if (hit(idx, front)) out.push('list on card');
  if ([...title, ...say, ...idx].some((x) => x.left < 0 || x.right > innerWidth || x.top < 0 || x.bottom > innerHeight)) out.push('words off the edge'); if (front.some((x) => x.left < 0 || x.right > innerWidth || x.top < 0 || x.bottom > innerHeight)) out.push('card off the edge'); return out; });
for (const [w, h] of [[1440, 900], [1280, 720], [966, 953], [1024, 500], [932, 430], [768, 1024], [390, 844], [375, 667]]) jobs.push(async () => {
  const { ctx, p } = await open(w, h, '');
  try {
    await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, 0); await p.waitForTimeout(500);
    const full = await until(() => p.evaluate(async () => { const c = [...document.querySelectorAll('.gs-wc')], r = c[0].firstChild.getBoundingClientRect(), v = c[0].querySelector('video'), t = v.currentTime; await new Promise((x) => setTimeout(x, 500)); return { fills: r.left <= 1 && r.right >= innerWidth - 1 && r.top <= 1 && r.bottom >= innerHeight - 1, plays: !v.paused && v.currentTime !== t && v.playbackRate === 1, alone: c.slice(1).every((x) => +x.style.opacity === 0 && x.style.pointerEvents === 'none') }; }), (f) => f.fills && f.plays && f.alone);
    log(full.fills && full.plays && full.alone, `Wheel: opens with the first film over the whole window @${w}x${h}`, JSON.stringify(full));
    const seen = [], bad = new Set((await laps(p)).map((x) => 'opening: ' + x));
    for (let k = 1; k <= N; k++) { await turnTo(p, k); seen.push(await until(() => p.evaluate(() => { const f = document.querySelector('.gs-front'), n = document.querySelector('.gs-wname').textContent, m = f && f.querySelector('.gs-m'); return f && f.getAttribute('aria-label') === 'Open ' + n && (m.tagName === 'VIDEO' || (m.complete && m.naturalWidth)) ? n : '?'; }), (n) => n !== '?')); (await laps(p)).forEach((x) => bad.add(seen[k - 1] + ': ' + x)); }
    log(new Set(seen).size === N && !seen.includes('?'), `Wheel: scrolling brings all ${N} to the front, each with its name and picture @${w}x${h}`, seen.filter((s) => s === '?').length + ' off');
    log(!bad.size, `Wheel: words, list, note and front card stay clear of each other @${w}x${h}`, [...bad].slice(0, 4).join('; '));
    await turnTo(p, 3); const way = await p.evaluate(async () => { const mid = (i) => { const b = document.querySelectorAll('.gs-wc')[i].getBoundingClientRect(); return b.top + b.height / 2; }, f = document.querySelector('.gs-front').getBoundingClientRect(), out = { up: mid(1), next: mid(3), front: f.top + f.height / 2, wide: f.width / innerWidth, tall: f.height / innerHeight }, y = scrollY; out.then = out.next; for (let i = 1; i <= 30; i++) { scrollTo({ top: y + i * 7, behavior: 'instant' }); /* a hand that keeps going: when it stops, the wheel goes back to its stop */ await new Promise((r) => requestAnimationFrame(r)); out.then = Math.min(out.then, mid(3)); } return out; });
    log(way.up < way.front && way.next > way.front && way.then < way.next - 10, `Wheel: the next screen waits below and comes up as the page goes down @${w}x${h}`, JSON.stringify(way, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)); log(way.wide > .77 || way.tall > .54, `Wheel: the screen in front is big @${w}x${h}`, `${Math.round(way.wide * 100)}% wide, ${Math.round(way.tall * 100)}% high`);
    await turnTo(p, 3); const y0 = await p.evaluate(() => scrollY), r = await p.evaluate(() => { const r = document.querySelector('.gs-front').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    if (w < 500) await p.touchscreen.tap(...r); else await p.mouse.click(...r); await opened(p); await p.waitForTimeout(700);
    const name = await p.evaluate(() => [document.querySelector('.gs-dlg').open, document.querySelector('.gs-dlg').textContent.includes(document.querySelector('.gs-wname').textContent)]);
    const big = await until(() => p.evaluate(() => { const w = document.querySelector('.gs-front').getBoundingClientRect(), v = [...document.querySelectorAll('.gs-dlg .gs-m')].filter((e) => e.getClientRects().length), b = v[0].getBoundingClientRect(); return { shown: v.length, grow: +(b.width / w.width).toFixed(2), runs: [...document.querySelectorAll('gacha-screens video')].filter((e) => !e.paused).map((e) => e === v[0] ? 'opened' : 'another') }; }), (b) => b.shown === 1 && b.grow > 1.02 && b.runs.join() === 'opened');
    log(big.shown === 1 && big.grow > 1.02 && big.runs.join() === 'opened', `Wheel: the opened picture is larger than on the wheel, and its film is the only one running @${w}x${h}`, JSON.stringify(big));
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    log(name[0] && name[1] && Math.abs(await p.evaluate(() => scrollY) - y0) < 3 && await p.evaluate(() => document.querySelector('.gs-wname').textContent) === seen[2], `Wheel: the front card opens, closing leaves it where it was @${w}x${h}`, String(name));
    log(!p.bad.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Wheel: nothing missing, no sideways slide @${w}x${h}`, p.bad.slice(0, 3).join(', '));
  } catch (e) { log(false, `Wheel @${w}x${h}`, e.message.split('\n')[0]); }
  await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, 0); await p.waitForTimeout(400);
  const now = () => p.evaluate(() => (document.querySelector('.gs-front') || { getAttribute: () => 'ring' }).getAttribute('aria-label')), comes = (what) => until(now, (n) => n === 'Open ' + what);
  await p.mouse.move(720, 450); for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(30); } await p.waitForTimeout(2600);
  const still = await until(() => p.evaluate(() => { const t = document.querySelector('.gs-front')?.getBoundingClientRect(); return t ? Math.abs(t.top + t.height / 2 - innerHeight * .46) : 1e3; }), (off) => off < 6), a = await now(); log(/^Open/.test(a) && still < 6, 'Wheel: a scroll that stops half way settles on a screen', `${a}, ${Math.round(still)}px off centre`);
  await p.evaluate(() => [...document.querySelectorAll('.gs-windex button')].find((b) => b.textContent === 'The deck').click()); await p.waitForTimeout(1600); log(await comes('The deck') === 'Open The deck', 'Wheel: a name in the list brings that screen to the front');
  await p.evaluate(() => document.querySelector('.gs-front').focus({ preventScroll: true })); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(1300); const d = await comes('Gold edge'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); await p.waitForTimeout(1500); log(d === 'Open Gold edge' && await comes('Refill ring') === 'Open Refill ring', 'Wheel: arrow keys turn it', `${d}, ${await now()}`);
  await p.mouse.move(720, 450); await p.mouse.down(); for (let i = 1; i <= 14; i++) { await p.mouse.move(720, 450 - i * 30); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(1500); log(await comes('The deck') === 'Open The deck' && !(await p.evaluate(() => document.querySelector('.gs-dlg').open)), 'Wheel: a mouse can pull it, and pulling does not open a screen', await now());
  await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, '', { reducedMotion: 'reduce' }); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, 5); await p.waitForTimeout(200);
  log(await p.evaluate(() => document.querySelector('.gs-wname').textContent === 'The deck' && [...document.querySelectorAll('gacha-screens video')].every((v) => v.paused)), 'Wheel, reduced motion: jumps screen to screen, films stay still'); await ctx.close();
});
/* what a second pair of eyes found before it went live */
const spot = (p) => p.evaluate(() => { const f = document.querySelector('.gs-front'), t = document.querySelector('.gs-tall'); return { s: f ? f.getAttribute('aria-label').slice(5) : 'ring', tilt: f ? Math.abs(parseFloat(/rotateX\((-?[\d.e-]+)/.exec(f.style.transform)[1])) : 0, y: Math.round(scrollY), raw: -t.getBoundingClientRect().top / ((t.offsetHeight - innerHeight) / document.querySelectorAll('.gs-wc').length) }; });
jobs.push(async () => {  /* edges: resize and turn the phone */
  const { ctx, p } = await open(1440, 900, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, 5); const got = [];
  for (const [w, h] of [[1100, 900], [760, 900], [1440, 900], [844, 390], [390, 844], [844, 390]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1500); const s = await until(() => spot(p), (s) => s.s === 'The deck' && s.tilt < .05); got.push(`${w}: ${s.s} ${s.tilt.toFixed(1)}`); }
  log(got.every((g) => /: The deck 0\.0$/.test(g)), 'Wheel, edges: a new window size or a turned phone keeps the same screen, straight', got.join(', '));
  await turnTo(p, N); await p.evaluate(() => scrollBy({ top: 1500, behavior: 'instant' })); await p.waitForTimeout(300); const y0 = await p.evaluate(() => document.querySelector('.gs-tall').getBoundingClientRect().bottom < 0); await p.setViewportSize({ width: 900, height: 900 }); await p.waitForTimeout(800);
  log(y0 && await p.evaluate(() => document.querySelector('.gs-tall').getBoundingClientRect().bottom < innerHeight), 'Wheel, edges: a new window size further down the page does not pull it back to the wheel'); await ctx.close();
});
jobs.push(async () => {  /* edges: keys and mouse */
  const { ctx, p } = await open(1440, 900, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, 3);
  await p.mouse.move(720, 450); await p.mouse.down(); for (let i = 1; i <= 14; i++) { await p.mouse.move(720, 450 - i * 30); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelector('.gs-front').focus({ preventScroll: true })); await p.keyboard.press('Enter');
  log(await opened(p), 'Wheel, edges: Enter opens the front screen after a mouse has pulled the wheel'); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  const took = []; await p.evaluate(() => addEventListener('keydown', (e) => { window.__took = e.defaultPrevented; }));
  for (const k of ['Control+ArrowDown', 'Meta+ArrowDown', 'Alt+ArrowDown', 'Shift+ArrowDown']) { await p.keyboard.press(k); if (await p.evaluate(() => window.__took)) took.push(k); }
  log(!took.length, 'Wheel, edges: Cmd, Ctrl, Alt or Shift with an arrow is left to the browser', took.join(', '));
  let y = -1; await until(async () => { const was = y; await p.waitForTimeout(700); y = (await spot(p)).y; return y === was; }, Boolean);  /* the browser's own key scrolling glides to a stop */
  await turnTo(p, 0); await p.evaluate(() => document.querySelector('.gs-windex button').focus({ preventScroll: true })); await p.keyboard.press('ArrowUp'); const up = await p.evaluate(() => window.__took);
  await turnTo(p, N); await p.keyboard.press('ArrowDown'); const down = await p.evaluate(() => window.__took);
  log(!up && !down, 'Wheel, edges: at either end the arrow keys scroll the page on', `${up}, ${down}`);
  await p.evaluate(() => scrollBy({ top: 2500, behavior: 'instant' })); await p.waitForTimeout(400); const y0 = (await spot(p)).y; await p.keyboard.press('ArrowUp'); await p.waitForTimeout(500); const y1 = (await spot(p)).y;
  log(Math.abs(y1 - y0) < 200, 'Wheel, edges: arrow keys further down the page do not jump back to the wheel', `${y1 - y0}px`); await ctx.close();
});
for (const look of all ? ['', 'c'] : ['']) jobs.push(async () => {  /* edges: reload half way */
  const { ctx, p } = await open(1440, 900, look); await p.waitForSelector('.gs-tall'); await p.waitForTimeout(600); const off = [];
  for (const d of [1260, 1700, 4500]) { await p.evaluate((d) => scrollTo({ top: scrollY + document.querySelector('.gs-tall').getBoundingClientRect().top + d, behavior: 'instant' }), d); await p.waitForTimeout(500); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.gs-tall'); await p.waitForTimeout(1200); off.push(Math.round(await until(() => p.evaluate((d) => -document.querySelector('.gs-tall').getBoundingClientRect().top - d, d), (x) => Math.abs(x) < 120))); }
  log(off.every((x) => Math.abs(x) < 120), `Wheel, edges: a reload comes back to the same place${look ? ' (long strip too)' : ''}`, off.join(', ') + 'px off'); await ctx.close();
});
for (const [w, h] of [[320, 568], [844, 390], [667, 375]]) jobs.push(async () => {  /* edges: the smallest phones, upright and on their side */
  const { ctx, p } = await open(w, h, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); const bad = new Set();
  for (const k of [0, 1, 3, 4, 6]) { await turnTo(p, k); await p.waitForTimeout(300); (await laps(p)).forEach((x) => bad.add(k + ': ' + x)); }
  log(!bad.size, `Wheel, edges: every word readable and inside the window @${w}x${h}`, [...bad].join('; ')); await ctx.close();
});
for (const [a, b] of [[[390, 844], [844, 390]], [[844, 390], [390, 844]]]) jobs.push(async () => {  /* edges: turning the phone while reading what comes after the wheel */
  const { ctx, p } = await open(a[0], a[1], ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); const off = [];
  for (const what of ['.gu-pair', '#films']) {
    await p.setViewportSize({ width: a[0], height: a[1] }); await p.waitForTimeout(500);
    await p.evaluate((s) => scrollTo({ top: scrollY + document.querySelector(s).getBoundingClientRect().top - 60, behavior: 'instant' }), what); await p.waitForTimeout(500);
    await p.setViewportSize({ width: b[0], height: b[1] }); await p.waitForTimeout(700);
    off.push(Math.round(await until(() => p.evaluate((s) => document.querySelector(s).getBoundingClientRect().top - 60, what), (x) => Math.abs(x) < (what === '#films' ? 320 : 120))));
  }
  log(Math.abs(off[0]) < 120 && Math.abs(off[1]) < 320, `Wheel, edges: turning the phone further down keeps what you were reading @${a}`, off.join(', ') + 'px off'); await ctx.close();
});
for (const [w, h] of [[667, 375], [1440, 900]]) jobs.push(async () => {  /* edges: the keyboard */
  const { ctx, p } = await open(w, h, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, 2);
  await p.evaluate(() => document.querySelector('.gs-front').focus({ preventScroll: true })); const y0 = await p.evaluate(() => scrollY);
  for (let i = 0; i < N; i++) await p.keyboard.press('Tab'); await p.waitForTimeout(500);
  log(await p.evaluate(() => scrollY) === y0 && await p.evaluate(() => !!document.activeElement.closest('.gs-windex')), `Wheel, edges: Tab through the list does not turn the wheel @${w}`);
  await p.evaluate(() => document.querySelector('.gs-front').focus({ preventScroll: true })); await turnTo(p, 5); await p.waitForTimeout(200);
  const o = await p.evaluate(() => ({ same: document.activeElement === document.querySelector('.gs-front'), reach: [...document.querySelectorAll('.gs-wc')].filter((c) => c.getAttribute('aria-hidden') !== 'true').length, empty: [...document.querySelectorAll('#gacha h2,#gacha h3')].filter((e) => e.getClientRects().length && !e.textContent.trim()).length }));
  await p.keyboard.press('Enter'); await opened(p); const [cap, name] = await p.evaluate(() => [document.querySelector('.gs-dlg').open && document.querySelector('.gs-dlg .gs-cap').textContent, document.querySelector('.gs-wname').textContent]);
  log(o.same && o.reach === 1 && !o.empty && cap === name, `Wheel, edges: the keyboard stays with the screen in front and opens that one @${w}`, `${JSON.stringify(o)}, ${cap} / ${name}`); await ctx.close();
});
for (const [w, h] of [[768, 1024], [1024, 768], [390, 844]]) for (const k of [0, 3]) jobs.push(async () => {  /* edges: the film goes on after a tablet or phone is turned */
  const { ctx, p } = await open(w, h, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, k); await p.waitForTimeout(500);
  const runs = () => until(() => p.evaluate(() => [...document.querySelectorAll('gacha-screens video')].filter((v) => !v.paused).length), (n) => n === 1), a = await runs(); await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(1200);
  log(a === 1 && await runs() === 1, `Wheel, edges: the film goes on after the screen is turned @${w}x${h}, stop ${k}`, `${a}, ${await runs()}`); await ctx.close();
});
for (const go of all ? ['a', 'b', 'c'] : ['a']) jobs.push(async () => {  /* edges: the keyboard gets into the wheel from the page above */
  const { ctx, p } = await open(1440, 900, 'd&go=' + go); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await turnTo(p, 0, go === 'a' /* the two others turn by themselves until you scroll */); await p.waitForTimeout(300);
  await p.evaluate(() => { const l = [...document.querySelectorAll('a[href],button')].filter((e) => e.getClientRects().length && document.querySelector('.gs-tall').compareDocumentPosition(e) & 2); for (const e of l.reverse()) { e.focus({ preventScroll: true }); if (document.activeElement === e) break; } }); await p.keyboard.press('Tab');  /* the closed menu's links come last but take no focus */
  await p.waitForTimeout(400);
  const o = await until(() => p.evaluate(() => [document.activeElement.textContent, getComputedStyle(document.querySelector('.gs-windex')).opacity]), (o) => o[1] === '1');
  log(o[0] === 'The sign-in' && o[1] === '1', `Wheel, edges: Tab reaches the list before the wheel opens, and shows it (opening ${go})`, o.join(', ')); await ctx.close();
});
/* the two other openings: every screen is there, the title is readable, and both open into the same wheel */
for (const go of all ? ['b', 'c'] : []) for (const [w, h] of [[1440, 900], [966, 953], [844, 390], [390, 844], [320, 568]]) jobs.push(async () => {
  const { ctx, p } = await open(w, h, 'd&go=' + go); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400); await p.evaluate(() => scrollTo({ top: scrollY + document.querySelector('.gs-tall').getBoundingClientRect().top, behavior: 'instant' })); await p.waitForTimeout(500); const worst = [];
  for (let i = 0; i < 10; i++) { worst.push(await p.evaluate((go) => { const g = document.createRange(); g.selectNodeContents(document.querySelector('.gs-wlabel h2')); const t = g.getBoundingClientRect(), c = [...document.querySelectorAll('.gs-wf')].map((x) => x.getBoundingClientRect()); return { seen: c.filter((x) => x.right > 30 && x.left < innerWidth - 30 && x.bottom > 20 && x.top < innerHeight - 20).length, gap: Math.round(Math.min(...c.map((x) => Math.max(x.left - t.right, t.left - x.right, x.top - t.bottom, t.top - x.bottom)))), at: Math.round(c[0].left + c[0].top) }; }, go)); await p.waitForTimeout(1000); }  /* ten seconds: by then each picture stands where the next one stood */
  log(worst.every((x) => x.seen === N && x.gap > -14) && worst[0].at !== worst[9].at, `Wheel, other opening ${go}: all ${N} around the title, turning by themselves @${w}x${h}`, JSON.stringify(worst)); await turnTo(p, 2); const bad = await laps(p); log(!bad.length && (await spot(p)).s === 'Demo pack' && !p.bad.length, `Wheel, other opening ${go}: opens into the same wheel @${w}x${h}`, bad.join('; ')); await ctx.close();
});
/* the dust canvas is window sized and walks along with the window */
jobs.push(async () => {
  const { ctx, p } = await open(390, 844, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(800); const bad = [];
  /* on a slow machine the page runtime writes the style the canvas has in the page once more, after the dust has started */
  await p.evaluate(() => { const c = document.querySelector('canvas[data-gdust]'); c.style.height = '100%'; c.style.transform = ''; });
  const H = await p.evaluate(() => document.querySelector('canvas[data-gdust]').parentNode.offsetHeight);
  for (const k of [0, .5, 1, .2, .8]) {
    await p.evaluate((k) => { const s = document.querySelector('canvas[data-gdust]').parentNode; scrollTo({ top: scrollY + s.getBoundingClientRect().top + k * (s.offsetHeight - innerHeight), behavior: 'instant' }); }, k); await p.waitForTimeout(350);
    const r = await until(() => p.evaluate(() => { const c = document.querySelector('canvas[data-gdust]'), b = c.getBoundingClientRect(), s = c.height / b.height, d = c.getContext('2d').getImageData(0, Math.max(0, Math.round(-b.top * s)), c.width, Math.round(innerHeight * s)).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return { covers: b.top <= 1 && b.bottom >= innerHeight - 1, tall: b.height, n }; }), (r) => r.covers && r.n >= 40);
    if (!r.covers || r.tall > 2400 || r.n < 40) bad.push(k + ': ' + JSON.stringify(r));
  }
  log(H > 3000 && !bad.length, 'Wheel: the dust is painted only around the window and is there wherever you scroll', bad.join('; ')); await ctx.close();
});
/* a 120 Hz screen draws twice as often as a 60 Hz one; the wheel must not turn twice as fast on it */
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, ''); await p.waitForSelector('.gs-wc'); await p.waitForTimeout(400);
  const after = async (hz) => {
    await turnTo(p, 0); await p.waitForFunction(() => /^translateZ\(-?0px\)$/.test(document.querySelector('.gs-wdrum').style.transform));  /* fully at rest */
    return p.evaluate(async (hz) => {
      const real = requestAnimationFrame, q = []; window.requestAnimationFrame = (f) => q.push(f);
      const t = document.querySelector('.gs-tall'); let now = performance.now();
      scrollTo({ top: scrollY + t.getBoundingClientRect().top + 5 * (t.offsetHeight - innerHeight) / document.querySelectorAll('.gs-wc').length, behavior: 'instant' });
      while (!q.length) await new Promise((r) => real(r));
      for (let i = 0; i < .2 * hz; i++) { now += 1000 / hz; q.splice(0).forEach((f) => f(now)); }
      const a = +/rotateX\((-?[\d.]+)deg/.exec(document.querySelector('.gs-wc').style.transform)[1];
      window.requestAnimationFrame = real; q.splice(0).forEach((f) => real(f)); return a;
    }, hz);
  };
  const a = await after(60), b = await after(120);
  log(Math.abs(a) > 60 && Math.abs(a - b) < 14, 'Wheel: turns at the same speed on a 60 and a 120 Hz screen', `after 0.2 s the first card stands at ${Math.round(a)} and ${Math.round(b)} degrees`); await ctx.close();
});
/* the other pages do not get it */
for (const path of ['/', '/about', '/oeru', '/land-of-hope']) jobs.push(async () => {
  const ctx = await browser.newContext(), p = await ctx.newPage(), got = []; p.on('request', (r) => { if (/gameui\/gs\/|mark-still/.test(r.url())) got.push(r.url()); });
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  log(!got.length && !(await p.evaluate(() => { const g = document.querySelector('gacha-screens'); return g && g.getClientRects().length > 0; })), `Nothing extra on ${path}`, `${got.length} files`); await p.close();
});
/* node tests/gacha-screens.mjs <url> 'Long strip' runs only the jobs whose text has it. Without that: what visitors see, and that is look D with
   opening A. Before another one goes live: LOOKS=all node tests/gacha-screens.mjs. PART=2/6 is every sixth job starting with the second. */
const only = process.argv[3], [part, parts] = (process.env.PART || '1/1').split('/').map(Number);
const mine = jobs.filter((job) => only ? String(job).includes(only) : all || !/open\([^)]*'[abc]'|gs=[abc]/.test(job)).filter((job, i) => i % parts === part - 1);
for (const job of mine) { // one page at a time: two on one processor need three times as long for the same, four need fifteen times
  await job().catch((e) => log(false, 'A check stopped', e.message.split('\n')[0]));
  for (const ctx of browser.contexts()) await ctx.close(); // the page of a check that stopped half way
}
await browser.close();
console.log(`\n${rows.filter(Boolean).length}/${rows.length} passed`);
process.exit(rows.every(Boolean) ? 0 : 1);

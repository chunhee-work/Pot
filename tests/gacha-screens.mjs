// Every screen of the live game on /the-chill-gallery. Live is C, the long strip (Chun Hee picked it 2026-12-23):
// 16 screens roll past sideways, any of them opens and steps through all 38. ?gs=a (one window) and ?gs=b (collection) stay.
// Run: node tests/gacha-screens.mjs [baseUrl]   (default http://localhost:8080)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const base = (process.argv[2] || 'http://localhost:8080').replace(/\/+$/, '');
const browser = await pw.chromium.launch();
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
      await p.waitForFunction(() => [...document.querySelectorAll('.gs-m:not(.gs-old)')].every((m) => getComputedStyle(m).opacity > .9 && (m.tagName === 'VIDEO' || (m.complete && m.naturalWidth))), null, { timeout: 20000 }).catch(() => {});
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
  await p.evaluate(() => [...document.querySelectorAll('.gs-i')].find((b) => b.textContent === 'The Gallery Guide').click()); await p.waitForTimeout(900); await p.waitForFunction(() => !document.querySelector('.gs-win .gs-old'), null, { timeout: 20000 });
  const box = await p.locator('.gs-win .gs-sc').boundingBox(); await p.mouse.move(box.x + 200, box.y + 200); const y0 = await p.evaluate(() => scrollY);
  await p.mouse.wheel(0, 400); await p.waitForFunction(() => document.querySelector('.gs-win .gs-sc').scrollTop > 200, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(500);
  const r = await p.evaluate(() => [document.querySelector('.gs-win .gs-sc').scrollTop, scrollY]);
  log(r[0] > 200 && Math.abs(r[1] - y0) < 3, 'A long page scrolls inside its window', `${Math.round(r[0])}px inside, page moved ${Math.round(r[1] - y0)}px`);
  await p.focus('.gs-win .gs-sc'); log(await p.evaluate(() => document.activeElement.matches('.gs-win .gs-sc')), 'The window can be scrolled from the keyboard'); await p.evaluate(() => { const s = document.activeElement; s.scrollTop = s.scrollHeight; });
  log(await p.waitForFunction(() => !document.querySelector('.gs-win .gs-f').classList.contains('gs-more'), null, { timeout: 5000 }).then(() => true, () => false), 'The fade goes away at the end');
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
  await p.locator('.gs-card:visible').first().hover(); log(b0 === await bg(), `Collection: the page keeps its colour under the mouse @${w}`);
  await p.evaluate(() => addEventListener('click', () => { window.y0 = scrollY; }, { capture: true, once: true }));  /* read at the click itself: .click() may first scroll the card into view */
  await p.locator('.gs-card:visible').first().click(); await p.waitForTimeout(700); const y0 = await p.evaluate(() => window.y0);
  const o = await p.evaluate(() => { const d = document.querySelector('.gs-dlg'), r = d.getBoundingClientRect(); return { open: d.open, t: d.querySelector('.gs-cap').textContent, fits: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && (r.bottom <= innerHeight + 1) }; });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const c = await p.evaluate(() => !document.querySelector('.gs-dlg').open && document.activeElement.classList.contains('gs-card') && !document.body.style.overflow), y1 = await p.evaluate(() => scrollY);
  log(Math.abs(y1 - y0) < 3, `Collection: the page is where it was after closing @${w}`, `${Math.round(y0)} → ${Math.round(y1)}`);
  log(n === 7 && o.open && o.fits && c, `Collection: filter, open, Escape @${w}`, `${n} in Battle, opened ${o.t}, fits ${o.fits}, closed ${c}`);
  log(!p.bad.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Collection: nothing missing, no sideways slide @${w}`, p.bad.slice(0, 3).join(', ')); await ctx.close();
});
/* C, the live one: no flag in the address */
for (const [w, h] of [[1440, 900], [1280, 720], [390, 844]]) jobs.push(async () => {
  const { ctx, p } = await open(w, h); const free = w < 900;
  try {
    await p.waitForSelector('gacha-screens.gs-c .gs-track'); await p.waitForTimeout(500); await top(p);
    const to = (k) => p.evaluate(([k, free]) => { const t = document.querySelector('.gs-tall'), r = t.getBoundingClientRect(), q = document.querySelector('.gs-track'); if (free) q.scrollLeft = (q.scrollWidth - q.clientWidth) * k; else scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * k, behavior: 'instant' }); }, [k, free]);
    const x = () => p.evaluate(() => document.querySelectorAll('.gs-fig')[15].getBoundingClientRect().left), a = await x(), whole = new Set();
    for (let k = 0; k <= 40; k++) { await to(k / 40); await p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(f))))); (await p.evaluate(() => [...document.querySelectorAll('.gs-fig')].map((f, i) => { const r = f.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && (r.bottom <= innerHeight + 1) ? i : -1; }).filter((i) => i >= 0))).forEach((i) => whole.add(i)); }
    log(whole.size === 16, `Long strip: each of the 16 is seen whole on the way @${w}`, [...Array(16).keys()].filter((i) => !whole.has(i)).join(', '));
    await p.waitForFunction(() => [...document.querySelectorAll('.gs-fig img')].every((m) => m.complete && m.naturalWidth), null, { timeout: 8000 }).catch(() => {});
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
  const { ctx, p } = await open(1440, 900, '', { reducedMotion: 'reduce' });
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
  const { ctx, p } = await open(w, h); await p.waitForSelector('.gs-shot'); await p.waitForTimeout(400); await top(p); await p.evaluate(() => document.querySelectorAll('.gs-shot')[6].click()); await p.waitForTimeout(900);
  const see = () => p.evaluate(() => { const d = document.querySelector('.gs-dlg'), q = (s) => d.querySelector(s).getBoundingClientRect(), x = q('[aria-label="Close"]'), n = q('.gs-note'), v = q('.gs-view'); return { at: d.scrollTop, close: x.top >= 0 && x.bottom <= innerHeight && x.right <= innerWidth, note: n.width > 240, cut: v.top < 0 && !d.scrollTop, all: v.bottom <= innerHeight + 40 || d.scrollHeight > d.clientHeight, wide: d.scrollWidth <= d.clientWidth }; });
  const a = await see(); await p.evaluate(() => { const d = document.querySelector('.gs-dlg'); d.scrollTop = 9999; }); const b = await see();
  log(a.at === 0 && a.close && b.close && a.note && !a.cut && a.all && a.wide, `Long strip: an opened screen can be read and closed @${w}x${h}`, JSON.stringify(a)); await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900); await p.waitForSelector('.gs-shot'); await p.setViewportSize({ width: 720, height: 900 }); await p.waitForTimeout(600);
  const s = () => p.evaluate(() => [Math.max(...[...document.querySelectorAll('.gs-shot')].map((b) => b.offsetWidth)), document.querySelector('.gs-tall').offsetHeight, document.querySelector('.gs-c').classList.contains('gs-free')]), a = await s();
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(600); const b = await s();
  log(a[0] < 700 && a[1] < 1000 && a[2] && b[1] > 6000 && !b[2], 'Long strip: follows a window made narrow and wide again', `${a} | ${b}`); await ctx.close();
});
jobs.push(async () => {
  const { ctx, p } = await open(1440, 900, '', { reducedMotion: 'reduce' }); await p.waitForSelector('.gs-track'); await p.waitForTimeout(300);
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
  const seen = []; for (const look of ['0', 'c']) { const { ctx, p } = await open(1280, 800, look); await p.waitForTimeout(1500);
    seen.push(await p.evaluate(() => { const e = [...document.querySelectorAll('#gacha .gu-h')].find((x) => /pack screen/.test(x.textContent)); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 120, behavior: 'instant' }); return new Promise((r) => { let tries = 0; const look = () => { const c = document.querySelector('canvas[data-gdust]'), b = c.getBoundingClientRect(), s = c.height / b.height, d = c.getContext('2d').getImageData(0, Math.round(-b.top * s), c.width, Math.round(innerHeight * s)).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; if (n > 40 || ++tries > 12) r(n); else setTimeout(look, 300); }; setTimeout(look, 900); }); })); await ctx.close(); }
  log(seen[1] / seen[0] > .7 && seen[1] / seen[0] < 1.4, 'Long strip: the dust behind the page is as dense as without it', seen.join(' / '));
});
/* the other pages do not get it */
for (const path of ['/', '/about', '/oeru', '/land-of-hope']) jobs.push(async () => {
  const p = await browser.newPage(); const got = []; p.on('request', (r) => { if (/gameui\/gs\/|mark-still/.test(r.url())) got.push(r.url()); });
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  log(!got.length && !(await p.evaluate(() => { const g = document.querySelector('gacha-screens'); return g && g.getClientRects().length > 0; })), `Nothing extra on ${path}`, `${got.length} files`); await p.close();
});
/* node tests/gacha-screens.mjs <url> 'Long strip' runs only the jobs whose text has it */
if (process.argv[3]) for (let i = jobs.length; i--;) if (!String(jobs[i]).includes(process.argv[3])) jobs.splice(i, 1);
const run = async () => { while (jobs.length) await jobs.shift()().catch((e) => log(false, 'A check stopped', e.message.split('\n')[0])); };
await Promise.all([run(), run(), run(), run(), run()]);
await browser.close();
console.log(`\n${rows.filter(Boolean).length}/${rows.length} passed`);
process.exit(rows.every(Boolean) ? 0 : 1);

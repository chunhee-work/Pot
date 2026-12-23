// "Every screen, in one window" on /the-chill-gallery (Chun Hee, 2026-12-23): all 38 screens of the live game open,
// nothing is cut off, it runs by itself and stops the moment someone takes over.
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
  const { ctx, p } = await open(w, h);
  try {
    await p.waitForSelector('gacha-screens .gs-view'); await p.waitForTimeout(600); await top(p); await p.waitForTimeout(500);
    const first = await at(p); await p.waitForFunction((f) => document.querySelector('.gs-count').textContent !== f, first, { timeout: 25000 });
    log(true, `It moves to the next screen by itself @${w}`);
    const seen = [];
    for (let i = 0; i < 38; i++) {
      await p.click('[aria-label="Next screen"]');
      await p.waitForFunction(() => [...document.querySelectorAll('.gs-m:not(.gs-old)')].every((m) => getComputedStyle(m).opacity > .9 && (m.tagName === 'VIDEO' || (m.complete && m.naturalWidth))), null, { timeout: 4000 }).catch(() => {});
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
  const { ctx, p } = await open(1440, 900);
  await p.waitForSelector('gacha-screens .gs-view'); await p.waitForTimeout(500); await top(p);
  await p.evaluate(() => [...document.querySelectorAll('.gs-i')].find((b) => b.textContent === 'The Gallery Guide').click()); await p.waitForTimeout(900);
  const box = await p.locator('.gs-win .gs-sc').boundingBox(); await p.mouse.move(box.x + 200, box.y + 200); const y0 = await p.evaluate(() => scrollY);
  await p.mouse.wheel(0, 400); await p.waitForTimeout(500);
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
  const { ctx, p } = await open(1440, 900, '', { reducedMotion: 'reduce' });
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
  await p.locator('.gs-card:visible').first().hover(); log(b0 === await bg(), `Collection: the page keeps its colour under the mouse @${w}`); const y0 = await p.evaluate(() => scrollY); await p.locator('.gs-card:visible').first().click(); await p.waitForTimeout(700);
  const o = await p.evaluate(() => { const d = document.querySelector('.gs-dlg'), r = d.getBoundingClientRect(); return { open: d.open, t: d.querySelector('.gs-cap').textContent, fits: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && (r.bottom <= innerHeight + 1) }; });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const c = await p.evaluate(() => !document.querySelector('.gs-dlg').open && document.activeElement.classList.contains('gs-card') && !document.body.style.overflow), y1 = await p.evaluate(() => scrollY);
  log(Math.abs(y1 - y0) < 3, `Collection: the page is where it was after closing @${w}`, `${Math.round(y0)} → ${Math.round(y1)}`);
  log(n === 7 && o.open && o.fits && c, `Collection: filter, open, Escape @${w}`, `${n} in Battle, opened ${o.t}, fits ${o.fits}, closed ${c}`);
  log(!p.bad.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Collection: nothing missing, no sideways slide @${w}`, p.bad.slice(0, 3).join(', ')); await ctx.close();
});
for (const w of [1440, 390]) jobs.push(async () => {
  const { ctx, p } = await open(w, w < 500 ? 844 : 900, 'c');
  await p.waitForSelector('.gs-track'); await p.waitForTimeout(500); await top(p);
  const x = (s) => p.evaluate((s) => document.querySelectorAll('.gs-fig')[s].getBoundingClientRect().left, s), a = await x(15);
  if (w > 900) await p.evaluate(() => { const t = document.querySelector('.gs-tall'); scrollTo({ top: scrollY + t.getBoundingClientRect().top + t.offsetHeight - innerHeight, behavior: 'instant' }); });
  else await p.evaluate(() => { const t = document.querySelector('.gs-track'); t.scrollLeft = t.scrollWidth; });
  await p.waitForTimeout(600); const b = await x(15), end = await p.evaluate(() => [...document.querySelectorAll('.gs-fig')].pop().getBoundingClientRect().right <= innerWidth + 1);
  log(b < a - 2000 && end, `Long strip: runs to its last screen @${w}`, `${Math.round(a - b)}px`);
  log(!p.bad.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Long strip: nothing missing, no sideways slide @${w}`, p.bad.slice(0, 3).join(', ')); await ctx.close();
});
/* the other pages do not get it */
for (const path of ['/', '/about', '/oeru', '/land-of-hope']) jobs.push(async () => {
  const p = await browser.newPage(); const got = []; p.on('request', (r) => { if (/gameui\/gs\//.test(r.url())) got.push(r.url()); });
  await p.goto(base + path, { waitUntil: 'load' }); await p.waitForTimeout(1500);
  log(!got.length && !(await p.evaluate(() => { const g = document.querySelector('gacha-screens'); return g && g.getClientRects().length > 0; })), `Nothing extra on ${path}`, `${got.length} files`); await p.close();
});
const run = async () => { while (jobs.length) await jobs.shift()().catch((e) => log(false, 'A check stopped', e.message.split('\n')[0])); };
await Promise.all([run(), run(), run(), run(), run()]);
await browser.close();
console.log(`\n${rows.filter(Boolean).length}/${rows.length} passed`);
process.exit(rows.every(Boolean) ? 0 : 1);

// The mark on /the-chill-gallery must simply be there (Chun Hee, 2026-12-23): no fade-in, no double image
// when the live 3D takes over from the still, and clear of the headline on a desktop.
// Run: node tests/gacha-mark.mjs [baseUrl]   (default http://localhost:8080)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const base = (process.argv[2] || 'http://localhost:8080').replace(/\/+$/, '');
const browser = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const rows = [];
const log = (ok, name, detail) => { rows.push(ok); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  — ' + detail : '')); };

for (const [w, h] of [[1489, 1431], [1440, 900], [1280, 800], [1024, 768], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500 });
  ctx.setDefaultTimeout(60000); // a slow machine draws one or two pictures a second
  const p = await ctx.newPage();
  let release; const gate = new Promise((r) => { release = r; });
  await p.route('**/gacha-logo-*.glb', async (r) => { await gate; r.continue(); });
  await p.addInitScript(() => {
    window.__s = [];
    const raf = window.requestAnimationFrame.bind(window), q = (s) => document.querySelector(s);
    const live = () => { const c = q('canvas[data-gmark]'); return !!c && c.style.opacity === '1'; };
    // hold everything on the first live frame, so it can be compared with the still
    window.requestAnimationFrame = (f) => raf((t) => { if (!(window.__hold && live())) f(t); });
    (function tick() {
      const c = q('canvas[data-gmark]'), i = q('img[data-gstill]'), t = q('gacha-hero h2');
      if (c && i && t && t.getClientRects().length)
        window.__s.push([+getComputedStyle(i).opacity, +getComputedStyle(c).opacity, i.complete && i.naturalWidth > 0]);
      raf(tick);
    })();
  });
  try {
    await p.goto(base + '/the-chill-gallery', { waitUntil: 'load' });
    await p.addStyleTag({ content: 'canvas[data-gdust]{visibility:hidden}nav,gacha-hero>div{visibility:hidden!important}' });
    await p.waitForFunction(() => window.__s.length > 20);
    await p.waitForTimeout(1200);
    await p.evaluate(() => { window.__hold = true; });
    const still = (await p.screenshot()).toString('base64');
    release();
    await p.waitForFunction(() => document.querySelector('canvas[data-gmark]').style.opacity === '1', null, { polling: 100 });
    await p.waitForTimeout(1200);
    const first = (await p.screenshot()).toString('base64');
    const r = await p.evaluate(async ([a, b]) => {
      const px = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode();
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
        return x.getImageData(0, 0, c.width, c.height); };
      const A = await px(a), B = await px(b); let big = 0, on = 0, right = 0, left = 1e9;
      const box = document.querySelector('canvas[data-gmark]').getBoundingClientRect();
      for (let y = Math.max(0, box.top | 0); y < Math.min(A.height, box.bottom); y++) for (let x = Math.max(0, box.left | 0); x < Math.min(A.width, box.right); x++) {
        const k = (y * A.width + x) * 4, m = B.data[k] > 90; if (m || A.data[k] > 90) { on++; if (Math.abs(A.data[k] - B.data[k]) > 40) big++; }
        if (m && B.data[k] - B.data[k + 1] > -12) { right = Math.max(right, x); left = Math.min(left, x); } }
      const s = window.__s, words = [...document.querySelectorAll('gacha-hero>div>*')].flatMap((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()]; });
      return { part: s.filter((v) => v[0] % 1 || v[1] % 1).length, both: s.filter((v) => v[0] + v[1] !== 1).length, late: s.filter((v) => !v[2]).length, n: s.length,
        off: big / on, left, right, words: Math.max(...words.map((q) => q.right)), vw: innerWidth };
    }, [still, first]);
    log(r.part === 0 && r.both === 0, `The mark never fades @${w}`, `${r.part} half-faded frames of ${r.n}`);
    log(r.late <= (/localhost/.test(base) ? 0 : 2),  /* over a real network it may land a frame after the words */
      `The mark is there with the words @${w}`, `${r.late} frames without it`);
    log(r.off < 0.05, `The 3D takes over with no double image @${w}`, `${(r.off * 100).toFixed(1)}% of the mark changes (edge pixels only below 5%)`);
    if (w > 880) log(r.right > r.left && r.left - r.words >= w * 0.03 && r.right <= w * 0.9, `The mark clears the headline @${w}`,
      `${Math.round(r.left - r.words)}px after the words, ${Math.round(w - r.right)}px to the edge`);
  } catch (e) { log(false, `The mark @${w}`, e.message.split('\n')[0]); }
  await ctx.close();
}
await browser.close();
console.log(`${rows.filter(Boolean).length}/${rows.length} passed`);
process.exit(rows.every(Boolean) ? 0 : 1);

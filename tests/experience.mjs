// Home, About and CV must show the same work history, the one in experience.js, with and without JavaScript.
// Run: node tests/serve.mjs, then node tests/experience.mjs [baseUrl]   (default http://localhost:8080)
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const { chromium } = pw;
const base = process.argv[2] || 'http://localhost:8080';
const pick = {
  // home now shows the About timeline itself (Chun Hee, 2026-11-21); only count rows a visitor can see
  '/': () => [...document.querySelectorAll('[data-exp="about"] li')].filter(l => l.getClientRects().length).map(l => l.innerText.replace(/\s+/g, ' ').trim()),
  '/about': () => [...document.querySelectorAll('[data-exp="about"] li')].map(l => l.innerText.replace(/\s+/g, ' ').trim()),
  '/cv': () => [...document.querySelectorAll('[data-exp="cv"] .item')].map(l => l.innerText.replace(/\s+/g, ' ').trim()),
};
const eduSel = { '/': '[data-exp="about-edu"]', '/about': '[data-exp="about-edu"]', '/cv': '[data-exp="cv-edu"]' };
const blocks = (pg) => pg.locator('[data-exp]').evaluateAll((all) => all.map((e) => [e.dataset.exp, e.textContent.replace(/\s+/g, ' ').trim()]));
const b = await chromium.launch();
let fail = 0;
for (const [path, fn] of Object.entries(pick)) {
  // the copy written into the page, for readers without JavaScript
  const plain = await b.newPage({ javaScriptEnabled: false });
  await plain.goto(base + path, { waitUntil: 'load' });
  const written = await blocks(plain);
  const pg = await b.newPage();
  await pg.goto(base + path + '?impact=0', { waitUntil: 'load' });
  const look = async () => {
    const { roles, education } = await pg.evaluate(() => window.EXPERIENCE);
    const rows = await pg.evaluate(fn);
    const bad = [];
    // every role, with its own dates, on every page, in the same order
    if (rows.length !== roles.length || !roles.length) bad.push(rows.length + ' rows, expected ' + roles.length);
    roles.forEach((r, i) => { const want = [r.when, r.title, r.org, r.brand].filter(Boolean); if (!rows[i] || !want.every((x) => rows[i].toLowerCase().includes(x.toLowerCase()))) bad.push('row ' + (i + 1) + ' ≠ ' + want.join(' / ')); });
    if (rows.some((t) => /SML Academy|Fashion/.test(t))) bad.push('education inside the experience list');
    const edu = await pg.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : ''; }, eduSel[path]);
    if (!education.length || !education.every((e) => [e.course, e.school, e.when].every((x) => edu.includes(x)))) bad.push('education block');
    const imp = await pg.evaluate(() => document.querySelectorAll('.exp-imp,.wk-imp,.cv-imp,.imp-todo').length);
    if (imp) bad.push(imp + ' impact blocks rendered');
    (await blocks(pg)).forEach(([name, text], i) => { if (written[i]?.[1] !== text) bad.push(`the copy of "${name}" written into the page is not the same`); });
    return bad;
  };
  // the page is still being put together after it loaded, on a slow machine for many seconds: what counts is what stays
  let bad;
  for (let fine = 0, left = 15; fine < 2 && left; left--) { await pg.waitForTimeout(1200); bad = await look(); fine = bad.length ? 0 : fine + 1; }
  console.log(`${bad.length ? 'FAIL' : 'PASS'} ${path} shows the work history in experience.js${bad.length ? '  — ' + bad.join('; ') : ''}`);
  if (bad.length) fail++;
  await pg.close(); await plain.close();
}
await b.close();
process.exit(fail ? 1 : 0);

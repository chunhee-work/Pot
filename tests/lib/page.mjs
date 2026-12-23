// What a test with a browser starts with.
//
// A NEW TEST is a new file in tests/ (not more lines in an old one: two threads would change the same place). It is run without being
// named anywhere. This is a whole one:
//
//   import { check, done, open, settles } from './lib/page.mjs';
//   const p = await open('/cv', 390), there = (url) => url.endsWith('/contact');
//   await p.click('text=Contact');
//   check(there(await settles(() => p.url(), there)), 'Contact on the CV opens the contact page');
//   await done();
//
// Without your change it is red, with it green: try both (node tests/all.mjs <its name> starts the site too). The machine may draw one
// picture a second, so never count milliseconds, and never judge after a fixed time: `until` waits for what should happen, `settles` also
// looks whether it stays so. Check only what a visitor can see. Playwright is there on Claude's cloud machines; no npm install here, the
// site has no package.json.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let pw; for (const from of ['playwright', '/opt/node-tools/node_modules/playwright']) try { pw ??= require(from); } catch { /* the next one */ }
if (!pw) { console.log('FAIL nothing was tested: Playwright is not on this machine. Run it on one of Claude\'s cloud machines, they have it'); process.exit(1); }
export const { chromium } = pw;
/** The address of the site: the first argument of the test. */
export const base = (process.argv[2] || 'http://localhost:8080').replace(/\/+$/, '');
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Gives a busy machine a minute for a page or a click. Without a graphics card it paints every point by itself: half as sharp is much
    quicker. What looks at colours needs `deviceScaleFactor: 1`, and so does a click into a player of another site: half as sharp, it lands beside. */
export function patient(browser) {
  const fresh = browser.newContext.bind(browser);
  browser.newContext = async (more) => { const ctx = await fresh({ deviceScaleFactor: .5, ...more }); ctx.setDefaultTimeout(60000); return ctx; };
  return browser;
}
/** Looks again and again until it is `ok`, for up to half a minute, and returns what it saw last. */
export async function until(look, ok, ms = 30000) {
  const began = Date.now(); let r = await look();
  while (!ok(r) && Date.now() - began < ms) { await pause(100); r = await look(); }
  return r;
}
/** The same, and looks once more a moment later: did it stay so? */
export async function settles(look, ok) { await until(look, ok); await pause(800); return look(); }

let browser, bad = 0;
/** A page of the site, as wide as a phone (below 500) or a computer. It closes the one before: two at a time take three times as long. */
export async function open(path, width = 1280, more = {}) {
  browser ??= patient(await chromium.launch());
  for (const before of browser.contexts()) await before.close();
  const phone = width < 500, ctx = await browser.newContext({ viewport: { width, height: phone ? 844 : 800 }, isMobile: phone, hasTouch: phone, ...more });
  const p = await ctx.newPage(); await p.goto(base + path, { waitUntil: 'load' }); return p;
}
export function check(ok, name, detail) { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? `  — ${detail}` : ''}`); }
export async function done() { await browser?.close(); process.exit(bad ? 1 : 0); }

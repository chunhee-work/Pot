// Visitors download Chun-Hee-Lim-CV.pdf. It is a print of /cv, on one page: after a change there it has to be printed again.
// To print it: node tests/serve.mjs, then node tests/cv-pdf.mjs http://localhost:8080 print
// Without that word it is a test, like the others: do the two still say the same, and lead to the same places?
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { base, check, done, open } from './lib/page.mjs';

const theirs = fileURLToPath(new URL('../Chun-Hee-Lim-CV.pdf', import.meta.url)), dir = mkdtempSync(path.join(tmpdir(), 'cv-')), mine = path.join(dir, 'cv.pdf');
const site = new URL(/<loc>(.*?)</.exec(readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8'))[1]).origin;
const p = await open('/cv'); // printed under the address of the live site: else its links would lead to this computer
await p.context().route(`${site}/**`, async (r) => r.fulfill({ response: await r.fetch({ url: r.request().url().replace(site, base) }) }));
await p.goto(`${site}/cv`); await p.evaluate(() => document.fonts.ready);
await p.pdf({ path: process.argv[3] === 'print' ? theirs : mine, preferCSSPageSize: true, printBackground: true });
if (process.argv[3] === 'print') { console.log('Printed. Look at it, then commit it'); await done(); }

const words = (file) => { try { return execFileSync('pdftotext', ['-raw', file, '-'], { encoding: 'utf8' }); } catch (e) { console.log(`FAIL nothing was tested: ${e.code === 'ENOENT' ? 'pdftotext is not on this machine. Run it on one of Claude\'s cloud machines, they have it' : e.message}`); process.exit(1); } };
const links = (file) => [...readFileSync(file, 'latin1').matchAll(/\/URI \((.*?)\)/g)].map((m) => m[1]).join(' ');
const [now, then] = [mine, theirs].map((file) => `${words(file).replace(/\s+/g, ' ')}${links(file)}`);
let i = 0; while (i < now.length && now[i] === then[i]) i++;
check(now === then, 'The CV that visitors download says the same as /cv', now === then ? '' : `/cv: «${now.slice(Math.max(0, i - 30), i + 60)}», the file: «${then.slice(Math.max(0, i - 30), i + 60)}». Print it again, how is in the first lines of tests/cv-pdf.mjs`);
check(words(mine).split('\f').length === 2, 'The CV fits on one page');
rmSync(dir, { recursive: true });
await done();

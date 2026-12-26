// Every test in tests/, in one go: node tests/all.mjs             commit first; it starts the site by itself and prints what is red
// Only some of them:               node tests/all.mjs files pr
// A new file in this folder is run without being named anywhere (how to write one: lib/page.mjs). It gets the address of the site as
// its first argument, prints a line that starts with FAIL for what is wrong, and ends with exit code 1 then. A long test may read PART
// (2/6: the second sixth of it): then its shares run side by side.
import { execFileSync, spawn } from 'node:child_process';
import { lstatSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SHARES = 6, LIMIT = 10; // minutes one of them may take
const dir = path.dirname(fileURLToPath(import.meta.url)), file = (name) => path.join(dir, `${name}.mjs`), began = Date.now();
const odd = readdirSync(dir).filter((f) => /\.\w*[jt]sx?$/.test(f) && !/^[\w-]+\.mjs$/.test(f));
if (odd.length) { console.error(`Only names like cv-menu.mjs are run here. Rename: ${odd.join(', ')}`); process.exit(2); }
const all = readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).filter((t) => t !== 'all' && t !== 'serve');
const asked = process.argv.slice(2), unknown = asked.filter((t) => !all.includes(t));
if (unknown.length) { console.error(`No test is called ${unknown.join(' or ')}. There are: ${all.join(', ')}`); process.exit(2); }

const git = (...words) => { try { return execFileSync('git', ['-C', dir, ...words], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const loose = git('status', '--porcelain'), commit = git('rev-parse', 'HEAD');
if (loose && !asked.length) { console.error(`Commit first (what is not for the pull request: move it out of this folder). A run of all of them only counts for a commit, and this is not in one:\n${loose}`); process.exit(2); }
const mark = git('rev-parse', '--path-format=absolute', '--git-path', 'site-tests-green'); // scripts/pr.mjs prints no merge without it
if (!asked.length) rmSync(mark, { force: true });

const server = spawn(process.execPath, [file('serve'), '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
process.on('exit', () => server.kill());
const site = await new Promise((done) => { server.stdout.once('data', (d) => done(String(d).trim())); server.once('exit', () => { console.error('The site on this computer (tests/serve.mjs) broke off, see above. That says nothing about the tests.'); process.exit(1); }); });

const red = new Map(); // what is red, and its FAIL lines
async function run(test, PART = '') {
  const name = `${test} ${PART}`.trim(), began = Date.now(); let out = '';
  const child = spawn(process.execPath, [file(test), site], { env: { ...process.env, PART }, timeout: LIMIT * 60e3, killSignal: 'SIGKILL' }); // Playwright catches the others
  for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', (d) => { out += d; });
  const [code, signal] = await new Promise((done) => child.on('close', (...how) => done(how)).on('exit', (...how) => setTimeout(done, 2000, how))); // what it started may live on, and keep the line open
  const took = Math.round((Date.now() - began) / 1000), lines = out.trimEnd().split('\n'), bad = lines.filter((l) => l.startsWith('FAIL'));
  if (code === 0 && !bad.length) red.delete(name);
  else red.set(name, signal === 'SIGKILL' ? [...bad, `FAIL ${name} was cut off after ${took} s. Either this machine has too much to do: end the other work on it and run this again, nothing else. Or it waits for what never comes: look at the page, and at the test`] : bad.length ? bad : [`FAIL ${name} broke off:`, ...lines.slice(-25)]);
  console.log(`== ${name}: ${red.has(name) ? 'RED' : 'green'}, ${took} s`);
}
const todo = (asked.length ? asked : all).map((t) => [t, readFileSync(file(t), 'utf8').includes('process.env.PART')]).sort((a, b) => b[1] - a[1]) // the long ones first
  .flatMap(([t, long]) => long ? Array.from({ length: SHARES }, (_, i) => [t, `${i + 1}/${SHARES}`]) : [[t]]);
await Promise.all(Array.from({ length: availableParallelism() }, async () => { while (todo.length) await run(...todo.shift()); }));

/* All at once is hard on a small machine, and a check may then see too little. So a few red ones run once more, by themselves: red is what is red again. */
const first = [...red.keys()];
if (red.size && red.size <= 3) { console.log(`\n${[...red.values()].flat().join('\n')}\nOnce more, by itself: ${first.join(', ')}`); for (const name of first) await run(...name.split(' ')); }
const again = first.filter((name) => !red.has(name)), names = [...new Set([...red.keys()].map((name) => name.split(' ')[0]))].join(' ');
const why = [...red.values()].flat(), saysIt = /^FAIL (.* was cut off after \d+ s\.|nothing was tested:)/; // these two say what to do themselves
console.log(red.size ? `\nRed: ${[...red.keys()].join(', ')}\n${why.join('\n')}${why.every((l) => saysIt.test(l)) ? '' : `

Which of these is it?
- Chun Hee asked for what the test forbids: change only that check, and name it in the pull request.
- The site is fine, the test did not wait long enough: make it wait for what should happen (tests/lib/page.mjs).
- The site is broken: repair it. Was it broken before you came? Try the live version: L=$(mktemp -d) && git fetch origin HEAD && git worktree add --detach $L FETCH_HEAD && cp -r tests $L && node $L/tests/all.mjs ${names}
  The same FAIL line there: that repair gets its own pull request, and goes first. Somebody has one already? Wait until it is live, then
  bring the live version in. Not their branch: Chun Hee may not have said yes to it.
Then first only these: node tests/all.mjs ${names}`}` : asked.length ? `\nGreen: ${asked.join(', ')}. Before the merge all of them have to be: node tests/all.mjs` : '\nAll green');
if (again.length) console.log(`But ${again.join(', ')} only at the second try. Read what it said at the first one, above: was something late? Most likely this machine. Was something wrong? Then it is wrong now and then: repair it.`);
if (!red.size && !asked.length) {
  const changed = git('status', '--porcelain') || git('ls-files', '-z', '--full-name', ':/').split('\0').filter((f) => f && lstatSync(path.join(dir, '..', f)).ctimeMs > began).join('\n') || (commit !== git('rev-parse', 'HEAD') && 'there is a newer commit');
  if (!changed) writeFileSync(mark, commit);
  else console.log(`But something changed while it ran, so it does not count for scripts/pr.mjs. Commit, then once more:\n${changed}`);
}
process.exit(red.size ? 1 : 0);

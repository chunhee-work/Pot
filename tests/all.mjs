// Every test in tests/, in one go: node tests/all.mjs             it starts the site by itself and prints what is red
// Only some of them:               node tests/all.mjs files pr
// A new file in this folder is run without being named anywhere (how to write one: lib/page.mjs). It gets the address of the site as
// its first argument, prints a line that starts with FAIL for what is wrong, and ends with exit code 1 then. A long test may read PART
// (2/6: the second sixth of it): then its shares run side by side.
import { execFileSync, spawn } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SHARES = 6, LIMIT = 10; // minutes one of them may take
const dir = path.dirname(fileURLToPath(import.meta.url)), file = (name) => path.join(dir, `${name}.mjs`);
const all = readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).filter((t) => t !== 'all' && t !== 'serve');
const asked = process.argv.slice(2), unknown = asked.filter((t) => !all.includes(t));
if (unknown.length) { console.error(`No test is called ${unknown.join(' or ')}. There are: ${all.join(', ')}`); process.exit(2); }

const git = (...words) => { try { return execFileSync('git', ['-C', dir, ...words], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const commit = () => git('status', '--porcelain') ? '' : git('rev-parse', 'HEAD'); // the one these files are, if none was changed since
const before = commit();
if (!before && !asked.length) console.log('Something here is not committed yet, so this run will not count for scripts/pr.mjs.\n');

const server = spawn(process.execPath, [file('serve'), '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
process.on('exit', () => server.kill());
const site = await new Promise((done) => { server.stdout.once('data', (d) => done(String(d).trim())); server.once('exit', () => process.exit(1)); });

const red = new Map(); // what is red, and its FAIL lines
async function run(test, PART = '') {
  const name = `${test} ${PART}`.trim(), began = Date.now(); let out = '';
  const child = spawn(process.execPath, [file(test), site], { env: { ...process.env, PART }, timeout: LIMIT * 60e3 });
  for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', (d) => { out += d; });
  const code = await new Promise((done) => child.on('close', done));
  const lines = out.trimEnd().split('\n'), bad = lines.filter((l) => l.startsWith('FAIL'));
  if (code === 0 && !bad.length) red.delete(name);
  else red.set(name, code === null ? [...bad, `FAIL ${name} did not end within ${LIMIT} minutes`] : bad.length ? bad : [`FAIL ${name} broke off:`, ...lines.slice(-15)]);
  console.log(`== ${name}: ${red.has(name) ? 'RED' : 'green'}, ${Math.round((Date.now() - began) / 1000)} s`);
}
const todo = (asked.length ? asked : all).map((t) => [t, readFileSync(file(t), 'utf8').includes('process.env.PART')]).sort((a, b) => b[1] - a[1]) // the long ones first
  .flatMap(([t, long]) => long ? Array.from({ length: SHARES }, (_, i) => [t, `${i + 1}/${SHARES}`]) : [[t]]);
await Promise.all(Array.from({ length: availableParallelism() }, async () => { while (todo.length) await run(...todo.shift()); }));

/* All at once is hard on a small machine, and a check may then see too little. So a few red ones run once more, by themselves: red is what is red again. */
if (red.size && red.size <= 3) { console.log(`\n${[...red.values()].flat().join('\n')}\nOnce more, by itself: ${[...red.keys()].join(', ')}`); for (const name of [...red.keys()]) await run(...name.split(' ')); }
console.log(red.size ? `\nRed: ${[...red.keys()].join(', ')}\n${[...red.values()].flat().join('\n')}

What now?
- The site is broken: repair the site.
- The site is fine, the test did not wait long enough: make it wait for what should happen (tests/lib/page.mjs). That does not loosen it.
- The live site has it too (node tests/<name>.mjs https://chunhee-portfolio.vercel.app): that gets its own pull request first. Somebody has
  one already? Wait until it is live, then bring the live version in. Not their branch: Chun Hee may not have said yes to it.
Then first only these: node tests/all.mjs ${[...new Set([...red.keys()].map((name) => name.split(' ')[0]))].join(' ')}` : '\nAll green');
if (!red.size && !asked.length) { // scripts/pr.mjs prints no merge without this
  if (before && before === commit()) writeFileSync(git('rev-parse', '--path-format=absolute', '--git-path', 'site-tests-green'), before);
  else console.log('But this does not count for scripts/pr.mjs: something here is not committed yet, or changed meanwhile.');
}
process.exit(red.size ? 1 : 0);

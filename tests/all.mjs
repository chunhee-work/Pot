// Every test in tests/, in one go: node tests/all.mjs             it starts the site by itself and prints what is red
// Only some of them:               node tests/all.mjs files pr
// A new file in this folder is run without being named anywhere. It gets the address of the site as its first argument and
// ends with exit code 1 when it fails. A long test may read PART (2/6: the second sixth of it): then its shares run side by side.
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SHARES = 6, LIMIT = 10; // minutes one of them may take
const dir = path.dirname(fileURLToPath(import.meta.url)), file = (name) => path.join(dir, `${name}.mjs`);
const all = readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).filter((t) => t !== 'all' && t !== 'serve');
const asked = process.argv.slice(2), unknown = asked.filter((t) => !all.includes(t));
if (unknown.length) { console.error(`No test is called ${unknown.join(' or ')}. There are: ${all.join(', ')}`); process.exit(2); }

const server = spawn(process.execPath, [file('serve'), '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
process.on('exit', () => server.kill());
const site = await new Promise((done) => { server.stdout.once('data', (d) => done(String(d).trim())); server.once('exit', () => process.exit(1)); });

const red = [], todo = (asked.length ? asked : all).map((t) => [t, readFileSync(file(t), 'utf8').includes('process.env.PART')]).sort((a, b) => b[1] - a[1]) // the long ones first
  .flatMap(([t, long]) => long ? Array.from({ length: SHARES }, (_, i) => [t, `${i + 1}/${SHARES}`]) : [[t, '']]);
async function run(test, PART) {
  const name = `${test} ${PART}`.trim(), began = Date.now(); let out = '';
  const child = spawn(process.execPath, [file(test), site], { env: { ...process.env, PART }, timeout: LIMIT * 60e3 });
  for (const s of [child.stdout, child.stderr]) s.setEncoding('utf8').on('data', (d) => { out += d; });
  const code = await new Promise((done) => child.on('close', done));
  if (code) red.push(name); else if (code === null) { red.push(name); out += `\nFAIL ${name} did not end within ${LIMIT} minutes`; }
  const bad = out.split('\n').filter((l) => l.startsWith('FAIL')).join('\n');
  console.log(`== ${name}: ${code === 0 ? 'green' : 'RED'}, ${Math.round((Date.now() - began) / 1000)} s`);
  if (process.env.CI) console.log(out.trimEnd()); else if (code !== 0) console.log(bad || out.trimEnd());
}
await Promise.all(Array.from({ length: availableParallelism() }, async () => { while (todo.length) await run(...todo.shift()); }));
console.log(red.length ? `\nRed: ${red.join(', ')}` : '\nAll green');
process.exit(red.length ? 1 : 0);

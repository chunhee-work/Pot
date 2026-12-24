// /api/danial is the only code here that can spend money once its keys are set, so its brakes are tested without any
// key or network: fetch is replaced by a counter. Run: node tests/danial.mjs
import { createRequire } from 'node:module';
import { Readable } from 'node:stream';

const require = createRequire(import.meta.url), KEYS = ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'ARK_API_KEY'];
for (const k of KEYS) delete process.env[k];
process.env.DANIAL_DEMO_DAILY_LIMIT = '8';
let paid = [], tokens = 0, provider = () => ({ ok: true, json: { content: [{ type: 'text', text: '{"understood":"a cup","reply":"Hello"}' }] } });
globalThis.fetch = async (url, { body }) => { paid.push(new URL(url).host); if (typeof body === 'string') tokens = Math.max(tokens, JSON.parse(body).max_tokens ?? Infinity); const r = provider(url); return { ok: r.ok, status: r.ok ? 200 : 500, json: async () => r.json }; };
let handler = require('../api/danial.js');

const PNG = { kind: 'image', mime: 'image/png', data: 'aGVsbG8=' };
async function call(method, body, { ip = '1.1.1.1', origin = 'https://site.test' } = {}) {
  const raw = body === undefined ? '' : JSON.stringify(body);
  const req = Object.assign(Readable.from(raw ? [raw] : []), { method, headers: { host: 'site.test', 'x-forwarded-for': ip, 'content-length': String(raw.length), ...(origin && { origin }) } });
  const res = { setHeader() {}, end(s) { this.body = JSON.parse(s); } };
  paid = [];
  await handler(req, res);
  return { status: res.statusCode, error: res.body.error, body: res.body, paid };
}

let bad = 0;
const check = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want); const ok = g === w; if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : `  — got ${g}, want ${w}`}`); };
const brief = (r) => [r.status, r.error ?? null, r.paid.length];

check('no keys: every kind is off', (await call('GET')).body.live, { image: false, audio: false, video: false });
check('no keys: a photo is refused and nothing is paid', brief(await call('POST', PNG)), [503, 'not_live', 0]);

for (const k of KEYS) process.env[k] = 'test';
check('another website may not use it', brief(await call('POST', PNG, { origin: 'https://other-site.test' })), [403, 'cross_origin', 0]);
check('no origin may not use it', brief(await call('POST', PNG, { origin: null })), [403, 'cross_origin', 0]);
for (const kind of ['text', 'constructor']) check(`unknown kind (${kind})`, brief(await call('POST', { ...PNG, kind })), [400, 'bad_kind', 0]);
check('wrong file type', brief(await call('POST', { ...PNG, mime: 'image/svg+xml' })), [415, 'unsupported_file', 0]);
check('a file over 3 MB', brief(await call('POST', { ...PNG, data: 'A'.repeat(4 * 1024 * 1024 + 4) })), [413, 'too_big', 0]);
check('not JSON', brief(await call('POST', undefined)), [400, 'bad_body', 0]);

const good = await call('POST', PNG);
check('a photo is read once and answered', [good.status, good.body.reply, good.paid], [200, 'Hello', ['api.anthropic.com']]);
for (let i = 0; i < 5; i++) await call('POST', PNG);
check('the 7th file from one visitor in 10 minutes is refused, unpaid', brief(await call('POST', PNG)), [429, 'slow_down', 0]);
provider = () => ({ ok: false, json: null });
check('the reader fails: an error, not a made-up answer', brief(await call('POST', PNG, { ip: '2.2.2.2' })), [502, 'provider_unavailable', 1]);
provider = () => ({ ok: true, json: { text: '', choices: [] } });
check('a voice note with no words stops before the reply is paid for', brief(await call('POST', { kind: 'audio', mime: 'audio/mpeg', data: 'aGk=' }, { ip: '3.3.3.3' })), [422, 'nothing_heard', 1]);
check('the daily limit stops every visitor, unpaid (each machine at Vercel counts for itself)', brief(await call('POST', PNG, { ip: '4.4.4.4' })), [429, 'demo_full_today', 0]);

/* The numbers as they are for visitors: a slip in one of them would first show on a bill. Every check above ran within a second, so the clock moves here. */
const again = (limit) => { delete process.env.DANIAL_DEMO_DAILY_LIMIT; if (limit) process.env.DANIAL_DEMO_DAILY_LIMIT = limit; delete require.cache[require.resolve('../api/danial.js')]; handler = require('../api/danial.js'); };
const MINUTE = 60e3; let now = Date.UTC(2026, 0, 1, 1); Date.now = () => now;
const photo = async (ip) => (await call('POST', PNG, { ip })).paid.length, photos = async (n, name) => { let sum = 0; for (let i = 0; i < n; i++) sum += await photo(name ?? `10.0.${i >> 8}.${i & 255}`); return sum; };
provider = () => ({ ok: true, json: { content: [{ type: 'text', text: '{"understood":"a cup","reply":"Hello"}' }] } });
again(); check('one visitor: 6 files, none after 9 more minutes, 6 again after 11', [await photos(9, 'a'), (now += 9 * MINUTE, await photos(9, 'a')), (now += 2 * MINUTE, await photos(9, 'a'))], [6, 0, 6]);
again(); check('all visitors: 150 files a day, none 22 hours later, 150 the next day', [await photos(400), (now += 22 * 60 * MINUTE, await photos(400)), (now += 2 * 60 * MINUTE, await photos(400))], [150, 0, 150]);
again('150/day'); check('a limit that is not a number: nobody, not everybody', await photos(9), 0);
again(); check('a photo and a video, both paid for: no answer may be longer than 1000 tokens', [await photo('a'), (await call('POST', { kind: 'video', mime: 'video/mp4', data: 'aGk=' }, { ip: 'b' })).paid.length, tokens <= 1000], [1, 1, true]);

console.log(bad ? `\n${bad} failed` : '\nall passed');
process.exit(bad ? 1 : 0);

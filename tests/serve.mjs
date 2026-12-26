// Serves the site on this computer the way Vercel serves it: rewrites, redirects, headers and the 404 page come from
// vercel.json, files named in .vercelignore are missing, and /api/* runs the real function.
// Run: node tests/serve.mjs [port]   (default 8080; 0 takes any free one and says which)
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const port = Number(process.argv[2] || 8080);
/** vercel.json as it is at this moment: a page that was added while this runs opens at once. */
function settings() {
  const { rewrites = [], redirects = [], headers = [] } = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  // only plain paths and (.*) are used in vercel.json; say so instead of quietly serving something else than Vercel would
  for (const r of [...rewrites, ...redirects, ...headers]) if (/:\w/.test(r.source) || r.has || r.missing) throw new Error(`tests/serve.mjs cannot follow this vercel.json rule: ${JSON.stringify(r)}`);
  return { rewrites, redirects, headers };
}
settings();
const fits = (url) => (r) => new RegExp(`^${r.source}$`).test(url);
// git reads .vercelignore with the same pattern rules as .gitignore, so ask git which files it hides
const list = (...how) => execFileSync('git', ['ls-files', '-z', '-i', ...how], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0').filter(Boolean);
const hidden = new Set(['vercel.json', '.vercelignore', '.gitignore', ...(existsSync(path.join(root, '.vercelignore')) ? list('-c', '-o', '--exclude-from=.vercelignore') : [])]);
const ignored = new Set(list('-o', '--exclude-standard')); // in no commit, so Vercel never gets them
for (const name of ignored) hidden.add(name);
/** The file behind an address, or undefined: outside the site, hidden, or not there. A folder stands for its index.html. */
function served(url) {
  const name = path.normalize(url).replace(/^\/+|\/+$/g, '');
  const names = [name, path.join(name, 'index.html')], lost = names.find((n) => ignored.delete(n)); // so it is said once
  if (lost) console.error(`${lost} is only on this computer: .gitignore names it, so it is in no commit and will not be on the site`);
  return names.filter((n) => !/^\.(\.|git(\/|$))/.test(n) && !hidden.has(n)).map((n) => path.join(root, n)).find((file) => existsSync(file) && statSync(file).isFile());
}
const TYPES = { html: 'text/html; charset=utf-8', js: 'application/javascript', mjs: 'application/javascript', css: 'text/css', json: 'application/json', xml: 'text/xml', txt: 'text/plain', pdf: 'application/pdf',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', glb: 'model/gltf-binary' };

async function answer(req, res) {
  let url, rules;
  try { url = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return res.writeHead(400).end(); }
  try { rules = settings(); } catch (e) { console.error(e.message); return res.writeHead(500).end(e.message); }
  const { rewrites, redirects, headers } = rules;
  const to = redirects.find(fits(url));
  if (to) return res.writeHead(to.permanent ? 308 : 307, { location: to.destination }).end();
  const api = /^\/api\/([\w-]+)$/.exec(url);
  if (api && existsSync(path.join(root, 'api', `${api[1]}.js`))) return require(path.join(root, 'api', `${api[1]}.js`))(req, res);

  const page = rewrites.find(fits(url))?.destination, file = served(url) ?? (page && served(decodeURIComponent(page))) ?? path.join(root, '404.html');
  let status = file.endsWith('/404.html') ? 404 : 200;
  const { size } = statSync(file);
  const head = { 'content-type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
  for (const h of headers.filter(fits(url)).flatMap((r) => r.headers)) head[h.key.toLowerCase()] = h.value;
  let start = 0, end = size - 1;
  const range = status === 200 && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); // videos are asked for in pieces
  if (range && (range[1] || range[2])) {
    start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    if (range[1] && range[2]) end = Math.min(Number(range[2]), end);
    if (start > end) return res.writeHead(416, { 'content-range': `bytes */${size}` }).end();
    status = 206; head['content-range'] = `bytes ${start}-${end}/${size}`;
  }
  res.writeHead(status, { ...head, 'content-length': end - start + 1 });
  if (req.method === 'HEAD' || !size) return res.end();
  createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
}
// what goes wrong with one address must not take the others along
http.createServer((req, res) => answer(req, res).catch((e) => { console.error(req.url, e); res.headersSent ? res.destroy() : res.writeHead(500).end(); })).on('error', (e) => { // else the tests would quietly look at whatever else answers there, maybe this site from another folder
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is taken. Stop what runs there, or give another port: node tests/serve.mjs ${port + 1}` : e);
  process.exit(1);
}).listen(port, function () {
  console.log(`http://localhost:${this.address().port}`);
  if (port) console.error('A browser without a graphics card (as on Claude\'s cloud machines) gets the old backgrounds behind the projects on Home. What visitors see: /?wd=d');
});

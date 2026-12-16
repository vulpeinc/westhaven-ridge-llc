// Local stand-in for Vercel: cleanUrls, headers from vercel.json, /api/contact, 404.html
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, 'site');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json')));
const handler = require(path.join(ROOT, 'api/contact.js'));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
if (process.env.MOCK_RESEND) { const real = global.fetch; global.fetch = async (u, o) => u.includes('resend.com') ? (global.lastMail = JSON.parse(o.body), { ok: true, status: 200 }) : real(u, o); }
http.createServer(async (req, res) => {
  for (const h of cfg.headers[0].headers) res.setHeader(h.key, h.value.replace(' upgrade-insecure-requests', ''));
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/contact') return handler(req, res);
  if (u.pathname === '/__lastmail') { res.end(JSON.stringify(global.lastMail || null)); return; }
  let p = u.pathname === '/' ? '/index.html' : u.pathname;
  let f = path.join(ROOT, p);
  if (!path.extname(f)) f += '.html';
  if (path.basename(f).startsWith('src-') || path.basename(f).startsWith('partials') || !fs.existsSync(f)) { res.statusCode = 404; f = path.join(ROOT, '404.html'); }
  res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream');
  fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT || 8095);

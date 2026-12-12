// Tiny static server for the portfolio. No dependencies.
// Routes:
//   /            -> studio home (public/index.html)
//   /clinic/     -> sample clinic site
//   /cafe/       -> sample café site
//   /coaching/   -> sample coaching centre site
//   /mindcare/   -> sample psychiatry clinic + day-care centre
//   /yezdi/      -> interactive 3D Yezdi D250 workshop guide
// With a custom domain, subdomains also work: clinic.example.in -> /clinic/
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const SITES = ['clinic', 'cafe', 'coaching', 'mindcare', 'campus', 'team', 'skp', 'yezdi'];

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
};

function send(res, status, body, type) {
  res.writeHead(status, {
    'Content-Type': type || 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': status === 200 ? 'public, max-age=300' : 'no-store',
  });
  res.end(body);
}

// Videos and audio are streamed with Range support so phones and Safari can play and seek them.
function sendVideo(req, res, file, type) {
  fs.stat(file, (err, st) => {
    if (err) return send(res, 404, 'Not found');
    const head = { 'Content-Type': type || 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' };
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (!m || (m[1] === '' && m[2] === '')) {
      res.writeHead(200, { ...head, 'Content-Length': st.size });
      return req.method === 'HEAD' ? res.end() : fs.createReadStream(file).pipe(res);
    }
    let start = m[1] === '' ? st.size - Number(m[2]) : Number(m[1]);
    let end = m[1] === '' || m[2] === '' ? st.size - 1 : Math.min(Number(m[2]), st.size - 1);
    if (start < 0) start = 0;
    if (start > end || start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
    return req.method === 'HEAD' ? res.end() : fs.createReadStream(file, { start, end }).pipe(res);
  });
}

http
  .createServer((req, res) => {
    let urlPath;
    try {
      urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      return send(res, 400, 'Bad request');
    }

    // Subdomain routing: clinic.yourdomain.in -> /clinic
    // campus.example.com or campus-portal.up.railway.app both serve /campus/.
    const first = (req.headers.host || '').split('.')[0].toLowerCase();
    const sub = SITES.find(s => first === s || first.startsWith(s + '-'));
    if (sub && !urlPath.startsWith('/' + sub + '/') && !urlPath.startsWith('/assets/')) {
      urlPath = '/' + sub + urlPath;
    }

    // /clinic -> /clinic/ so relative links work
    if (SITES.includes(urlPath.replace(/^\/|\/$/g, '')) && !urlPath.endsWith('/')) {
      res.writeHead(301, { Location: urlPath + '/' });
      return res.end();
    }

    if (urlPath.endsWith('/')) urlPath += 'index.html';
    const file = path.normalize(path.join(ROOT, urlPath));
    if (!file.startsWith(ROOT)) return send(res, 403, 'Forbidden');

    const ext = path.extname(file).toLowerCase();
    if (ext === '.mp4' || ext === '.mp3') return sendVideo(req, res, file, TYPES[ext]);

    fs.readFile(file, (err, data) => {
      if (err) {
        return fs.readFile(path.join(ROOT, '404.html'), (e2, page) =>
          send(res, 404, e2 ? 'Not found' : page, TYPES['.html'])
        );
      }
      send(res, 200, data, TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
    });
  })
  .listen(PORT, () => console.log(`Portfolio running on http://localhost:${PORT}`));

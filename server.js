// Tiny static server for the portfolio. No dependencies.
// Routes:
//   /            -> studio home (public/index.html)
//   /clinic/     -> sample clinic site
//   /cafe/       -> sample café site
//   /coaching/   -> sample coaching centre site
//   /mindcare/   -> sample psychiatry clinic + day-care centre
//   /yezdi/      -> interactive 3D Yezdi D250 workshop guide (+ /api/feedback for its community notes)
//   /house/      -> 3D model of a client's house plan (+ /api/house for the client's suggestions)
// With a custom domain, subdomains also work: clinic.example.in -> /clinic/
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');
const SITES = ['clinic', 'cafe', 'coaching', 'mindcare', 'campus', 'team', 'skp', 'yezdi', 'roadking', 'house'];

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

// ---- Community feedback for /yezdi/ ----
// POST /api/feedback stores one JSON line per note or vote.
// GET  /api/feedback (header X-Feedback-Key: FEEDBACK_KEY) returns them all; /yezdi/feedback.html shows them.
// On Railway, attach a volume and set FEEDBACK_DIR to its mount path, or notes are lost on each redeploy.
const FEEDBACK_DIR = process.env.FEEDBACK_DIR || path.join(__dirname, 'data');
const FEEDBACK_FILE = path.join(FEEDBACK_DIR, 'yezdi-feedback.jsonl');
const FEEDBACK_KEY = process.env.FEEDBACK_KEY || '';
const hits = new Map(); // ip -> [timestamps], simple rate limit
const clip = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n) : '');

function feedback(req, res) {
  if (req.method === 'GET') {
    if (!FEEDBACK_KEY || req.headers['x-feedback-key'] !== FEEDBACK_KEY) return send(res, 403, 'Forbidden');
    return fs.readFile(FEEDBACK_FILE, 'utf8', (err, txt) => {
      const rows = err ? [] : txt.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(rows));
    });
  }
  if (req.method !== 'POST') return send(res, 405, 'Method not allowed');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 3600e3);
  if (recent.length >= 30) return send(res, 429, 'Too many');
  recent.push(now); hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  let body = '';
  req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
  req.on('end', () => {
    let o;
    try { o = JSON.parse(body); } catch { return send(res, 400, 'Bad JSON'); }
    const row = {
      at: new Date().toISOString(),
      kind: o.kind === 'vote' ? 'vote' : 'note',
      ctx: clip(o.ctx, 80), about: clip(o.about, 160), type: clip(o.type, 60),
      msg: clip(o.msg, 2000), bike: clip(o.bike, 80), name: clip(o.name, 60), contact: clip(o.contact, 100),
      vote: o.vote === 'up' ? 'up' : undefined,
      page: o.page === 'roadking' ? 'roadking' : 'd250',
    };
    if (o.kind === 'listing') {
      row.kind = 'listing';
      row.listing = {
        name: clip(o.listing && o.listing.name, 80), type: clip(o.listing && o.listing.type, 40),
        city: clip(o.listing && o.listing.city, 60), area: clip(o.listing && o.listing.area, 80),
        phone: clip(o.listing && o.listing.phone, 30), link: clip(o.listing && o.listing.link, 200),
        notes: clip(o.listing && o.listing.notes, 400), yezdi: !!(o.listing && o.listing.yezdi),
      };
      if (!row.listing.name || !row.listing.city) return send(res, 400, 'Name and city needed');
    }
    if (row.kind === 'note' && !row.msg) return send(res, 400, 'Empty');
    fs.mkdir(FEEDBACK_DIR, { recursive: true }, () =>
      fs.appendFile(FEEDBACK_FILE, JSON.stringify(row) + '\n', err => (err ? send(res, 500, 'Could not save') : send(res, 201, 'Saved')))
    );
  });
}


// ---- Parts and mechanic directory for /yezdi/ ----
// GET  /api/directory            public: approved listings with "recommended" counts
// POST /api/directory (key)      {action:'approve', listing} or {action:'remove', id}
const DIR_FILE = path.join(FEEDBACK_DIR, 'yezdi-directory.json');
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
function directory(req, res) {
  if (req.method === 'GET') {
    const list = readJSON(DIR_FILE, []);
    const rec = {};
    try {
      fs.readFileSync(FEEDBACK_FILE, 'utf8').split('\n').forEach(l => {
        if (!l.includes('"dir-')) return;
        try { const r = JSON.parse(l); if (r.kind === 'vote' && r.ctx.startsWith('dir-')) rec[r.ctx.slice(4)] = (rec[r.ctx.slice(4)] || 0) + 1; } catch {}
      });
    } catch {}
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    return res.end(JSON.stringify(list.map(x => ({ ...x, rec: rec[x.id] || 0 }))));
  }
  if (req.method !== 'POST') return send(res, 405, 'Method not allowed');
  if (!FEEDBACK_KEY || req.headers['x-feedback-key'] !== FEEDBACK_KEY) return send(res, 403, 'Forbidden');
  let body = '';
  req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
  req.on('end', () => {
    let o; try { o = JSON.parse(body); } catch { return send(res, 400, 'Bad JSON'); }
    let list = readJSON(DIR_FILE, []);
    if (o.action === 'remove') list = list.filter(x => x.id !== o.id);
    else if (o.action === 'approve' && o.listing) {
      const L = o.listing;
      const item = { id: clip(L.id, 40) || Date.now().toString(36), name: clip(L.name, 80), type: clip(L.type, 40), city: clip(L.city, 60), area: clip(L.area, 80),
        phone: clip(L.phone, 30), link: /^https?:\/\//.test(L.link || '') ? clip(L.link, 200) : '', notes: clip(L.notes, 400), yezdi: !!L.yezdi, added: new Date().toISOString().slice(0, 10) };
      if (!item.name || !item.city) return send(res, 400, 'Name and city needed');
      list = list.filter(x => x.id !== item.id).concat(item);
    } else return send(res, 400, 'Unknown action');
    fs.mkdir(FEEDBACK_DIR, { recursive: true }, () =>
      fs.writeFile(DIR_FILE, JSON.stringify(list, null, 1), err => (err ? send(res, 500, 'Could not save') : send(res, 200, 'OK'))));
  });
}

// ---- Client suggestions for /house/ ----
// POST /api/house saves one suggestion per line; GET (header X-Feedback-Key) returns them all.
const HOUSE_FILE = path.join(FEEDBACK_DIR, 'house-suggestions.jsonl');
function house(req, res) {
  if (req.method === 'GET') {
    if (!FEEDBACK_KEY || req.headers['x-feedback-key'] !== FEEDBACK_KEY) return send(res, 403, 'Forbidden');
    return fs.readFile(HOUSE_FILE, 'utf8', (err, txt) => {
      const rows = err ? [] : txt.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(JSON.stringify(rows));
    });
  }
  if (req.method !== 'POST') return send(res, 405, 'Method not allowed');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 3600e3);
  if (recent.length >= 30) return send(res, 429, 'Too many');
  recent.push(now); hits.set(ip, recent);
  let body = '';
  req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
  req.on('end', () => {
    let o; try { o = JSON.parse(body); } catch { return send(res, 400, 'Bad JSON'); }
    const vec = v => (Array.isArray(v) && v.length === 3 && v.every(n => Number.isFinite(n) && Math.abs(n) < 2000) ? v : undefined);
    const row = { at: Date.now(), name: clip(o.name, 60), room: clip(o.room, 60), text: clip(o.text, 2000), cam: vec(o.cam), tgt: vec(o.tgt) };
    if (!row.text || !row.name) return send(res, 400, 'Name and suggestion needed');
    fs.mkdir(FEEDBACK_DIR, { recursive: true }, () =>
      fs.appendFile(HOUSE_FILE, JSON.stringify(row) + '\n', err => (err ? send(res, 500, 'Could not save') : send(res, 201, 'Saved'))));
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

    if (urlPath === '/api/feedback') return feedback(req, res);
    if (urlPath === '/api/directory') return directory(req, res);
    if (urlPath === '/api/house') return house(req, res);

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

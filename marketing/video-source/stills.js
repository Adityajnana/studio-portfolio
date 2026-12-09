const { chromium } = require('playwright'); const path = require('path');
(async () => { const [html, ...ts] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.resolve(html)); await p.waitForTimeout(500);
  const shots = []; for (const t of ts) { await p.evaluate(t => seek(t), +t); shots.push(await p.screenshot()); }
  const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();
  require('fs').mkdirSync('stills', { recursive: true }); for (let i = 0; i < ts.length; i++) require('fs').writeFileSync(`stills/${path.basename(html, '.html')}-${ts[i]}.png`, shots[i]);
  console.log('errors:', errs); await b.close(); })();

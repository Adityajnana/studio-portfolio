const { chromium } = require('playwright'); const path = require('path'); const { spawn } = require('child_process');
(async () => { const [html, audio, out, dur = '30', poster] = process.argv.slice(2); const FPS = 30, N = Math.round(+dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', audio,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.resolve(html)); await p.waitForTimeout(800);
  const t0 = Date.now();
  for (let i = 0; i < N; i++) { await p.evaluate(t => seek(t), i / FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 150 === 0) console.log(`frame ${i}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
  // always give the video a real thumbnail (default: a frame 40% in), so shared previews are never black
  const pt = poster || (+dur * 0.4).toFixed(2), tmp = out + '.tmp.mp4'; require('fs').renameSync(out, tmp);
  await new Promise((r, j) => spawn(path.join(__dirname, 'cover.sh'), [tmp, out, pt], { stdio: 'inherit' }).on('close', c => c ? j(new Error('cover failed')) : r()));
  require('fs').unlinkSync(tmp); console.log('done', out, 'thumbnail at', pt + 's'); })();

const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
  require('fs').mkdirSync('assets', { recursive: true }); const A = 'assets/'; const H = 'http://localhost:4173/';
  async function site(path, name, full) { await p.goto(H + path); const h = await p.evaluate(() => document.body.scrollHeight); for (let y = 0; y < h; y += 300) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(40); } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
    await p.screenshot({ path: A + name + '.png', fullPage: !!full }); }
  await site('clinic/', 'clinic-full', true); await site('cafe/', 'cafe-full', true); await site('coaching/', 'coaching-full', true); await site('mindcare/', 'mind-hero');
  // team portal
  await p.goto(H + 'team/'); await p.evaluate(() => { localStorage.clear(); }); await p.goto(H + 'team/'); await p.click('button:has-text("Sign in")'); await p.waitForTimeout(600);
  await p.screenshot({ path: A + 'team-popup.png' }); await p.click('[data-act="seen"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: A + 'team-today.png' });
  await p.click('[data-act="same"]'); await p.waitForTimeout(400); await p.screenshot({ path: A + 'team-today-done.png' }); await p.waitForTimeout(4000);
  await p.goto(H + 'team/#/bills'); await p.waitForTimeout(300); await p.click('[data-act="bill-new"]'); await p.waitForTimeout(200); await p.click('[data-form="bill-read"] button.btn:not(.ghost)'); await p.waitForTimeout(300);
  await p.screenshot({ path: A + 'team-bill-reading.png' }); await p.waitForTimeout(1400); await p.screenshot({ path: A + 'team-bill-dup.png' });
  await p.evaluate(() => localStorage.setItem('mmt-team-session', JSON.stringify({ role: 'lead', id: 'L1' }))); await p.goto(H + 'team/#/dashboard'); await p.reload(); await p.waitForTimeout(600);
  await p.screenshot({ path: A + 'team-lead-full.png', fullPage: true });
  await p.goto(H + 'team/#/site/kn/checks'); await p.waitForTimeout(500); await p.screenshot({ path: A + 'team-checks.png' });
  await p.goto(H + 'team/#/digest'); await p.waitForTimeout(500); await p.screenshot({ path: A + 'team-digest.png' });
  await p.goto(H + 'team/#/numbers'); await p.waitForTimeout(500); await p.screenshot({ path: A + 'team-numbers.png' });
  // desktop lead overview for laptop frame
  const d = await b.newPage({ viewport: { width: 1366, height: 854 }, deviceScaleFactor: 1 }); await d.goto(H + 'team/'); await d.evaluate(() => localStorage.setItem('mmt-team-session', JSON.stringify({ role: 'lead', id: 'L1' }))); await d.goto(H + 'team/#/dashboard'); await d.reload(); await d.waitForTimeout(600); await d.screenshot({ path: A + 'team-lead-desktop.png' });
  await b.close(); })();

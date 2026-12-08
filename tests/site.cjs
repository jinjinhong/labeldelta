// Exercise the actual HTTP entry flow and the downloaded offline build.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '..');
const site = path.join(root, '_site');
const out = path.join(root, 'artifacts', 'site');
fs.mkdirSync(out, { recursive: true });
const checks = [], errors = [], requests = [];
const server = http.createServer((req, res) => {
  let file;
  try { file = path.resolve(site, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)); }
  catch (_) { res.writeHead(400); return res.end(); }
  if (!file.startsWith(site + path.sep) && file !== site) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end(); }
  const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.gif': 'image/gif' };
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
(async () => {
  assert(fs.existsSync(path.join(site, 'index.html')), 'Run npm run build:site first');
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.LABELDELTA_BROWSER || '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-gpu'] });
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
    ctx.on('page', page => page.on('pageerror', e => errors.push(e.message)));
    ctx.on('request', r => { if (/^https?:/.test(r.url())) requests.push({ url: r.url(), method: r.method() }); });
    const page = await ctx.newPage();
    async function check(name, fn) { await fn(); checks.push({ name, passed: true }); console.log('PASS', name); }
    async function ready() {
      // A remote navigation may still be on the entry page when polling starts.
      await page.waitForFunction(() => document.querySelector('#nav-changes')?.textContent === '4' && document.querySelector('#progress')?.hidden);
    }
    async function saveDownload(selector, name) {
      const next = page.waitForEvent('download'); await page.locator(selector).click();
      const download = await next, file = path.join(out, name); await download.saveAs(file); return file;
    }
    await check('entry page works in English and Chinese with real local links', async () => {
      await page.goto(origin + '/');
      assert((await page.locator('h1').textContent()).includes('What changed?'));
      assert.equal(await page.locator('#recording-image').getAttribute('src'), null);
      assert(!requests.some(r => r.url.endsWith('.gif')), 'Animation must not load automatically');
      await page.screenshot({ path: path.join(out, 'landing-en.png'), fullPage: true });
      const links = await page.locator('a[href]').evaluateAll(els => els.map(el => el.getAttribute('href')));
      for (const href of new Set(links.filter(href => !/^(https?:|#)/.test(href)))) {
        const response = await ctx.request.get(new URL(href, origin).href); assert.equal(response.status(), 200, href);
      }
      await page.locator('#language').click();
      assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
      assert((await page.locator('h1').textContent()).includes('具体改了哪里'));
      assert((await page.locator('[data-demo]').first().getAttribute('href')).includes('lang=zh'));
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
      await page.screenshot({ path: path.join(out, 'landing-zh.png'), fullPage: true });
    });
    await check('walkthrough animation starts on request and can be stopped', async () => {
      await page.locator('#toggle-demo').click();
      await page.waitForFunction(() => document.querySelector('#recording-image').naturalWidth === 1280);
      assert.equal(await page.locator('#toggle-demo').getAttribute('aria-expanded'), 'true');
      await page.locator('#toggle-demo').click();
      assert(await page.locator('#recording-player').isHidden());
      assert.equal(await page.locator('#recording-image').getAttribute('src'), null);
    });
    await check('mobile entry has no horizontal overflow in both languages', async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      for (const language of ['zh', 'en']) {
        await page.goto(origin + '/?lang=' + language);
        assert(await page.locator('[data-demo]').first().isVisible());
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
        await page.screenshot({ path: path.join(out, 'mobile-' + language + '.png'), fullPage: true });
      }
      await page.setViewportSize({ width: 1440, height: 1000 });
    });
    await check('one click opens the actual app with audited synthetic comparison', async () => {
      await page.goto(origin + '/?lang=zh');
      await page.locator('[data-demo]').first().click(); await ready();
      assert.equal(await page.locator('html').getAttribute('lang'), 'zh-CN');
      assert(await page.locator('#tab-compare').isVisible());
      assert.equal(await page.locator('#change-body tr').count(), 4);
      assert((await page.locator('[data-i18n="localCopy"]').textContent()).includes('页面从网站加载'));
      await page.locator('[data-tab="overview"]').click();
      const file = await saveDownload('#export-json', 'synthetic-case.json');
      const report = JSON.parse(fs.readFileSync(file, 'utf8'));
      assert.deepEqual([report.A.stats.images, report.A.stats.boxes, report.A.stats.errors], [2, 3, 0]);
      assert.deepEqual([report.B.stats.images, report.B.stats.boxes, report.B.stats.errors], [3, 5, 1]);
      assert.deepEqual(report.comparison.changes.map(c => c.type).sort(), ['box-added', 'box-moved', 'class-changed', 'image-added']);
      assert.equal(report.comparison.stats.matched, 3);
      assert.equal(report.comparison.stats.unchanged, 1);
      assert.equal(report.comparison.stats.skipped, 0);
      const moved = report.comparison.changes.find(c => c.type === 'box-moved');
      assert.equal(moved.after.bbox[0] - moved.before.bbox[0], 10);
      // JSON reports round IoU to six decimal places.
      assert(Math.abs(moved.iou - 130 / 150) <= 0.5e-6);
      const changed = report.comparison.changes.find(c => c.type === 'class-changed');
      assert.equal(changed.before.className, 'person'); assert.equal(changed.after.className, 'cyclist');
      assert.equal(report.B.issues.filter(i => i.severity === 'error')[0].code, 'out-of-bounds');
      const html = await saveDownload('#export-html', 'synthetic-case.html');
      const reportPage = await ctx.newPage(); await reportPage.goto(pathToFileURL(html).href);
      assert((await reportPage.locator('body').textContent()).includes('out-of-bounds')); await reportPage.close();
    });
    await check('HTTP app imports real files, compares and exports without network requests', async () => {
      const before = requests.length;
      await page.locator('#folder-A').setInputFiles(path.join(root, 'examples/coco-baseline'));
      await page.locator('[data-audit="A"]').click();
      await page.waitForFunction(() => document.querySelector('#progress').hidden);
      await page.locator('#folder-B').setInputFiles(path.join(root, 'examples/coco-candidate'));
      await page.locator('[data-audit="B"]').click();
      await page.waitForFunction(() => document.querySelector('#progress').hidden);
      await page.locator('[data-tab="compare"]').click(); await page.locator('#run-compare').click();
      await page.waitForFunction(() => document.querySelector('#nav-changes').textContent === '1' && document.querySelector('#progress').hidden);
      await page.locator('[data-tab="overview"]').click();
      const report = JSON.parse(fs.readFileSync(await saveDownload('#export-json', 'imported-case.json'), 'utf8'));
      assert.equal(report.comparison.changes[0].after.bbox[0] - report.comparison.changes[0].before.bbox[0], 8);
      assert.deepEqual(requests.slice(before), [], 'No HTTP requests during local dataset work');
      // Initial-only demo routing must not overwrite an existing imported workspace.
      await page.evaluate(() => { location.hash = ''; location.hash = '#demo'; });
      assert.equal(await page.locator('#nav-changes').textContent(), '1');
    });
    await check('download is the current standalone app and opens offline with an empty workspace', async () => {
      await page.goto(origin + '/');
      const file = await saveDownload('a[download]', 'LabelDelta.html');
      assert.deepEqual(fs.readFileSync(file), fs.readFileSync(path.join(root, 'dist/LabelDelta.html')));
      const offline = await browser.newContext({ offline: true });
      const local = await offline.newPage();
      const remote = [];
      local.on('pageerror', e => errors.push(e.message));
      local.on('request', r => { if (/^https?:/.test(r.url())) remote.push(r.url()); });
      await local.goto(pathToFileURL(file).href);
      assert.equal(await local.locator('#nav-changes').textContent(), '0');
      assert(await local.locator('#export-json').isDisabled());
      await local.goto(pathToFileURL(file).href + '?lang=en#demo');
      await local.waitForFunction(() => document.querySelector('#nav-changes').textContent === '4' && document.querySelector('#progress').hidden);
      assert.equal(await local.locator('html').getAttribute('lang'), 'en');
      assert.deepEqual(remote, []);
      await offline.close();
    });
    await check('no third-party requests, data submissions or uncaught exceptions', async () => {
      assert.deepEqual(requests.filter(r => !r.url.startsWith(origin + '/')), []);
      assert.deepEqual(requests.filter(r => r.method !== 'GET'), []);
      assert.deepEqual(errors, []);
    });
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ passed: true, date: new Date().toISOString(), browser: await browser.version(), checks, errors, requests }, null, 2));
    fs.rmSync(path.join(out, 'failure.json'), { force: true });
    await ctx.close();
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); fs.writeFileSync(path.join(out, 'failure.json'), JSON.stringify({ error: error.stack, checks, errors }, null, 2)); process.exitCode = 1; });

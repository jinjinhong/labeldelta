// Record the real offline UI using synthetic demo data. No private inputs.
// Requires the development dependencies, system Chrome and FFmpeg.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'artifacts', 'readme-demo');
fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const appUrl = pathToFileURL(path.join(root, 'dist', 'LabelDelta.html')).href;

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.LABELDELTA_BROWSER || '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });
  let recording = false, captureTask;
  const frames = [], stages = [], errors = [], requests = [];
  const start = Date.now();
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 960 }, deviceScaleFactor: 1,
      offline: true, acceptDownloads: true, reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });

    async function overlay() {
      await page.addStyleTag({ content: `
        html { scroll-behavior: auto !important; }
        body { padding-top: 84px !important; }
        .sidebar { top: 84px !important; }
        #record-caption { position: fixed; z-index: 2147483646; top: 0; left: 0; right: 0;
          height: 84px; display: flex; align-items: center; gap: 20px;
          margin: 0; width: 100%; box-sizing: border-box; bottom: auto; border: 0;
          background: #082335; border-bottom: 3px solid #53d6c7; color: white;
          padding: 12px 30px; font: 16px/1.4 system-ui; pointer-events: none; }
        #record-step { color: #80eadb; border: 1px solid #2b6872; border-radius: 8px;
          font-size: 14px; padding: 8px 12px; font-weight: 700; }
        #record-title { font-size: 23px; font-weight: 650; }
        #record-subtitle { color: #b9d0dc; font-size: 14px; margin-top: 3px; }
        #record-note { margin-left: auto; color: #9cbfc8; font-size: 12px; white-space: nowrap; }
        #record-cursor { position: fixed; z-index: 2147483647; width: 18px; height: 18px;
          border: 3px solid white; border-radius: 50%; background: #009f9b;
          box-shadow: 0 0 0 2px #0e536b,0 2px 7px #0008; pointer-events: none;
          transform: translate(-50%,-50%); left: 1220px; top: 130px; }
        dialog { scroll-margin-top: 90px; }
      ` });
      await page.evaluate(() => {
        const banner = document.createElement('div'); banner.id = 'record-caption'; banner.setAttribute('popover','manual');
        banner.innerHTML = '<span id="record-step"></span><div><div id="record-title"></div><div id="record-subtitle"></div></div><span id="record-note">LabelDelta · synthetic demo</span>';
        document.body.appendChild(banner);
        banner.showPopover();
        const cursor = document.createElement('div'); cursor.id = 'record-cursor'; document.body.appendChild(cursor);
      });
    }
    async function caption(step, title, subtitle) {
      stages.push({ step, title, subtitle, timeMs: Date.now() - start, frame: frames.length });
      await page.evaluate(({step,title,subtitle}) => {
        document.querySelector('#record-step').textContent = step;
        document.querySelector('#record-title').textContent = title;
        document.querySelector('#record-subtitle').textContent = subtitle;
        // Keep recording captions above the native modal's backdrop.
        const banner = document.querySelector('#record-caption');
        if (banner.matches(':popover-open')) banner.hidePopover();
        banner.showPopover();
      }, {step,title,subtitle});
    }
    let cursor = { x: 1220, y: 130 };
    async function move(selector) {
      const target = page.locator(selector).first();
      await target.scrollIntoViewIfNeeded();
      const box = await target.boundingBox(); assert(box, selector);
      const dest = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      const origin = cursor;
      for (let n = 1; n <= 7; n++) {
        const v = n / 7;
        cursor = { x: origin.x + (dest.x-origin.x)*v, y: origin.y + (dest.y-origin.y)*v };
        await page.mouse.move(cursor.x,cursor.y);
        await page.evaluate(({x,y}) => {const c=document.querySelector('#record-cursor');if(c){c.style.left=x+'px';c.style.top=y+'px';}},cursor);
        await sleep(45);
      }
      return target;
    }
    async function click(selector) {
      const target = await move(selector);
      await target.evaluate(el => {el.style.outline='3px solid #52cfc0';el.style.outlineOffset='3px';});
      await sleep(160); await target.click();
      // Rendering may replace the element, so remove the focus decoration by selector.
      await page.locator(selector).first().evaluate(el=>{el.style.outline='';el.style.outlineOffset='';}).catch(()=>{});
    }
    async function idle() { await page.waitForFunction(()=>document.querySelector('#progress').hidden); }

    await page.goto(appUrl);
    if (await page.locator('html').getAttribute('lang') !== 'en') await page.locator('#language').click();
    await overlay();
    await caption('01 / 06','Open a file. Start a review.','双击 HTML 即可使用 · No installation, account or uploads');
    recording = true;
    captureTask = (async () => {
      while (recording) {
        const began = Date.now();
        const filename = `frame-${String(frames.length).padStart(5,'0')}.png`;
        await page.screenshot({ path: path.join(out,filename), animations:'disabled' });
        frames.push({filename,timeMs:began-start});
        await sleep(Math.max(0,200-(Date.now()-began)));
      }
    })();
    await sleep(1500);
    await click('#load-demo'); await idle();
    assert.equal(await page.locator('#nav-changes').textContent(),'4');
    await caption('01 / 06','Two versions, one clear summary.','加载内置合成数据 · 5 images, 8 parsed boxes, 1 error');
    await sleep(2200);

    await click('[data-tab="issues"]');
    await move('#issue-slot'); await page.locator('#issue-slot').selectOption('B');
    await move('#issue-severity'); await page.locator('#issue-severity').selectOption('error');
    assert.equal(await page.locator('#issue-body tr').count(),1);
    await caption('02 / 06','Find the issue before training.','筛出越界框 · The box extends beyond the image boundary');
    await sleep(2400);

    await click('[data-issue-view]');
    await page.waitForFunction(()=>document.querySelector('#preview-B').textContent.includes('640'));
    await caption('03 / 06','Inspect the actual annotation.','查看原图叠加 · The red box marks a geometric error');
    await sleep(2800);
    await click('#close-preview');

    await click('[data-tab="compare"]');
    assert.equal(await page.locator('#change-body tr').count(),4);
    await caption('04 / 06','See what changed between A and B.','4 项变化 · Box movement, class change, added box and added image');
    await sleep(2300);
    await click('[data-change-view="0"]');
    await page.waitForFunction(()=>document.querySelector('#preview-B').textContent.includes('640'));
    await caption('04 / 06','Review edits side by side.','并排复核 · A moved car box and a person → cyclist label change');
    await sleep(2800);
    await click('#close-preview');

    await click('[data-tab="overview"]');
    await page.locator('#export-html').scrollIntoViewIfNeeded();
    await caption('05 / 06','Export a standalone report.','导出 HTML / JSON / CSV · Source images are not embedded');
    await sleep(1300);
    const nextDownload = page.waitForEvent('download');
    await click('#export-html');
    const download = await nextDownload;
    const report = path.join(out,'synthetic-demo-report.html');
    await download.saveAs(report);
    assert(fs.readFileSync(report,'utf8').includes('out-of-bounds'));
    await sleep(700);
    await page.goto(pathToFileURL(report).href); await overlay();
    await caption('06 / 06','A report you can hand over.','独立报告可离线打开 · Structure and geometry checks, not semantic accuracy');
    assert((await page.locator('body').textContent()).includes('Version comparison'));
    await sleep(2600);

    recording = false; await captureTask;
    assert.deepEqual(errors,[]); assert.deepEqual(requests,[]);
    const elapsed = Date.now()-start;
    const concat = frames.map((f,i)=>`file '${f.filename}'\nduration ${((i+1<frames.length?frames[i+1].timeMs:elapsed)-f.timeMs)/1000}\n`).join('')+`file '${frames.at(-1).filename}'\n`;
    fs.writeFileSync(path.join(out,'frames.txt'),concat);
    const gif=path.join(root,'docs','images','demo.gif');
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',path.join(out,'frames.txt'),'-filter_complex','fps=5,split[a][b];[a]palettegen=max_colors=192:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-loop','0',gif],{stdio:'inherit'});
    const metadata={recordedAt:new Date().toISOString(),syntheticOnly:true,offline:true,viewport:{width:1280,height:960},frames:frames.length,durationMs:elapsed-frames[0].timeMs,bytes:fs.statSync(gif).size,stages,errors,remoteRequests:requests};
    fs.writeFileSync(path.join(out,'recording.json'),JSON.stringify(metadata,null,2));
    console.log(JSON.stringify(metadata,null,2));
    await context.close();
  } finally {
    recording=false;
    if(captureTask)await captureTask.catch(()=>{});
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

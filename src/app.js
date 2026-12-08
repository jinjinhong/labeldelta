(function () {
  'use strict';
  const C = window.LabelDeltaCore, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = C.escape;
  const TEXT = {
    workspace:['工作空间','Workspace'],overview:['概览与导入','Overview & import'],issues:['检查问题','Audit issues'],compare:['版本对比','Compare versions'],guide:['使用与边界','Guide & limits'],
    localTitle:['数据留在你的电脑','Your files stay local'],localCopy:['离线运行，无账号。仅在内存中读取你选择的文件。','Offline, no account. Selected files are read in memory only.'],sideNote:['检查结构，理解变化。','Check structure. Understand changes.'],offline:['离线就绪','Offline ready'],
    headline:['让标注问题，提前出现。','Catch annotation issues early.'],subtitle:['检查检测数据的结构与几何约束，逐张查看两版标注的变化。','Inspect detection datasets and review annotation changes, image by image.'],demo:['体验内置示例','Explore the demo'],datasets:['数据集','Datasets'],datasetHint:['只检查一版也可以；加入 B 后可比较。','Audit one version, or add B to compare.'],
    workflowNote:['COCO 可单独检查 JSON；加入图片后才能验证文件与尺寸。YOLO 需要图片目录，空标签可表示背景图。','Audit COCO JSON alone, or include images to verify files and dimensions. YOLO needs image files; empty labels may indicate background images.'],
    classDistribution:['类别分布','Class distribution'],export:['导出与交付','Export & share'],exportCopy:['生成可独立打开的检查报告，或把问题清单交给标注与研发同事。','Create a standalone audit report or hand issue lists to your annotation and engineering team.'],htmlReport:['HTML 报告','HTML report'],jsonReport:['JSON 结果','JSON results'],csvReport:['CSV 问题清单','Issues CSV'],diffReport:['CSV 变化清单','Changes CSV'],exportNote:['导出不含原图。报告包含文件名和标注内容，请按需分享。','No source images are exported. Reports contain filenames and annotation data; share as appropriate.'],
    issueSubtitle:['错误需要修复；提醒需要结合你的数据规范判断。','Errors need attention. Warnings require judgment against your dataset conventions.'],dataset:['数据集','Dataset'],severity:['级别','Severity'],all:['全部','All'],error:['错误','Error'],warning:['提醒','Warning'],info:['信息','Info'],search:['搜索','Search'],searchPlaceholder:['文件名 / 检查类型','Filename / check type'],file:['文件','File'],check:['检查','Check'],detail:['说明','Details'],action:['操作','Action'],
    compareHeadline:['变化，有迹可循。','See exactly what changed.'],compareSubtitle:['以相对图片路径配对，再用 IoU 匹配检测框。重排 ID 不会产生伪变化。','Match relative image paths, then boxes by IoU. Reordered annotation IDs alone do not create changes.'],runCompare:['运行版本对比','Compare versions'],tolerance:['坐标容差 / px','Coordinate tolerance / px'],changePlaceholder:['文件名 / 变化类型','Filename / change type'],changeType:['变化','Change'],visualReview:['标注复核','Visual review'],close:['关闭','Close'],previewNote:['显示的是标注框；软件不会判断框内目标是否真实存在。原图不可用时显示坐标网格。','These are annotation boxes, not verified objects. A coordinate grid is shown when no image is available.'],footer:['读取 · 检查 · 对比 · 导出','Import · Audit · Compare · Export'],working:['正在本地处理，原文件不会改变。','Processing locally. Source files will not be modified.'],cancel:['取消','Cancel'],
    versionA:['基准版本','Baseline'],versionB:['候选版本','Candidate'],notLoaded:['尚未检查','Not audited'],audited:['已检查','Audited'],chooseFolder:['选择目录','Choose folder'],chooseFiles:['选择文件','Choose files'],dropHint:['导入图片与标注，或先体验上方示例。','Import images and annotations, or try the demo above.'],format:['格式','Format'],cocoFile:['COCO 标注文件','COCO annotation file'],selectJson:['请选择 JSON','Select a JSON file'],classes:['YOLO 类别名称（可选）','YOLO class names (optional)'],classesPlaceholder:['每行一个类别，按 ID 从 0 排列；或导入 classes.txt','One class per line in ID order, starting at 0; or include classes.txt'],audit:['开始检查','Run audit'],clear:['清空','Clear'],noFiles:['尚未选择文件','No files selected'],files:['个文件','files'],images:['图片','Images'],boxes:['已解析框','Parsed boxes'],errors:['错误项','Errors'],warnings:['提醒项','Warnings'],totalBoth:['A + B 已检查记录','Audited records across A + B'],geometry:['通过基本格式校验','Passed basic format parsing'],fixFirst:['结构或几何约束异常','Structure or geometry violations'],reviewNeeded:['结合数据规范复核','Review against your conventions'],emptyChart:['检查数据后显示类别统计。','Class counts appear after an audit.'],view:['查看','View'],noAudit:['先导入文件并运行检查，或体验内置示例。','Import and audit a dataset, or explore the demo.'],noIssues:['当前筛选没有问题记录。检查覆盖范围请见上方说明。','No issues match this filter. See verification coverage above.'],needBoth:['先完成 A、B 两个数据集的检查，再运行对比。','Audit both A and B, then compare.'],noChanges:['当前筛选没有变化。请同时检查跳过项与源数据错误。','No changes match this filter. Also review skipped images and audit errors.'],prev:['上一页','Previous'],next:['下一页','Next'],noImage:['原图未提供或无法解码；显示坐标网格。','Image unavailable; showing a coordinate grid.'],absent:['该版本中没有这张图片。','This image is absent in this version.'],cancelled:['已取消，原文件未改变。','Cancelled. Source files were not changed.'],imported:['文件已选好，请确认格式后开始检查。','Files selected. Confirm the format and run an audit.'],done:['检查完成。','Audit complete.'],demoDone:['示例已检查并完成对比；所有示例图片均为合成。','Demo audited and compared. All demo images are synthetic.'],compareDone:['版本对比完成。','Comparison complete.'],stale:['数据或设置已变化，请重新检查 / 对比。','Data or settings changed; rerun the audit / comparison.'],exported:['报告已生成。','Report generated.'],partial:['仅检查标注结构，图片文件未核验。','Metadata-only audit. Image files were not verified.'],verified:['已尝试解码所导入的图片；未能解码或超限的文件见问题清单。','Imported images were checked for decoding. Failures and limits are listed as issues.']
  };
  const CODES = {
    'duplicate-image-path':'重复图片路径','unreadable-image':'图片无法读取','duplicate-image-bytes':'图片字节完全重复','invalid-schema':'COCO 结构错误','invalid-category':'类别定义错误','duplicate-category-id':'类别 ID 重复','duplicate-category-name':'类别名称重复','invalid-image-record':'图片记录错误','duplicate-image-id':'图片 ID 重复','ambiguous-image-path':'图片路径歧义','missing-image':'缺少图片','dimension-mismatch':'图片尺寸不一致','duplicate-record-path':'图片记录路径重复','invalid-annotation':'标注记录错误','duplicate-annotation-id':'标注 ID 重复','unknown-image-id':'未知图片 ID','unknown-category':'未知类别','invalid-box':'框格式错误','nonpositive-box':'框宽高非正','out-of-bounds':'检测框越界','tiny-box':'极小框','duplicate-box':'重复框','unreferenced-image':'未引用图片','no-valid-boxes':'没有有效框','images-not-verified':'图片未核验','class-names-missing':'缺少类别名称','invalid-class-names':'类别名称错误','ambiguous-label-match':'标签匹配歧义','missing-label':'缺少标签文件','labels-not-checked':'标签未核验','invalid-yolo-row':'YOLO 行格式错误','not-normalized':'坐标未归一化','empty-label':'空标签（背景图）','orphan-label':'未匹配标签','images-required':'需要图片文件'
  };
  const EXPLAIN = {
    'duplicate-image-bytes':'图片字节相同；可能有意重复，不能单凭此认定数据泄漏。','unreadable-image':'图片解码失败或触及读取限制。','dimension-mismatch':'COCO 声明尺寸与实际图片不同。','out-of-bounds':'框超出了图片边界；软件没有自动裁剪。','tiny-box':'框有一条边小于 2 像素，需要人工确认。','duplicate-box':'同一张图片内，类别与坐标完全相同。','missing-label':'YOLO 允许没有标签的背景图，请确认是否有意如此。','empty-label':'空标签可用于明确表示背景图。','invalid-yolo-row':'只支持检测框的 5 列格式，不支持分割、多边形、OBB 或置信度列。','images-not-verified':'未提供图片，无法确认文件存在、真实尺寸、损坏与重复。','class-names-missing':'使用 class_数字 占位，无法核对类别上限或语义。','no-valid-boxes':'可能是背景图，也可能有无效标注被跳过。','unreferenced-image':'导入图片未被所选 JSON 引用。','orphan-label':'标签无法与同一相对路径下的图片唯一匹配。','ambiguous-label-match':'图片或标签重名，需要消除歧义。','not-normalized':'YOLO 的中心坐标和宽高必须在 0 到 1 之间。','unknown-category':'标注类别不在类别定义中。','nonpositive-box':'框宽高必须大于零。','missing-image':'标注引用的图片不在本次导入文件中。'
  };
  const CHANGES = {'class-removed':'删除类别','class-added':'新增类别','comparison-skipped':'跳过对比','image-added':'新增图片','image-removed':'删除图片','image-bytes-changed':'图片内容变化','box-and-class-changed':'框与类别变化','class-changed':'类别变化','box-moved':'框坐标变化','box-removed':'删除框','box-added':'新增框'};
  let lang = 'zh'; try { lang = localStorage.getItem('labeldelta-language') || 'zh'; } catch (_) {} if (!['zh','en'].includes(lang)) lang = 'zh';
  const requestedLanguage = new URLSearchParams(location.search).get('lang');
  if (['zh', 'en'].includes(requestedLanguage)) lang = requestedLanguage;
  const t = k => TEXT[k] ? TEXT[k][lang === 'zh' ? 0 : 1] : k;
  const slots = { A: fresh(), B: fresh() };
  let activeTab = 'overview', diff = null, issuePage = 0, changePage = 0, busy = false, cancelled = false, workerJob = null, previewSerial = 0;
  function fresh() { return { entries: [], files: new Map(), result: null, format: 'coco', json: '', classes: '', label: '' }; }
  function notify(message, error = false) { const el = $('#toast'); el.textContent = message; el.className = error ? 'error' : ''; el.hidden = false; }
  function setProgress(message) { $('#progress-text').textContent = message; }
  function controls() {
    $$('[data-audit]').forEach(b => b.disabled = busy || !slots[b.dataset.audit].entries.length);
    $$('[data-folder],[data-files],[data-clear],#load-demo,[data-format],[data-json],[data-classes],#language,#iou,#tolerance').forEach(b => b.disabled = busy);
    $('#run-compare').disabled = busy || !slots.A.result || !slots.B.result;
    ['#export-html','#export-json','#export-csv'].forEach(id => $(id).disabled = busy || (!slots.A.result && !slots.B.result));
    $('#export-diff').disabled = $('#export-diff-2').disabled = busy || !diff;
  }
  async function task(fn) {
    if (busy) return;
    busy = true; cancelled = false; $('#progress').hidden = false; $('#toast').hidden = true; controls();
    try { await fn(); } catch (e) { notify(e.message === 'CANCELLED' ? t('cancelled') : e.message, e.message !== 'CANCELLED'); }
    finally { busy = false; $('#progress').hidden = true; workerJob = null; render(); }
  }
  function guard() { if (cancelled) throw new Error('CANCELLED'); }
  function runCore(method, args) {
    guard();
    return new Promise((resolve, reject) => {
      const code = $('#core-source').textContent + '\nonmessage = function(e) { try { postMessage({ok:true, value:LabelDeltaCore[e.data.method](...e.data.args)}); } catch(err) { postMessage({ok:false,error:err.message}); } };';
      const url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
      let w;
      try { w = new Worker(url); } catch (e) { URL.revokeObjectURL(url); reject(new Error('Web Workers unavailable. Open this file in a current desktop Chrome or Edge browser.')); return; }
      function end() { w.terminate(); URL.revokeObjectURL(url); workerJob = null; }
      workerJob = { cancel() { end(); reject(new Error('CANCELLED')); } };
      w.onmessage = e => { end(); e.data.ok ? resolve(e.data.value) : reject(new Error(e.data.error)); };
      w.onerror = e => { end(); reject(new Error(e.message || 'Worker failed')); };
      w.postMessage({ method, args });
    });
  }
  function selectEntries(slotName, fileList) {
    const entries = [...fileList].map(file => ({ file, path: C.path(file.webkitRelativePath || file.name) }));
    // Only folder-picker paths have a common wrapper directory to strip.
    if (entries.length && entries.every(e => e.file.webkitRelativePath)) {
      const first = entries[0].path.split('/')[0];
      if (entries.every(e => e.path.startsWith(first + '/'))) entries.forEach(e => e.path = e.path.slice(first.length + 1));
    }
    if (entries.length > C.LIMITS.files) throw new Error('Maximum ' + C.LIMITS.files + ' imported files per version.');
    if (entries.reduce((sum, e) => sum + e.file.size, 0) > C.LIMITS.totalBytes) throw new Error('Imported files exceed 512 MiB per version. Select a smaller subset.');
    if (entries.some(e => !C.safePath(e.path))) throw new Error('Unsupported relative file path.');
    const jsons = entries.filter(e => /\.json$/i.test(e.path));
    const useful = jsons.filter(e => !/(?:classes|names)\.json$/i.test(e.path));
    slots[slotName] = { ...fresh(), entries, files: new Map(entries.map(e => [e.path, e.file])), format: jsons.length ? 'coco' : 'yolo', json: useful.length === 1 ? useful[0].path : jsons.length === 1 ? jsons[0].path : '', label: slotName + ' · ' + (entries[0]?.file.webkitRelativePath?.split('/')[0] || 'dataset') };
    diff = null; issuePage = changePage = 0; renderCards(); render(); notify(t('imported'));
  }
  async function readText(entry) { if (entry.file.size > C.LIMITS.jsonBytes) throw new Error(entry.path + ': text/JSON file exceeds 25 MiB.'); return (await entry.file.text()).replace(/^\uFEFF/, ''); }
  async function decode(file) {
    if (file.size > C.LIMITS.imageBytes) throw new Error('Image exceeds 64 MiB.');
    const url = URL.createObjectURL(file);
    try {
      const im = new Image();
      await new Promise((resolve, reject) => { const timer = setTimeout(() => { im.src = ''; reject(new Error('Image decode timed out after 10 seconds.')); }, 10000); im.onload = () => { clearTimeout(timer); resolve(); }; im.onerror = () => { clearTimeout(timer); reject(new Error('Image decode failed.')); }; im.src = url; });
      if (im.naturalWidth * im.naturalHeight > C.LIMITS.pixels) throw new Error('Image exceeds 64 megapixels.');
      if (!im.naturalWidth || !im.naturalHeight) throw new Error('Image has no valid dimensions.');
      return { width: im.naturalWidth, height: im.naturalHeight };
    } finally { URL.revokeObjectURL(url); }
  }
  async function audit(name) {
    const slot = slots[name]; guard();
    const imgs = slot.entries.filter(e => /\.(?:png|jpe?g|webp|bmp|gif)$/i.test(e.path)), descriptors = [];
    if (!imgs.length && slot.format === 'yolo') throw new Error(lang === 'zh' ? 'YOLO 检查需要图片文件。请选择包含 images 和 labels 的上级目录。' : 'YOLO needs images. Choose the parent folder containing images and labels.');
    if (slot.format === 'coco' && !slot.json) throw new Error(lang === 'zh' ? '请选择要检查的 COCO JSON 文件。' : 'Select the COCO JSON file to audit.');
    let document = null;
    if (slot.format === 'coco') {
      const e = slot.entries.find(e => e.path === slot.json);
      try { document = JSON.parse(await readText(e)); } catch (err) { throw new Error('COCO JSON: ' + err.message); }
    }
    for (let i = 0; i < imgs.length; i++) {
      guard(); const entry = imgs[i]; setProgress(name + ' · ' + (i + 1) + '/' + imgs.length + ' · ' + entry.path);
      const item = { path: entry.path, size: entry.file.size };
      try {
        Object.assign(item, await decode(entry.file)); guard();
        if (!crypto.subtle) throw new Error('SHA-256 unavailable in this browser context.');
        item.hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await entry.file.arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('');
      } catch (err) { if (err.message === 'CANCELLED') throw err; item.error = err.message; }
      descriptors.push(item);
    }
    guard(); setProgress(name + ' · ' + t('audit'));
    let result;
    if (slot.format === 'coco') result = await runCore('auditCoco', [document, descriptors, slot.label]);
    else {
      let classes = slot.classes.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!classes.length) {
        const found = slot.entries.filter(e => /(?:^|\/)classes\.txt$/i.test(e.path));
        if (found.length > 1) throw new Error('Multiple classes.txt files: provide the intended class list in the input box.');
        if (found.length) classes = (await readText(found[0])).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      }
      const labels = [], imageStems = new Set(imgs.map(e => C.stem(C.key(e.path))));
      for (const entry of slot.entries.filter(e => {
        if (!/\.txt$/i.test(e.path) || /(?:^|\/)classes\.txt$/i.test(e.path)) return false;
        const labelStem = C.stem(e.path.split('/').filter(p => p !== 'labels').join('/'));
        return !/^(?:train|val|test)\.txt$/i.test(e.path) || imageStems.has(labelStem);
      })) { guard(); labels.push({ path: entry.path, text: await readText(entry) }); }
      result = await runCore('auditYolo', [labels, descriptors, classes, slot.label]);
    }
    guard(); slot.result = result; diff = null; issuePage = changePage = 0;
  }
  async function comparison() {
    guard(); setProgress(t('runCompare'));
    const options = { threshold: Number($('#iou').value), tolerance: Number($('#tolerance').value) };
    diff = await runCore('compare', [slots.A.result, slots.B.result, options]); changePage = 0;
  }
  function renderCards() {
    $('#dataset-cards').innerHTML = ['A','B'].map(name => {
      const s = slots[name], jsons = s.entries.filter(e => /\.json$/i.test(e.path));
      return `<article class="dataset-card" data-slot="${name}"><div class="card-top"><span class="slot-mark">${name}</span><strong>${t(name === 'A' ? 'versionA' : 'versionB')}</strong><span class="status">${t(s.result ? 'audited' : 'notLoaded')}</span></div><div class="card-body"><div class="drop-area"><div class="drop-icon">▱</div><p>${t('dropHint')}</p><div class="drop-buttons"><button class="button" data-folder="${name}">${t('chooseFolder')}</button><button class="button" data-files="${name}">${t('chooseFiles')}</button></div><input id="folder-${name}" type="file" webkitdirectory multiple hidden><input id="files-${name}" type="file" multiple hidden></div><div class="file-info">${s.entries.length ? s.entries.length + ' ' + t('files') + ' · ' + (s.entries.reduce((n,e)=>n+e.file.size,0)/1048576).toFixed(1) + ' MiB' : t('noFiles')}</div><div class="import-options"><label>${t('format')}<select data-format="${name}"><option value="coco" ${s.format==='coco'?'selected':''}>COCO detection</option><option value="yolo" ${s.format==='yolo'?'selected':''}>YOLO detection</option></select></label><label ${s.format==='yolo'?'hidden':''}>${t('cocoFile')}<select data-json="${name}"><option value="">${t('selectJson')}</option>${jsons.map(e=>`<option value="${esc(e.path)}" ${s.json===e.path?'selected':''}>${esc(e.path)}</option>`).join('')}</select></label></div><details class="class-input" ${s.format==='coco'?'hidden':''}><summary>${t('classes')}</summary><textarea data-classes="${name}" placeholder="${t('classesPlaceholder')}">${esc(s.classes)}</textarea><p>classes.txt · ID 0, 1, 2…</p></details><div class="card-actions"><button class="button primary" data-audit="${name}" ${!s.entries.length?'disabled':''}>${t('audit')}</button><button class="button ghost" data-clear="${name}">${t('clear')}</button></div><div class="card-result">${s.result ? s.result.stats.images + ' ' + t('images') + ' · ' + s.result.stats.boxes + ' ' + t('boxes') + ' · ' + s.result.stats.errors + ' ' + t('errors') : ''}</div></div></article>`;
    }).join('');
    $$('[data-folder]').forEach(b => b.onclick = () => $('#folder-' + b.dataset.folder).click());
    $$('[data-files]').forEach(b => b.onclick = () => $('#files-' + b.dataset.files).click());
    for (const name of ['A','B']) for (const type of ['folder','files']) $('#' + type + '-' + name).onchange = e => { if (!e.target.files.length) return; try { selectEntries(name, e.target.files); } catch(err) { notify(err.message, true); } };
    $$('[data-audit]').forEach(b => b.onclick = () => task(async() => { await audit(b.dataset.audit); notify(t('done')); }));
    $$('[data-clear]').forEach(b => b.onclick = () => { slots[b.dataset.clear] = fresh(); diff = null; renderCards(); render(); });
    $$('[data-format]').forEach(el => el.onchange = () => { const s = slots[el.dataset.format]; s.format = el.value; s.result = null; diff = null; renderCards(); render(); });
    $$('[data-json]').forEach(el => el.onchange = () => { const s = slots[el.dataset.json]; s.json = el.value; s.result = null; diff = null; render(); });
    $$('[data-classes]').forEach(el => el.oninput = () => { const s = slots[el.dataset.classes]; s.classes = el.value; s.result = null; diff = null; renderMetrics(); renderIssues(); renderChanges(); const card = el.closest('.dataset-card'); card.querySelector('.status').textContent = t('notLoaded'); card.querySelector('.card-result').textContent = ''; controls(); });
    controls();
  }
  function renderMetrics() {
    const all = [slots.A.result, slots.B.result].filter(Boolean), sum = field => all.reduce((n,r)=>n+r.stats[field],0);
    $('#metrics').innerHTML = [['images','images','totalBoth','▦',''],['boxes','boxes','geometry','▣',''],['errors','errors','fixFirst','!','alert'],['warnings','warnings','reviewNeeded','△','warn']].map(([field,label,foot,icon,cls]) => `<div class="metric ${cls}"><span class="metric-label">${t(label)}</span><span class="metric-icon">${icon}</span><div class="metric-value">${all.length ? sum(field).toLocaleString() : '—'}</div><div class="metric-foot">${t(foot)}</div></div>`).join('');
    $('#nav-issues').textContent = all.reduce((n,r)=>n+r.issues.length,0);
    $('#nav-changes').textContent = diff ? diff.stats.changes : 0;
    const ds = slots.A.result || slots.B.result; $('#class-source').textContent = slots.A.result ? 'A' : slots.B.result ? 'B' : 'A';
    const entries = ds ? Object.entries(ds.classCounts).sort((a,b)=>b[1]-a[1]) : [], max = entries.reduce((n,e)=>Math.max(n,e[1]),1);
    $('#class-chart').innerHTML = entries.length ? entries.slice(0,8).map(([name,count])=>`<div class="bar-row"><span title="${esc(name)}">${esc(name)}</span><div class="bar-track"><div class="bar-fill" style="width:${count/max*100}%"></div></div><b>${count}</b></div>`).join('') + (entries.length>8?'<small>Top 8 / '+entries.length+'</small>':'') : '<div class="empty">'+t('emptyChart')+'</div>';
  }
  function pageControls(target, page, count, update) {
    const pages = Math.max(1,Math.ceil(count/40));
    target.innerHTML = count ? `<span>${page+1} / ${pages} · ${count}</span><button class="button compact" data-page="prev" ${page===0?'disabled':''}>${t('prev')}</button><button class="button compact" data-page="next" ${page+1>=pages?'disabled':''}>${t('next')}</button>` : '';
    target.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>update(page+(b.dataset.page==='prev'?-1:1)));
  }
  function renderIssues() {
    const name = $('#issue-slot').value, ds = slots[name].result, severity = $('#issue-severity').value, query = $('#issue-search').value.toLowerCase();
    const rows = ds ? ds.issues.filter(i=>(severity==='all'||i.severity===severity)&&[i.file,i.code,i.detail,CODES[i.code]].join(' ').toLowerCase().includes(query)) : [];
    issuePage = Math.min(issuePage,Math.max(0,Math.ceil(rows.length/40)-1));
    $('#issue-count').textContent = rows.length + ' ' + (lang==='zh'?'条记录':'entries');
    $('#issue-verification').textContent = ds ? t(ds.imageVerification === 'not-provided' ? 'partial' : 'verified') : '';
    $('#issue-body').innerHTML = rows.slice(issuePage*40,issuePage*40+40).map((i,n)=>`<tr><td><span class="badge ${i.severity}">${t(i.severity)}</span></td><td class="table-path">${esc(i.file)}${i.annotation===null?'':'<br><span class="muted">#'+esc(i.annotation)+'</span>'}</td><td>${esc(lang==='zh'?(CODES[i.code]||i.code):i.code)}</td><td>${lang==='zh'&&EXPLAIN[i.code]?esc(EXPLAIN[i.code])+'<br>':''}<span class="muted">${esc(i.detail)}</span></td><td><button class="button compact" data-issue-view="${n+issuePage*40}">${t('view')}</button></td></tr>`).join('');
    $('#issue-empty').hidden = !!rows.length; $('#issue-empty').textContent = t(ds?'noIssues':'noAudit');
    $$('[data-issue-view]').forEach(b=>b.onclick=()=>preview(rows[Number(b.dataset.issueView)].file, name));
    pageControls($('#issue-pagination'),issuePage,rows.length,p=>{issuePage=p;renderIssues();});
  }
  function renderChanges() {
    const query = $('#change-search').value.toLowerCase(), rows = diff ? diff.changes.filter(c=>[c.path,c.type,c.detail,CHANGES[c.type]].join(' ').toLowerCase().includes(query)) : [];
    changePage = Math.min(changePage,Math.max(0,Math.ceil(rows.length/40)-1));
    $('#compare-summary').textContent = diff ? (lang==='zh' ? `变化 ${diff.stats.changes} 项 · 已匹配 ${diff.stats.matched} 对框 · 容差内未变 ${diff.stats.unchanged} 对 · 跳过 ${diff.stats.skipped} 张\n框匹配是启发式；大幅移动可能显示为删除与新增，不代表模型效果变好或变差。` : `${diff.stats.changes} changes · ${diff.stats.matched} matched boxes · ${diff.stats.unchanged} unchanged within tolerance · ${diff.stats.skipped} skipped images\nHeuristic matching: large moves may appear as additions/removals. These are not accuracy metrics.`) + (diff.warnings.length?'\n'+diff.warnings.join('\n'):'') : t('needBoth');
    $('#change-body').innerHTML = rows.slice(changePage*40,changePage*40+40).map((c,n)=>`<tr><td><span class="badge change-badge">${esc(lang==='zh'?CHANGES[c.type]:c.type)}</span></td><td class="table-path">${esc(c.path||'—')}</td><td>${esc(c.detail)}</td><td>${c.iou===undefined?'—':c.iou.toFixed(3)}</td><td>${c.path?`<button class="button compact" data-change-view="${n+changePage*40}">${t('view')}</button>`:'—'}</td></tr>`).join('');
    $('#change-empty').hidden=!!rows.length; $('#change-empty').textContent=t(diff?'noChanges':'needBoth');
    $$('[data-change-view]').forEach(b=>b.onclick=()=>preview(rows[Number(b.dataset.changeView)].path,'A'));
    pageControls($('#change-pagination'),changePage,rows.length,p=>{changePage=p;renderChanges();});
  }
  function renderGuide() {
    $('#guide-content').innerHTML = lang==='zh' ? `<div class="guide-grid"><section class="panel"><h3>开始使用</h3><ol><li>选择目录，或一起选择图片与标注文件。目录选择会保留内部路径。</li><li>选择 COCO 或 YOLO 格式。有多个 JSON 时，明确选择本次标注文件。</li><li>运行检查，查看问题和图像叠加。导入另一版后可运行对比。</li><li>导出 HTML 报告、JSON 结果和 CSV。所有操作只读。</li></ol></section><section class="panel"><h3>支持的范围</h3><ul><li>COCO 检测框：绝对像素 xywh；整数 ID。</li><li>YOLO 检测框：class cx cy w h，共 5 列；坐标归一化。</li><li>PNG、JPEG、WebP、BMP、GIF；动画只取浏览器解码的静态视图。</li><li>YOLO 类别使用 classes.txt 或手动输入。暂不解析 data.yaml。</li><li>每版最多 5,000 个导入文件、512 MiB；单图 64 MiB / 64 MP；单个文本 25 MiB；20 万条标注。</li></ul></section><section class="panel"><h3>推荐目录</h3><pre>dataset/\n  images/\n    train/001.jpg\n  labels/\n    train/001.txt\n  classes.txt</pre><p>YOLO 图片与标签的相对路径应一一对应，或图片与 txt 同目录。COCO file_name 可包含 images/ 前缀。文件名匹配区分大小写；遇到同名歧义会报告。</p></section><section class="panel"><h3>对比方法</h3><p>使用图片相对路径配对；按类别名称比较，不依赖标注 ID。计算所有候选框的 IoU，从高到低贪心进行一对一匹配；IoU 相同优先同类。坐标容差以像素计。</p><p>同名图片内容改变会单独报告。尺寸变化或单图超过 500 个框时跳过框匹配。类别改名可能表现为类别增删与框类别变化。重叠密集的框可能匹配不准，请人工复核。</p></section><section class="panel wide"><h3>结论边界</h3><p>没有错误不代表标注正确。软件不理解图片内容，不检测漏标、错认目标、画面清晰度或模型精度；不提供训练准备度评分。不支持分割、3D、车道线、关键点和 OBB。SHA-256 只查字节完全相同的图片，不查近似重复。修改、裁剪或自动修复源数据不在第一版范围内。</p><p>当前版本免费使用，无付费限制或虚构购买入口。发布与收款说明见软件包内 docs/RELEASE.md。关闭页面后导入文件和分析结果不会保存；仅语言偏好保存在本机。</p></section></div>` : `<div class="guide-grid"><section class="panel"><h3>Getting started</h3><ol><li>Select a folder, or select images and annotation files together.</li><li>Choose COCO or YOLO. Explicitly select the annotation JSON when several exist.</li><li>Run an audit and inspect overlays. Add a second version to compare.</li><li>Export standalone HTML, JSON or CSV. All source files are read-only.</li></ol></section><section class="panel"><h3>Supported scope</h3><ul><li>COCO detection: pixel xywh boxes, integer IDs.</li><li>YOLO detection: class cx cy w h, exactly five columns, normalized coordinates.</li><li>PNG, JPEG, WebP, BMP, GIF. Animated images use a static browser-decoded view.</li><li>YOLO class names: classes.txt or the text box; data.yaml is not parsed.</li><li>Per version: 5,000 imported files / 512 MiB. Per image: 64 MiB / 64 MP. Text: 25 MiB per file. At most 200,000 annotations.</li></ul></section><section class="panel"><h3>Recommended folder structure</h3><pre>dataset/\n  images/\n    train/001.jpg\n  labels/\n    train/001.txt\n  classes.txt</pre><p>YOLO image and label relative stems must match; colocated images and labels also work. COCO file_name may include images/. Matching is case-sensitive. Ambiguous paths are reported.</p></section><section class="panel"><h3>Comparison method</h3><p>Relative image paths and semantic class names, not annotation IDs. Candidate pairs are greedily matched one-to-one by descending IoU, preferring the same class on ties. Coordinate tolerance is measured in pixels.</p><p>Image byte changes are reported. Dimension changes and images with over 500 boxes skip box matching. Large moves can appear as removed/added boxes; crowded or overlapping scenes require manual review.</p></section><section class="panel wide"><h3>What this does not establish</h3><p>A clean audit does not prove annotation correctness. No image understanding, missed-object detection, clarity assessment, model evaluation or training-readiness score. Segmentation, 3D, lanes, keypoints and OBB are outside this release. SHA-256 finds byte-identical files only, not near duplicates. No automatic editing or repairs.</p><p>This preview is fully usable, with no paywall or placeholder checkout. See docs/RELEASE.md in the distribution for publishing and checkout preparation. Selected data and results are discarded when the page closes. Only the language preference is saved locally.</p></section></div>`;
  }
  function render() {
    renderCards(); renderMetrics(); renderIssues(); renderChanges(); controls();
  }
  function changeTab(name) { activeTab=name; $$('.tab').forEach(el=>el.hidden=el.id!=='tab-'+name); $$('.nav').forEach(el=>el.classList.toggle('active',el.dataset.tab===name)); $('#page-title').textContent=t(name); }
  function language() {
    document.documentElement.lang=lang==='zh'?'zh-CN':'en';
    $$('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
    $$('[data-placeholder]').forEach(el=>el.placeholder=t(el.dataset.placeholder));
    $('#language').textContent=lang==='zh'?'English':'中文';
    if (/^https?:$/.test(location.protocol)) {
      $('[data-i18n="localCopy"]').textContent=lang==='zh'?'页面从网站加载，所选文件仅在浏览器中处理，不会上传。离线使用可下载 HTML。':'The page loads from a website. Selected files are processed in your browser without uploads. Download the HTML for offline use.';
      $('[data-i18n="offline"]').textContent=lang==='zh'?'浏览器本地处理':'Processed in your browser';
    }
    renderGuide(); render(); changeTab(activeTab);
  }
  async function preview(path, selected) {
    const serial=++previewSerial;
    $('#preview-title').textContent=path;
    if (!$('#preview-dialog').open) $('#preview-dialog').showModal();
    for (const name of ['A','B']) {
      const ds=slots[name].result;
      const rec=ds?.records.find(r=>r.path===path||r.imagePath===path) || ds?.records.find(r=>C.key(r.path)===C.key(path));
      const canvas=$('#canvas-'+name), ctx=canvas.getContext('2d'); canvas.width=960;canvas.height=540;
      ctx.fillStyle='#132d45';ctx.fillRect(0,0,960,540);
      $('#preview-'+name).textContent=t(rec?'noImage':'absent');
      if(!rec)continue;
    const scale=Math.min(960/Math.max(1,rec.width),720/Math.max(1,rec.height));
      canvas.width=Math.max(1,Math.round(rec.width*scale));canvas.height=Math.max(1,Math.round(rec.height*scale));
      ctx.fillStyle='#152e45';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='#ffffff12';
      for(let n=0;n<canvas.width;n+=40){ctx.beginPath();ctx.moveTo(n,0);ctx.lineTo(n,canvas.height);ctx.stroke();}
      for(let n=0;n<canvas.height;n+=40){ctx.beginPath();ctx.moveTo(0,n);ctx.lineTo(canvas.width,n);ctx.stroke();}
      const file=slots[name].files.get(rec.imagePath);
      if(file&&file.size<=C.LIMITS.imageBytes){
        const url=URL.createObjectURL(file);try{const im=new Image();await new Promise((res,rej)=>{const timer=setTimeout(()=>rej(new Error('timeout')),5000);im.onload=()=>{clearTimeout(timer);res();};im.onerror=()=>{clearTimeout(timer);rej(new Error('decode'));};im.src=url;});if(serial!==previewSerial)return;ctx.drawImage(im,0,0,canvas.width,canvas.height);$('#preview-'+name).textContent=`${rec.width} × ${rec.height} · ${rec.boxes.length} ${t('boxes')}`;}catch(_){}finally{URL.revokeObjectURL(url);}
      }
      if(serial!==previewSerial)return;
      ctx.lineWidth=2;ctx.font='13px system-ui';
      for(const box of rec.boxes.slice(0,1000)){
        const [x,y,w,h]=box.bbox.map(n=>n*scale);const color=box.outside?'#ff6982':name==='A'?'#45edcf':'#c2a5ff';ctx.strokeStyle=color;ctx.strokeRect(x,y,w,h);const label=box.className;const tw=Math.min(canvas.width,ctx.measureText(label).width+10);const lx=Math.max(0,Math.min(x,canvas.width-tw)),ly=Math.max(0,Math.min(y-20,canvas.height-20));ctx.fillStyle=color;ctx.fillRect(lx,ly,tw,20);ctx.fillStyle='#10263d';ctx.fillText(label,lx+5,ly+14,tw-8);
      }
    }
  }
  function download(content,filename,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);notify(t('exported'));}
  function report(){return {tool:'LabelDelta',version:C.VERSION,createdAt:new Date().toISOString(),scope:'Structure and geometry only; not semantic correctness, clarity or model accuracy.',A:slots.A.result?C.cleanReport(slots.A.result):null,B:slots.B.result?C.cleanReport(slots.B.result):null,comparison:diff};}
  $('#export-json').onclick=()=>download(JSON.stringify(report(),null,2),'labeldelta-report.json','application/json');
  $('#export-html').onclick=()=>{const a=slots.A.result||slots.B.result,b=slots.A.result?slots.B.result:null;download(C.htmlReport(a,b,diff),'labeldelta-report.html','text/html;charset=utf-8');};
  $('#export-csv').onclick=()=>{const rows=['A','B'].flatMap(name=>(slots[name].result?.issues||[]).map(i=>({dataset:name,...i})));download(C.csv(rows,['dataset','severity','code','file','detail','annotation']),'labeldelta-issues.csv','text/csv;charset=utf-8');};
  function exportDiff(){if(diff)download(C.csv(diff.changes,['type','path','detail','before','after','iou']),'labeldelta-changes.csv','text/csv;charset=utf-8');}
  $('#export-diff').onclick=$('#export-diff-2').onclick=exportDiff;
  function loadDemo(openComparison = false) {
    return task(async()=>{setProgress(t('demo'));const demo=await window.LabelDeltaDemo();guard();selectEntries('A',demo.A);selectEntries('B',demo.B);slots.A.label='A · Synthetic baseline';slots.B.label='B · Synthetic candidate';await audit('A');await audit('B');await comparison();if(openComparison)changeTab('compare');notify(t('demoDone'));});
  }
  $('#load-demo').onclick=()=>loadDemo();
  $('#run-compare').onclick=()=>task(async()=>{await comparison();notify(t('compareDone'));});
  $('#cancel').onclick=()=>{cancelled=true;workerJob?.cancel();};
  $('#language').onclick=()=>{lang=lang==='zh'?'en':'zh';try{localStorage.setItem('labeldelta-language',lang);}catch(_){}language();};
  $$('.nav').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));$('.brand').onclick=e=>{e.preventDefault();changeTab('overview');};
  $('#issue-slot').onchange=$('#issue-severity').onchange=$('#issue-search').oninput=()=>{issuePage=0;renderIssues();};
  $('#change-search').oninput=()=>{changePage=0;renderChanges();};
  $('#iou').oninput=$('#tolerance').oninput=()=>{diff=null;renderChanges();renderMetrics();controls();};
  $('#close-preview').onclick=()=>{previewSerial++;$('#preview-dialog').close();};
  $('#preview-dialog').addEventListener('close',()=>{previewSerial++;});
  language();
  // Explicit entry point for the public example; ordinary opens stay empty.
  // Run once on initial load so changing a hash cannot replace imported work.
  if (location.hash === '#demo') loadDemo(true);
})();

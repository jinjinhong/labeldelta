/* LabelDelta: deterministic checks, no learned quality score. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LabelDeltaCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = '0.1.0';
  const LIMITS = Object.freeze({ files: 5000, annotations: 200000, jsonBytes: 25 * 1024 * 1024, imageBytes: 64 * 1024 * 1024, totalBytes: 512 * 1024 * 1024, pixels: 64000000, compareBoxes: 500 });
  const plain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const int = x => Number.isSafeInteger(x) && x >= 0;
  const path = s => String(s || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/+/g, '/');
  const key = s => path(s).split('/').filter(x => x !== 'images').join('/');
  const stem = s => path(s).replace(/\.[^/.]+$/, '');
  const safePath = s => typeof s === 'string' && !!s && !/^(?:\/|[A-Za-z]:|[a-z]+:)/i.test(s) && !path(s).split('/').some(x => x === '..') && !/[\u0000-\u001f]/.test(s);
  const round = n => Math.round(n * 1e6) / 1e6;
  function issue(list, severity, code, file, detail, annotation = null) {
    list.push({ severity, code, file: String(file || ''), detail: String(detail), annotation });
  }
  function create(format, name) { return { version: VERSION, format, name: name || format, records: [], categories: [], issues: [], imageVerification: 'not-provided', stats: {} }; }
  function finish(ds) {
    const order = { error: 0, warning: 1, info: 2 };
    ds.issues.sort((a, b) => order[a.severity] - order[b.severity] || a.file.localeCompare(b.file) || a.code.localeCompare(b.code));
    ds.stats = { images: ds.records.length, boxes: ds.records.reduce((n, r) => n + r.boxes.length, 0), errors: ds.issues.filter(i => i.severity === 'error').length, warnings: ds.issues.filter(i => i.severity === 'warning').length, info: ds.issues.filter(i => i.severity === 'info').length, classes: ds.categories.length };
    ds.classCounts = Object.fromEntries(ds.categories.map(c => [c.name, 0]));
    for (const r of ds.records) for (const b of r.boxes) ds.classCounts[b.className] = (ds.classCounts[b.className] || 0) + 1;
    return ds;
  }
  function inventory(ds, images) {
    const byPath = new Map(), byKey = new Map(), hashes = new Map();
    for (const im of images) {
      im.path = path(im.path);
      if (byPath.has(im.path)) issue(ds.issues, 'error', 'duplicate-image-path', im.path, 'The same relative image path was imported more than once.');
      byPath.set(im.path, im);
      const k = key(im.path);
      if (!byKey.has(k)) byKey.set(k, []);
      byKey.get(k).push(im);
      if (im.error) issue(ds.issues, 'error', 'unreadable-image', im.path, im.error);
      if (im.hash) {
        if (hashes.has(im.hash)) issue(ds.issues, 'warning', 'duplicate-image-bytes', im.path, 'Byte-identical to ' + hashes.get(im.hash) + '. This can be intentional; split leakage is not proven.');
        else hashes.set(im.hash, im.path);
      }
    }
    return { byPath, resolve(p) {
      const exact = byPath.get(path(p));
      if (exact) return { image: exact };
      const direct = byKey.get(key(p));
      if (direct) return direct.length === 1 ? { image: direct[0] } : { ambiguous: true };
      const suffix = images.filter(im => key(im.path).endsWith('/' + key(p)));
      return suffix.length === 1 ? { image: suffix[0] } : { ambiguous: suffix.length > 1 };
    } };
  }
  function addBox(ds, rec, bbox, className, id, line) {
    if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(finite)) {
      issue(ds.issues, 'error', 'invalid-box', rec.path, 'Expected four finite numeric values [x,y,width,height].', id); return;
    }
    const [x, y, w, h] = bbox;
    if (w <= 0 || h <= 0) { issue(ds.issues, 'error', 'nonpositive-box', rec.path, 'Box width and height must be greater than zero.', id); return; }
    const outside = x < -1e-6 || y < -1e-6 || x + w > rec.width + 1e-6 || y + h > rec.height + 1e-6;
    if (outside) issue(ds.issues, 'error', 'out-of-bounds', rec.path, 'Box extends outside the declared image bounds; it was not clipped.', id);
    if (w < 2 || h < 2) issue(ds.issues, 'warning', 'tiny-box', rec.path, 'Box has a side shorter than two pixels; inspect whether it is intentional.', id);
    const signature = JSON.stringify([className, ...bbox]);
    if (rec._signatures.has(signature)) issue(ds.issues, 'warning', 'duplicate-box', rec.path, 'Identical class and coordinates occur more than once.', id);
    rec._signatures.add(signature);
    rec.boxes.push({ id, className, bbox: bbox.map(round), outside, line });
  }
  function record(p, width, height, file, id) { return { path: p, width, height, imagePath: file ? file.path : null, hash: file ? file.hash || null : null, id, boxes: [], _signatures: new Set() }; }
  function auditCoco(doc, images = [], name = 'COCO') {
    const ds = create('coco', name);
    const inv = inventory(ds, images);
    ds.imageVerification = images.length ? 'provided' : 'not-provided';
    if (!plain(doc) || !Array.isArray(doc.images) || !Array.isArray(doc.annotations) || !Array.isArray(doc.categories)) {
      issue(ds.issues, 'error', 'invalid-schema', name, 'COCO detection data requires images, annotations and categories arrays.'); return finish(ds);
    }
    if (doc.annotations.length > LIMITS.annotations || doc.images.length > LIMITS.files) throw new Error('Dataset exceeds the supported image/annotation limit.');
    const cats = new Map(), names = new Set();
    for (const c of doc.categories) {
      if (!plain(c) || !int(c.id) || typeof c.name !== 'string' || !c.name.trim()) { issue(ds.issues, 'error', 'invalid-category', name, 'Each category needs a nonnegative integer id and nonempty name.'); continue; }
      if (cats.has(c.id)) { issue(ds.issues, 'error', 'duplicate-category-id', name, 'Repeated category id: ' + c.id); continue; }
      if (names.has(c.name)) issue(ds.issues, 'warning', 'duplicate-category-name', name, 'Category names are ambiguous: ' + c.name);
      cats.set(c.id, c.name); names.add(c.name); ds.categories.push({ id: c.id, name: c.name });
    }
    const recs = new Map(), paths = new Set(), used = new Set();
    for (const im of doc.images) {
      if (!plain(im) || !int(im.id) || !safePath(im.file_name) || !int(im.width) || !int(im.height) || im.width < 1 || im.height < 1) { issue(ds.issues, 'error', 'invalid-image-record', name, 'Image record requires a unique integer id, safe relative file_name and positive integer dimensions.'); continue; }
      if (recs.has(im.id)) { issue(ds.issues, 'error', 'duplicate-image-id', im.file_name, 'Repeated image id: ' + im.id); continue; }
      const resolved = inv.resolve(im.file_name), file = resolved.image;
      if (resolved.ambiguous) issue(ds.issues, 'error', 'ambiguous-image-path', im.file_name, 'Multiple images match this filename. Supply full relative paths.');
      else if (!file && images.length) issue(ds.issues, 'error', 'missing-image', im.file_name, 'Referenced image was not found in the imported files.');
      if (file) {
        used.add(file.path);
        if (!file.error && (file.width !== im.width || file.height !== im.height)) issue(ds.issues, 'error', 'dimension-mismatch', im.file_name, `Metadata ${im.width}×${im.height}; decoded file ${file.width}×${file.height}.`);
      }
      const rp = file ? key(file.path) : key(im.file_name);
      if (paths.has(rp)) issue(ds.issues, 'error', 'duplicate-record-path', rp, 'Several image records refer to the same path.');
      paths.add(rp);
      const rec = record(rp, im.width, im.height, file, im.id);
      recs.set(im.id, rec); ds.records.push(rec);
    }
    const annIds = new Set();
    for (let n = 0; n < doc.annotations.length; n++) {
      const a = doc.annotations[n];
      if (!plain(a) || !int(a.id) || !int(a.image_id) || !int(a.category_id)) { issue(ds.issues, 'error', 'invalid-annotation', name, 'Annotation #' + n + ' requires integer id, image_id and category_id.'); continue; }
      if (annIds.has(a.id)) { issue(ds.issues, 'error', 'duplicate-annotation-id', name, 'Repeated annotation id: ' + a.id); continue; }
      annIds.add(a.id);
      const rec = recs.get(a.image_id);
      if (!rec) { issue(ds.issues, 'error', 'unknown-image-id', name, 'Annotation references unknown or invalid image: ' + a.image_id, a.id); continue; }
      if (!cats.has(a.category_id)) { issue(ds.issues, 'error', 'unknown-category', rec.path, 'Unknown category id: ' + a.category_id, a.id); continue; }
      addBox(ds, rec, a.bbox, cats.get(a.category_id), a.id);
    }
    for (const im of images) if (!used.has(im.path)) issue(ds.issues, 'info', 'unreferenced-image', im.path, 'Image is not referenced by the selected COCO file.');
    for (const rec of ds.records) if (!rec.boxes.length) issue(ds.issues, 'info', 'no-valid-boxes', rec.path, 'No valid boxes. This can be a background image; invalid labels may also have been rejected.');
    if (!images.length) issue(ds.issues, 'warning', 'images-not-verified', name, 'Only metadata was checked. Image presence, decoding, actual dimensions and duplicates were not verified.');
    return finish(ds);
  }
  function auditYolo(labels, images = [], classNames = [], name = 'YOLO') {
    const ds = create('yolo', name);
    inventory(ds, images); ds.imageVerification = images.length ? 'provided' : 'not-provided';
    if (images.length > LIMITS.files) throw new Error('Image count exceeds limit.');
    ds.categories = classNames.map((n, id) => ({ id, name: String(n) }));
    if (!classNames.length) issue(ds.issues, 'warning', 'class-names-missing', name, 'No class names supplied. Numeric class identifiers are used; upper bounds and semantic class alignment cannot be checked.');
    if (new Set(classNames).size !== classNames.length || classNames.some(n => typeof n !== 'string' || !n.trim())) issue(ds.issues, 'error', 'invalid-class-names', name, 'Class names must be nonempty and unique.');
    const labelMap = new Map(), used = new Set(), inferred = new Set();
    for (const l of labels) {
      const lk = stem(path(l.path).split('/').filter(x => x !== 'labels').join('/'));
      if (!labelMap.has(lk)) labelMap.set(lk, []);
      labelMap.get(lk).push(l);
    }
    const imageStems = new Map();
    for (const im of images) { const k = stem(key(im.path)); imageStems.set(k, (imageStems.get(k) || 0) + 1); }
    let total = 0;
    for (const im of images) {
      const k = key(im.path), sk = stem(k);
      const rec = record(k, im.width || 0, im.height || 0, im, k); ds.records.push(rec);
      const choices = labelMap.get(sk) || [];
      if (imageStems.get(sk) > 1) { issue(ds.issues, 'error', 'ambiguous-label-match', k, 'More than one image has the same label stem.'); continue; }
      if (choices.length > 1) { issue(ds.issues, 'error', 'ambiguous-label-match', k, 'More than one label file matches this relative path.'); continue; }
      if (!choices.length) { issue(ds.issues, 'warning', 'missing-label', k, 'No label file. YOLO permits background images without labels; confirm this is intentional.'); continue; }
      const l = choices[0]; used.add(l);
      if (im.error) { issue(ds.issues, 'warning', 'labels-not-checked', l.path, 'Image cannot be decoded; pixel coordinates were not inferred.'); continue; }
      const lines = l.text.replace(/^\uFEFF/, '').split(/\r?\n/);
      for (let j = 0; j < lines.length; j++) {
        const text = lines[j].trim(); if (!text) continue;
        if (++total > LIMITS.annotations) throw new Error('Annotation count exceeds limit.');
        const raw = text.split(/\s+/), v = raw.map(Number);
        if (raw.length !== 5 || v.some(x => !Number.isFinite(x)) || !int(v[0])) { issue(ds.issues, 'error', 'invalid-yolo-row', k, `Line ${j + 1}: expected class cx cy w h. Segmentation, OBB and confidence columns are not supported.`, j + 1); continue; }
        const [c, cx, cy, w, h] = v;
        if (classNames.length && c >= classNames.length) { issue(ds.issues, 'error', 'unknown-category', k, `Line ${j + 1}: class ${c} is outside the class list.`, j + 1); continue; }
        if ([cx, cy, w, h].some(x => x < 0 || x > 1)) { issue(ds.issues, 'error', 'not-normalized', k, `Line ${j + 1}: YOLO coordinates must be normalized to [0,1].`, j + 1); continue; }
        inferred.add(c);
        addBox(ds, rec, [(cx - w / 2) * im.width, (cy - h / 2) * im.height, w * im.width, h * im.height], classNames[c] || 'class_' + c, j + 1, j + 1);
      }
      if (!rec.boxes.length && !l.text.trim()) issue(ds.issues, 'info', 'empty-label', k, 'Empty label file: explicit background image.');
    }
    for (const l of labels) if (!used.has(l)) issue(ds.issues, 'warning', 'orphan-label', l.path, 'Label could not be matched to a unique image with the same relative stem.');
    if (!images.length) issue(ds.issues, 'error', 'images-required', name, 'YOLO detection audit requires image files to determine dimensions and paths.');
    if (!classNames.length) ds.categories = [...inferred].sort((a, b) => a - b).map(id => ({ id, name: 'class_' + id }));
    return finish(ds);
  }
  function iou(a, b) {
    const w = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]));
    const h = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
    const inter = w * h, union = a[2] * a[3] + b[2] * b[3] - inter;
    return union > 0 ? inter / union : 0;
  }
  function compare(a, b, options = {}) {
    const threshold = options.threshold ?? 0.5, tolerance = options.tolerance ?? 0.5;
    if (!finite(threshold) || threshold <= 0 || threshold > 1 || !finite(tolerance) || tolerance < 0) throw new Error('Invalid comparison settings.');
    const changes = [], warnings = [], mapA = new Map(), mapB = new Map(), duplicated = new Set();
    for (const [ds, map] of [[a, mapA], [b, mapB]]) for (const rec of ds.records) { if (map.has(rec.path)) duplicated.add(rec.path); map.set(rec.path, rec); }
    const classA = new Set(a.categories.map(c => c.name)), classB = new Set(b.categories.map(c => c.name));
    if (a.stats.errors || b.stats.errors) warnings.push('Audit errors exist. Invalid annotations may be excluded; this is not a complete equivalence check.');
    if (a.issues.some(i => i.code === 'class-names-missing') || b.issues.some(i => i.code === 'class-names-missing')) warnings.push('YOLO class names are missing. Class comparisons use numeric placeholders.');
    for (const name of classA) if (!classB.has(name)) changes.push({ type: 'class-removed', path: '', detail: name });
    for (const name of classB) if (!classA.has(name)) changes.push({ type: 'class-added', path: '', detail: name });
    let matched = 0, unchanged = 0, comparableImages = 0;
    for (const p of [...new Set([...mapA.keys(), ...mapB.keys()])].sort()) {
      const ra = mapA.get(p), rb = mapB.get(p);
      if (duplicated.has(p)) { changes.push({ type: 'comparison-skipped', path: p, detail: 'Duplicate image path is ambiguous.' }); continue; }
      if (!ra) { changes.push({ type: 'image-added', path: p, detail: rb.boxes.length + ' boxes' }); continue; }
      if (!rb) { changes.push({ type: 'image-removed', path: p, detail: ra.boxes.length + ' boxes' }); continue; }
      if (ra.hash && rb.hash && ra.hash !== rb.hash) changes.push({ type: 'image-bytes-changed', path: p, detail: 'Image file content differs.' });
      if (ra.width !== rb.width || ra.height !== rb.height) { changes.push({ type: 'comparison-skipped', path: p, detail: 'Image dimensions changed; pixel boxes are not comparable.' }); continue; }
      if (ra.boxes.length > LIMITS.compareBoxes || rb.boxes.length > LIMITS.compareBoxes) { changes.push({ type: 'comparison-skipped', path: p, detail: 'Over 500 boxes per image; matching skipped to keep the browser responsive.' }); continue; }
      comparableImages++;
      const pairs = [];
      for (let i = 0; i < ra.boxes.length; i++) for (let j = 0; j < rb.boxes.length; j++) {
        const overlap = iou(ra.boxes[i].bbox, rb.boxes[j].bbox);
        if (overlap >= threshold) pairs.push({ i, j, overlap, sameClass: ra.boxes[i].className === rb.boxes[j].className });
      }
      pairs.sort((x, y) => y.overlap - x.overlap || Number(y.sameClass) - Number(x.sameClass) || x.i - y.i || x.j - y.j);
      const usedA = new Set(), usedB = new Set();
      for (const pair of pairs) {
        if (usedA.has(pair.i) || usedB.has(pair.j)) continue;
        usedA.add(pair.i); usedB.add(pair.j); matched++;
        const before = ra.boxes[pair.i], after = rb.boxes[pair.j];
        const moved = before.bbox.some((n, i) => Math.abs(n - after.bbox[i]) > tolerance), reclassified = before.className !== after.className;
        if (moved || reclassified) changes.push({ type: moved && reclassified ? 'box-and-class-changed' : reclassified ? 'class-changed' : 'box-moved', path: p, before, after, iou: round(pair.overlap), detail: before.className + ' → ' + after.className });
        else unchanged++;
      }
      ra.boxes.forEach((box, i) => { if (!usedA.has(i)) changes.push({ type: 'box-removed', path: p, before: box, detail: box.className }); });
      rb.boxes.forEach((box, i) => { if (!usedB.has(i)) changes.push({ type: 'box-added', path: p, after: box, detail: box.className }); });
    }
    if (changes.some(c => c.type === 'comparison-skipped')) warnings.push('Some images were not compared. Review skipped entries.');
    return { version: VERSION, nameA: a.name, nameB: b.name, threshold, tolerance, matching: 'Greedy maximum IoU, one-to-one, class names; image paths, not annotation IDs. Not object identity or accuracy evaluation.', changes, warnings, stats: { changes: changes.length, changedImages: new Set(changes.filter(c => c.path).map(c => c.path)).size, matched, unchanged, comparableImages, skipped: changes.filter(c => c.type === 'comparison-skipped').length } };
  }
  function cleanReport(ds) { return JSON.parse(JSON.stringify(ds, (k, v) => k === '_signatures' ? undefined : v)); }
  function csv(rows, columns) {
    const quote = value => { let s = typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value ?? ''); if (/^[\s]*[=+@-]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    return '\uFEFF' + [columns, ...rows.map(r => columns.map(k => r[k]))].map(row => row.map(quote).join(',')).join('\r\n');
  }
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function htmlReport(a, b, diff) {
    const table = (rows, columns) => '<table><thead><tr>' + columns.map(c => '<th>' + escape(c) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + columns.map(c => '<td>' + escape(typeof r[c] === 'object' ? JSON.stringify(r[c]) : r[c]) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
    const section = ds => '<h2>' + escape(ds.name) + '</h2><p>' + escape(JSON.stringify(ds.stats)) + '</p><p>Image verification: ' + escape(ds.imageVerification) + '</p>' + table(ds.issues, ['severity', 'code', 'file', 'detail', 'annotation']);
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>LabelDelta audit report</title><style>body{font:16px system-ui;max-width:1200px;margin:40px auto;padding:0 24px;color:#172a42}table{border-collapse:collapse;width:100%;font-size:14px}td,th{padding:10px;border:1px solid #dce3eb;text-align:left;overflow-wrap:anywhere}th{background:#eef3f9}h2{margin-top:40px}@media print{thead{display:table-header-group}tr{break-inside:avoid}}</style><h1>LabelDelta / 标注数据检查报告</h1><p>Generated ' + escape(new Date().toISOString()) + ' · v' + VERSION + '</p><p>Deterministic structure and geometry checks only. This report does not establish label correctness, image clarity, model accuracy or dataset readiness. No source images are embedded.</p>' + section(a) + (b ? section(b) : '') + (diff ? '<h2>Version comparison</h2><p>' + escape(diff.matching) + '</p><p>IoU ≥ ' + diff.threshold + '; coordinate tolerance ' + diff.tolerance + ' px.</p><p>' + diff.warnings.map(escape).join('<br>') + '</p>' + table(diff.changes, ['type', 'path', 'detail', 'before', 'after', 'iou']) : '') + '</html>';
  }
  return { VERSION, LIMITS, path, key, stem, safePath, auditCoco, auditYolo, iou, compare, cleanReport, csv, htmlReport, escape };
});

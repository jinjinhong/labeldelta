# Architecture

```text
User-selected FileList
  → relative-path normalization and size/count limits
  → read JSON / labels (File.text)
  → browser image decoding + SHA-256 (one file at a time)
  → descriptors {path, dimensions, hash, decode error}
  → Web Worker / core.auditCoco or core.auditYolo
  → canonical records + severity-coded issues + counts
  → filters / class distribution / canvas overlay

Audited A + audited B + IoU/tolerance
  → Web Worker / core.compare
  → image matching by normalized path
  → dimension/content checks
  → descending-IoU greedy box matching
  → change list + warnings + skipped-image reasons
  → JSON / CSV / standalone HTML export via Blob download
```

`src/core.js` is a pure, dependency-free module usable in Node and the browser. Numeric fields are never silently coerced in COCO. Invalid rows are excluded from normalized boxes and reported. Out-of-bounds positive boxes remain visible, flagged, and eligible for comparison; comparison warnings indicate that audit errors exist.

`src/app.js` manages local File objects, decoding, hashing, input invalidation, UI state, localization, Worker lifetime and report downloads. Source File objects remain in the main thread and are never exported. Workers receive descriptors and label content. Cancelling terminates the active worker or stops between image reads; a pending decode may take up to its 10-second timeout.

`src/demo.js` creates synthetic images with canvas. It does not reference local user data or remote assets.

`scripts/build.cjs` inlines the authored sources into one HTML file. Content Security Policy prohibits network connections, external scripts and objects. Runtime code has no third-party dependencies. `localStorage` contains only language preference.

## Matching and complexity

Exact relative image paths are preferred, followed by canonical paths without an `images` component, then unique suffix matches. Ambiguity is reported. YOLO image/label stems are matched with their parent directories preserved.

For each image, boxes are paired greedily by descending IoU. It is deliberately not a global optimum assignment. Candidate computation is O(nm) and sorting O(k log k); at most 500 boxes per side are compared. Work happens in a terminable worker. Category IDs are resolved to names so ID reindexing does not generate false changes. Category-name ambiguity is reported by the audit.

The app is a reviewer, not a training framework or editor. There is no database, server, project sync, licensing server or hidden paid edition in v0.1.

## Reproducibility

`npm test`: deterministic unit/regression tests with expected numeric outcomes.
`npm run test:browser`: complete file:// offline UI flow in system Chrome.
`node tests/adversarial.cjs`: cancellation, larger import, pagination, text injection and file-size limits.
`tests/real_images.cjs`: optional private-image I/O validation, requires a local manifest. Release packaging excludes this manifest and all private images.

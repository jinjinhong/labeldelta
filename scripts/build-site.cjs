// Publish only the explicit public assets below, never the workspace itself.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
require('./build.cjs');
const out = path.join(root, '_site');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
let revision = 'local';
try { revision = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (_) {}
const html = fs.readFileSync(path.join(root, 'website/index.html'), 'utf8').replace('BUILD_REVISION', revision);
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const file of ['style.css', 'site.js', 'favicon.svg']) fs.copyFileSync(path.join(root, 'website', file), path.join(out, file));
for (const file of ['overlay.png', 'demo.gif']) fs.copyFileSync(path.join(root, 'docs/images', file), path.join(out, 'assets', file));
fs.copyFileSync(path.join(root, 'dist/LabelDelta.html'), path.join(out, 'app.html'));
fs.copyFileSync(path.join(root, 'dist/LabelDelta.html'), path.join(out, 'LabelDelta.html'));
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('Built _site: project page, synthetic walkthrough, and standalone HTML. Revision ' + revision);

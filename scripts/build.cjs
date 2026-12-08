const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let html = fs.readFileSync(path.join(root, 'src/index.html'), 'utf8');
for (const [tag, file] of [['STYLE', 'style.css'], ['CORE', 'core.js'], ['DEMO', 'demo.js'], ['APP', 'app.js']]) {
  const content = fs.readFileSync(path.join(root, 'src', file), 'utf8');
  html = html.replace('<!-- ' + tag + ' -->', () => tag === 'STYLE' ? '<style>\n' + content + '\n</style>' : '<script id="' + tag.toLowerCase() + '-source">\n' + content.replace(/<\/script/gi, '<\\/script') + '\n</script>');
}
if (/<!-- (STYLE|CORE|DEMO|APP) -->/.test(html)) throw new Error('Unresolved asset marker');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', 'LabelDelta.html'), html);
console.log('Built dist/LabelDelta.html (' + Buffer.byteLength(html) + ' bytes)');

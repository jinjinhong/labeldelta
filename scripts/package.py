"""Whitelisted release archives. Never copy private data or machine credentials."""
from pathlib import Path
import hashlib
import html
import json
import zipfile
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / 'package.json').read_text())['version']
OUT = ROOT / 'release'
OUT.mkdir(exist_ok=True)
settings = json.loads((ROOT / 'release-settings.json').read_text())
checkout = settings.get('checkoutUrl', '')
if checkout and (urlparse(checkout).scheme != 'https' or not urlparse(checkout).hostname or urlparse(checkout).username):
    raise SystemExit('checkoutUrl must be empty or an HTTPS URL without credentials.')
button = '<a class="secondary" rel="noopener noreferrer" target="_blank" href="' + html.escape(checkout, quote=True) + '">' + html.escape(settings.get('checkoutLabel', 'Support development')) + '</a>' if checkout else ''
page = '''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>LabelDelta · Start here</title><style>body{margin:0;background:#10263d;color:#edf5fb;font:17px/1.8 system-ui}main{max-width:880px;margin:8vh auto;padding:30px}.tag{font-size:12px;letter-spacing:2px;color:#69d5ca}h1{font-size:60px;letter-spacing:-2px;margin:15px 0}h2{font-size:25px;font-weight:500}p{color:#b4c6d7}.actions{display:flex;flex-wrap:wrap;gap:14px;margin:32px 0}a{color:#a7e6df}a.primary,a.secondary{display:inline-block;padding:13px 22px;border-radius:8px;text-decoration:none;background:#72e1d4;color:#10263d;font-weight:650}a.secondary{background:transparent;border:1px solid #4d7987;color:#b7eee7}.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:35px 0}.card{border:1px solid #355069;border-radius:9px;padding:22px}.card p{font-size:15px}.small{font-size:13px}li{margin:10px 0;color:#b4c6d7}@media(max-width:600px){main{margin:0;padding:26px}h1{font-size:43px}.grid{grid-template-columns:1fr}}</style><main><div class="tag">OFFLINE DATASET WORKBENCH · v''' + VERSION + '''</div><h1>LabelDelta</h1><h2>检查标注，理解每一次变化。</h2><p>Audit COCO / YOLO detection datasets and compare annotation versions.<br>一个文件，本地运行。无需安装，无需上传数据。</p><div class="actions"><a class="primary" href="LabelDelta.html">打开工具 · Open app</a>''' + button + '''</div><div class="grid"><div class="card"><strong>先体验完整流程</strong><p>打开工具后点击“体验内置示例”。检查两版合成数据，查看框叠加，再导出一份独立报告。</p></div><div class="card"><strong>然后导入自己的数据</strong><p>选择目录，保留 images / labels 路径。只读检查原文件，支持 COCO 与 YOLO 检测框。</p></div></div><ol><li>建议使用桌面 Chrome 或 Edge。本版本实际验证环境为 Linux Chrome。</li><li>检查结构与几何约束，不判断漏标、目标语义、清晰度或模型精度。</li><li>首版预览可完整使用。源码采用 MIT；若支持作者付费，许可证权利不受影响。</li></ol><p class="small">说明与示例位于同一个软件包的 docs / examples 目录。关闭页面前请导出结果。<br>Private by design. No accounts, telemetry, remote models or runtime dependencies.</p></main></html>'''
(OUT / 'START_HERE.html').write_text(page)
(OUT / 'LabelDelta.html').write_bytes((ROOT / 'dist' / 'LabelDelta.html').read_bytes())

def archive(name, entries):
    p = OUT / name
    with zipfile.ZipFile(p, 'w', zipfile.ZIP_DEFLATED) as z:
        for source, target in sorted(entries, key=lambda x: x[1]):
            z.write(source, target)
    return p

docs = [(p, 'docs/' + p.name) for p in (ROOT / 'docs').glob('*.md')]
examples = [(p, p.relative_to(ROOT).as_posix()) for p in (ROOT / 'examples').rglob('*') if p.is_file()]
portable = [(OUT / 'START_HERE.html', 'START_HERE.html'), (OUT / 'LabelDelta.html', 'LabelDelta.html'), (ROOT / 'LICENSE', 'LICENSE')] + docs + examples
portable.append((ROOT / 'docs' / 'USER_GUIDE.md', 'README.md'))
files = [archive(f'LabelDelta-{VERSION}-portable.zip', portable)]
source = [(ROOT / p, p) for p in ['README.md', 'LICENSE', 'package.json', 'package-lock.json', '.gitignore', 'release-settings.json']]
for folder in ['src', 'scripts', 'tests', 'docs', 'examples', 'website', '.github']:
    source += [(p, p.relative_to(ROOT).as_posix()) for p in (ROOT / folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts]
source.append((ROOT / 'dist' / 'LabelDelta.html', 'dist/LabelDelta.html'))
files.append(archive(f'LabelDelta-{VERSION}-source.zip', source))
files.append(OUT / 'LabelDelta.html')
(OUT / 'SHA256SUMS.txt').write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest() + '  ' + p.name + '\n' for p in files))
for p in files:
    print(p.name, p.stat().st_size, 'bytes')

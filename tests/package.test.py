import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]

class ReleaseTests(unittest.TestCase):
    def test_whitelist_and_checkout(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for name in ('src', 'scripts', 'tests', 'docs', 'examples', 'website', '.github', 'dist', 'private-validation', 'node_modules', 'artifacts', '_site'):
                (root / name).mkdir()
            shutil.copy(ROOT / 'scripts/package.py', root / 'scripts/package.py')
            for name in ('README.md', 'LICENSE', '.gitignore'):
                (root / name).write_text('example')
            (root / 'docs/USER_GUIDE.md').write_text('guide')
            (root / 'package.json').write_text(json.dumps({'version': '0.1.0'}))
            (root / 'package-lock.json').write_text('{}')
            (root / 'dist/LabelDelta.html').write_text('<html>test</html>')
            (root / 'website/index.html').write_text('<html>Public project page</html>')
            (root / '.github/example.yml').write_text('name: public workflow')
            for name in ('private-validation', 'node_modules', 'artifacts', '_site'):
                (root / name / 'DO_NOT_SHIP.txt').write_text('sensitive')
            def build(url='', label='Support'):
                (root / 'release-settings.json').write_text(json.dumps({'checkoutUrl': url, 'checkoutLabel': label}))
                return subprocess.run(['python3', str(root / 'scripts/package.py')], capture_output=True, text=True)
            self.assertEqual(build().returncode, 0)
            self.assertNotIn('class="secondary"', (root / 'release/START_HERE.html').read_text())
            for archive in (root / 'release').glob('*.zip'):
                with zipfile.ZipFile(archive) as z:
                    self.assertFalse(any('DO_NOT_SHIP' in x for x in z.namelist()))
                    self.assertIsNone(z.testzip())
                    if archive.name.endswith('-source.zip'):
                        self.assertIn('website/index.html', z.namelist())
                        self.assertIn('.github/example.yml', z.namelist())
            self.assertNotEqual(build('javascript:alert(1)').returncode, 0)
            self.assertNotEqual(build('https://user:pass@example.com').returncode, 0)
            self.assertEqual(build('https://example.com/product?a=1&b=2', '<Buy>').returncode, 0)
            html = (root / 'release/START_HERE.html').read_text()
            self.assertIn('a=1&amp;b=2', html)
            self.assertIn('&lt;Buy&gt;', html)
            self.assertIn('rel="noopener noreferrer"', html)

if __name__ == '__main__':
    unittest.main()

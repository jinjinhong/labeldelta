"""Read existing images locally. Never include this manifest in release archives."""
from pathlib import Path
from PIL import Image
import hashlib
import json
import argparse

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--data', type=Path, required=True, help='Existing local image directory, used read-only')
data = parser.parse_args().data
samples = []
for p in sorted(data.rglob('*')):
    if p.is_file() and p.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp', '.bmp'):
        with Image.open(p) as im:
            width, height = im.size
        samples.append(dict(source=str(p), name=f'private_sample_{len(samples):03d}{p.suffix.lower()}', width=width, height=height, sha256=hashlib.sha256(p.read_bytes()).hexdigest(), bytes=p.stat().st_size))
        if len(samples) == 20:
            break
assert len(samples) == 20
(root / 'private-validation').mkdir(exist_ok=True)
(root / 'private-validation' / 'manifest.json').write_text(json.dumps(samples, indent=2))
print('Prepared private manifest for 20 existing images; source files unchanged.')

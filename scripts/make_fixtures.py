"""Reproducible synthetic examples. Standard library only; no private source data."""
from pathlib import Path
import json
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]

def png(width, height, seed=0):
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data) & 0xffffffff)
    raw = bytearray()
    for y in range(height):
        raw.append(0)
        for x in range(width):
            raw.extend((40 + (x + seed * 17) % 90, 65 + (y + seed * 13) % 100, 95 + (x + y) % 100))
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(raw))) + chunk(b'IEND', b'')

def put(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(content if isinstance(content, bytes) else content.encode('utf8'))

def main():
    for variant in ('baseline', 'candidate'):
        root = ROOT / 'examples' / ('coco-' + variant)
        put(root / 'images' / 'sample.png', png(240, 160))
        box = [30, 40, 60, 50] if variant == 'baseline' else [38, 40, 60, 50]
        doc = dict(images=[dict(id=1, file_name='sample.png', width=240, height=160)], categories=[dict(id=1, name='car')], annotations=[dict(id=1, image_id=1, category_id=1, bbox=box)])
        put(root / 'annotations.json', json.dumps(doc, indent=2))
    root = ROOT / 'examples' / 'yolo-detection'
    for name in ('sample', 'background', 'train'):
        put(root / 'images' / (name + '.png'), png(240, 160, len(name)))
    put(root / 'labels' / 'sample.txt', '0 0.25 0.40625 0.25 0.3125\n')
    put(root / 'labels' / 'background.txt', '')
    put(root / 'labels' / 'train.txt', '0 0.25 0.40625 0.25 0.3125\n')
    put(root / 'classes.txt', 'car\n')
    root = ROOT / 'tests' / 'fixtures' / 'broken'
    put(root / 'images' / 'a.png', png(240, 160))
    put(root / 'images' / 'bad.jpg', b'this is deliberately not a jpeg')
    put(root / 'images' / 'copy.png', png(240, 160))
    doc = dict(images=[dict(id=1, file_name='a.png', width=200, height=160), dict(id=2, file_name='missing.png', width=240, height=160), dict(id=3, file_name='bad.jpg', width=240, height=160)], categories=[dict(id=1, name='car')], annotations=[dict(id=1, image_id=1, category_id=1, bbox=[190, 20, 30, 40])])
    put(root / 'annotations.json', json.dumps(doc))
    put(ROOT / 'tests' / 'fixtures' / 'malformed.json', '{not valid JSON')
    print('Generated synthetic COCO/YOLO examples and failure fixtures.')

if __name__ == '__main__':
    main()

"""Shrink the site's photos for the web.

For every raster photo under assets/ (project folders and the few page
images listed in PAGE_IMAGES) this writes:
  <name>.webp          at most 1200px wide (page images keep their own size)
  small/<name>.webp    600px wide, for phones and thumbnails (project photos)
and moves the original into photo-originals/<same path>, which is kept in
the repository but never deployed. project.json files are updated to point
at the new .webp names.

Run it after adding new photos:   python scripts/optimize-images.py
It skips files that are already optimized. Requires: pip install opencv-python-headless
"""
import json
import shutil
import sys
from pathlib import Path

import cv2

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / 'assets'
ORIGINALS = ROOT / 'photo-originals'
RASTER = {'.jpg', '.jpeg', '.png', '.webp'}
FULL_WIDTH = 1200
SMALL_WIDTH = 600

# Page images outside project folders: (path, max width or None to keep size, alpha)
PAGE_IMAGES = [
    ('comparison/l-residence-before.jpg', None, False),
    ('comparison/l-residence-after.jpg', None, False),
    ('comparison/sotto-condo-before.jpg', None, False),
    ('comparison/sotto-condo-after.jpg', None, False),
    ('room-assembly/empty-room.jpg', None, False),
    ('room-assembly/furnished-room.jpg', None, False),
    ('room-assembly/furniture-layer.png', None, True),
    ('studio-identity/princess-clean.jpg', None, False),
    ('studio-identity/paulene-clean.jpg', None, False),
    ('studio-identity/team-clean.jpg', None, False),
]
# Superseded files that are moved to photo-originals without a web copy
RETIRE = ['studio-identity/princess.jpg', 'studio-identity/paulene.jpg', 'studio-identity/team.jpg']


def encode(image, path, width=None, quality=80):
    height, current = image.shape[:2]
    if width and current > width:
        image = cv2.resize(image, (width, round(height * width / current)), interpolation=cv2.INTER_AREA)
    path.parent.mkdir(parents=True, exist_ok=True)
    ok = cv2.imwrite(str(path), image, [cv2.IMWRITE_WEBP_QUALITY, quality])
    if not ok:
        raise RuntimeError(f'Could not write {path}')
    return image.shape[1], image.shape[0]


def archive(source):
    target = ORIGINALS / source.relative_to(ASSETS)
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists():
        target.unlink()
    shutil.move(str(source), str(target))
    return target


def read(path, alpha=False):
    image = cv2.imread(str(path), cv2.IMREAD_UNCHANGED if alpha else cv2.IMREAD_COLOR)
    if image is None:
        raise RuntimeError(f'Could not read {path}')
    return image


saved = 0
written = []

# Project folders
for folder in sorted(p for p in ASSETS.iterdir() if (p / 'project.json').exists()):
    renames = {}
    for source in sorted(folder.iterdir()):
        if not source.is_file() or source.suffix.lower() not in RASTER:
            continue
        if source.stem == 'share':
            continue  # the link preview this script writes below, not a photo
        small = folder / 'small' / f'{source.stem}.webp'
        full = folder / f'{source.stem}.webp'
        if source.suffix.lower() == '.webp' and small.exists():
            continue  # already optimized
        before = source.stat().st_size
        image = read(source)
        original = archive(source)
        encode(image, full, FULL_WIDTH, 80)
        encode(image, small, SMALL_WIDTH, 76)
        renames[source.name] = full.name
        saved += before - full.stat().st_size
        written.append(f'{full.relative_to(ROOT)}  {before // 1024}KB -> {full.stat().st_size // 1024}KB (+ small {small.stat().st_size // 1024}KB)')
        _ = original

    if renames:
        manifest_path = folder / 'project.json'
        manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
        for key in ('coverImage', 'beforeImage', 'afterImage'):
            if manifest.get(key) in renames:
                manifest[key] = renames[manifest[key]]
        if isinstance(manifest.get('gallery'), list):
            manifest['gallery'] = [renames.get(name, name) for name in manifest['gallery']]
        manifest_path.write_text(json.dumps(manifest, indent=4, ensure_ascii=False) + '\n', encoding='utf-8')

# Page images
for relative, width, alpha in PAGE_IMAGES:
    source = ASSETS / relative
    if not source.exists():
        continue
    target = source.with_suffix('.webp')
    before = source.stat().st_size
    image = read(source, alpha)
    archive(source)
    encode(image, target, width, 82 if alpha else 80)
    saved += before - target.stat().st_size
    written.append(f'{target.relative_to(ROOT)}  {before // 1024}KB -> {target.stat().st_size // 1024}KB')

for relative in RETIRE:
    source = ASSETS / relative
    if source.exists():
        archive(source)

# Link-preview image for each project page: 1200x630 crop of the cover photo
for folder in sorted(p for p in ASSETS.iterdir() if (p / 'project.json').exists()):
    manifest = json.loads((folder / 'project.json').read_text(encoding='utf-8'))
    cover = folder / (manifest.get('coverImage') or 'cover.webp')
    share = folder / 'share.jpg'
    if not cover.exists() or cover.suffix.lower() not in RASTER:
        continue
    if share.exists() and share.stat().st_mtime >= cover.stat().st_mtime:
        continue
    image = read(cover)
    height, width = image.shape[:2]
    crop_height = round(width * 630 / 1200)
    if crop_height > height:
        crop_width = round(height * 1200 / 630)
        left = (width - crop_width) // 2
        image = image[:, left:left + crop_width]
    else:
        top = max(0, min(height - crop_height, round(height * .5 - crop_height / 2)))
        image = image[top:top + crop_height]
    cv2.imwrite(str(share), cv2.resize(image, (1200, 630), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 84])
    written.append(f'{share.relative_to(ROOT)}  (link preview)')

print('\n'.join(written))
print(f'Saved about {saved / 1048576:.1f} MB across {len(written)} images.')
sys.exit(0)

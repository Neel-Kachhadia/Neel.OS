"""Packs the first picture and the stills that `node scripts/book-shots.mjs art` took: python scripts/book-art.py"""
import glob, os
from PIL import Image
for f in glob.glob('art/book-film/raw/still-*.png') + ['art/book-film/raw/first.png']:
    im = Image.open(f).convert('RGB'); n = os.path.basename(f)[:-4]; im = im.resize((900, 900) if n == 'first' else (1080, 675) if 'wide' in n else (780, 1688), Image.LANCZOS); im.save(f'public/lab/book/{n}.webp', quality=78 if n == 'first' else 72, method=6); print(n, os.path.getsize(f'public/lab/book/{n}.webp')//1024, 'KB')

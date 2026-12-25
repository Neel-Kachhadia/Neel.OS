# The painted cast of "The Third Witness" on one sheet, every picture through the same press as the two men. Makes art/third-witness/raw/cast-sheet.jpg (not in git) and the cut pictures, raw/cut/*.png.
#   python scripts/witness/cast.py
import os, sys, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from ink import press, INKS
INKS['26m'] = INKS['26'].replace('3A3A52 5A5674', '1E4F8C 3F7FC0 1B2C3E 33475A') # the Mumbai street: tarpaulin blue and a slate sky, no purple
RAW = 'art/third-witness/raw/'; OUT = RAW + 'cut/'; os.makedirs(OUT, exist_ok=True)
def cut(im):
    """magenta away (and the magenta light on the edges); a picture that came with its own transparency loses its faint halo"""
    if im.shape[2] == 4: a = np.clip((im[..., 3] - 0.55) / 0.4, 0, 1); return np.dstack([im[..., :3], a])
    b, g, r = [im[..., i] for i in range(3)]; m = np.minimum(r, b) - g
    if np.median(m[:20, :20]) < 0.5: return im # a whole picture, no ground to take away
    a = 1 - np.clip((m - 0.22) / 0.42, 0, 1); a = cv2.erode(a.astype(np.float32), np.ones((3, 3), np.uint8)); a = cv2.GaussianBlur(a, (0, 0), 0.7); s = np.clip(m, 0, 1) * (m > 0.05); return np.dstack([b - s, g, r - s, a])
def one(job):
    n, y = job; im = cv2.imread(RAW + n + '.png', cv2.IMREAD_UNCHANGED).astype(np.float32) / 255; c = cut(im); face = 0.55 if n.startswith(('girl', 'signal', 'officer')) else 0.7
    p = press(c.astype(np.float32), y, face); p = np.dstack([np.clip(p[..., :3], 0, 1), p[..., 3] if p.shape[2] == 4 else np.ones(p.shape[:2])]); cv2.imwrite(OUT + n + '.png', (p * 255).round().astype(np.uint8)); return n
ROWS = [[('girl-sheet-a', '58', 'The girl, about seven: tram tickets round her wrist'), ('girl-draws-a', '58', 'draws the flower'), ('girl-sees-a', '58', 'looks at us'), ('girl-waves-a', '58', 'waves')],
        [('tram-side-b', '58', 'The tram, side'), ('tram-front-a', '58', 'front'), ('tram-window-a', '58', 'a lit window, close'), ('tram-footboard-a', '58', 'footboard, pole and door')],
        [('signalman-a', '58', 'The signalman, 1958'), ('officer-a', '26', 'The traffic officer, 2026'), ('knock-a', '58', 'his knocking hand')],
        [('two-hands-a', '58', 'the two hands on the glass'), ('place-26-mumbai-a', '26m', 'Mumbai, 2026'), ('near-58-flat-a', '58', 'for comparison: 1958'), ('near-26-worried-a', '26', 'for comparison: 2026')]]
if __name__ == '__main__':
    cv2.setNumThreads(3)
    with ThreadPoolExecutor(3) as ex: print(*ex.map(one, [(n, y) for r in ROWS for n, y, _ in r]))
    W, G, T = 3000, 36, 58; f = ImageFont.truetype(next(p for p in ('C:/Windows/Fonts/segoeui.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf') if os.path.exists(p)), 32); rows = []
    for r in ROWS:
        I = [Image.open(OUT + n + '.png').convert('RGBA') for n, _, _ in r]; h = (W - G * (len(I) + 1)) / sum(i.width / i.height for i in I); R = Image.new('RGBA', (W, int(h) + T + G), (47, 98, 106, 255)); d = ImageDraw.Draw(R); x = G
        for i, (_, _, t) in zip(I, r): i = i.resize((int(h * i.width / i.height), int(h)), Image.LANCZOS); R.paste((62, 122, 128, 255), (x, G, x + i.width, G + i.height)); R.alpha_composite(i, (x, G)); d.text((x, G + i.height + 8), t, (233, 228, 204), font=f); x += i.width + G
        rows.append(R)
    S = Image.new('RGB', (W, sum(r.height for r in rows) + G), (47, 98, 106)); y = 0
    for r in rows: S.paste(r.convert('RGB'), (0, y)); y += r.height
    S.save(RAW + 'cast-sheet.jpg', quality=90); print(S.size)

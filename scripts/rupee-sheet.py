"""The key-frame sheet of "The Runaway Rupee": the master, Gemini's reference for each shot, and the film's own frame, wide and tall.
python scripts/rupee-sheet.py out.jpg   (needs art/film-rupee/raw/ and frames from: node scripts/rupee-lab.mjs at mockups/tmp/rr/key ...)"""
import glob, sys
from PIL import Image, ImageDraw, ImageFont
RAW, KEY, W, G = 'art/film-rupee/raw/', 'mockups/tmp/rr/key/', 460, 22
SHOTS = [('The counter', '0 to 4 s', 'key-1-counter', '1.40', '1.40'), ('The street', '4 to 8 s', 'key-2-street', '4.60', '4.70'), ('The press', '8 to 12 s', 'key-3-press', '9.30', '9.30'), ('The lodge', '12 to 16 s', 'key-4-lodge', '13.40', '13.40'),
         ('The bank', '16 to 20 s', 'key-5-bank', '16.70', '16.80'), ('The shoe', '20 to 25 s', 'style-4-lamp', '24.00', '24.00'), ('The man', '25 to 32 s', 'key-7-man', '28.20', '28.20')]
F = lambda f, s: ImageFont.truetype('mockups/fonts/' + f, s)
rozha = glob.glob('mockups/fonts/*ozha*.ttf'); big = F('Mukta-ExtraBold.ttf', 58) if not rozha else ImageFont.truetype(rozha[0], 62); head, body = F('Mukta-SemiBold.ttf', 32), F('Mukta-Regular.ttf', 26)
fit = lambda p, w, h: (lambda im: im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).crop((0, 0, w, h)))(Image.open(p).convert('RGB'))
h16, hw, ht = round(W * 9 / 16), round(W * 10 / 16), round(W * 844 / 390)
MW, MH = 1420, 799; full = 7 * W + 8 * G; hg = round(W * 16 / 9); H = G + MH + 40 + 50 + h16 + G + hg + 46 + hw + G + ht + G
s = Image.new('RGB', (full, H), '#0c1613'); d = ImageDraw.Draw(s); ink, dim = '#f3dc9a', '#a9c0b4'
s.paste(fit(RAW + 'style-4-lamp.png', MW, MH), (G, G)); x = G * 2 + MW; tw = round(MH * 9 / 16); s.paste(fit(RAW + 'tall-6-shoe.png', tw, MH), (x, G)); x += tw + 50
d.text((x, G + 6), 'The Runaway Rupee', font=big, fill=ink)
for i, l in enumerate(['Master frame (left) and its tall version, made with Gemini.', 'Every Gemini picture carries a visible mark, so none of them', 'is on the site: each is a reference, redrawn in code.', '', 'Rows 1 and 2: the reference for each shot, wide and tall, Gemini.', 'Rows 3 and 4: the same moment in the film, wide and on a phone.']): d.text((x, G + 110 + i * 40), l, font=body, fill=dim)
y = G + MH + 40
for i, (n, t, raw, a, b) in enumerate(SHOTS):
    x = G + i * (W + G); d.text((x, y - 8), n, font=head, fill=ink); d.text((x + W, y - 2), t, font=body, fill=dim, anchor='ra'); q = y + 50
    s.paste(fit(RAW + raw + '.png', W, h16), (x, q)); q += h16 + G; s.paste(fit(glob.glob(f'{RAW}tall-{i + 1}-*.png')[0], W, hg), (x, q)); q += hg + 46; s.paste(fit(f'{KEY}1440-{a}.jpg', W, hw), (x, q)); q += hw + G; s.paste(fit(f'{KEY}390-{b}.jpg', W, ht), (x, q))
s.save(sys.argv[1], quality=90); print(s.size)

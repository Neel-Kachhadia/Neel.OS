# The inside wall of the tram (public/lab/witness/petal2/tif.webp): its ceiling, painted clean where a lamp used to be. The planks between two lamps are laid once into
# every bay; the pillar at the left end goes on up to the rail. Running it twice changes nothing.  python scripts/witness/petal2-ceiling.py [from.webp]
import sys
from PIL import Image
OUT = 'public/lab/witness/petal2/tif.webp'
T = Image.open(sys.argv[1] if len(sys.argv) > 1 else OUT).convert('RGBA'); W, H = T.size; k = W / 1600; q = W // 4; h = round(161 * k)
planks = T.crop((round(560 * k), 0, round(560 * k) + q, h))
for i in range(4): T.paste(planks, (i * q, 0))
T.paste(T.crop((0, round(300 * k), round(36 * k), round(366 * k))), (0, round(222 * k)))
T.save(OUT, quality=86, method=6)
